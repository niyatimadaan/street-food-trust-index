/**
 * Seasonal Adjustment Engine
 * Handles seasonal risk adjustments and recommendations based on Delhi weather patterns
 */

import { SeasonalAdjustments, SeasonalProfile } from '../types/interfaces';

export class SeasonalAdjustmentEngine {
  private seasonalAdjustments: SeasonalAdjustments;

  constructor(seasonalAdjustments: SeasonalAdjustments) {
    this.seasonalAdjustments = seasonalAdjustments;
  }

  /**
   * Determine current season based on month
   */
  public getCurrentSeason(month?: number): string {
    const currentMonth = month || new Date().getMonth() + 1; // 1-12

    if (currentMonth >= 4 && currentMonth <= 6) {
      return 'summer';
    } else if (currentMonth >= 7 && currentMonth <= 9) {
      return 'monsoon';
    } else {
      return 'winter'; // Oct-Mar
    }
  }

  /**
   * Get seasonal profile for current or specified season
   */
  public getSeasonalProfile(season?: string): SeasonalProfile {
    const currentSeason = season || this.getCurrentSeason();
    
    switch (currentSeason) {
      case 'summer':
        return this.seasonalAdjustments.summer;
      case 'monsoon':
        return this.seasonalAdjustments.monsoon;
      case 'winter':
        return this.seasonalAdjustments.winter;
      default:
        return this.seasonalAdjustments.winter; // Default to winter
    }
  }

  /**
   * Apply seasonal risk adjustment to base score
   */
  public applySeasonalAdjustment(baseScore: number, season?: string): number {
    const profile = this.getSeasonalProfile(season);
    const adjustedScore = baseScore / profile.riskMultiplier;
    
    return Math.max(0, Math.min(10, adjustedScore));
  }

  /**
   * Get foods to avoid in current season
   */
  public getFoodsToAvoid(season?: string): string[] {
    const profile = this.getSeasonalProfile(season);
    return [...profile.avoidCategories];
  }

  /**
   * Get preferred foods for current season
   */
  public getPreferredFoods(season?: string): string[] {
    const profile = this.getSeasonalProfile(season);
    return [...profile.preferCategories];
  }

  /**
   * Get seasonal considerations and warnings
   */
  public getSeasonalConsiderations(season?: string): string[] {
    const profile = this.getSeasonalProfile(season);
    return [...profile.specialConsiderations];
  }

  /**
   * Check if a food category should be avoided in current season
   */
  public shouldAvoidFoodCategory(foodCategory: string, season?: string): boolean {
    const profile = this.getSeasonalProfile(season);
    const lowerCategory = foodCategory.toLowerCase();
    
    return profile.avoidCategories.some(avoidCategory => 
      lowerCategory.includes(avoidCategory.toLowerCase()) ||
      avoidCategory.toLowerCase().includes(lowerCategory)
    );
  }

  /**
   * Check if a food category is preferred in current season
   */
  public isPreferredFoodCategory(foodCategory: string, season?: string): boolean {
    const profile = this.getSeasonalProfile(season);
    const lowerCategory = foodCategory.toLowerCase();
    
    return profile.preferCategories.some(preferCategory => 
      lowerCategory.includes(preferCategory.toLowerCase()) ||
      preferCategory.toLowerCase().includes(lowerCategory)
    );
  }

  /**
   * Generate seasonal advice for food choices
   */
  public generateSeasonalAdvice(season?: string): {
    generalAdvice: string;
    avoidanceAdvice: string[];
    preferenceAdvice: string[];
    specialWarnings: string[];
  } {
    const currentSeason = season || this.getCurrentSeason();
    const profile = this.getSeasonalProfile(currentSeason);

    let generalAdvice: string;
    switch (currentSeason) {
      case 'summer':
        generalAdvice = 'Summer heat increases food spoilage risk significantly. Stick to fried and grilled items from reputable vendors.';
        break;
      case 'monsoon':
        generalAdvice = 'Monsoon season brings water contamination risks. Avoid street-side vendors and prefer covered, established stalls.';
        break;
      case 'winter':
        generalAdvice = 'Winter is the safest season for street food exploration. Lower temperatures reduce spoilage risk across all food types.';
        break;
      default:
        generalAdvice = 'Exercise normal caution with street food choices.';
    }

    const avoidanceAdvice = profile.avoidCategories.map(category => 
      `Avoid ${category} during ${currentSeason} season`
    );

    const preferenceAdvice = profile.preferCategories.map(category => 
      `${category} are safer choices during ${currentSeason}`
    );

    const specialWarnings = [...profile.specialConsiderations];

    return {
      generalAdvice,
      avoidanceAdvice,
      preferenceAdvice,
      specialWarnings
    };
  }

  /**
   * Calculate seasonal risk multiplier for specific conditions
   */
  public calculateSeasonalRiskMultiplier(
    temperature: number, // Celsius
    humidity: number, // Percentage
    isRaining: boolean
  ): number {
    let multiplier = 1.0;

    // Temperature adjustments
    if (temperature > 35) {
      multiplier *= 1.5; // Very hot
    } else if (temperature > 30) {
      multiplier *= 1.3; // Hot
    } else if (temperature < 15) {
      multiplier *= 0.8; // Cool
    }

    // Humidity adjustments
    if (humidity > 80) {
      multiplier *= 1.2; // High humidity
    } else if (humidity < 40) {
      multiplier *= 0.9; // Low humidity
    }

    // Rain adjustments
    if (isRaining) {
      multiplier *= 1.4; // Rain increases contamination risk
    }

    return Math.max(0.5, Math.min(2.0, multiplier));
  }

  /**
   * Get time-of-year specific recommendations
   */
  public getTimeOfYearRecommendations(month: number): {
    season: string;
    riskLevel: 'low' | 'medium' | 'high';
    topRecommendations: string[];
    mainWarnings: string[];
  } {
    const season = this.getCurrentSeason(month);
    const profile = this.getSeasonalProfile(season);

    let riskLevel: 'low' | 'medium' | 'high';
    if (profile.riskMultiplier <= 1.0) {
      riskLevel = 'low';
    } else if (profile.riskMultiplier <= 1.3) {
      riskLevel = 'medium';
    } else {
      riskLevel = 'high';
    }

    const topRecommendations = profile.preferCategories.slice(0, 3);
    const mainWarnings = profile.specialConsiderations.slice(0, 2);

    return {
      season,
      riskLevel,
      topRecommendations,
      mainWarnings
    };
  }
}