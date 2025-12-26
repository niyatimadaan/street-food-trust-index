/**
 * Core interfaces for the Street Food Trust Index system
 */

import { StallType, TimeOfDay, CookingMethod, DelhiArea } from './enums';

/**
 * Input information about a street food stall
 */
export interface StallInfo {
  location?: string;
  stallType?: StallType;
  timeOfDay?: TimeOfDay;
  cookingMethod?: CookingMethod;
  foodItems?: string[];
  additionalContext?: string;
}

/**
 * Complete evaluation result for a street food stall
 */
export interface StallEvaluation {
  trustScore: number; // 0-10
  safePicks: string[];
  riskyPicks: string[];
  localReasoning: string;
  streetSmartTip: string;
  verdict: 'Eat' | 'Eat Carefully' | 'Avoid';
}

/**
 * Processed context information used for evaluation
 */
export interface EvaluationContext {
  stallType: StallType;
  location: DelhiArea;
  timeOfDay: TimeOfDay;
  cookingMethod: CookingMethod;
  seasonalFactors: SeasonalFactors;
}

/**
 * Seasonal factors that affect food safety
 */
export interface SeasonalFactors {
  temperature: 'hot' | 'moderate' | 'cold';
  humidity: 'high' | 'moderate' | 'low';
  monsoon: boolean;
  festival: boolean;
}

/**
 * Set of assumptions made when information is incomplete
 */
export interface AssumptionSet {
  assumptions: string[];
  confidence: number;
  impactOnEvaluation: 'Low' | 'Medium' | 'High';
}

/**
 * Main stall evaluator interface
 */
export interface StallEvaluator {
  evaluateStall(stallInfo: StallInfo): Promise<StallEvaluation>;
}

/**
 * Knowledge engine interface for evaluation logic
 */
export interface KnowledgeEngine {
  calculateTrustScore(context: EvaluationContext): number;
  getSafePicks(context: EvaluationContext): string[];
  getRiskyPicks(context: EvaluationContext): string[];
  getLocalReasoning(context: EvaluationContext): string;
  getStreetSmartTip(context: EvaluationContext): string;
}

/**
 * Context analyzer interface for input processing
 */
export interface ContextAnalyzer {
  analyzeStallInfo(input: StallInfo): EvaluationContext;
  makeLocalAssumptions(partialInfo: Partial<StallInfo>): AssumptionSet;
}

/**
 * Delhi-specific knowledge base interface
 */
export interface DelhiKnowledgeBase {
  areaProfiles: Map<DelhiArea, AreaProfile>;
  stallTypeRules: Map<StallType, StallTypeRules>;
  foodItemRisks: Map<string, FoodRiskProfile>;
  timeFactors: Map<TimeOfDay, TimeFactors>;
  seasonalAdjustments: SeasonalAdjustments;
}

/**
 * Profile information for a specific Delhi area
 */
export interface AreaProfile {
  reputation: number; // 1-10
  hygieneLevels: number; // 1-10
  touristFriendly: boolean;
  specialties: string[];
  commonRisks: string[];
  localTips: string[];
}

/**
 * Rules and scoring for different stall types
 */
export interface StallTypeRules {
  baseScore: number;
  cookingMethodMultipliers: Map<CookingMethod, number>;
  timeOfDayAdjustments: Map<TimeOfDay, number>;
  safeFoodCategories: string[];
  riskyFoodCategories: string[];
}

/**
 * Risk profile for specific food items
 */
export interface FoodRiskProfile {
  baseRisk: number; // 1-10
  timeDecayFactor: number;
  cookingMethodSafety: Map<CookingMethod, number>;
  seasonalRisks: Map<string, number>;
}

/**
 * Time-based factors affecting food safety
 */
export interface TimeFactors {
  freshnessMultiplier: number;
  crowdLevel: 'low' | 'medium' | 'high';
  vendorAlertness: number; // 1-10
  recommendedItems: string[];
  avoidItems: string[];
}

/**
 * Seasonal adjustments for different times of year
 */
export interface SeasonalAdjustments {
  summer: SeasonalProfile;
  monsoon: SeasonalProfile;
  winter: SeasonalProfile;
}

/**
 * Seasonal profile with risk adjustments
 */
export interface SeasonalProfile {
  riskMultiplier: number;
  avoidCategories: string[];
  preferCategories: string[];
  specialConsiderations: string[];
}