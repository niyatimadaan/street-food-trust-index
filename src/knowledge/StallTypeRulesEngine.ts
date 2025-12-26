/**
 * Stall Type Rules Engine
 * Handles stall-specific scoring and safety rules based on research data
 */

import { StallType, CookingMethod, TimeOfDay } from '../types/enums';
import { StallTypeRules } from '../types/interfaces';

export class StallTypeRulesEngine {
  /**
   * Calculate base score adjustment based on stall type and cooking method
   */
  public calculateStallTypeScore(
    stallType: StallType,
    cookingMethod: CookingMethod,
    timeOfDay: TimeOfDay,
    rules: StallTypeRules
  ): number {
    let score = rules.baseScore;

    // Apply cooking method multiplier
    const cookingMultiplier = rules.cookingMethodMultipliers.get(cookingMethod) || 1.0;
    score *= cookingMultiplier;

    // Apply time of day adjustment
    const timeAdjustment = rules.timeOfDayAdjustments.get(timeOfDay) || 1.0;
    score *= timeAdjustment;

    // Ensure score stays within bounds
    return Math.max(0, Math.min(10, score));
  }

  /**
   * Get safe food categories for a stall type
   */
  public getSafeFoodCategories(stallType: StallType, rules: StallTypeRules): string[] {
    return [...rules.safeFoodCategories];
  }

  /**
   * Get risky food categories for a stall type
   */
  public getRiskyFoodCategories(stallType: StallType, rules: StallTypeRules): string[] {
    return [...rules.riskyFoodCategories];
  }

  /**
   * Determine if a food item is safe for a given stall type
   */
  public isFoodItemSafeForStallType(
    foodItem: string,
    stallType: StallType,
    rules: StallTypeRules
  ): boolean {
    const lowerFoodItem = foodItem.toLowerCase();
    
    // Check if item falls into risky categories
    for (const riskyCategory of rules.riskyFoodCategories) {
      if (this.itemMatchesCategory(lowerFoodItem, riskyCategory)) {
        return false;
      }
    }

    // Check if item falls into safe categories
    for (const safeCategory of rules.safeFoodCategories) {
      if (this.itemMatchesCategory(lowerFoodItem, safeCategory)) {
        return true;
      }
    }

    // Default to neutral if no category match
    return true;
  }

  /**
   * Check if a food item matches a category description
   */
  private itemMatchesCategory(foodItem: string, category: string): boolean {
    const categoryLower = category.toLowerCase();
    
    // Water-based items
    if (categoryLower.includes('water-based') || categoryLower.includes('water')) {
      return foodItem.includes('gol gappa') || 
             foodItem.includes('pani puri') || 
             foodItem.includes('chaat') ||
             foodItem.includes('juice');
    }

    // Dairy items
    if (categoryLower.includes('dairy')) {
      return foodItem.includes('dahi') || 
             foodItem.includes('kulfi') || 
             foodItem.includes('lassi') ||
             foodItem.includes('milk') ||
             foodItem.includes('cream');
    }

    // Fried items
    if (categoryLower.includes('fried')) {
      return foodItem.includes('samosa') || 
             foodItem.includes('pakora') || 
             foodItem.includes('bhature') ||
             foodItem.includes('kachori') ||
             foodItem.includes('jalebi');
    }

    // Grilled items
    if (categoryLower.includes('grilled')) {
      return foodItem.includes('kebab') || 
             foodItem.includes('tikka') || 
             foodItem.includes('tandoor');
    }

    // Fresh cooked
    if (categoryLower.includes('fresh cooked') || categoryLower.includes('cooked')) {
      return foodItem.includes('paratha') || 
             foodItem.includes('roti') || 
             foodItem.includes('naan') ||
             foodItem.includes('chole');
    }

    // Raw assembly
    if (categoryLower.includes('raw assembly') || categoryLower.includes('raw')) {
      return foodItem.includes('chaat') || 
             foodItem.includes('salad') || 
             foodItem.includes('fruit');
    }

    // Direct string matching as fallback
    return foodItem.includes(categoryLower) || categoryLower.includes(foodItem);
  }

  /**
   * Get stall-specific recommendations based on time and cooking method
   */
  public getStallSpecificRecommendations(
    stallType: StallType,
    cookingMethod: CookingMethod,
    timeOfDay: TimeOfDay,
    rules: StallTypeRules
  ): {
    recommendations: string[];
    warnings: string[];
  } {
    const recommendations: string[] = [];
    const warnings: string[] = [];

    // Time-based recommendations
    const timeAdjustment = rules.timeOfDayAdjustments.get(timeOfDay) || 1.0;
    if (timeAdjustment > 1.0) {
      recommendations.push(`${timeOfDay.replace('_', ' ')} is a good time for this stall type`);
    } else if (timeAdjustment < 0.8) {
      warnings.push(`${timeOfDay.replace('_', ' ')} is not ideal for this stall type`);
    }

    // Cooking method recommendations
    const cookingMultiplier = rules.cookingMethodMultipliers.get(cookingMethod) || 1.0;
    if (cookingMultiplier > 1.1) {
      recommendations.push(`${cookingMethod.replace('_', ' ')} items are particularly safe here`);
    } else if (cookingMultiplier < 0.7) {
      warnings.push(`Be cautious with ${cookingMethod.replace('_', ' ')} items at this stall type`);
    }

    // Stall-specific advice
    switch (stallType) {
      case StallType.STREET_CART:
        recommendations.push('Look for high customer turnover');
        warnings.push('Avoid items that have been sitting out');
        break;
      case StallType.PERMANENT_SHOP:
        recommendations.push('Generally more reliable for consistent quality');
        break;
      case StallType.MARKET_STALL:
        recommendations.push('Best during peak market hours');
        warnings.push('Quality may vary at closing time');
        break;
      case StallType.ROADSIDE_VENDOR:
        recommendations.push('Stick to items cooked fresh in front of you');
        warnings.push('Highest risk category - be extra cautious');
        break;
      case StallType.FOOD_TRUCK:
        recommendations.push('Usually maintains better hygiene standards');
        break;
    }

    return { recommendations, warnings };
  }
}