/**
 * StallEvaluator Test Suite
 * Tests error handling, edge cases, and graceful degradation
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { StallEvaluator } from './StallEvaluator';
import { StallInfo, StallEvaluation } from './types/interfaces';

describe('StallEvaluator', () => {
  let evaluator: StallEvaluator;

  beforeEach(() => {
    evaluator = new StallEvaluator();
  });

  describe('Basic Functionality', () => {
    it('should evaluate a complete stall info successfully', async () => {
      const stallInfo: StallInfo = {
        location: 'Chandni Chowk',
        stallType: 'permanent_shop' as any,
        timeOfDay: 'lunch' as any,
        cookingMethod: 'fresh_cooked' as any,
        foodItems: ['paratha', 'chole'],
        additionalContext: 'Famous family-run shop'
      };

      const result = await evaluator.evaluateStall(stallInfo);

      expect(result).toBeDefined();
      expect(result.trustScore).toBeGreaterThanOrEqual(0);
      expect(result.trustScore).toBeLessThanOrEqual(10);
      expect(result.safePicks).toBeInstanceOf(Array);
      expect(result.riskyPicks).toBeInstanceOf(Array);
      expect(result.localReasoning).toBeTruthy();
      expect(result.streetSmartTip).toBeTruthy();
      expect(['Eat', 'Eat Carefully', 'Avoid']).toContain(result.verdict);
    });

    it('should handle minimal input gracefully', async () => {
      const stallInfo: StallInfo = {
        location: 'Delhi'
      };

      const result = await evaluator.evaluateStall(stallInfo);

      expect(result).toBeDefined();
      expect(result.trustScore).toBeGreaterThanOrEqual(0);
      expect(result.trustScore).toBeLessThanOrEqual(10);
      expect(result.safePicks.length).toBeGreaterThan(0);
      expect(result.riskyPicks.length).toBeGreaterThan(0);
      expect(result.localReasoning).toBeTruthy();
      expect(result.streetSmartTip).toBeTruthy();
      expect(['Eat', 'Eat Carefully', 'Avoid']).toContain(result.verdict);
    });
  });

  describe('Error Handling and Edge Cases', () => {
    it('should handle null input gracefully', async () => {
      const result = await evaluator.evaluateStall(null as any);

      expect(result).toBeDefined();
      expect(result.trustScore).toBeGreaterThanOrEqual(0);
      expect(result.trustScore).toBeLessThanOrEqual(10);
      expect(result.verdict).toBe('Eat Carefully'); // Should be conservative
      expect(result.localReasoning).toContain('assumption'); // Should mention assumptions made
    });

    it('should handle undefined input gracefully', async () => {
      const result = await evaluator.evaluateStall(undefined as any);

      expect(result).toBeDefined();
      expect(result.trustScore).toBeGreaterThanOrEqual(0);
      expect(result.trustScore).toBeLessThanOrEqual(10);
      expect(result.verdict).toBe('Eat Carefully');
    });

    it('should handle empty object input', async () => {
      const result = await evaluator.evaluateStall({});

      expect(result).toBeDefined();
      expect(result.trustScore).toBeGreaterThanOrEqual(0);
      expect(result.trustScore).toBeLessThanOrEqual(10);
      expect(result.safePicks.length).toBeGreaterThan(0);
      expect(result.riskyPicks.length).toBeGreaterThan(0);
    });

    it('should handle malformed string inputs', async () => {
      const stallInfo: StallInfo = {
        location: '   ',  // Empty whitespace
        additionalContext: '',  // Empty string
        foodItems: ['', '   ', 'valid item', '']  // Mixed empty and valid
      };

      const result = await evaluator.evaluateStall(stallInfo);

      expect(result).toBeDefined();
      expect(result.trustScore).toBeGreaterThanOrEqual(0);
      expect(result.trustScore).toBeLessThanOrEqual(10);
    });

    it('should handle invalid array inputs', async () => {
      const stallInfo: StallInfo = {
        location: 'Delhi',
        foodItems: [null, undefined, '', 'samosa', 123] as any  // Mixed invalid types
      };

      const result = await evaluator.evaluateStall(stallInfo);

      expect(result).toBeDefined();
      expect(result.trustScore).toBeGreaterThanOrEqual(0);
      expect(result.trustScore).toBeLessThanOrEqual(10);
    });

    it('should handle very long input strings', async () => {
      const longString = 'a'.repeat(10000);
      const stallInfo: StallInfo = {
        location: longString,
        additionalContext: longString
      };

      const result = await evaluator.evaluateStall(stallInfo);

      expect(result).toBeDefined();
      expect(result.trustScore).toBeGreaterThanOrEqual(0);
      expect(result.trustScore).toBeLessThanOrEqual(10);
    });

    it('should handle special characters and unicode', async () => {
      const stallInfo: StallInfo = {
        location: 'चांदनी चौक 🍛 Delhi',
        additionalContext: 'Special chars: @#$%^&*()[]{}|\\:";\'<>?,./',
        foodItems: ['समोसा', 'चाट', 'emoji🥘food']
      };

      const result = await evaluator.evaluateStall(stallInfo);

      expect(result).toBeDefined();
      expect(result.trustScore).toBeGreaterThanOrEqual(0);
      expect(result.trustScore).toBeLessThanOrEqual(10);
    });

    it('should provide conservative evaluation when confidence is low', async () => {
      // Minimal info that should trigger low confidence assumptions
      const stallInfo: StallInfo = {
        additionalContext: 'some random text that doesnt help much'
      };

      const result = await evaluator.evaluateStall(stallInfo);

      expect(result).toBeDefined();
      // Should be conservative when confidence is low
      expect(['Eat Carefully', 'Avoid']).toContain(result.verdict);
      expect(result.localReasoning).toContain('assumption');
    });

    it('should handle contradictory information gracefully', async () => {
      const stallInfo: StallInfo = {
        stallType: 'permanent_shop' as any,
        additionalContext: 'mobile cart that moves around daily',
        cookingMethod: 'fresh_cooked' as any,
        foodItems: ['pre-made sandwiches', 'cold salad']
      };

      const result = await evaluator.evaluateStall(stallInfo);

      expect(result).toBeDefined();
      expect(result.trustScore).toBeGreaterThanOrEqual(0);
      expect(result.trustScore).toBeLessThanOrEqual(10);
      // Should handle contradictions without crashing
    });
  });

  describe('Graceful Degradation', () => {
    it('should provide useful fallback when components fail', async () => {
      // This test simulates component failure by using extreme inputs
      const stallInfo: StallInfo = {
        location: null as any,
        stallType: 'invalid_type' as any,
        timeOfDay: 'invalid_time' as any,
        cookingMethod: 'invalid_method' as any,
        foodItems: null as any
      };

      const result = await evaluator.evaluateStall(stallInfo);

      expect(result).toBeDefined();
      expect(result.trustScore).toBeGreaterThanOrEqual(0);
      expect(result.trustScore).toBeLessThanOrEqual(10);
      expect(result.safePicks.length).toBeGreaterThan(0);
      expect(result.riskyPicks.length).toBeGreaterThan(0);
      expect(result.localReasoning).toBeTruthy();
      expect(result.streetSmartTip).toBeTruthy();
      expect(['Eat', 'Eat Carefully', 'Avoid']).toContain(result.verdict);
    });

    it('should maintain Delhi cultural context even in fallback', async () => {
      const result = await evaluator.evaluateStall(null as any);

      expect(result.localReasoning.toLowerCase()).toMatch(/delhi|local|street food/);
      expect(result.streetSmartTip.toLowerCase()).toMatch(/delhi|local|tip|rule/);
    });

    it('should provide actionable advice even with no input', async () => {
      const result = await evaluator.evaluateStall({});

      expect(result.safePicks.every(pick => pick.length > 0)).toBe(true);
      expect(result.riskyPicks.every(pick => pick.length > 0)).toBe(true);
      expect(result.streetSmartTip).toMatch(/ask|look|watch|check|avoid|choose|find|listen|pro tip|delhi/i);
    });
  });

  describe('Health Check', () => {
    it('should report system health status', async () => {
      const health = await evaluator.healthCheck();

      expect(health).toBeDefined();
      expect(['healthy', 'degraded', 'unhealthy']).toContain(health.status);
      expect(health.details).toBeInstanceOf(Array);
      expect(health.details.length).toBeGreaterThan(0);
    });

    it('should detect when system is functioning normally', async () => {
      const health = await evaluator.healthCheck();

      // In normal conditions, should be healthy
      expect(health.status).toBe('healthy');
      expect(health.details).toContain('All components functioning normally');
    });
  });

  describe('Input Validation and Cleaning', () => {
    it('should clean and normalize food items', async () => {
      const stallInfo: StallInfo = {
        location: 'Delhi',
        foodItems: ['  SAMOSA  ', 'Chaat', '  ', 'PARATHA', '']
      };

      const result = await evaluator.evaluateStall(stallInfo);

      expect(result).toBeDefined();
      // Should handle the cleaning without errors
      expect(result.trustScore).toBeGreaterThanOrEqual(0);
    });

    it('should handle location variations correctly', async () => {
      const locations = [
        'chandni chowk',
        'CHANDNI CHOWK',
        '  Chandni Chowk  ',
        'चांदनी चौक',
        'old delhi',
        'Old Delhi',
        'connaught place',
        'CP'
      ];

      for (const location of locations) {
        const result = await evaluator.evaluateStall({ location });
        expect(result).toBeDefined();
        expect(result.trustScore).toBeGreaterThanOrEqual(0);
        expect(result.trustScore).toBeLessThanOrEqual(10);
      }
    });

    it('should maintain evaluation quality with partial information', async () => {
      const partialInfoCases = [
        { location: 'Delhi' },
        { stallType: 'permanent_shop' as any },
        { timeOfDay: 'evening' as any },
        { cookingMethod: 'fresh_cooked' as any },
        { foodItems: ['samosa'] },
        { additionalContext: 'busy local spot' }
      ];

      for (const stallInfo of partialInfoCases) {
        const result = await evaluator.evaluateStall(stallInfo);
        expect(result).toBeDefined();
        expect(result.trustScore).toBeGreaterThanOrEqual(0);
        expect(result.trustScore).toBeLessThanOrEqual(10);
        expect(result.safePicks.length).toBeGreaterThan(0);
        expect(result.riskyPicks.length).toBeGreaterThan(0);
        expect(result.localReasoning.length).toBeGreaterThan(10);
        expect(result.streetSmartTip.length).toBeGreaterThan(10);
      }
    });
  });

  describe('Assumption Handling', () => {
    it('should document significant assumptions in reasoning', async () => {
      const stallInfo: StallInfo = {
        additionalContext: 'some vague description'
      };

      const result = await evaluator.evaluateStall(stallInfo);

      expect(result.localReasoning.toLowerCase()).toMatch(/assumption|confidence|based on/);
    });

    it('should adjust verdict conservatively when confidence is low', async () => {
      const stallInfo: StallInfo = {
        location: 'unknown area in delhi'
      };

      const result = await evaluator.evaluateStall(stallInfo);

      // With low confidence, should lean towards caution
      expect(['Eat Carefully', 'Avoid']).toContain(result.verdict);
    });
  });
});