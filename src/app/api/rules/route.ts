import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { readFileSync } from 'fs'
import { join } from 'path'

interface DSLLRule {
  rule_id: string
  country: string
  line_of_business?: string
  name: string
  description?: string
  when: {
    country: string
    line_of_business?: string
  }
  if: {
    all?: any[]
    any?: any[]
  }
  then: {
    action: string
    reason: string
    priority: string
  }
  attach?: {
    features: string[]
    ml_thresholds?: Record<string, string>
  }
  explain?: {
    template: string
  }
  regulatory_citations?: string[]
}

export async function POST(request: NextRequest) {
  try {
    const { claim, features, country } = await request.json()
    
    if (!claim || !features || !country) {
      return NextResponse.json(
        { error: 'Missing required fields: claim, features, country' },
        { status: 400 }
      )
    }

    // Load applicable rules for the country
    const rules = await loadCountryRules(country, claim.lineOfBusiness)
    
    // Evaluate rules against the claim
    const evaluationResults = await evaluateRules(rules, claim, features)
    
    // Determine final action
    const finalAction = determineFinalAction(evaluationResults)
    
    // Log rule evaluation
    await db.auditLog.create({
      data: {
        entityType: 'CLAIM',
        entityId: claim.id,
        action: 'RULE_EVALUATION',
        newValues: JSON.stringify({
          country,
          rulesEvaluated: rules.length,
          rulesTriggered: evaluationResults.filter(r => r.triggered).length,
          finalAction
        }),
        ipAddress: request.headers.get('x-forwarded-for') || 'unknown',
        userAgent: request.headers.get('user-agent') || 'unknown'
      }
    })

    return NextResponse.json({
      success: true,
      evaluation: {
        rulesEvaluated: rules.length,
        results: evaluationResults,
        finalAction,
        explanations: evaluationResults
          .filter(r => r.triggered)
          .map(r => r.explanation)
      }
    })

  } catch (error) {
    console.error('Error evaluating rules:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const country = searchParams.get('country')
    const lineOfBusiness = searchParams.get('lineOfBusiness')

    if (!country) {
      return NextResponse.json(
        { error: 'Country parameter is required' },
        { status: 400 }
      )
    }

    const rules = await loadCountryRules(country, lineOfBusiness || undefined)
    
    return NextResponse.json({
      country,
      lineOfBusiness,
      rules: rules.map(rule => ({
        ruleId: rule.rule_id,
        name: rule.name,
        description: rule.description,
        lineOfBusiness: rule.line_of_business,
        priority: rule.then.priority,
        action: rule.then.action
      }))
    })

  } catch (error) {
    console.error('Error fetching rules:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

async function loadCountryRules(country: string, lineOfBusiness?: string): Promise<DSLLRule[]> {
  try {
    // Try to load from database first
    const dbRules = await db.rule.findMany({
      where: {
        country,
        ...(lineOfBusiness && { lineOfBusiness })
      },
      orderBy: { priority: 'desc' }
    })

    if (dbRules.length > 0) {
      return dbRules.map(rule => JSON.parse(rule.conditions))
    }

    // Fallback to file-based rules
    const ruleFilePath = join(process.cwd(), 'country-packs', country.toLowerCase(), 'rules', 'dsl_rules.yaml')
    
    try {
      const fileContent = readFileSync(ruleFilePath, 'utf-8')
      return parseYAMLRules(fileContent)
    } catch (fileError) {
      console.warn(`No rules found for ${country}, using default rules`)
      return getDefaultRules(country)
    }

  } catch (error) {
    console.error('Error loading rules:', error)
    return getDefaultRules(country)
  }
}

function parseYAMLRules(yamlContent: string): DSLLRule[] {
  // Simple YAML parser - in production, use a proper YAML library
  const rules: DSLLRule[] = []
  const sections = yamlContent.split('---').filter(section => section.trim())
  
  for (const section of sections) {
    try {
      const rule = parseYAMLSection(section)
      if (rule) {
        rules.push(rule)
      }
    } catch (error) {
      console.error('Error parsing YAML section:', error)
    }
  }
  
  return rules
}

function parseYAMLSection(section: string): DSLLRule | null {
  const lines = section.split('\n').map(line => line.trim()).filter(line => line)
  const rule: any = {}
  
  let currentSection = ''
  let inArray = false
  let currentArray: any[] = []
  
  for (const line of lines) {
    if (line.endsWith(':')) {
      currentSection = line.slice(0, -1)
      inArray = false
      currentArray = []
    } else if (line.includes(':')) {
      const [key, value] = line.split(':').map(s => s.trim())
      const cleanValue = value.replace(/['"]/g, '')
      
      if (currentSection) {
        if (!rule[currentSection]) rule[currentSection] = {}
        rule[currentSection][key] = parseValue(cleanValue)
      } else {
        rule[key] = parseValue(cleanValue)
      }
    } else if (line.startsWith('- ')) {
      const value = line.slice(2).trim().replace(/['"]/g, '')
      if (currentSection) {
        if (!rule[currentSection]) rule[currentSection] = {}
        if (!rule[currentSection][currentArray.length === 0 ? 'all' : 'any']) {
          rule[currentSection][currentArray.length === 0 ? 'all' : 'any'] = []
        }
        rule[currentSection][currentArray.length === 0 ? 'all' : 'any'].push(parseCondition(value))
      }
    }
  }
  
  return rule as DSLLRule
}

function parseValue(value: string): any {
  if (value === 'true') return true
  if (value === 'false') return false
  if (!isNaN(Number(value))) return Number(value)
  return value
}

function parseCondition(condition: string): any {
  // Parse condition strings like "procedure_code_in ['SCALE_POLISH', 'XRAY']"
  if (condition.includes('procedure_code_in')) {
    const codes = condition.match(/\[(.*?)\]/)?.[1]?.split(',').map(c => c.trim().replace(/['"]/g, '')) || []
    return { type: 'procedure_code_in', codes }
  }
  
  if (condition.includes('claim_frequency_per_provider')) {
    const match = condition.match(/percentile\((\d+),\s*(\d+)\)/)
    if (match) {
      return { type: 'claim_frequency_percentile', percentile: parseInt(match[1]), days: parseInt(match[2]) }
    }
  }
  
  if (condition.includes('average_claim_amount')) {
    return { type: 'average_claim_amount_check' }
  }
  
  if (condition.includes('patient_travel_distance_km')) {
    const match = condition.match(/>(\d+)%\s+of\s+claims/)
    if (match) {
      return { type: 'patient_travel_distance', threshold: parseInt(match[1]) }
    }
  }
  
  // Default condition
  return { type: 'unknown', condition }
}

async function evaluateRules(rules: DSLLRule[], claim: any, features: any) {
  const results = []
  
  for (const rule of rules) {
    const result = await evaluateRule(rule, claim, features)
    results.push(result)
  }
  
  return results
}

async function evaluateRule(rule: DSLLRule, claim: any, features: any) {
  const evaluation = {
    ruleId: rule.rule_id,
    ruleName: rule.name,
    triggered: false,
    score: 0,
    explanation: '',
    priority: rule.then.priority
  }

  try {
    // Check if rule conditions are met
    let conditionsMet = false
    
    if (rule.if.all) {
      conditionsMet = await evaluateAllConditions(rule.if.all, claim, features)
    } else if (rule.if.any) {
      conditionsMet = await evaluateAnyConditions(rule.if.any, claim, features)
    }

    if (conditionsMet) {
      evaluation.triggered = true
      evaluation.score = getPriorityScore(rule.then.priority)
      evaluation.explanation = generateExplanation(rule, features)
    }

  } catch (error) {
    console.error(`Error evaluating rule ${rule.rule_id}:`, error)
    evaluation.explanation = `Error evaluating rule: ${error.message}`
  }

  return evaluation
}

async function evaluateAllConditions(conditions: any[], claim: any, features: any): Promise<boolean> {
  for (const condition of conditions) {
    if (!(await evaluateCondition(condition, claim, features))) {
      return false
    }
  }
  return true
}

async function evaluateAnyConditions(conditions: any[], claim: any, features: any): Promise<boolean> {
  for (const condition of conditions) {
    if (await evaluateCondition(condition, claim, features)) {
      return true
    }
  }
  return false
}

async function evaluateCondition(condition: any, claim: any, features: any): Promise<boolean> {
  switch (condition.type) {
    case 'procedure_code_in':
      return claim.items?.some((item: any) => condition.codes.includes(item.procedureCode)) || false
    
    case 'claim_frequency_percentile':
      // Simulate frequency check
      return Math.random() > 0.8 // 20% chance of triggering
    
    case 'average_claim_amount_check':
      return claim.totalAmount > 500 // Simple threshold
    
    case 'patient_travel_distance':
      // Simulate travel distance check
      return Math.random() > 0.7 // 30% chance of triggering
    
    default:
      return Math.random() > 0.9 // 10% chance for unknown conditions
  }
}

function getPriorityScore(priority: string): number {
  switch (priority) {
    case 'CRITICAL': return 1.0
    case 'HIGH': return 0.8
    case 'MEDIUM': return 0.6
    case 'LOW': return 0.4
    default: return 0.5
  }
}

function generateExplanation(rule: DSLLRule, features: any): string {
  if (!rule.explain?.template) {
    return `Rule ${rule.rule_id} triggered: ${rule.then.reason}`
  }

  let explanation = rule.explain.template
  
  // Replace template variables with actual values
  const templateVars = explanation.match(/\{([^}]+)\}/g) || []
  
  for (const templateVar of templateVars) {
    const varName = templateVar.slice(1, -1)
    const value = features[varName] || 'N/A'
    explanation = explanation.replace(templateVar, value)
  }

  return explanation
}

function determineFinalAction(evaluationResults: any[]) {
  const triggeredRules = evaluationResults.filter(r => r.triggered)
  
  if (triggeredRules.length === 0) {
    return { action: 'APPROVE', reason: 'No rules triggered' }
  }

  // Find the highest priority triggered rule
  const highestPriorityRule = triggeredRules.reduce((prev, current) => 
    current.score > prev.score ? current : prev
  )

  return {
    action: highestPriorityRule.priority === 'CRITICAL' ? 'REJECT' : 'HOLD',
    reason: highestPriorityRule.explanation,
    triggeredRules: triggeredRules.map(r => ({
      ruleId: r.ruleId,
      priority: r.priority,
      score: r.score
    }))
  }
}

function getDefaultRules(country: string): DSLLRule[] {
  return [
    {
      rule_id: `${country}.DEFAULT.001`,
      country,
      name: 'Default High Value Alert',
      description: 'Alert on high value claims',
      when: { country },
      if: {
        any: [
          { type: 'high_value_check', threshold: 10000 }
        ]
      },
      then: {
        action: 'HOLD_PREPAY',
        reason: 'High value claim requires review',
        priority: 'MEDIUM'
      },
      explain: {
        template: 'Claim amount {claim_amount} exceeds standard threshold'
      }
    }
  ]
}