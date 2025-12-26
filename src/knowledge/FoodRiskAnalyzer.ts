/**
 * Food Risk Analyzer
 * Analyzes risk levels for specific food items based on preparation method,
 * time factors, and seasonal considerations
 */

import { CookingMethod } from '../types/enums';
import { FoodRiskProfile } from '../types/interfaces';

export class FoodRiskAnalyzer {
  /**
   * Calculate risk score for a specific food item
   */
  public calculateFoodRisk(
    foodItem: string,
    cookingMethod: CookingMethod,
    hoursOld: number,
    season: string,
    riskProfile: FoodRiskProfile
  ): number {
    let risk = riskProfile.baseRisk;

    // Apply cooking method safety factor
    const cookingSafety = riskProfile.cookingMethodSafety.get(cookingMethod) || 1.0;
    risk *= (2 - cookingSafety); // Invert safety to risk (higher safety = lower risk)

    // Apply time decay factor
    risk *= Math.pow(riskProfile.timeDecayFactor, hoursOld);

    // Apply seasonal risk
    const seasonalRisk = riskProfile.seasonalRisks.get(season) || 1.0;
    risk *= seasonalRisk;

    // Ensure risk stays within bounds
    return Math.max(0, Math.min(10, risk));
  }

  /**
   * Get safe preparation methods for a food item
   */
  public getSafePreparationMethods(riskProfile: FoodRiskProfile): CookingMethod[] {
    const safeMethods: CookingMethod[] = [];
    
    for (const [method, safety] of riskProfile.cookingMethodSafety.entries()) {
      if (safety >= 0.8) {
        safeMethods.push(method);
      }
    }

    return safeMethods;
  }

  /**
   * Get risky preparation methods for a food item
   */
  public getRiskyPreparationMethods(riskProfile: FoodRiskProfile): CookingMethod[] {
    const riskyMethods: CookingMethod[] = [];
    
    for (const [method, safety] of riskProfile.cookingMethodSafety.entries()) {
      if (safety < 0.6) {
        riskyMethods.push(method);
      }
    }

    return riskyMethods;
  }

  /**
   * Determine maximum safe age for a food item
   */
  public getMaxSafeAge(riskProfile: FoodRiskProfile, acceptableRisk: number = 5): number {
    if (riskProfile.timeDecayFactor <= 1.0) {
      return 24; // If no decay, assume 24 hours max
    }

    // Calculate hours until risk exceeds acceptable level
    const baseRisk = riskProfile.baseRisk;
    const decayFactor = riskProfile.timeDecayFactor;
    
    // Solve: baseRisk * (decayFactor ^ hours) = acceptableRisk
    const maxHours = Math.log(acceptableRisk / baseRisk) / Math.log(decayFactor);
    
    return Math.max(0, Math.min(24, maxHours));
  }

  /**
   * Get seasonal recommendations for a food item
   */
  public getSeasonalRecommendations(riskProfile: FoodRiskProfile): {
    bestSeasons: string[];
    worstSeasons: string[];
    seasonalTips: Map<string, string>;
  } {
    const bestSeasons: string[] = [];
    const worstSeasons: string[] = [];
    const seasonalTips = new Map<string, string>();

    for (const [season, riskMultiplier] of riskProfile.seasonalRisks.entries()) {
      if (riskMultiplier <= 0.9) {
        bestSeasons.push(season);
        seasonalTips.set(season, `Lower risk during ${season} - good time to try this item`);
      } else if (riskMultiplier >= 1.3) {
        worstSeasons.push(season);
        seasonalTips.set(season, `Higher risk during ${season} - be extra cautious`);
      } else {
        seasonalTips.set(season, `Normal risk during ${season}`);
      }
    }

    return { bestSeasons, worstSeasons, seasonalTips };
  }

  /**
   * Generate food-specific safety tips
   */
  public generateFoodSafetyTips(
    foodItem: string,
    riskProfile: FoodRiskProfile,
    cookingMethod: CookingMethod,
    season: string
  ): string[] {
    const tips: string[] = [];
    const lowerFoodItem = foodItem.toLowerCase();

    // General tips based on base risk
    if (riskProfile.baseRisk >= 7) {
      tips.push('This is a high-risk item - only eat from trusted vendors');
    } else if (riskProfile.baseRisk >= 5) {
      tips.push('Moderate risk item - ensure it\'s fresh and properly prepared');
    }

    // Cooking method specific tips
    const cookingSafety = riskProfile.cookingMethodSafety.get(cookingMethod) || 1.0;
    if (cookingSafety < 0.6) {
      tips.push(`${cookingMethod.replace('_', ' ')} preparation increases risk - be extra careful`);
    } else if (cookingSafety > 1.0) {
      tips.push(`${cookingMethod.replace('_', ' ')} preparation is safer for this item`);
    }

    // Time-based tips
    if (riskProfile.timeDecayFactor > 1.2) {
      tips.push('This item deteriorates quickly - ensure it\'s freshly made');
    }

    // Seasonal tips
    const seasonalRisk = riskProfile.seasonalRisks.get(season) || 1.0;
    if (seasonalRisk > 1.3) {
      tips.push(`Extra caution needed during ${season} season`);
    }

    // Item-specific tips
    if (lowerFoodItem.includes('gol gappa') || lowerFoodItem.includes('pani puri')) {
      tips.push('Check water quality - ask if they use filtered water');
      tips.push('Look for vendors who change water frequently');
    } else if (lowerFoodItem.includes('dahi') || lowerFoodItem.includes('kulfi')) {
      tips.push('Ensure dairy items are kept properly chilled');
      tips.push('Avoid if vendor doesn\'t have proper refrigeration');
    } else if (lowerFoodItem.includes('chaat')) {
      tips.push('Watch the vendor prepare it fresh');
      tips.push('Avoid pre-mixed chutneys sitting out');
    } else if (lowerFoodItem.includes('kebab') || lowerFoodItem.includes('tikka')) {
      tips.push('Ensure meat is cooked thoroughly');
      tips.push('Look for high turnover to ensure freshness');
    }

    return tips;
  }

  /**
   * Categorize food items by risk level
   */
  public categorizeFoodsByRisk(
    foodItems: string[],
    riskProfiles: Map<string, FoodRiskProfile>,
    cookingMethod: CookingMethod,
    season: string
  ): {
    lowRisk: string[];
    mediumRisk: string[];
    highRisk: string[];
  } {
    const lowRisk: string[] = [];
    const mediumRisk: string[] = [];
    const highRisk: string[] = [];

    for (const item of foodItems) {
      const profile = this.findBestMatchingProfile(item, riskProfiles);
      if (!profile) {
        mediumRisk.push(item); // Default to medium if no profile found
        continue;
      }

      const risk = this.calculateFoodRisk(item, cookingMethod, 0, season, profile);
      
      if (risk <= 3) {
        lowRisk.push(item);
      } else if (risk <= 6) {
        mediumRisk.push(item);
      } else {
        highRisk.push(item);
      }
    }

    return { lowRisk, mediumRisk, highRisk };
  }

  /**
   * Find the best matching risk profile for a food item
   */
  private findBestMatchingProfile(
    foodItem: string,
    riskProfiles: Map<string, FoodRiskProfile>
  ): FoodRiskProfile | null {
    const lowerFoodItem = foodItem.toLowerCase();

    // Direct match first
    for (const [profileKey, profile] of riskProfiles.entries()) {
      if (lowerFoodItem.includes(profileKey.toLowerCase()) || 
          profileKey.toLowerCase().includes(lowerFoodItem)) {
        return profile;
      }
    }

    // Partial match
    for (const [profileKey, profile] of riskProfiles.entries()) {
      const profileWords = profileKey.toLowerCase().split(' ');
      const itemWords = lowerFoodItem.split(' ');
      
      for (const profileWord of profileWords) {
        for (const itemWord of itemWords) {
          if (profileWord.includes(itemWord) || itemWord.includes(profileWord)) {
            return profile;
          }
        }
      }
    }

    return null;
  }
}