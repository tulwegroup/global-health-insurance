import { db } from '@/lib/db'

async function seedDatabase() {
  try {
    console.log('Seeding database with sample data...')

    // Create sample persons
    const persons = await Promise.all([
      db.person.create({
        data: {
          nationalId: 'UK-123456789',
          firstName: 'John',
          lastName: 'Smith',
          dateOfBirth: new Date('1980-05-15'),
          gender: 'M',
          address: '123 London St, London, UK',
          phone: '+44-20-1234-5678',
          email: 'john.smith@email.com',
          country: 'UK'
        }
      }),
      db.person.create({
        data: {
          nationalId: 'UK-987654321',
          firstName: 'Jane',
          lastName: 'Doe',
          dateOfBirth: new Date('1975-08-22'),
          gender: 'F',
          address: '456 Manchester Ave, Manchester, UK',
          phone: '+44-161-234-5678',
          email: 'jane.doe@email.com',
          country: 'UK'
        }
      }),
      db.person.create({
        data: {
          nationalId: 'UK-456789123',
          firstName: 'Robert',
          lastName: 'Johnson',
          dateOfBirth: new Date('1990-03-10'),
          gender: 'M',
          address: '789 Birmingham Rd, Birmingham, UK',
          phone: '+44-121-345-6789',
          email: 'robert.johnson@email.com',
          country: 'UK'
        }
      })
    ])

    // Create sample facilities
    const facilities = await Promise.all([
      db.facility.create({
        data: {
          facilityId: 'FAC-001',
          name: 'London General Hospital',
          type: 'Hospital',
          address: '100 Hospital Way, London, UK',
          phone: '+44-20-9999-0001',
          country: 'UK',
          isActive: true
        }
      }),
      db.facility.create({
        data: {
          facilityId: 'FAC-002',
          name: 'Manchester Dental Clinic',
          type: 'Clinic',
          address: '200 Dental St, Manchester, UK',
          phone: '+44-161-9999-0002',
          country: 'UK',
          isActive: true
        }
      }),
      db.facility.create({
        data: {
          facilityId: 'FAC-003',
          name: 'Birmingham Pharmacy',
          type: 'Pharmacy',
          address: '300 Medicine Ave, Birmingham, UK',
          phone: '+44-121-9999-0003',
          country: 'UK',
          isActive: true
        }
      })
    ])

    // Create sample providers
    const providers = await Promise.all([
      db.provider.create({
        data: {
          providerId: 'PROV-001',
          npiNumber: 'NPI-1234567890',
          firstName: 'Dr. Sarah',
          lastName: 'Williams',
          specialty: 'General Practice',
          facilityId: facilities[0].id,
          address: '101 Medical Center, London, UK',
          phone: '+44-20-8888-0001',
          email: 'sarah.williams@hospital.uk',
          country: 'UK',
          isActive: true
        }
      }),
      db.provider.create({
        data: {
          providerId: 'PROV-002',
          npiNumber: 'NPI-0987654321',
          firstName: 'Dr. Michael',
          lastName: 'Brown',
          specialty: 'Dentistry',
          facilityId: facilities[1].id,
          address: '201 Dental Center, Manchester, UK',
          phone: '+44-161-8888-0002',
          email: 'michael.brown@dental.uk',
          country: 'UK',
          isActive: true
        }
      }),
      db.provider.create({
        data: {
          providerId: 'PROV-003',
          npiNumber: 'NPI-5678901234',
          firstName: 'Dr. Emily',
          lastName: 'Davis',
          specialty: 'Pharmacy',
          facilityId: facilities[2].id,
          address: '301 Pharmacy Center, Birmingham, UK',
          phone: '+44-121-8888-0003',
          email: 'emily.davis@pharmacy.uk',
          country: 'UK',
          isActive: true
        }
      })
    ])

    // Create sample claims
    const claims = await Promise.all([
      db.claim.create({
        data: {
          claimNumber: 'CLAIM-2024-001',
          personId: persons[0].id,
          providerId: providers[0].id,
          facilityId: facilities[0].id,
          submissionDate: new Date('2024-01-15'),
          serviceDate: new Date('2024-01-14'),
          totalAmount: 250.00,
          status: 'APPROVED',
          country: 'UK',
          lineOfBusiness: 'Medical',
          items: {
            create: [
              {
                procedureCode: 'GP-CONSULT',
                description: 'General Practice Consultation',
                quantity: 1,
                unitPrice: 150.00,
                totalPrice: 150.00,
                diagnosisCodes: '["Z00.0"]'
              },
              {
                procedureCode: 'LAB-BLOOD',
                description: 'Blood Test',
                quantity: 1,
                unitPrice: 100.00,
                totalPrice: 100.00,
                diagnosisCodes: '["Z00.0"]'
              }
            ]
          }
        }
      }),
      db.claim.create({
        data: {
          claimNumber: 'CLAIM-2024-002',
          personId: persons[1].id,
          providerId: providers[1].id,
          facilityId: facilities[1].id,
          submissionDate: new Date('2024-01-16'),
          serviceDate: new Date('2024-01-15'),
          totalAmount: 180.00,
          status: 'HELD',
          country: 'UK',
          lineOfBusiness: 'Dental',
          items: {
            create: [
              {
                procedureCode: 'DENTAL-CHECKUP',
                description: 'Dental Checkup',
                quantity: 1,
                unitPrice: 80.00,
                totalPrice: 80.00,
                diagnosisCodes: '["Z01.2"]'
              },
              {
                procedureCode: 'SCALE_POLISH',
                description: 'Scale and Polish',
                quantity: 1,
                unitPrice: 100.00,
                totalPrice: 100.00,
                diagnosisCodes: '["Z01.2"]'
              }
            ]
          }
        }
      }),
      db.claim.create({
        data: {
          claimNumber: 'CLAIM-2024-003',
          personId: persons[2].id,
          providerId: providers[2].id,
          facilityId: facilities[2].id,
          submissionDate: new Date('2024-01-17'),
          serviceDate: new Date('2024-01-16'),
          totalAmount: 85.50,
          status: 'APPROVED',
          country: 'UK',
          lineOfBusiness: 'Pharmacy',
          items: {
            create: [
              {
                procedureCode: 'MED-ANTIBIOTIC',
                description: 'Antibiotic Medication',
                quantity: 1,
                unitPrice: 85.50,
                totalPrice: 85.50,
                diagnosisCodes: '["J06.9"]'
              }
            ]
          }
        }
      })
    ])

    // Create sample scripts
    await Promise.all([
      db.script.create({
        data: {
          scriptNumber: 'SCRIPT-2024-001',
          personId: persons[0].id,
          providerId: providers[0].id,
          facilityId: facilities[0].id,
          prescriptionDate: new Date('2024-01-14'),
          medicationCode: 'MED-001',
          medicationName: 'Amoxicillin 500mg',
          quantity: 21,
          daysSupply: 7,
          refills: 0,
          isControlled: false,
          status: 'ACTIVE',
          country: 'UK'
        }
      }),
      db.script.create({
        data: {
          scriptNumber: 'SCRIPT-2024-002',
          personId: persons[1].id,
          providerId: providers[1].id,
          facilityId: facilities[1].id,
          prescriptionDate: new Date('2024-01-15'),
          medicationCode: 'MED-002',
          medicationName: 'Ibuprofen 400mg',
          quantity: 30,
          daysSupply: 15,
          refills: 1,
          isControlled: false,
          status: 'ACTIVE',
          country: 'UK'
        }
      })
    ])

    // Create sample cases
    await Promise.all([
      db.case.create({
        data: {
          caseNumber: 'UK-FRAUD-2024-001',
          claimId: claims[1].id,
          personId: persons[1].id,
          providerId: providers[1].id,
          type: 'FRAUD',
          status: 'OPEN',
          priority: 'HIGH',
          riskScore: 0.92,
          country: 'UK',
          description: 'High risk dental claim with unusual billing patterns detected'
        }
      }),
      db.case.create({
        data: {
          caseNumber: 'UK-COMPLIANCE-2024-002',
          personId: persons[0].id,
          providerId: providers[0].id,
          type: 'COMPLIANCE',
          status: 'IN_PROGRESS',
          priority: 'MEDIUM',
          riskScore: 0.68,
          country: 'UK',
          description: 'Compliance review for documentation requirements'
        }
      }),
      db.case.create({
        data: {
          caseNumber: 'UK-AUDIT-2024-003',
          claimId: claims[0].id,
          personId: persons[0].id,
          providerId: providers[0].id,
          type: 'AUDIT',
          status: 'RESOLVED',
          priority: 'LOW',
          riskScore: 0.45,
          country: 'UK',
          description: 'Routine audit completed - no issues found',
          resolvedAt: new Date('2024-01-18')
        }
      })
    ])

    // Create sample provider-person relationships
    await Promise.all([
      db.providerPerson.create({
        data: {
          providerId: providers[0].id,
          personId: persons[0].id,
          relationshipType: 'PATIENT',
          firstInteraction: new Date('2024-01-14'),
          lastInteraction: new Date('2024-01-14'),
          interactionCount: 1
        }
      }),
      db.providerPerson.create({
        data: {
          providerId: providers[1].id,
          personId: persons[1].id,
          relationshipType: 'PATIENT',
          firstInteraction: new Date('2024-01-15'),
          lastInteraction: new Date('2024-01-15'),
          interactionCount: 1
        }
      }),
      db.providerPerson.create({
        data: {
          providerId: providers[2].id,
          personId: persons[2].id,
          relationshipType: 'PATIENT',
          firstInteraction: new Date('2024-01-16'),
          lastInteraction: new Date('2024-01-16'),
          interactionCount: 1
        }
      })
    ])

    // Create sample rules in database
    await Promise.all([
      db.rule.create({
        data: {
          ruleId: 'UK.DENTAL.UNBUNDLE.001',
          country: 'UK',
          lineOfBusiness: 'Dental',
          name: 'Dental Service Unbundling Detection',
          description: 'Detects when providers bundle separate dental services into individual claims to maximize reimbursement',
          conditions: JSON.stringify({
            type: 'unbundling_detection',
            thresholds: {
              frequency_percentile: 95,
              days: 30,
              amount_multiplier: 1.5,
              travel_threshold: 100
            }
          }),
          actions: JSON.stringify({
            action: 'HOLD_PREPAY',
            reason: 'Unbundling & improbable travel pattern',
            priority: 'HIGH'
          }),
          isActive: true,
          priority: 100
        }
      }),
      db.rule.create({
        data: {
          ruleId: 'UK.PHARMACY.DUPLICATE.001',
          country: 'UK',
          lineOfBusiness: 'Pharmacy',
          name: 'Duplicate Prescription Detection',
          description: 'Identifies duplicate prescriptions for the same medication within a short time period',
          conditions: JSON.stringify({
            type: 'duplicate_prescription',
            thresholds: {
              days: 7,
              pharmacy_count: 3,
              period_days: 30
            }
          }),
          actions: JSON.stringify({
            action: 'HOLD_PREPAY',
            reason: 'Duplicate prescription pattern detected',
            priority: 'MEDIUM'
          }),
          isActive: true,
          priority: 80
        }
      })
    ])

    // Create sample features
    await Promise.all([
      db.feature.create({
        data: {
          entityType: 'CLAIM',
          entityId: claims[0].id,
          featureName: 'claim_amount_zscore',
          featureValue: 0.5,
          featureType: 'NUMERICAL'
        }
      }),
      db.feature.create({
        data: {
          entityType: 'CLAIM',
          entityId: claims[1].id,
          featureName: 'claim_amount_zscore',
          featureValue: 2.1,
          featureType: 'NUMERICAL'
        }
      }),
      db.feature.create({
        data: {
          entityType: 'PROVIDER',
          entityId: providers[0].id,
          featureName: 'daily_volume_z',
          featureValue: 0.3,
          featureType: 'NUMERICAL'
        }
      }),
      db.feature.create({
        data: {
          entityType: 'PROVIDER',
          entityId: providers[1].id,
          featureName: 'daily_volume_z',
          featureValue: 1.8,
          featureType: 'NUMERICAL'
        }
      })
    ])

    // Create sample models
    await Promise.all([
      db.model.create({
        data: {
          name: 'tabtransformer_v1',
          version: '1.0.0',
          type: 'TABTRANSFORMER',
          country: 'UK',
          lineOfBusiness: 'General',
          isActive: true,
          performance: JSON.stringify({
            accuracy: 0.942,
            precision: 0.938,
            recall: 0.945,
            f1_score: 0.941
          }),
          modelPath: '/models/tabtransformer_v1.pkl'
        }
      }),
      db.model.create({
        data: {
          name: 'xgboost_v1',
          version: '1.0.0',
          type: 'XGBOOST',
          country: 'UK',
          lineOfBusiness: 'General',
          isActive: true,
          performance: JSON.stringify({
            accuracy: 0.938,
            precision: 0.935,
            recall: 0.941,
            f1_score: 0.938
          }),
          modelPath: '/models/xgboost_v1.pkl'
        }
      }),
      db.model.create({
        data: {
          name: 'gnn_ring_detector',
          version: '1.0.0',
          type: 'GNN',
          country: 'UK',
          lineOfBusiness: 'General',
          isActive: true,
          performance: JSON.stringify({
            accuracy: 0.891,
            precision: 0.887,
            recall: 0.895,
            f1_score: 0.891
          }),
          modelPath: '/models/gnn_ring_detector.pkl'
        }
      })
    ])

    console.log('Database seeded successfully!')
    console.log(`Created ${persons.length} persons`)
    console.log(`Created ${facilities.length} facilities`)
    console.log(`Created ${providers.length} providers`)
    console.log(`Created ${claims.length} claims`)
    console.log(`Created 2 scripts`)
    console.log(`Created 3 cases`)
    console.log(`Created 3 provider-person relationships`)
    console.log(`Created 2 rules`)
    console.log(`Created 4 features`)
    console.log(`Created 3 models`)

  } catch (error) {
    console.error('Error seeding database:', error)
    throw error
  }
}

// Run the seeding function
seedDatabase()
  .then(() => {
    console.log('Seeding completed successfully')
    process.exit(0)
  })
  .catch((error) => {
    console.error('Seeding failed:', error)
    process.exit(1)
  })