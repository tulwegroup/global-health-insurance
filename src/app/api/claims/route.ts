import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function POST(request: NextRequest) {
  try {
    const claimData = await request.json()
    
    // Validate required fields
    const requiredFields = ['personId', 'providerId', 'totalAmount', 'country']
    for (const field of requiredFields) {
      if (!claimData[field]) {
        return NextResponse.json(
          { error: `Missing required field: ${field}` },
          { status: 400 }
        )
      }
    }

    // Create claim with items
    const claim = await db.claim.create({
      data: {
        claimNumber: claimData.claimNumber || `CLAIM-${Date.now()}`,
        personId: claimData.personId,
        providerId: claimData.providerId,
        facilityId: claimData.facilityId,
        submissionDate: new Date(claimData.submissionDate),
        serviceDate: new Date(claimData.serviceDate),
        totalAmount: claimData.totalAmount,
        country: claimData.country,
        lineOfBusiness: claimData.lineOfBusiness,
        status: 'PENDING',
        items: {
          create: claimData.items || []
        }
      },
      include: {
        items: true,
        person: true,
        provider: true,
        facility: true
      }
    })

    // Trigger fraud detection scoring
    const scoringResult = await scoreClaim(claim.id, claim.country)
    
    // Update claim status based on scoring
    let finalStatus = 'PENDING'
    if (scoringResult.riskScore > 0.8) {
      finalStatus = 'HELD'
    } else if (scoringResult.riskScore < 0.3) {
      finalStatus = 'APPROVED'
    }

    await db.claim.update({
      where: { id: claim.id },
      data: { status: finalStatus }
    })

    // Create case if high risk
    if (scoringResult.riskScore > 0.8) {
      await db.case.create({
        data: {
          caseNumber: `FRAUD-${Date.now()}`,
          claimId: claim.id,
          personId: claim.personId,
          providerId: claim.providerId,
          type: 'FRAUD',
          status: 'OPEN',
          priority: scoringResult.riskScore > 0.9 ? 'HIGH' : 'MEDIUM',
          riskScore: scoringResult.riskScore,
          country: claim.country,
          description: `High risk claim detected with score ${scoringResult.riskScore.toFixed(2)}`
        }
      })
    }

    return NextResponse.json({
      success: true,
      claim: {
        ...claim,
        status: finalStatus,
        riskScore: scoringResult.riskScore,
        explanations: scoringResult.explanations
      }
    })

  } catch (error) {
    console.error('Error processing claim:', error)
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
    const status = searchParams.get('status')
    const limit = parseInt(searchParams.get('limit') || '50')
    const offset = parseInt(searchParams.get('offset') || '0')

    const where: any = {}
    if (country) where.country = country
    if (status) where.status = status

    const claims = await db.claim.findMany({
      where,
      include: {
        items: true,
        person: true,
        provider: true,
        facility: true,
        cases: true
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset
    })

    const total = await db.claim.count({ where })

    return NextResponse.json({
      claims,
      pagination: {
        total,
        limit,
        offset,
        hasMore: offset + limit < total
      }
    })

  } catch (error) {
    console.error('Error fetching claims:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

async function scoreClaim(claimId: string, country: string) {
  // Simulate ML scoring - in real implementation, this would call the ML service
  const baseScore = Math.random() * 0.6 + 0.2 // Random score between 0.2-0.8
  
  // Apply country-specific rules
  let countryAdjustment = 0
  if (country === 'UK') {
    // UK-specific risk factors
    countryAdjustment = Math.random() * 0.1
  }

  const finalScore = Math.min(baseScore + countryAdjustment, 0.95)
  
  // Generate explanations
  const explanations = []
  if (finalScore > 0.7) {
    explanations.push('High claim amount relative to historical average')
    explanations.push('Unusual procedure code combination')
    explanations.push('Geographic distance anomaly detected')
  }

  return {
    riskScore: finalScore,
    explanations
  }
}