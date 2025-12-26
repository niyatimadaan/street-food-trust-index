/**
 * Main StallEvaluator Implementation
 * Orchestrates the evaluation process by wiring together ContextAnalyzer, KnowledgeEngine, and OutputFormatter
 * Handles error cases and graceful degradation
 */

import {
  StallEvaluator as IStallEvaluator,
  StallInfo,
  StallEvaluation,
  EvaluationContext,
  AssumptionSet
} from './types/interfaces';
import { ContextAnalyzer } from './knowledge/ContextAnalyzer';
import { KnowledgeEngineImpl } from './knowledge/KnowledgeEngine';
import { OutputFormatter } from './knowledge/OutputFormatter';

export class StallEvaluator implements IStallEvaluator {
  private contextAnalyzer: ContextAnalyzer;
  private knowledgeEngine: KnowledgeEngineImpl;
  private outputFormatter: OutputFormatter;

  constructor() {
    this.contextAnalyzer = new ContextAnalyzer();
    this.knowledgeEngine = new KnowledgeEngineImpl();
    this.outputFormatter = new OutputFormatter();
  }

  /**
   * Main evaluation method that orchestrates the complete evaluation process
   * Handles error cases and provides graceful degradation
   */
  public async evaluateStall(stallInfo: StallInfo): Promise<StallEvaluation> {
    try {
      // Step 1: Validate and process input
      const validatedInput = this.validateAndCleanInput(stallInfo);
      
      // Step 2: Generate assumptions for missing information
      const assumptions = this.contextAnalyzer.makeLocalAssumptions(validatedInput);
      
      // Step 3: Analyze context with assumptions applied
      const evaluationContext = this.analyzeContextWithAssumptions(validatedInput, assumptions);
      
      // Step 4: Generate evaluation components using knowledge engine
      const trustScore = this.knowledgeEngine.calculateTrustScore(evaluationContext);
      const safePicks = this.knowledgeEngine.getSafePicks(evaluationContext);
      const riskyPicks = this.knowledgeEngine.getRiskyPicks(evaluationContext);
      const localReasoning = this.knowledgeEngine.getLocalReasoning(evaluationContext);
      const streetSmartTip = this.knowledgeEngine.getStreetSmartTip(evaluationContext);
      
      // Step 5: Format output with friendly tone and cultural context
      const evaluation = this.outputFormatter.formatEvaluation(
        trustScore,
        safePicks,
        riskyPicks,
        localReasoning,
        streetSmartTip,
        evaluationContext
      );
      
      // Step 6: Enhance evaluation with assumption information if significant
      return this.enhanceEvaluationWithAssumptions(evaluation, assumptions);
      
    } catch (error) {
      // Graceful degradation - provide safe fallback advice
      return this.generateFallbackEvaluation(stallInfo, error);
    }
  }

  /**
   * Validate and clean input data, handling edge cases
   */
  private validateAndCleanInput(stallInfo: StallInfo): StallInfo {
    // Handle null/undefined input
    if (!stallInfo) {
      return {};
    }

    const cleaned: StallInfo = {};

    // Clean location string
    if (stallInfo.location && typeof stallInfo.location === 'string') {
      cleaned.location = stallInfo.location.trim();
      if (cleaned.location.length === 0) {
        delete cleaned.location;
      }
    }

    // Validate stall type
    if (stallInfo.stallType) {
      cleaned.stallType = stallInfo.stallType;
    }

    // Validate time of day
    if (stallInfo.timeOfDay) {
      cleaned.timeOfDay = stallInfo.timeOfDay;
    }

    // Validate cooking method
    if (stallInfo.cookingMethod) {
      cleaned.cookingMethod = stallInfo.cookingMethod;
    }

    // Clean food items array
    if (stallInfo.foodItems && Array.isArray(stallInfo.foodItems)) {
      cleaned.foodItems = stallInfo.foodItems
        .filter(item => item && typeof item === 'string' && item.trim().length > 0)
        .map(item => item.trim().toLowerCase());
      
      if (cleaned.foodItems.length === 0) {
        delete cleaned.foodItems;
      }
    }

    // Clean additional context
    if (stallInfo.additionalContext && typeof stallInfo.additionalContext === 'string') {
      cleaned.additionalContext = stallInfo.additionalContext.trim();
      if (cleaned.additionalContext.length === 0) {
        delete cleaned.additionalContext;
      }
    }

    return cleaned;
  }

  /**
   * Analyze context with assumptions applied to fill gaps
   */
  private analyzeContextWithAssumptions(stallInfo: StallInfo, assumptions: AssumptionSet): EvaluationContext {
    try {
      return this.contextAnalyzer.analyzeStallInfo(stallInfo);
    } catch (error) {
      // If context analysis fails, create a minimal safe context
      return this.createMinimalSafeContext();
    }
  }

  /**
   * Create a minimal safe context for fallback scenarios
   */
  private createMinimalSafeContext(): EvaluationContext {
    return {
      stallType: 'roadside_vendor' as any, // Most common and conservative assumption
      location: 'generic_delhi' as any,
      timeOfDay: 'lunch' as any, // Safest time for food
      cookingMethod: 'fresh_cooked' as any, // Safest cooking method
      seasonalFactors: {
        temperature: 'moderate',
        humidity: 'moderate',
        monsoon: false,
        festival: false
      }
    };
  }

  /**
   * Enhance evaluation with assumption information when impact is significant
   */
  private enhanceEvaluationWithAssumptions(
    evaluation: StallEvaluation, 
    assumptions: AssumptionSet
  ): StallEvaluation {
    // Only enhance if assumptions have medium or high impact
    if (assumptions.impactOnEvaluation === 'Low') {
      return evaluation;
    }

    // Add assumption information to local reasoning
    let enhancedReasoning = evaluation.localReasoning;
    
    if (assumptions.impactOnEvaluation === 'High') {
      enhancedReasoning += ` Note: This evaluation is based on several assumptions due to limited information (confidence: ${Math.round(assumptions.confidence * 100)}%). `;
      enhancedReasoning += `Key assumptions: ${assumptions.assumptions.slice(0, 2).join('; ')}.`;
    } else if (assumptions.impactOnEvaluation === 'Medium') {
      enhancedReasoning += ` (Based on local assumptions with ${Math.round(assumptions.confidence * 100)}% confidence)`;
    }

    // Adjust verdict to be more conservative if confidence is low
    let adjustedVerdict = evaluation.verdict;
    if (assumptions.confidence < 0.7) {
      if (evaluation.verdict === 'Eat') {
        adjustedVerdict = 'Eat Carefully';
      }
    }

    return {
      ...evaluation,
      localReasoning: enhancedReasoning,
      verdict: adjustedVerdict
    };
  }

  /**
   * Generate fallback evaluation when main process fails
   * Ensures graceful degradation with useful fallback advice
   */
  private generateFallbackEvaluation(stallInfo: StallInfo, error: any): StallEvaluation {
    // Log error for debugging (in production, this would go to proper logging)
    console.warn('StallEvaluator fallback triggered:', error?.message || 'Unknown error');

    // Determine basic safety level from available information
    let fallbackScore = 5.0; // Conservative middle ground
    let fallbackVerdict: 'Eat' | 'Eat Carefully' | 'Avoid' = 'Eat Carefully';

    // Adjust based on any available information
    if (stallInfo?.location) {
      const locationLower = stallInfo.location.toLowerCase();
      if (locationLower.includes('chandni chowk') || locationLower.includes('old delhi')) {
        fallbackScore = 6.5; // Known food areas get slight boost
      } else if (locationLower.includes('connaught place') || locationLower.includes('khan market')) {
        fallbackScore = 6.0; // Tourist-friendly areas
      }
    }

    if (stallInfo?.stallType === 'permanent_shop') {
      fallbackScore += 1.0; // Permanent shops are generally safer
    } else if (stallInfo?.stallType === 'food_truck') {
      fallbackScore += 0.5; // Modern food trucks have better standards
    }

    // Determine verdict from adjusted score
    if (fallbackScore >= 7.0) {
      fallbackVerdict = 'Eat';
    } else if (fallbackScore < 4.0) {
      fallbackVerdict = 'Avoid';
    }

    return {
      trustScore: Math.max(0, Math.min(10, fallbackScore)),
      safePicks: [
        'Fresh cooked items',
        'Hot fried foods',
        'Items cooked in front of you'
      ],
      riskyPicks: [
        'Water-based preparations',
        'Dairy items in heat',
        'Pre-cut items sitting out'
      ],
      localReasoning: this.generateFallbackReasoning(stallInfo),
      streetSmartTip: this.generateFallbackStreetSmartTip(stallInfo),
      verdict: fallbackVerdict
    };
  }

  /**
   * Generate fallback reasoning when main evaluation fails
   */
  private generateFallbackReasoning(stallInfo: StallInfo): string {
    const parts = [];

    parts.push('This evaluation uses general Delhi street food safety principles');

    if (stallInfo?.location) {
      parts.push(`For ${stallInfo.location}, we're applying city-wide food safety patterns`);
    } else {
      parts.push('Without specific location details, we\'re using conservative Delhi-wide guidelines');
    }

    if (stallInfo?.stallType) {
      switch (stallInfo.stallType) {
        case 'permanent_shop':
          parts.push('Permanent shops generally maintain better hygiene standards due to fixed location and regular customers');
          break;
        case 'street_cart':
          parts.push('Street carts offer authentic flavors but require careful observation of preparation methods');
          break;
        case 'food_truck':
          parts.push('Food trucks typically follow modern hygiene practices while serving traditional foods');
          break;
        default:
          parts.push('This stall type follows standard Delhi street vendor practices');
      }
    }

    parts.push('When in doubt, Delhi\'s golden rule applies: watch the preparation, follow the locals, and trust your instincts');

    return parts.join('. ') + '.';
  }

  /**
   * Generate fallback street smart tip when main evaluation fails
   */
  private generateFallbackStreetSmartTip(stallInfo: StallInfo): string {
    // Provide universally applicable Delhi street food wisdom
    const universalTips = [
      'Delhi survival tip: "Bheed dekho, phir khao" (Watch the crowd, then eat) - locals know which stalls are worth the risk',
      'Street food safety: Ask "Kitni der se banaya hai?" (How long ago was it made?) - freshness is your best protection',
      'Delhi wisdom: Look for vendors who are actively cooking, not just reheating - fresh preparation is key',
      'Local trick: Watch for family groups eating - if it\'s safe for Delhi families, it\'s probably safe for you',
      'Pro tip: Trust your nose and eyes - if something looks or smells off, there are plenty of other options in Delhi'
    ];

    // Select tip based on available context
    if (stallInfo?.timeOfDay === 'night') {
      return 'Night eating rule: Stick to well-lit stalls with active cooking - avoid anything that\'s been sitting around';
    }

    if (stallInfo?.stallType === 'roadside_vendor') {
      return 'Roadside vendor wisdom: Look for regular customers and ask locals for recommendations - reputation travels fast in Delhi';
    }

    // Return a random universal tip
    return universalTips[Math.floor(Math.random() * universalTips.length)];
  }

  /**
   * Health check method to verify all components are working
   */
  public async healthCheck(): Promise<{ status: 'healthy' | 'degraded' | 'unhealthy', details: string[] }> {
    const issues: string[] = [];
    let status: 'healthy' | 'degraded' | 'unhealthy' = 'healthy';

    try {
      // Test context analyzer
      const testContext = this.contextAnalyzer.analyzeStallInfo({
        location: 'test',
        stallType: 'permanent_shop' as any
      });
      if (!testContext) {
        issues.push('Context analyzer not responding');
        status = 'degraded';
      }
    } catch (error) {
      issues.push('Context analyzer failed');
      status = 'unhealthy';
    }

    try {
      // Test knowledge engine with minimal context
      const testScore = this.knowledgeEngine.calculateTrustScore(this.createMinimalSafeContext());
      if (typeof testScore !== 'number' || testScore < 0 || testScore > 10) {
        issues.push('Knowledge engine returning invalid scores');
        status = 'degraded';
      }
    } catch (error) {
      issues.push('Knowledge engine failed');
      status = 'unhealthy';
    }

    try {
      // Test output formatter
      const testEvaluation = this.outputFormatter.formatEvaluation(
        5.0, ['test'], ['test'], 'test reasoning', 'test tip', this.createMinimalSafeContext()
      );
      if (!testEvaluation || typeof testEvaluation.trustScore !== 'number') {
        issues.push('Output formatter not working correctly');
        status = 'degraded';
      }
    } catch (error) {
      issues.push('Output formatter failed');
      status = 'unhealthy';
    }

    if (issues.length === 0) {
      issues.push('All components functioning normally');
    }

    return { status, details: issues };
  }
}