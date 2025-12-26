/**
 * OutputFormatter Tests
 * Tests for the output formatting functionality
 */

import { describe, it, expect } from 'vitest';
import { OutputFormatter } from './OutputFormatter';
import { EvaluationContext } from '../types/interfaces';
import { StallType, TimeOfDay, CookingMethod, DelhiArea } from '../types/enums';

describe('OutputFormatter', () => {
  const formatter = new OutputFormatter();

  const mockContext: EvaluationContext = {
    stallType: StallType.PERMANENT_SHOP,
    location: DelhiArea.CHANDNI_CHOWK,
    timeOfDay: TimeOfDay.EVENING,
    cookingMethod: CookingMethod.FRESH_COOKED,
    seasonalFactors: {
      temperature: 'moderate',
      humidity: 'moderate',
      monsoon: false,
      festival: false
    }
  };

  describe('formatEvaluation', () => {
    it('should format complete evaluation with all six components', () => {
      const result = formatter.formatEvaluation(
        8.5,
        ['paratha', 'samosa', 'chaat'],
        ['gol gappa', 'kulfi'],
        'Chandni Chowk is Delhi\'s food capital with great reputation',
        'Look for vendors with regular customers',
        mockContext
      );

      expect(result).toHaveProperty('trustScore');
      expect(result).toHaveProperty('safePicks');
      expect(result).toHaveProperty('riskyPicks');
      expect(result).toHaveProperty('localReasoning');
      expect(result).toHaveProperty('streetSmartTip');
      expect(result).toHaveProperty('verdict');

      expect(result.trustScore).toBe(8.5);
      expect(result.safePicks).toHaveLength(3);
      expect(result.riskyPicks).toHaveLength(2);
      expect(result.verdict).toMatch(/^(Eat|Eat Carefully|Avoid)$/);
    });

    it('should handle empty inputs gracefully', () => {
      const result = formatter.formatEvaluation(
        5.0,
        [],
        [],
        '',
        '',
        mockContext
      );

      expect(result.safePicks.length).toBeGreaterThan(0);
      expect(result.riskyPicks.length).toBeGreaterThan(0);
      expect(result.localReasoning.length).toBeGreaterThan(0);
      expect(result.streetSmartTip.length).toBeGreaterThan(0);
    });
  });

  describe('generateVerdict', () => {
    it('should generate "Eat" for high trust scores', () => {
      const verdict = formatter.generateVerdict(8.5, mockContext);
      expect(verdict).toBe('Eat');
    });

    it('should generate "Eat Carefully" for medium trust scores', () => {
      const verdict = formatter.generateVerdict(5.5, mockContext);
      expect(verdict).toBe('Eat Carefully');
    });

    it('should generate "Avoid" for low trust scores', () => {
      const verdict = formatter.generateVerdict(3.0, mockContext);
      expect(verdict).toBe('Avoid');
    });

    it('should adjust verdict based on monsoon context', () => {
      const monsoonContext = {
        ...mockContext,
        seasonalFactors: {
          ...mockContext.seasonalFactors,
          monsoon: true
        }
      };

      const verdict = formatter.generateVerdict(7.5, monsoonContext);
      expect(verdict).toBe('Eat Carefully'); // Should be more cautious during monsoon
    });

    it('should adjust verdict based on raw assembly in hot weather', () => {
      const hotRawContext = {
        ...mockContext,
        cookingMethod: CookingMethod.RAW_ASSEMBLY,
        seasonalFactors: {
          ...mockContext.seasonalFactors,
          temperature: 'hot' as const
        }
      };

      const verdict = formatter.generateVerdict(7.5, hotRawContext);
      expect(verdict).toBe('Eat Carefully'); // Should be cautious with raw assembly in heat
    });
  });

  describe('Delhi-specific formatting', () => {
    it('should add local flair to safe picks', () => {
      const result = formatter.formatEvaluation(
        8.0,
        ['paratha', 'samosa'],
        [],
        'Test reasoning',
        'Test tip',
        mockContext
      );

      expect(result.safePicks.some(pick => pick.includes('Delhi'))).toBe(true);
    });

    it('should include Delhi context in reasoning', () => {
      const result = formatter.formatEvaluation(
        8.0,
        [],
        [],
        '',
        '',
        mockContext
      );

      expect(result.localReasoning).toContain('Chandni Chowk');
      expect(result.localReasoning.length).toBeGreaterThan(50);
    });

    it('should provide actionable street smart tips', () => {
      const result = formatter.formatEvaluation(
        8.0,
        [],
        [],
        'Test reasoning',
        '',
        mockContext
      );

      // Should start with action words or be made actionable
      expect(result.streetSmartTip).toMatch(/^(Ask|Look|Watch|Check|Avoid|Choose|Find|Listen|Pro tip|Delhi)/i);
    });
  });
});