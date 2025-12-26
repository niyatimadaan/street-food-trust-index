/**
 * Street Food Trust Index - Main Entry Point
 * A knowledge-based advisory system for evaluating street food stalls in Delhi
 */

export * from './types';
export { ContextAnalyzer } from './knowledge/ContextAnalyzer';
export { KnowledgeEngineImpl as KnowledgeEngine } from './knowledge/KnowledgeEngine';
export { OutputFormatter } from './knowledge/OutputFormatter';
export { StallEvaluator } from './StallEvaluator';

import { StallEvaluator } from './StallEvaluator';

// Main class for backward compatibility and convenience
export class StreetFoodTrustIndex {
  private evaluator: StallEvaluator;

  constructor() {
    this.evaluator = new StallEvaluator();
  }

  /**
   * Evaluate a street food stall
   */
  public async evaluateStall(stallInfo: any): Promise<any> {
    return this.evaluator.evaluateStall(stallInfo);
  }

  /**
   * Check system health
   */
  public async healthCheck(): Promise<any> {
    return this.evaluator.healthCheck();
  }
}