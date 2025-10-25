#!/usr/bin/env node

/**
 * Health Integrity Shield Demo Script
 * 
 * This script demonstrates the core functionality of the Health Integrity Shield system
 * by creating sample claims, checking eligibility, and running fraud detection.
 */

const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

async function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function makeRequest(endpoint, method = 'GET', data = null) {
  const url = `http://localhost:3000/api${endpoint}`;
  const options = {
    method,
    headers: {
      'Content-Type': 'application/json',
    }
  };

  if (data) {
    options.body = JSON.stringify(data);
  }

  try {
    const response = await fetch(url, options);
    const result = await response.json();
    return { success: response.ok, data: result };
  } catch (error) {
    console.error(`❌ Error making request to ${endpoint}:`, error.message);
    return { success: false, error: error.message };
  }
}

async function demoEligibilityCheck() {
  console.log('\n🔍 Demo: Eligibility & Identity Check');
  console.log('=====================================');
  
  const eligibilityData = {
    firstName: 'Alice',
    lastName: 'Thompson',
    dateOfBirth: '1985-03-15',
    nationalId: 'UK-555666777',
    country: 'UK',
    address: '123 Oxford Street, London, UK',
    phone: '+44-20-5555-0123',
    email: 'alice.thompson@email.com',
    isResident: true
  };

  console.log('📋 Checking eligibility for Alice Thompson...');
  const result = await makeRequest('/eligibility', 'POST', eligibilityData);
  
  if (result.success) {
    console.log('✅ Eligibility check completed:');
    console.log(`   Person ID: ${result.data.person.id}`);
    console.log(`   Eligible: ${result.data.eligibility.eligible}`);
    console.log(`   Coverage Type: ${result.data.eligibility.coverageType}`);
    console.log(`   Max Claim Amount: $${result.data.eligibility.maxClaimAmount.toLocaleString()}`);
    if (result.data.eligibility.exemptions.length > 0) {
      console.log(`   Exemptions: ${result.data.eligibility.exemptions.join(', ')}`);
    }
  } else {
    console.log('❌ Eligibility check failed:', result.error);
  }
  
  await sleep(1000);
  return result.success ? result.data.person.id : null;
}

async function demoProviderAnalysis() {
  console.log('\n🏥 Demo: Provider Conduct Analysis');
  console.log('===================================');
  
  const providerData = {
    firstName: 'Dr. Richard',
    lastName: 'Harrington',
    specialty: 'Cardiology',
    providerId: 'PROV-DEMO-001',
    npiNumber: 'NPI-DEMO-001',
    country: 'UK',
    address: '456 Medical Center, London, UK',
    phone: '+44-20-6666-0456',
    email: 'r.harrington@medical.uk'
  };

  console.log('📊 Analyzing provider conduct for Dr. Harrington...');
  const result = await makeRequest('/providers', 'POST', providerData);
  
  if (result.success) {
    console.log('✅ Provider analysis completed:');
    console.log(`   Provider ID: ${result.data.provider.id}`);
    console.log(`   Risk Score: ${(result.data.conductAnalysis.riskScore * 100).toFixed(1)}%`);
    console.log(`   Total Claims: ${result.data.conductAnalysis.metrics.totalClaims}`);
    console.log(`   Hold Rate: ${(result.data.conductAnalysis.metrics.holdRate * 100).toFixed(1)}%`);
    console.log(`   Recommendation: ${result.data.conductAnalysis.recommendation}`);
    
    if (result.data.conductAnalysis.alerts.length > 0) {
      console.log('   🚨 Alerts:');
      result.data.conductAnalysis.alerts.forEach(alert => {
        console.log(`      - ${alert.type}: ${alert.message}`);
      });
    }
  } else {
    console.log('❌ Provider analysis failed:', result.error);
  }
  
  await sleep(1000);
  return result.success ? result.data.provider.id : null;
}

async function demoClaimSubmission(personId, providerId) {
  console.log('\n📄 Demo: Claim Submission & Scoring');
  console.log('===================================');
  
  const claimData = {
    personId,
    providerId,
    totalAmount: 1250.00,
    submissionDate: '2024-01-20',
    serviceDate: '2024-01-19',
    country: 'UK',
    lineOfBusiness: 'Medical',
    items: [
      {
        procedureCode: 'CARDIO-CHECKUP',
        description: 'Cardiology Consultation',
        quantity: 1,
        unitPrice: 500.00,
        totalPrice: 500.00,
        diagnosisCodes: '["I25.1"]'
      },
      {
        procedureCode: 'ECG-TEST',
        description: 'Electrocardiogram',
        quantity: 1,
        unitPrice: 250.00,
        totalPrice: 250.00,
        diagnosisCodes: '["I25.1"]'
      },
      {
        procedureCode: 'BLOOD-TEST-COMP',
        description: 'Comprehensive Blood Test',
        quantity: 1,
        unitPrice: 500.00,
        totalPrice: 500.00,
        diagnosisCodes: '["I25.1"]'
      }
    ]
  };

  console.log('💰 Submitting claim for cardiology services...');
  console.log(`   Total Amount: $${claimData.totalAmount.toLocaleString()}`);
  console.log(`   Procedures: ${claimData.items.length}`);
  
  const result = await makeRequest('/claims', 'POST', claimData);
  
  if (result.success) {
    console.log('✅ Claim processed successfully:');
    console.log(`   Claim ID: ${result.data.claim.id}`);
    console.log(`   Claim Number: ${result.data.claim.claimNumber}`);
    console.log(`   Status: ${result.data.claim.status}`);
    console.log(`   Risk Score: ${(result.data.claim.riskScore * 100).toFixed(1)}%`);
    
    if (result.data.claim.explanations.length > 0) {
      console.log('   📋 Explanations:');
      result.data.claim.explanations.forEach(explanation => {
        console.log(`      - ${explanation}`);
      });
    }
    
    if (result.data.claim.status === 'HELD') {
      console.log('   🚨 Claim held for manual review due to high risk score');
    } else if (result.data.claim.status === 'APPROVED') {
      console.log('   ✅ Claim auto-approved');
    }
  } else {
    console.log('❌ Claim submission failed:', result.error);
  }
  
  await sleep(1000);
  return result.success ? result.data.claim.id : null;
}

async function demoRuleEngine() {
  console.log('\n⚖️ Demo: Decision DSL Rule Engine');
  console.log('=================================');
  
  // Get available rules
  console.log('📜 Loading UK rules...');
  const rulesResult = await makeRequest('/rules?country=UK&lineOfBusiness=Dental');
  
  if (rulesResult.success) {
    console.log(`✅ Loaded ${rulesResult.data.rules.length} rules for UK Dental:`);
    rulesResult.data.rules.forEach((rule, index) => {
      console.log(`   ${index + 1}. ${rule.name} (${rule.ruleId})`);
      console.log(`      Priority: ${rule.priority}, Action: ${rule.action}`);
    });
  } else {
    console.log('❌ Failed to load rules:', rulesResult.error);
    return;
  }
  
  await sleep(1000);
  
  // Test rule evaluation
  console.log('\n🧪 Testing rule evaluation...');
  const testClaim = {
    id: 'test-claim-001',
    lineOfBusiness: 'Dental',
    totalAmount: 800.00,
    items: [
      { procedureCode: 'SCALE_POLISH' },
      { procedureCode: 'XRAY' }
    ]
  };
  
  const testFeatures = {
    provider_daily_volume_z: 2.1,
    pairwise_code_mutual_info: 0.85,
    patient_travel_p95: 120.5
  };
  
  const evaluationResult = await makeRequest('/rules', 'POST', {
    claim: testClaim,
    features: testFeatures,
    country: 'UK'
  });
  
  if (evaluationResult.success) {
    console.log('✅ Rule evaluation completed:');
    console.log(`   Rules Evaluated: ${evaluationResult.data.evaluation.rulesEvaluated}`);
    console.log(`   Rules Triggered: ${evaluationResult.data.evaluation.results.filter(r => r.triggered).length}`);
    console.log(`   Final Action: ${evaluationResult.data.evaluation.finalAction.action}`);
    console.log(`   Reason: ${evaluationResult.data.evaluation.finalAction.reason}`);
    
    if (evaluationResult.data.evaluation.explanations.length > 0) {
      console.log('   📋 Explanations:');
      evaluationResult.data.evaluation.explanations.forEach(explanation => {
        console.log(`      - ${explanation}`);
      });
    }
  } else {
    console.log('❌ Rule evaluation failed:', evaluationResult.error);
  }
  
  await sleep(1000);
}

async function demoDashboard() {
  console.log('\n📊 Demo: Dashboard Statistics');
  console.log('=============================');
  
  console.log('📈 Loading dashboard statistics...');
  const dashboardResult = await makeRequest('/dashboard?country=UK&days=30');
  
  if (dashboardResult.success) {
    const stats = dashboardResult.data.stats;
    console.log('✅ Dashboard statistics loaded:');
    console.log(`   Total Claims: ${stats.totalClaims.toLocaleString()}`);
    console.log(`   Held Claims: ${stats.heldClaims.toLocaleString()}`);
    console.log(`   Approved Claims: ${stats.approvedClaims.toLocaleString()}`);
    console.log(`   Fraud Cases: ${stats.fraudCases}`);
    console.log(`   Risk Score: ${(stats.riskScore * 100).toFixed(1)}%`);
    console.log(`   Savings Amount: $${(stats.savingsAmount / 1000000).toFixed(1)}M`);
    
    console.log('\n🏥 System Performance:');
    const metrics = dashboardResult.data.systemMetrics;
    console.log(`   Claims Processing (P95): ${metrics.claimsProcessingLatency.p95}ms`);
    console.log(`   ML Model Accuracy: ${(metrics.mlModelAccuracy.tabTransformer * 100).toFixed(1)}%`);
    console.log(`   False Positive Rate: ${(metrics.falsePositiveRate * 100).toFixed(1)}%`);
    console.log(`   Active Agents: ${metrics.activeAgents}/${metrics.totalAgents}`);
    
    if (dashboardResult.data.alerts.length > 0) {
      console.log('\n🚨 Active Alerts:');
      dashboardResult.data.alerts.forEach(alert => {
        console.log(`   - ${alert.type}: ${alert.title}`);
      });
    }
  } else {
    console.log('❌ Failed to load dashboard:', dashboardResult.error);
  }
}

async function main() {
  console.log('🛡️  Health Integrity Shield - Demo Script');
  console.log('==========================================');
  console.log('This demo will showcase the core functionality of the');
  console.log('Health Integrity Shield multi-agent fraud detection system.');
  console.log('');
  
  console.log('🚀 Starting demo...');
  await sleep(2000);
  
  try {
    // Demo 1: Eligibility Check
    const personId = await demoEligibilityCheck();
    
    // Demo 2: Provider Analysis
    const providerId = await demoProviderAnalysis();
    
    // Demo 3: Claim Submission
    if (personId && providerId) {
      await demoClaimSubmission(personId, providerId);
    }
    
    // Demo 4: Rule Engine
    await demoRuleEngine();
    
    // Demo 5: Dashboard
    await demoDashboard();
    
    console.log('\n🎉 Demo completed successfully!');
    console.log('');
    console.log('📚 Next Steps:');
    console.log('   1. Open http://localhost:3000 to view the web dashboard');
    console.log('   2. Explore the API endpoints in /api/');
    console.log('   3. Check the country packs in country-packs/');
    console.log('   4. Review the documentation in README.md');
    console.log('');
    console.log('🔧 For development:');
    console.log('   - Run "npm run lint" to check code quality');
    console.log('   - Run "npm run db:push" to update database schema');
    console.log('   - Run "npx tsx seed-database.ts" to reset sample data');
    
  } catch (error) {
    console.error('\n❌ Demo failed:', error.message);
    console.log('');
    console.log('🔧 Troubleshooting:');
    console.log('   1. Make sure the development server is running (npm run dev)');
    console.log('   2. Check that the database is initialized (npm run db:push)');
    console.log('   3. Verify sample data exists (npx tsx seed-database.ts)');
  }
  
  rl.close();
}

// Check if server is running
async function checkServer() {
  try {
    const response = await fetch('http://localhost:3000/api/health');
    return response.ok;
  } catch (error) {
    return false;
  }
}

async function start() {
  const serverRunning = await checkServer();
  if (!serverRunning) {
    console.log('❌ Development server is not running!');
    console.log('');
    console.log('Please start the server first:');
    console.log('   npm run dev');
    console.log('');
    console.log('Then run this demo again:');
    console.log('   node demo.js');
    process.exit(1);
  }
  
  await main();
}

start();