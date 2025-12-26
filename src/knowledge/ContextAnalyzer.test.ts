/**
 * Tests for ContextAnalyzer class
 */

import { describe, it, expect } from 'vitest';
import { ContextAnalyzer } from './ContextAnalyzer';
import { StallInfo, StallType, TimeOfDay, CookingMethod, DelhiArea } from '../types';

describe('ContextAnalyzer', () => {
  const analyzer = new ContextAnalyzer();

  describe('analyzeStallInfo', () => {
    it('should process complete stall information correctly', () => {
      const stallInfo: StallInfo = {
        location: 'Chandni Chowk',
        stallType: StallType.MARKET_STALL,
        timeOfDay: TimeOfDay.EVENING,
        cookingMethod: CookingMethod.FRESH_COOKED,
        foodItems: ['paratha', 'chole'],
        additionalContext: 'Popular evening spot'
      };

      const context = analyzer.analyzeStallInfo(stallInfo);

      expect(context.location).toBe(DelhiArea.CHANDNI_CHOWK);
      expect(context.stallType).toBe(StallType.MARKET_STALL);
      expect(context.timeOfDay).toBe(TimeOfDay.EVENING);
      expect(context.cookingMethod).toBe(CookingMethod.FRESH_COOKED);
      expect(context.seasonalFactors).toBeDefined();
    });

    it('should handle minimal information with defaults', () => {
      const stallInfo: StallInfo = {
        location: 'somewhere in Delhi'
      };

      const context = analyzer.analyzeStallInfo(stallInfo);

      expect(context.location).toBe(DelhiArea.GENERIC_DELHI);
      expect(context.stallType).toBe(StallType.ROADSIDE_VENDOR);
      expect(context.timeOfDay).toBeDefined();
      expect(context.cookingMethod).toBe(CookingMethod.FRESH_COOKED);
    });
  });

  describe('makeLocalAssumptions', () => {
    it('should generate assumptions for incomplete information', () => {
      const partialInfo: Partial<StallInfo> = {
        location: 'Old Delhi'
      };

      const assumptions = analyzer.makeLocalAssumptions(partialInfo);

      expect(assumptions.assumptions).toBeInstanceOf(Array);
      expect(assumptions.assumptions.length).toBeGreaterThan(0);
      expect(assumptions.confidence).toBeGreaterThan(0);
      expect(assumptions.confidence).toBeLessThanOrEqual(1);
      expect(['Low', 'Medium', 'High']).toContain(assumptions.impactOnEvaluation);
    });

    it('should have higher confidence with more complete information', () => {
      const completeInfo: Partial<StallInfo> = {
        location: 'Connaught Place',
        stallType: StallType.PERMANENT_SHOP,
        timeOfDay: TimeOfDay.LUNCH,
        cookingMethod: CookingMethod.FRESH_COOKED,
        foodItems: ['dal', 'rice']
      };

      const incompleteInfo: Partial<StallInfo> = {
        location: 'somewhere'
      };

      const completeAssumptions = analyzer.makeLocalAssumptions(completeInfo);
      const incompleteAssumptions = analyzer.makeLocalAssumptions(incompleteInfo);

      expect(completeAssumptions.confidence).toBeGreaterThan(incompleteAssumptions.confidence);
    });

    it('should infer cooking method from food items', () => {
      const chaatInfo: Partial<StallInfo> = {
        foodItems: ['golgappa', 'bhel puri']
      };

      const assumptions = analyzer.makeLocalAssumptions(chaatInfo);
      
      expect(assumptions.assumptions.some(a => 
        a.toLowerCase().includes('raw assembly')
      )).toBe(true);
    });
  });

  describe('location mapping', () => {
    it('should map known Delhi locations correctly', () => {
      const testCases = [
        { input: 'Chandni Chowk', expected: DelhiArea.CHANDNI_CHOWK },
        { input: 'CP', expected: DelhiArea.CONNAUGHT_PLACE },
        { input: 'Old Delhi', expected: DelhiArea.OLD_DELHI },
        { input: 'Khan Market', expected: DelhiArea.KHAN_MARKET },
        { input: 'unknown place', expected: DelhiArea.GENERIC_DELHI }
      ];

      testCases.forEach(({ input, expected }) => {
        const context = analyzer.analyzeStallInfo({ location: input });
        expect(context.location).toBe(expected);
      });
    });
  });
});