import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const country = searchParams.get('country') || 'UK'
    const days = parseInt(searchParams.get('days') || '30')

    const startDate = new Date()
    startDate.setDate(startDate.getDate() - days)

    // Get claims statistics
    const claimsStats = await getClaimsStats(country, startDate)
    
    // Get cases statistics
    const casesStats = await getCasesStats(country, startDate)
    
    // Get provider statistics
    const providerStats = await getProviderStats(country, startDate)
    
    // Get system performance metrics
    const systemMetrics = await getSystemMetrics()
    
    // Get recent cases
    const recentCases = await getRecentCases(country, 10)
    
    // Calculate overall risk score
    const overallRiskScore = calculateOverallRiskScore(claimsStats, casesStats, providerStats)

    const dashboard = {
      country,
      period: `${days} days`,
      stats: {
        totalClaims: claimsStats.total,
        heldClaims: claimsStats.held,
        approvedClaims: claimsStats.approved,
        rejectedClaims: claimsStats.rejected,
        fraudCases: casesStats.fraud,
        complianceCases: casesStats.compliance,
        auditCases: casesStats.audit,
        riskScore: overallRiskScore,
        savingsAmount: calculateSavingsAmount(claimsStats, casesStats)
      },
      charts: {
        claimsTrend: await getClaimsTrend(country, startDate),
        riskDistribution: await getRiskDistribution(country),
        providerPerformance: await getProviderPerformance(country, startDate),
        caseTypes: getCaseTypes(casesStats)
      },
      recentCases,
      systemMetrics,
      alerts: await getActiveAlerts(country)
    }

    return NextResponse.json(dashboard)

  } catch (error) {
    console.error('Error fetching dashboard data:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

async function getClaimsStats(country: string, startDate: Date) {
  const claims = await db.claim.findMany({
    where: {
      country,
      createdAt: { gte: startDate }
    }
  })

  const stats = {
    total: claims.length,
    held: claims.filter(c => c.status === 'HELD').length,
    approved: claims.filter(c => c.status === 'APPROVED').length,
    rejected: claims.filter(c => c.status === 'REJECTED').length,
    pending: claims.filter(c => c.status === 'PENDING').length,
    investigating: claims.filter(c => c.status === 'INVESTIGATING').length,
    totalAmount: claims.reduce((sum, claim) => sum + claim.totalAmount, 0)
  }

  return stats
}

async function getCasesStats(country: string, startDate: Date) {
  const cases = await db.case.findMany({
    where: {
      country,
      createdAt: { gte: startDate }
    }
  })

  const stats = {
    total: cases.length,
    fraud: cases.filter(c => c.type === 'FRAUD').length,
    compliance: cases.filter(c => c.type === 'COMPLIANCE').length,
    audit: cases.filter(c => c.type === 'AUDIT').length,
    investigation: cases.filter(c => c.type === 'INVESTIGATION').length,
    open: cases.filter(c => c.status === 'OPEN').length,
    inProgress: cases.filter(c => c.status === 'IN_PROGRESS').length,
    resolved: cases.filter(c => c.status === 'RESOLVED').length,
    closed: cases.filter(c => c.status === 'CLOSED').length,
    highPriority: cases.filter(c => c.priority === 'HIGH').length,
    mediumPriority: cases.filter(c => c.priority === 'MEDIUM').length,
    lowPriority: cases.filter(c => c.priority === 'LOW').length
  }

  return stats
}

async function getProviderStats(country: string, startDate: Date) {
  const providers = await db.provider.findMany({
    where: { country },
    include: {
      claims: {
        where: { createdAt: { gte: startDate } }
      }
    }
  })

  const activeProviders = providers.filter(p => p.isActive).length
  const totalClaims = providers.reduce((sum, p) => sum + p.claims.length, 0)
  const avgClaimsPerProvider = activeProviders > 0 ? totalClaims / activeProviders : 0

  // Simulate provider risk analysis
  const highRiskProviders = Math.floor(providers.length * 0.05) // 5% high risk
  const mediumRiskProviders = Math.floor(providers.length * 0.15) // 15% medium risk

  return {
    total: providers.length,
    active: activeProviders,
    inactive: providers.length - activeProviders,
    highRisk: highRiskProviders,
    mediumRisk: mediumRiskProviders,
    lowRisk: providers.length - highRiskProviders - mediumRiskProviders,
    avgClaimsPerProvider,
    totalClaims
  }
}

async function getSystemMetrics() {
  // Simulate system performance metrics
  return {
    claimsProcessingLatency: {
      p50: 250,
      p95: 420,
      p99: 850
    },
    mlModelAccuracy: {
      tabTransformer: 0.942,
      xgboost: 0.938,
      gnn: 0.891
    },
    falsePositiveRate: 0.021,
    systemUptime: 0.998,
    activeAgents: 8,
    totalAgents: 8
  }
}

async function getRecentCases(country: string, limit: number) {
  const cases = await db.case.findMany({
    where: { country },
    include: {
      person: { select: { firstName: true, lastName: true } },
      provider: { select: { firstName: true, lastName: true } },
      claim: { select: { claimNumber: true, totalAmount: true } }
    },
    orderBy: { createdAt: 'desc' },
    take: limit
  })

  return cases.map(case_ => ({
    id: case_.id,
    caseNumber: case_.caseNumber,
    type: case_.type,
    status: case_.status,
    priority: case_.priority,
    riskScore: case_.riskScore,
    createdAt: case_.createdAt,
    person: case_.person ? `${case_.person.firstName} ${case_.person.lastName}` : null,
    provider: case_.provider ? `${case_.provider.firstName} ${case_.provider.lastName}` : null,
    claim: case_.claim,
    description: case_.description
  }))
}

function calculateOverallRiskScore(claimsStats: any, casesStats: any, providerStats: any) {
  let riskScore = 0

  // Claims risk contribution (40%)
  const claimsRiskScore = claimsStats.total > 0 
    ? (claimsStats.held + claimsStats.rejected) / claimsStats.total 
    : 0
  riskScore += claimsRiskScore * 0.4

  // Cases risk contribution (35%)
  const casesRiskScore = casesStats.total > 0
    ? (casesStats.fraud + casesStats.investigation) / casesStats.total
    : 0
  riskScore += casesRiskScore * 0.35

  // Provider risk contribution (25%)
  const providerRiskScore = providerStats.total > 0
    ? (providerStats.highRisk + providerStats.mediumRisk) / providerStats.total
    : 0
  riskScore += providerRiskScore * 0.25

  return Math.min(riskScore, 1.0)
}

function calculateSavingsAmount(claimsStats: any, casesStats: any) {
  // Estimate savings based on held claims and resolved fraud cases
  const avgClaimAmount = claimsStats.total > 0 ? claimsStats.totalAmount / claimsStats.total : 1000
  const heldClaimsValue = claimsStats.held * avgClaimAmount * 0.7 // 70% of held claims result in savings
  const fraudCaseValue = casesStats.resolved * avgClaimAmount * 2 // Fraud cases typically worth 2x average claim
  
  return Math.floor(heldClaimsValue + fraudCaseValue)
}

async function getClaimsTrend(country: string, startDate: Date) {
  // Generate daily trend data for the last 30 days
  const trend = []
  const currentDate = new Date(startDate)
  
  while (currentDate <= new Date()) {
    const dateStr = currentDate.toISOString().split('T')[0]
    
    // Simulate daily claims data
    const totalClaims = Math.floor(Math.random() * 100) + 50
    const heldClaims = Math.floor(totalClaims * (Math.random() * 0.15 + 0.05)) // 5-20% held
    const approvedClaims = totalClaims - heldClaims
    
    trend.push({
      date: dateStr,
      total: totalClaims,
      held: heldClaims,
      approved: approvedClaims,
      riskScore: Math.random() * 0.4 + 0.3 // 0.3-0.7 risk score
    })
    
    currentDate.setDate(currentDate.getDate() + 1)
  }
  
  return trend
}

async function getRiskDistribution(country: string) {
  // Simulate risk distribution data
  return {
    low: 65,    // 65% low risk
    medium: 25, // 25% medium risk
    high: 8,    // 8% high risk
    critical: 2 // 2% critical risk
  }
}

async function getProviderPerformance(country: string, startDate: Date) {
  // Simulate provider performance data
  const providers = []
  
  for (let i = 0; i < 10; i++) {
    providers.push({
      providerId: `PROV-${String(i + 1).padStart(3, '0')}`,
      name: `Dr. ${['Smith', 'Johnson', 'Williams', 'Brown', 'Jones'][i % 5]}`,
      specialty: ['General Practice', 'Dental', 'Pharmacy', 'Specialist'][i % 4],
      claimsCount: Math.floor(Math.random() * 200) + 50,
      riskScore: Math.random() * 0.8 + 0.1,
      performance: ['Excellent', 'Good', 'Average', 'Needs Review'][Math.floor(Math.random() * 4)]
    })
  }
  
  return providers.sort((a, b) => b.claimsCount - a.claimsCount)
}

function getCaseTypes(casesStats: any) {
  return [
    { type: 'Fraud', count: casesStats.fraud, color: '#ef4444' },
    { type: 'Compliance', count: casesStats.compliance, color: '#f59e0b' },
    { type: 'Audit', count: casesStats.audit, color: '#3b82f6' },
    { type: 'Investigation', count: casesStats.investigation, color: '#8b5cf6' }
  ]
}

async function getActiveAlerts(country: string) {
  // Simulate active alerts
  const alerts = []
  
  // Random system alerts
  if (Math.random() > 0.7) {
    alerts.push({
      id: 'alert-1',
      type: 'SYSTEM',
      severity: 'WARNING',
      title: 'High Claim Volume Detected',
      message: 'Claim volume is 25% above normal for this time period',
      timestamp: new Date().toISOString(),
      acknowledged: false
    })
  }
  
  if (Math.random() > 0.8) {
    alerts.push({
      id: 'alert-2',
      type: 'FRAUD',
      severity: 'CRITICAL',
      title: 'Suspicious Provider Activity',
      message: 'Provider PROV-015 showing unusual billing patterns',
      timestamp: new Date(Date.now() - 3600000).toISOString(), // 1 hour ago
      acknowledged: false
    })
  }
  
  if (Math.random() > 0.9) {
    alerts.push({
      id: 'alert-3',
      type: 'PERFORMANCE',
      severity: 'INFO',
      title: 'ML Model Performance Update',
      message: 'TabTransformer model accuracy improved to 94.5%',
      timestamp: new Date(Date.now() - 7200000).toISOString(), // 2 hours ago
      acknowledged: true
    })
  }
  
  return alerts
}