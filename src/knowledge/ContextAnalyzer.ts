/**
 * Context Analyzer for processing user input and extracting stall details
 * Handles parsing, location mapping, and stall type identification
 */

import {
  StallInfo,
  EvaluationContext,
  AssumptionSet,
  ContextAnalyzer as IContextAnalyzer,
  SeasonalFactors
} from '../types';
import {
  StallType,
  TimeOfDay,
  CookingMethod,
  DelhiArea
} from '../types';

export class ContextAnalyzer implements IContextAnalyzer {
  
  /**
   * Analyzes stall information and converts it to evaluation context
   */
  analyzeStallInfo(input: StallInfo): EvaluationContext {
    const location = this.mapLocationToDelhiArea(input.location);
    const stallType = this.identifyStallType(input);
    const timeOfDay = this.determineTimeOfDay(input.timeOfDay);
    const cookingMethod = this.identifyCookingMethod(input);
    const seasonalFactors = this.getCurrentSeasonalFactors();

    return {
      stallType,
      location,
      timeOfDay,
      cookingMethod,
      seasonalFactors
    };
  }

  /**
   * Makes reasonable local assumptions when information is incomplete
   * Generates assumptions based on Delhi street food knowledge and local practices
   */
  makeLocalAssumptions(partialInfo: Partial<StallInfo>): AssumptionSet {
    const assumptions: string[] = [];
    let confidence = 1.0;
    let impactLevel: 'Low' | 'Medium' | 'High' = 'Low';

    // Location assumptions - critical for Delhi-specific evaluation
    if (!partialInfo.location) {
      assumptions.push("Assuming generic Delhi location - evaluation will use city-wide patterns rather than area-specific insights");
      confidence *= 0.8;
      impactLevel = 'Medium';
    } else {
      // Validate if location can be mapped to known Delhi areas
      const mappedArea = this.mapLocationToDelhiArea(partialInfo.location);
      if (mappedArea === DelhiArea.GENERIC_DELHI && partialInfo.location.toLowerCase() !== 'delhi') {
        assumptions.push(`Location "${partialInfo.location}" not recognized as major Delhi area - using generic Delhi patterns`);
        confidence *= 0.85;
        impactLevel = 'Medium';
      }
    }

    // Stall type assumptions - affects safety evaluation significantly
    if (!partialInfo.stallType) {
      const context = partialInfo.additionalContext?.toLowerCase() || '';
      
      if (context.includes('cart') || context.includes('thela') || context.includes('mobile')) {
        assumptions.push("Inferred street cart from context - mobile vendors have different risk profiles");
        confidence *= 0.9;
      } else if (context.includes('shop') || context.includes('dukaan') || context.includes('permanent') || context.includes('established')) {
        assumptions.push("Inferred permanent shop from context - established vendors typically have better hygiene");
        confidence *= 0.9;
      } else if (context.includes('market') || partialInfo.location?.toLowerCase().includes('market')) {
        assumptions.push("Inferred market stall from location context - market stalls have moderate oversight");
        confidence *= 0.85;
      } else {
        assumptions.push("Assuming roadside vendor as most common Delhi stall type - moderate risk profile");
        confidence *= 0.7;
        impactLevel = 'High';
      }
    }

    // Time assumptions - affects food freshness and vendor alertness
    if (!partialInfo.timeOfDay) {
      const currentHour = new Date().getHours();
      const timeDescription = this.getTimeDescription(currentHour);
      assumptions.push(`Assuming current time (${timeDescription}) - food freshness and crowd levels vary by time`);
      confidence *= 0.9;
      if (currentHour < 6 || currentHour > 22) {
        impactLevel = 'Medium'; // Late night/early morning affects safety
      }
    }

    // Cooking method assumptions - critical for food safety assessment
    if (!partialInfo.cookingMethod) {
      const foodItems = partialInfo.foodItems?.map(item => item.toLowerCase()) || [];
      const context = partialInfo.additionalContext?.toLowerCase() || '';
      
      if (foodItems.some(item => this.isRawAssemblyFood(item))) {
        assumptions.push("Inferred raw assembly method from food items - higher risk due to uncooked ingredients");
        confidence *= 0.85;
        impactLevel = 'High';
      } else if (foodItems.some(item => this.isFriedFood(item)) || context.includes('fried')) {
        assumptions.push("Inferred fried-to-order method - generally safer due to high cooking temperatures");
        confidence *= 0.9;
      } else if (foodItems.some(item => this.isPreCookedFood(item))) {
        assumptions.push("Inferred pre-cooked method - safety depends on storage time and temperature");
        confidence *= 0.8;
        impactLevel = 'Medium';
      } else {
        assumptions.push("Assuming fresh cooked method as safest default - may overestimate safety if actual method differs");
        confidence *= 0.75;
        impactLevel = 'Medium';
      }
    }

    // Food items assumptions
    if (!partialInfo.foodItems || partialInfo.foodItems.length === 0) {
      assumptions.push("No specific food items mentioned - recommendations will be generic for stall type");
      confidence *= 0.8;
      impactLevel = 'Medium';
    }

    // Seasonal assumptions
    const season = this.getCurrentSeason();
    assumptions.push(`Applying ${season} season factors - affects food storage risks and recommended items`);

    // Determine overall impact level
    if (confidence < 0.7) {
      impactLevel = 'High';
    } else if (confidence < 0.85 && impactLevel !== 'High') {
      impactLevel = 'Medium';
    }

    return {
      assumptions,
      confidence: Math.round(confidence * 100) / 100, // Round to 2 decimal places
      impactOnEvaluation: impactLevel
    };
  }

  /**
   * Helper method to check if food item requires raw assembly
   */
  private isRawAssemblyFood(item: string): boolean {
    const rawAssemblyItems = [
      'chaat', 'golgappa', 'pani puri', 'bhel', 'sev puri', 'aloo tikki',
      'fruit', 'salad', 'dahi', 'yogurt', 'lassi', 'juice', 'sugarcane'
    ];
    return rawAssemblyItems.some(rawItem => item.includes(rawItem));
  }

  /**
   * Helper method to check if food item is typically fried
   */
  private isFriedFood(item: string): boolean {
    const friedItems = [
      'samosa', 'pakora', 'kachori', 'jalebi', 'gulab jamun', 'chole bhature',
      'puri', 'paratha', 'tikki', 'cutlet'
    ];
    return friedItems.some(friedItem => item.includes(friedItem));
  }

  /**
   * Helper method to check if food item is typically pre-cooked
   */
  private isPreCookedFood(item: string): boolean {
    const preCookedItems = [
      'curry', 'dal', 'sabzi', 'rice', 'biryani', 'pulao', 'rajma', 'chole'
    ];
    return preCookedItems.some(preCookedItem => item.includes(preCookedItem));
  }

  /**
   * Helper method to get time description
   */
  private getTimeDescription(hour: number): string {
    if (hour >= 5 && hour < 8) return 'early morning';
    if (hour >= 8 && hour < 11) return 'morning';
    if (hour >= 11 && hour < 15) return 'lunch time';
    if (hour >= 15 && hour < 18) return 'afternoon';
    if (hour >= 18 && hour < 21) return 'evening';
    return 'night';
  }

  /**
   * Helper method to get current season
   */
  private getCurrentSeason(): string {
    const month = new Date().getMonth() + 1;
    if (month >= 4 && month <= 6) return 'summer';
    if (month >= 7 && month <= 9) return 'monsoon';
    return 'winter';
  }

  /**
   * Maps location string to DelhiArea enum
   */
  private mapLocationToDelhiArea(location?: string): DelhiArea {
    if (!location) {
      return DelhiArea.GENERIC_DELHI;
    }

    const locationLower = location.toLowerCase();

    // Direct matches
    if (locationLower.includes('old delhi') || locationLower.includes('purani dilli')) {
      return DelhiArea.OLD_DELHI;
    }
    if (locationLower.includes('connaught place') || locationLower.includes('cp') || locationLower.includes('rajiv chowk')) {
      return DelhiArea.CONNAUGHT_PLACE;
    }
    if (locationLower.includes('karol bagh')) {
      return DelhiArea.KAROL_BAGH;
    }
    if (locationLower.includes('lajpat nagar') || locationLower.includes('lajpat')) {
      return DelhiArea.LAJPAT_NAGAR;
    }
    if (locationLower.includes('chandni chowk') || locationLower.includes('chandni')) {
      return DelhiArea.CHANDNI_CHOWK;
    }
    if (locationLower.includes('khan market') || locationLower.includes('khan')) {
      return DelhiArea.KHAN_MARKET;
    }
    if (locationLower.includes('sarojini nagar') || locationLower.includes('sarojini')) {
      return DelhiArea.SAROJINI_NAGAR;
    }

    // Fallback to generic Delhi
    return DelhiArea.GENERIC_DELHI;
  }

  /**
   * Identifies stall type from input information
   */
  private identifyStallType(input: StallInfo): StallType {
    if (input.stallType) {
      return input.stallType;
    }

    // Try to infer from additional context
    const context = input.additionalContext?.toLowerCase() || '';
    const location = input.location?.toLowerCase() || '';

    if (context.includes('cart') || context.includes('thela')) {
      return StallType.STREET_CART;
    }
    if (context.includes('shop') || context.includes('dukaan') || context.includes('permanent')) {
      return StallType.PERMANENT_SHOP;
    }
    if (context.includes('market') || location.includes('market')) {
      return StallType.MARKET_STALL;
    }
    if (context.includes('truck') || context.includes('van')) {
      return StallType.FOOD_TRUCK;
    }

    // Default to roadside vendor as most common
    return StallType.ROADSIDE_VENDOR;
  }

  /**
   * Determines time of day, defaulting to current time if not specified
   */
  private determineTimeOfDay(timeOfDay?: TimeOfDay): TimeOfDay {
    if (timeOfDay) {
      return timeOfDay;
    }

    // Default to current time
    const currentHour = new Date().getHours();
    
    if (currentHour >= 5 && currentHour < 8) {
      return TimeOfDay.EARLY_MORNING;
    } else if (currentHour >= 8 && currentHour < 11) {
      return TimeOfDay.MORNING;
    } else if (currentHour >= 11 && currentHour < 15) {
      return TimeOfDay.LUNCH;
    } else if (currentHour >= 15 && currentHour < 18) {
      return TimeOfDay.AFTERNOON;
    } else if (currentHour >= 18 && currentHour < 21) {
      return TimeOfDay.EVENING;
    } else {
      return TimeOfDay.NIGHT;
    }
  }

  /**
   * Identifies cooking method from input information
   */
  private identifyCookingMethod(input: StallInfo): CookingMethod {
    if (input.cookingMethod) {
      return input.cookingMethod;
    }

    // Try to infer from food items
    const foodItems = input.foodItems?.map(item => item.toLowerCase()) || [];
    const context = input.additionalContext?.toLowerCase() || '';

    // Check for raw assembly items (chaat, salads)
    if (foodItems.some(item => 
      item.includes('chaat') || 
      item.includes('golgappa') || 
      item.includes('bhel') ||
      item.includes('sev puri') ||
      item.includes('aloo tikki') ||
      item.includes('fruit') ||
      item.includes('salad')
    )) {
      return CookingMethod.RAW_ASSEMBLY;
    }

    // Check for fried items
    if (foodItems.some(item => 
      item.includes('samosa') || 
      item.includes('pakora') || 
      item.includes('kachori') ||
      item.includes('jalebi') ||
      context.includes('fried') ||
      context.includes('deep fry')
    )) {
      return CookingMethod.FRIED_TO_ORDER;
    }

    // Check for pre-cooked items
    if (foodItems.some(item => 
      item.includes('curry') || 
      item.includes('dal') || 
      item.includes('sabzi') ||
      context.includes('pre-cooked') ||
      context.includes('ready')
    )) {
      return CookingMethod.PRE_COOKED_HOT;
    }

    // Default to fresh cooked as safest assumption
    return CookingMethod.FRESH_COOKED;
  }

  /**
   * Gets current seasonal factors based on date
   */
  private getCurrentSeasonalFactors(): SeasonalFactors {
    const currentMonth = new Date().getMonth() + 1; // 1-12
    
    // Delhi seasons:
    // Summer: April-June (4-6)
    // Monsoon: July-September (7-9) 
    // Winter: October-March (10-12, 1-3)
    
    if (currentMonth >= 4 && currentMonth <= 6) {
      return {
        temperature: 'hot',
        humidity: 'low',
        monsoon: false,
        festival: false // Could be enhanced to check for specific festivals
      };
    } else if (currentMonth >= 7 && currentMonth <= 9) {
      return {
        temperature: 'moderate',
        humidity: 'high',
        monsoon: true,
        festival: false
      };
    } else {
      return {
        temperature: 'cold',
        humidity: 'moderate',
        monsoon: false,
        festival: false
      };
    }
  }
}