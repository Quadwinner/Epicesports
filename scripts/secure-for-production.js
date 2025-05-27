#!/usr/bin/env node

/**
 * Production Security Script for Epic Esports Platform
 * 
 * This script helps identify and secure debug endpoints and development-only features
 * before deploying to production.
 */

const fs = require('fs');
const path = require('path');

console.log('🔒 Epic Esports Platform - Production Security Check\n');

// Configuration
const DEBUG_ENDPOINTS = [
  'src/app/api/debug',
  'src/app/api/test',
  'src/app/api/seed',
  'src/app/api/setup'
];

const DEVELOPMENT_FILES = [
  '.env.local',
  'test-*.md',
  'debug-*.js',
  'setup-*.sql'
];

const SECURITY_CHECKS = [
  {
    name: 'Debug Endpoints',
    check: () => checkDebugEndpoints(),
    fix: () => suggestDebugEndpointFix()
  },
  {
    name: 'Environment Variables',
    check: () => checkEnvironmentVariables(),
    fix: () => suggestEnvironmentFix()
  },
  {
    name: 'Test Keys',
    check: () => checkTestKeys(),
    fix: () => suggestTestKeysFix()
  },
  {
    name: 'Development Files',
    check: () => checkDevelopmentFiles(),
    fix: () => suggestDevelopmentFilesFix()
  }
];

function checkDebugEndpoints() {
  const issues = [];
  
  DEBUG_ENDPOINTS.forEach(endpoint => {
    if (fs.existsSync(endpoint)) {
      const files = fs.readdirSync(endpoint, { recursive: true });
      if (files.length > 0) {
        issues.push(`Debug endpoint found: ${endpoint}`);
      }
    }
  });
  
  return issues;
}

function checkEnvironmentVariables() {
  const issues = [];
  
  if (fs.existsSync('.env.local')) {
    const envContent = fs.readFileSync('.env.local', 'utf8');
    
    if (envContent.includes('NODE_ENV=development')) {
      issues.push('NODE_ENV is set to development');
    }
    
    if (envContent.includes('localhost:3000')) {
      issues.push('NEXTAUTH_URL points to localhost');
    }
  }
  
  return issues;
}

function checkTestKeys() {
  const issues = [];
  
  if (fs.existsSync('.env.local')) {
    const envContent = fs.readFileSync('.env.local', 'utf8');
    
    if (envContent.includes('rzp_test_')) {
      issues.push('Using Razorpay test keys');
    }
    
    if (envContent.includes('your-secret-jwt-key-here')) {
      issues.push('Using default JWT secret');
    }
    
    if (envContent.includes('your-nextauth-secret-here')) {
      issues.push('Using default NextAuth secret');
    }
  }
  
  return issues;
}

function checkDevelopmentFiles() {
  const issues = [];
  
  DEVELOPMENT_FILES.forEach(pattern => {
    // Simple glob-like matching
    if (pattern.includes('*')) {
      const prefix = pattern.split('*')[0];
      const suffix = pattern.split('*')[1] || '';
      
      try {
        const files = fs.readdirSync('.');
        files.forEach(file => {
          if (file.startsWith(prefix) && file.endsWith(suffix)) {
            issues.push(`Development file found: ${file}`);
          }
        });
      } catch (e) {
        // Ignore errors
      }
    } else if (fs.existsSync(pattern)) {
      issues.push(`Development file found: ${pattern}`);
    }
  });
  
  return issues;
}

function suggestDebugEndpointFix() {
  console.log('💡 Fix: Remove or secure debug endpoints:');
  console.log('   1. Delete debug endpoint directories');
  console.log('   2. Or add authentication checks to debug endpoints');
  console.log('   3. Or use environment checks to disable in production\n');
}

function suggestEnvironmentFix() {
  console.log('💡 Fix: Update environment configuration:');
  console.log('   1. Copy .env.production.example to .env.production');
  console.log('   2. Update all placeholder values with production values');
  console.log('   3. Set NODE_ENV=production');
  console.log('   4. Update NEXTAUTH_URL to your production domain\n');
}

function suggestTestKeysFix() {
  console.log('💡 Fix: Replace test keys with production keys:');
  console.log('   1. Get live Razorpay keys from your dashboard');
  console.log('   2. Generate strong random strings for secrets');
  console.log('   3. Update all keys in .env.production');
  console.log('   4. Test payment flows thoroughly\n');
}

function suggestDevelopmentFilesFix() {
  console.log('💡 Fix: Clean up development files:');
  console.log('   1. Remove test and debug files from production build');
  console.log('   2. Add them to .gitignore if needed');
  console.log('   3. Use .vercelignore for Vercel deployments\n');
}

// Run security checks
function runSecurityCheck() {
  let totalIssues = 0;
  
  SECURITY_CHECKS.forEach(check => {
    console.log(`🔍 Checking: ${check.name}`);
    const issues = check.check();
    
    if (issues.length === 0) {
      console.log('   ✅ No issues found\n');
    } else {
      console.log(`   ❌ Found ${issues.length} issue(s):`);
      issues.forEach(issue => console.log(`      - ${issue}`));
      console.log('');
      check.fix();
      totalIssues += issues.length;
    }
  });
  
  console.log('=' .repeat(60));
  
  if (totalIssues === 0) {
    console.log('🎉 All security checks passed! Your app is ready for production.');
  } else {
    console.log(`⚠️  Found ${totalIssues} security issue(s) that need attention.`);
    console.log('📋 Please address the issues above before deploying to production.');
  }
  
  console.log('\n📚 For more information, see:');
  console.log('   - PRODUCTION_READINESS_CHECKLIST.md');
  console.log('   - .env.production.example');
}

// Run the check
runSecurityCheck(); 