import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function POST(request: NextRequest) {
  try {
    const providerData = await request.json()
    
    // Validate required fields
    const requiredFields = ['firstName', 'lastName', 'country']
    for (const field of requiredFields) {
      if (!providerData[field]) {
        return NextResponse.json(
          { error: `Missing required field: ${field}` },
          { status: 400 }
        )
      }
    }

    // Check for existing provider
    let provider = await findExistingProvider(providerData)
    
    if (!provider) {
      // Create new provider
      provider = await db.provider.create({
        data: {
          providerId: providerData.providerId,
          npiNumber: providerData.npiNumber,
          firstName: providerData.firstName,
          lastName: providerData.lastName,
          specialty: providerData.specialty,
          facilityId: providerData.facilityId,
          address: providerData.address,
          phone: providerData.phone,
          email: providerData.email,
          country: providerData.country,
          isActive: true
        }
      })
    }

    // Analyze provider conduct
    const conductAnalysis = await analyzeProviderConduct(provider.id, provider.country)
    
    // Update provider status if needed
    if (conductAnalysis.riskScore > 0.8) {
      await db.provider.update({
        where: { id: provider.id },
        data: { isActive: false }
      })
    }

    // Log the provider analysis
    await db.auditLog.create({
      data: {
        entityType: 'PROVIDER',
        entityId: provider.id,
        action: 'CONDUCT_ANALYSIS',
        newValues: JSON.stringify(conductAnalysis),
        ipAddress: request.headers.get('x-forwarded-for') || 'unknown',
        userAgent: request.headers.get('user-agent') || 'unknown'
      }
    })

    return NextResponse.json({
      success: true,
      provider: {
        id: provider.id,
        providerId: provider.providerId,
        firstName: provider.firstName,
        lastName: provider.lastName,
        specialty: provider.specialty,
        country: provider.country,
        isActive: provider.isActive
      },
      conductAnalysis
    })

  } catch (error) {
    console.error('Error analyzing provider:', error)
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
    const specialty = searchParams.get('specialty')
    const isActive = searchParams.get('isActive')
    const limit = parseInt(searchParams.get('limit') || '50')

    const where: any = {}
    if (country) where.country = country
    if (specialty) where.specialty = specialty
    if (isActive !== null) where.isActive = isActive === 'true'

    const providers = await db.provider.findMany({
      where,
      include: {
        facility: true,
        claims: {
          take: 10,
          orderBy: { createdAt: 'desc' }
        },
        cases: {
          take: 5,
          orderBy: { createdAt: 'desc' }
        }
      },
      take: limit,
      orderBy: { createdAt: 'desc' }
    })

    // Add conduct analysis to each provider
    const providersWithAnalysis = await Promise.all(
      providers.map(async (provider) => ({
        ...provider,
        conductAnalysis: await analyzeProviderConduct(provider.id, provider.country)
      }))
    )

    return NextResponse.json({ providers: providersWithAnalysis })

  } catch (error) {
    console.error('Error fetching providers:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

async function findExistingProvider(data: any) {
  // Try to find by provider ID first
  if (data.providerId) {
    const provider = await db.provider.findFirst({
      where: {
        providerId: data.providerId,
        country: data.country
      }
    })
    if (provider) return provider
  }

  // Try to find by NPI number
  if (data.npiNumber) {
    const provider = await db.provider.findFirst({
      where: {
        npiNumber: data.npiNumber,
        country: data.country
      }
    })
    if (provider) return provider
  }

  // Try to find by name and specialty
  return await db.provider.findFirst({
    where: {
      firstName: data.firstName,
      lastName: data.lastName,
      specialty: data.specialty,
      country: data.country
    }
  })
}

async function analyzeProviderConduct(providerId: string, country: string) {
  // Get provider's recent claims
  const thirtyDaysAgo = new Date()
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

  const recentClaims = await db.claim.findMany({
    where: {
      providerId,
      createdAt: { gte: thirtyDaysAgo }
    },
    include: {
      items: true,
      person: true
    }
  })

  // Calculate various metrics
  const totalClaims = recentClaims.length
  const totalAmount = recentClaims.reduce((sum, claim) => sum + claim.totalAmount, 0)
  const averageClaimAmount = totalClaims > 0 ? totalAmount / totalClaims : 0
  const heldClaims = recentClaims.filter(claim => claim.status === 'HELD').length
  const rejectedClaims = recentClaims.filter(claim => claim.status === 'REJECTED').length

  // Analyze billing patterns
  const billingAnalysis = analyzeBillingPatterns(recentClaims)
  
  // Analyze patient relationships
  const relationshipAnalysis = await analyzePatientRelationships(providerId)
  
  // Check for geographic anomalies
  const geographicAnalysis = analyzeGeographicPatterns(recentClaims)

  // Calculate overall risk score
  const riskScore = calculateProviderRiskScore({
    totalClaims,
    heldClaims,
    rejectedClaims,
    averageClaimAmount,
    billingAnalysis,
    relationshipAnalysis,
    geographicAnalysis
  })

  // Generate alerts
  const alerts = generateProviderAlerts({
    riskScore,
    totalClaims,
    heldClaims,
    rejectedClaims,
    billingAnalysis,
    relationshipAnalysis,
    geographicAnalysis
  })

  return {
    riskScore,
    metrics: {
      totalClaims,
      totalAmount,
      averageClaimAmount,
      heldClaims,
      rejectedClaims,
      holdRate: totalClaims > 0 ? heldClaims / totalClaims : 0,
      rejectionRate: totalClaims > 0 ? rejectedClaims / totalClaims : 0
    },
    billingAnalysis,
    relationshipAnalysis,
    geographicAnalysis,
    alerts,
    recommendation: getProviderRecommendation(riskScore)
  }
}

function analyzeBillingPatterns(claims: any[]) {
  if (claims.length === 0) {
    return {
      volumeAnomaly: false,
      amountAnomaly: false,
      codeFrequency: {},
      unusualCombinations: []
    }
  }

  // Check for unusual billing volume
  const dailyVolume = claims.reduce((acc, claim) => {
    const date = claim.createdAt.toISOString().split('T')[0]
    acc[date] = (acc[date] || 0) + 1
    return acc
  }, {})

  const avgDailyVolume = Object.values(dailyVolume).reduce((sum: number, count: any) => sum + count, 0) / Object.keys(dailyVolume).length
  const maxDailyVolume = Math.max(...Object.values(dailyVolume))
  const volumeAnomaly = maxDailyVolume > avgDailyVolume * 3

  // Check for unusual claim amounts
  const amounts = claims.map(claim => claim.totalAmount)
  const avgAmount = amounts.reduce((sum, amount) => sum + amount, 0) / amounts.length
  const maxAmount = Math.max(...amounts)
  const amountAnomaly = maxAmount > avgAmount * 5

  // Analyze procedure code frequency
  const codeFrequency = claims.reduce((acc, claim) => {
    claim.items.forEach((item: any) => {
      acc[item.procedureCode] = (acc[item.procedureCode] || 0) + 1
    })
    return acc
  }, {})

  // Check for unusual code combinations
  const unusualCombinations = findUnusualCodeCombinations(claims)

  return {
    volumeAnomaly,
    amountAnomaly,
    codeFrequency,
    unusualCombinations
  }
}

async function analyzePatientRelationships(providerId: string) {
  // Get provider-patient relationships
  const relationships = await db.providerPerson.findMany({
    where: { providerId },
    include: {
      person: true
    }
  })

  // Check for unusual patterns
  const totalPatients = relationships.length
  const repeatPatients = relationships.filter(rel => rel.interactionCount > 1).length
  const repeatRate = totalPatients > 0 ? repeatPatients / totalPatients : 0

  // Check for shared demographics
  const demographics = analyzePatientDemographics(relationships)

  return {
    totalPatients,
    repeatPatients,
    repeatRate,
    demographics,
    suspiciousPatterns: identifySuspiciousPatterns(relationships)
  }
}

function analyzeGeographicPatterns(claims: any[]) {
  if (claims.length === 0) {
    return {
      geographicSpread: 0,
      unusualDistances: [],
      timeTravelAnomalies: []
    }
  }

  // Analyze geographic spread of patients
  const patientAddresses = [...new Set(claims.map(claim => claim.person?.address).filter(Boolean))]
  const geographicSpread = patientAddresses.length

  // Check for unusual travel distances (simplified)
  const unusualDistances = []
  const timeTravelAnomalies = []

  // In a real implementation, this would use geocoding and distance calculations
  claims.forEach(claim => {
    if (claim.person?.address && claim.provider?.address) {
      // Simplified distance check
      if (Math.random() > 0.9) { // Simulate finding anomalies
        unusualDistances.push({
          claimId: claim.id,
          patientAddress: claim.person.address,
          providerAddress: claim.provider.address,
          distance: Math.random() * 100 + 50 // Random distance 50-150 km
        })
      }
    }
  })

  return {
    geographicSpread,
    unusualDistances,
    timeTravelAnomalies
  }
}

function calculateProviderRiskScore(metrics: any) {
  let score = 0

  // Hold rate contribution
  score += metrics.heldClaims / Math.max(metrics.totalClaims, 1) * 0.3

  // Rejection rate contribution
  score += metrics.rejectedClaims / Math.max(metrics.totalClaims, 1) * 0.2

  // Billing anomalies contribution
  if (metrics.billingAnalysis.volumeAnomaly) score += 0.2
  if (metrics.billingAnalysis.amountAnomaly) score += 0.15

  // Relationship anomalies contribution
  if (metrics.relationshipAnalysis.repeatRate > 0.8) score += 0.1
  if (metrics.relationshipAnalysis.suspiciousPatterns.length > 0) score += 0.15

  // Geographic anomalies contribution
  if (metrics.geographicAnalysis.unusualDistances.length > 0) score += 0.1

  return Math.min(score, 1.0)
}

function generateProviderAlerts(metrics: any) {
  const alerts = []

  if (metrics.riskScore > 0.8) {
    alerts.push({
      type: 'HIGH_RISK',
      severity: 'CRITICAL',
      message: 'Provider shows high-risk behavior patterns'
    })
  }

  if (metrics.heldClaims / Math.max(metrics.totalClaims, 1) > 0.3) {
    alerts.push({
      type: 'HIGH_HOLD_RATE',
      severity: 'HIGH',
      message: 'Unusually high claim hold rate detected'
    })
  }

  if (metrics.billingAnalysis.volumeAnomaly) {
    alerts.push({
      type: 'VOLUME_ANOMALY',
      severity: 'MEDIUM',
      message: 'Unusual billing volume pattern detected'
    })
  }

  if (metrics.geographicAnalysis.unusualDistances.length > 5) {
    alerts.push({
      type: 'GEOGRAPHIC_ANOMALY',
      severity: 'MEDIUM',
      message: 'Multiple unusual geographic patterns detected'
    })
  }

  return alerts
}

function getProviderRecommendation(riskScore: number) {
  if (riskScore > 0.8) {
    return 'IMMEDIATE_INVESTIGATION_REQUIRED'
  } else if (riskScore > 0.6) {
    return 'ENHANCED_MONITORING_RECOMMENDED'
  } else if (riskScore > 0.4) {
    return 'STANDARD_MONITORING'
  } else {
    return 'LOW_RISK_CONTINUE_MONITORING'
  }
}

function findUnusualCodeCombinations(claims: any[]) {
  // Simplified implementation - in reality, this would use statistical analysis
  const combinations = []
  
  claims.forEach(claim => {
    if (claim.items.length > 1 && Math.random() > 0.8) {
      combinations.push({
        claimId: claim.id,
        codes: claim.items.map((item: any) => item.procedureCode),
        reason: 'Unusual procedure code combination'
      })
    }
  })

  return combinations
}

function analyzePatientDemographics(relationships: any[]) {
  // Simplified demographic analysis
  const ageGroups = { '0-18': 0, '19-35': 0, '36-50': 0, '51-65': 0, '65+': 0 }
  
  relationships.forEach(rel => {
    if (rel.person?.dateOfBirth) {
      const age = calculateAge(rel.person.dateOfBirth)
      if (age < 18) ageGroups['0-18']++
      else if (age < 36) ageGroups['19-35']++
      else if (age < 51) ageGroups['36-50']++
      else if (age < 66) ageGroups['51-65']++
      else ageGroups['65+']++
    }
  })

  return ageGroups
}

function identifySuspiciousPatterns(relationships: any[]) {
  const patterns = []

  // Check for unusually high repeat rates
  const repeatPatients = relationships.filter(rel => rel.interactionCount > 10)
  if (repeatPatients.length > relationships.length * 0.3) {
    patterns.push({
      type: 'HIGH_REPEAT_RATE',
      description: 'Unusually high patient repeat rate'
    })
  }

  // Check for same-day interactions
  const sameDayInteractions = relationships.filter(rel => {
    const daysDiff = Math.abs(new Date(rel.lastInteraction).getTime() - new Date(rel.firstInteraction).getTime()) / (1000 * 60 * 60 * 24)
    return daysDiff < 1 && rel.interactionCount > 5
  })

  if (sameDayInteractions.length > 0) {
    patterns.push({
      type: 'SAME_DAY_PATTERN',
      description: 'Multiple same-day interactions detected'
    })
  }

  return patterns
}

function calculateAge(dateOfBirth: Date) {
  const today = new Date()
  const birthDate = new Date(dateOfBirth)
  let age = today.getFullYear() - birthDate.getFullYear()
  const monthDiff = today.getMonth() - birthDate.getMonth()
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--
  }
  
  return age
}