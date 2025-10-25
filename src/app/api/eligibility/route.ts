import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function POST(request: NextRequest) {
  try {
    const eligibilityData = await request.json()
    
    // Validate required fields
    const requiredFields = ['firstName', 'lastName', 'dateOfBirth', 'country']
    for (const field of requiredFields) {
      if (!eligibilityData[field]) {
        return NextResponse.json(
          { error: `Missing required field: ${field}` },
          { status: 400 }
        )
      }
    }

    // Check for existing person
    let person = await findExistingPerson(eligibilityData)
    
    if (!person) {
      // Create new person
      person = await db.person.create({
        data: {
          nationalId: eligibilityData.nationalId,
          firstName: eligibilityData.firstName,
          lastName: eligibilityData.lastName,
          dateOfBirth: new Date(eligibilityData.dateOfBirth),
          gender: eligibilityData.gender,
          address: eligibilityData.address,
          phone: eligibilityData.phone,
          email: eligibilityData.email,
          country: eligibilityData.country
        }
      })
    }

    // Check eligibility based on country-specific rules
    const eligibilityResult = await checkEligibility(person, eligibilityData)
    
    // Log the eligibility check
    await db.auditLog.create({
      data: {
        entityType: 'PERSON',
        entityId: person.id,
        action: 'ELIGIBILITY_CHECK',
        newValues: JSON.stringify(eligibilityResult),
        ipAddress: request.headers.get('x-forwarded-for') || 'unknown',
        userAgent: request.headers.get('user-agent') || 'unknown'
      }
    })

    return NextResponse.json({
      success: true,
      person: {
        id: person.id,
        nationalId: person.nationalId,
        firstName: person.firstName,
        lastName: person.lastName,
        dateOfBirth: person.dateOfBirth,
        country: person.country
      },
      eligibility: eligibilityResult
    })

  } catch (error) {
    console.error('Error checking eligibility:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const nationalId = searchParams.get('nationalId')
    const country = searchParams.get('country')
    const limit = parseInt(searchParams.get('limit') || '50')

    const where: any = {}
    if (nationalId) where.nationalId = nationalId
    if (country) where.country = country

    const persons = await db.person.findMany({
      where,
      include: {
        claims: {
          take: 5,
          orderBy: { createdAt: 'desc' }
        },
        scripts: {
          take: 5,
          orderBy: { createdAt: 'desc' }
        }
      },
      take: limit,
      orderBy: { createdAt: 'desc' }
    })

    return NextResponse.json({ persons })

  } catch (error) {
    console.error('Error fetching persons:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

async function findExistingPerson(data: any) {
  // Try to find by national ID first
  if (data.nationalId) {
    const person = await db.person.findFirst({
      where: {
        nationalId: data.nationalId,
        country: data.country
      }
    })
    if (person) return person
  }

  // Try to find by name and date of birth
  return await db.person.findFirst({
    where: {
      firstName: data.firstName,
      lastName: data.lastName,
      dateOfBirth: new Date(data.dateOfBirth),
      country: data.country
    }
  })
}

async function checkEligibility(person: any, requestData: any) {
  const country = person.country
  
  // Country-specific eligibility rules
  switch (country) {
    case 'UK':
      return checkUKEligibility(person, requestData)
    case 'UAE':
      return checkUAEEligibility(person, requestData)
    case 'ZA':
      return checkSouthAfricaEligibility(person, requestData)
    case 'IN':
      return checkIndiaEligibility(person, requestData)
    case 'CA':
    case 'AU':
      return checkCommonwealthEligibility(person, requestData)
    default:
      return {
        eligible: false,
        reason: 'Country not supported',
        exemptions: []
      }
  }
}

function checkUKEligibility(person: any, requestData: any) {
  const age = calculateAge(person.dateOfBirth)
  const exemptions = []
  let eligible = true

  // Check age-based eligibility
  if (age < 16 || age > 65) {
    exemptions.push('Age-based exemption')
  }

  // Check for specific exemptions
  if (requestData.exemptions) {
    exemptions.push(...requestData.exemptions)
  }

  // Check residency status
  if (!requestData.isResident) {
    eligible = false
  }

  return {
    eligible,
    exemptions,
    coverageType: determineCoverageType(age, exemptions),
    maxClaimAmount: getMaxClaimAmount(age, exemptions)
  }
}

function checkUAEEligibility(person: any, requestData: any) {
  const exemptions = []
  let eligible = true

  // UAE-specific checks
  if (!requestData.visaStatus || requestData.visaStatus === 'EXPIRED') {
    eligible = false
  }

  if (requestData.emiratesId) {
    exemptions.push('Emirates ID holder')
  }

  return {
    eligible,
    exemptions,
    coverageType: 'PRIVATE',
    maxClaimAmount: 50000
  }
}

function checkSouthAfricaEligibility(person: any, requestData: any) {
  const exemptions = []
  let eligible = true

  // South Africa-specific checks
  if (!requestData.idDocument) {
    eligible = false
  }

  if (requestData.medicalAid) {
    exemptions.push('Medical Aid member')
  }

  return {
    eligible,
    exemptions,
    coverageType: requestData.medicalAid ? 'PRIVATE' : 'PUBLIC',
    maxClaimAmount: requestData.medicalAid ? 100000 : 25000
  }
}

function checkIndiaEligibility(person: any, requestData: any) {
  const exemptions = []
  let eligible = true

  // India-specific checks
  if (!requestData.aadhaarNumber) {
    eligible = false
  }

  if (requestData.pmjayBeneficiary) {
    exemptions.push('PM-JAY beneficiary')
  }

  return {
    eligible,
    exemptions,
    coverageType: requestData.pmjayBeneficiary ? 'GOVERNMENT' : 'PRIVATE',
    maxClaimAmount: requestData.pmjayBeneficiary ? 500000 : 100000
  }
}

function checkCommonwealthEligibility(person: any, requestData: any) {
  const exemptions = []
  let eligible = true

  // Canada/Australia common checks
  if (!requestData.healthCardNumber) {
    eligible = false
  }

  return {
    eligible,
    exemptions,
    coverageType: 'PUBLIC',
    maxClaimAmount: 75000
  }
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

function determineCoverageType(age: number, exemptions: string[]) {
  if (exemptions.includes('Age-based exemption')) {
    return 'FULL_COVERAGE'
  }
  if (age < 18 || age > 60) {
    return 'ENHANCED_COVERAGE'
  }
  return 'STANDARD_COVERAGE'
}

function getMaxClaimAmount(age: number, exemptions: string[]) {
  const baseAmount = 25000
  
  if (exemptions.includes('Age-based exemption')) {
    return baseAmount * 2
  }
  
  if (age < 18 || age > 60) {
    return baseAmount * 1.5
  }
  
  return baseAmount
}