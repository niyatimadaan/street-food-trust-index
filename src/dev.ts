#!/usr/bin/env node
/**
 * Development entry point for Street Food Trust Index
 * Provides an interactive demo of the system
 */

import { StallEvaluator } from './StallEvaluator';
import { DelhiArea, StallType, TimeOfDay, CookingMethod } from './types/enums';
import { StallInfo } from './types/interfaces';

async function runInteractiveDemo() {
  console.log('🍛 Street Food Trust Index - Development Demo');
  console.log('='.repeat(50));
  
  const evaluator = new StallEvaluator();
  
  // Health check first
  console.log('\n🔍 System Health Check...');
  const health = await evaluator.healthCheck();
  console.log(`Status: ${health.status}`);
  console.log(`Details: ${health.details.join(', ')}`);
  
  // Demo scenarios
  const scenarios: StallInfo[] = [
    {
      location: 'Chandni Chowk',
      stallType: StallType.STREET_CART,
      timeOfDay: TimeOfDay.EVENING,
      cookingMethod: CookingMethod.RAW_ASSEMBLY,
      foodItems: ['gol gappa', 'aloo tikki'],
      additionalContext: 'High crowd, winter season'
    },
    {
      location: 'Connaught Place',
      stallType: StallType.PERMANENT_SHOP,
      timeOfDay: TimeOfDay.LUNCH,
      cookingMethod: CookingMethod.FRESH_COOKED,
      foodItems: ['chole bhature', 'lassi'],
      additionalContext: 'Tourist area, established shop'
    },
    {
      location: 'Khan Market',
      stallType: StallType.MARKET_STALL,
      timeOfDay: TimeOfDay.AFTERNOON,
      cookingMethod: CookingMethod.FRIED_TO_ORDER,
      foodItems: ['samosa', 'jalebi'],
      additionalContext: 'Upscale market, summer season'
    }
  ];
  
  for (let i = 0; i < scenarios.length; i++) {
    const scenario = scenarios[i];
    console.log(`\n📍 Scenario ${i + 1}: ${scenario.location}`);
    console.log('-'.repeat(30));
    
    console.log('Input:');
    console.log(`  Location: ${scenario.location}`);
    console.log(`  Stall Type: ${scenario.stallType}`);
    console.log(`  Time: ${scenario.timeOfDay}`);
    console.log(`  Cooking: ${scenario.cookingMethod}`);
    console.log(`  Food Items: ${scenario.foodItems?.join(', ')}`);
    console.log(`  Context: ${scenario.additionalContext}`);
    
    try {
      const result = await evaluator.evaluateStall(scenario);
      
      console.log('\n📊 Evaluation Result:');
      console.log(`  Trust Score: ${result.trustScore}/10`);
      console.log(`  Verdict: ${result.verdict}`);
      console.log(`  Safe Picks: ${result.safePicks.slice(0, 3).join(', ')}${result.safePicks.length > 3 ? '...' : ''}`);
      console.log(`  Risky Items: ${result.riskyPicks.slice(0, 2).join(', ')}${result.riskyPicks.length > 2 ? '...' : ''}`);
      console.log(`  💡 Street Smart Tip: ${result.streetSmartTip}`);
      
    } catch (error) {
      console.error(`  ❌ Error evaluating stall: ${error}`);
    }
  }
  
  console.log('\n✅ Demo completed! The Street Food Trust Index is ready for use.');
  console.log('\n📚 Usage:');
  console.log('  import { StallEvaluator } from "./src/StallEvaluator";');
  console.log('  const evaluator = new StallEvaluator();');
  console.log('  const result = await evaluator.evaluateStall(stallInfo);');
}

// Run the demo
runInteractiveDemo().catch(console.error);