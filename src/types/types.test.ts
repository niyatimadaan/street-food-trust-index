/**
 * Tests for core types and interfaces
 * Feature: street-food-trust-index, Property 1: Complete Structured Output
 */

import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { 
  StallType, 
  TimeOfDay, 
  CookingMethod, 
  DelhiArea,
  StallInfo,
  StallEvaluation,
  EvaluationContext
} from './index';

describe('Core Types and Enums', () => {
  it('should have all required StallType values', () => {
    const expectedValues = [
      'street_cart',
      'permanent_shop', 
      'market_stall',
      'roadside_vendor',
      'food_truck'
    ];
    
    const actualValues = Object.values(StallType);
    expect(actualValues).toEqual(expectedValues);
  });

  it('should have all required TimeOfDay values', () => {
    const expectedValues = [
      'early_morning',
      'morning',
      'lunch', 
      'afternoon',
      'evening',
      'night'
    ];
    
    const actualValues = Object.values(TimeOfDay);
    expect(actualValues).toEqual(expectedValues);
  });

  it('should have all required CookingMethod values', () => {
    const expectedValues = [
      'fresh_cooked',
      'pre_cooked_hot',
      'pre_cooked_cold',
      'raw_assembly',
      'fried_to_order'
    ];
    
    const actualValues = Object.values(CookingMethod);
    expect(actualValues).toEqual(expectedValues);
  });

  it('should have all required DelhiArea values', () => {
    const expectedValues = [
      'old_delhi',
      'connaught_place',
      'karol_bagh',
      'lajpat_nagar',
      'chandni_chowk',
      'khan_market',
      'sarojini_nagar',
      'generic_delhi'
    ];
    
    const actualValues = Object.values(DelhiArea);
    expect(actualValues).toEqual(expectedValues);
  });
});

describe('Interface Structure Validation', () => {
  it('should validate StallInfo interface structure', () => {
    const stallInfo: StallInfo = {
      location: 'Chandni Chowk',
      stallType: StallType.MARKET_STALL,
      timeOfDay: TimeOfDay.EVENING,
      cookingMethod: CookingMethod.FRESH_COOKED,
      foodItems: ['chaat', 'samosa'],
      additionalContext: 'Popular evening spot'
    };

    // Verify all properties are accessible
    expect(typeof stallInfo.location).toBe('string');
    expect(Object.values(StallType)).toContain(stallInfo.stallType);
    expect(Object.values(TimeOfDay)).toContain(stallInfo.timeOfDay);
    expect(Object.values(CookingMethod)).toContain(stallInfo.cookingMethod);
    expect(Array.isArray(stallInfo.foodItems)).toBe(true);
    expect(typeof stallInfo.additionalContext).toBe('string');
  });

  it('should validate StallEvaluation interface structure', () => {
    const evaluation: StallEvaluation = {
      trustScore: 7.5,
      safePicks: ['fresh samosas', 'hot chai'],
      riskyPicks: ['pre-made chutney'],
      localReasoning: 'This area is known for good hygiene standards',
      streetSmartTip: 'Ask for extra spicy if you want the freshest batch',
      verdict: 'Eat'
    };

    // Verify all required properties exist and have correct types
    expect(typeof evaluation.trustScore).toBe('number');
    expect(evaluation.trustScore).toBeGreaterThanOrEqual(0);
    expect(evaluation.trustScore).toBeLessThanOrEqual(10);
    expect(Array.isArray(evaluation.safePicks)).toBe(true);
    expect(Array.isArray(evaluation.riskyPicks)).toBe(true);
    expect(typeof evaluation.localReasoning).toBe('string');
    expect(typeof evaluation.streetSmartTip).toBe('string');
    expect(['Eat', 'Eat Carefully', 'Avoid']).toContain(evaluation.verdict);
  });

  it('should validate EvaluationContext interface structure', () => {
    const context: EvaluationContext = {
      stallType: StallType.STREET_CART,
      location: DelhiArea.OLD_DELHI,
      timeOfDay: TimeOfDay.LUNCH,
      cookingMethod: CookingMethod.FRIED_TO_ORDER,
      seasonalFactors: {
        temperature: 'hot',
        humidity: 'high',
        monsoon: true,
        festival: false
      }
    };

    // Verify all required properties exist and have correct types
    expect(Object.values(StallType)).toContain(context.stallType);
    expect(Object.values(DelhiArea)).toContain(context.location);
    expect(Object.values(TimeOfDay)).toContain(context.timeOfDay);
    expect(Object.values(CookingMethod)).toContain(context.cookingMethod);
    expect(typeof context.seasonalFactors).toBe('object');
    expect(['hot', 'moderate', 'cold']).toContain(context.seasonalFactors.temperature);
    expect(['high', 'moderate', 'low']).toContain(context.seasonalFactors.humidity);
    expect(typeof context.seasonalFactors.monsoon).toBe('boolean');
    expect(typeof context.seasonalFactors.festival).toBe('boolean');
  });
});

// Property-based test generators for future use
export const stallTypeArb = fc.constantFrom(...Object.values(StallType));
export const timeOfDayArb = fc.constantFrom(...Object.values(TimeOfDay));
export const cookingMethodArb = fc.constantFrom(...Object.values(CookingMethod));
export const delhiAreaArb = fc.constantFrom(...Object.values(DelhiArea));

export const stallInfoArb = fc.record({
  location: fc.option(fc.string()),
  stallType: fc.option(stallTypeArb),
  timeOfDay: fc.option(timeOfDayArb),
  cookingMethod: fc.option(cookingMethodArb),
  foodItems: fc.option(fc.array(fc.string())),
  additionalContext: fc.option(fc.string())
});

export const evaluationContextArb = fc.record({
  stallType: stallTypeArb,
  location: delhiAreaArb,
  timeOfDay: timeOfDayArb,
  cookingMethod: cookingMethodArb,
  seasonalFactors: fc.record({
    temperature: fc.constantFrom('hot', 'moderate', 'cold'),
    humidity: fc.constantFrom('high', 'moderate', 'low'),
    monsoon: fc.boolean(),
    festival: fc.boolean()
  })
});