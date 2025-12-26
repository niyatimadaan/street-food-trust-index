/**
 * Knowledge Engine Implementation
 * Core evaluation logic that combines area profiles, stall rules, and food risks
 * to generate comprehensive street food safety assessments
 */

import { KnowledgeEngine, EvaluationContext } from '../types/interfaces';
import { DelhiKnowledgeBaseImpl } from './DelhiKnowledgeBase';
import { StallTypeRulesEngine } from './StallTypeRulesEngine';
import { FoodRiskAnalyzer } from './FoodRiskAnalyzer';
import { SeasonalAdjustmentEngine } from './SeasonalAdjustmentEngine';

export class KnowledgeEngineImpl implements KnowledgeEngine {
  private knowledgeBase: DelhiKnowledgeBaseImpl;
  private stallRulesEngine: StallTypeRulesEngine;
  private foodRiskAnalyzer: FoodRiskAnalyzer;
  private seasonalEngine: SeasonalAdjustmentEngine;

  constructor() {
    this.knowledgeBase = new DelhiKnowledgeBaseImpl();
    this.stallRulesEngine = new StallTypeRulesEngine();
    this.foodRiskAnalyzer = new FoodRiskAnalyzer();
    this.seasonalEngine = new SeasonalAdjustmentEngine(this.knowledgeBase.seasonalAdjustments);
  }

  /**
   * Calculate trust score using area profiles and stall rules
   * Combines multiple risk factors into a single 0-10 score
   */
  public calculateTrustScore(context: EvaluationContext): number {
    // Get base components
    const areaProfile = this.knowledgeBase.areaProfiles.get(context.location);
    const stallRules = this.knowledgeBase.stallTypeRules.get(context.stallType);
    const timeFactors = this.knowledgeBase.timeFactors.get(context.timeOfDay);

    if (!areaProfile || !stallRules || !timeFactors) {
      // Fallback to conservative score if data missing
      return 5.0;
    }

    // Start with area reputation and hygiene
    let baseScore = (areaProfile.reputation + areaProfile.hygieneLevels) / 2;

    // Apply stall type scoring
    const stallScore = this.stallRulesEngine.calculateStallTypeScore(
      context.stallType,
      context.cookingMethod,
      context.timeOfDay,
      stallRules
    );

    // Combine area and stall scores (weighted average)
    let trustScore = (baseScore * 0.4) + (stallScore * 0.6);

    // Apply time-based freshness multiplier
    trustScore *= timeFactors.freshnessMultiplier;

    // Apply seasonal adjustments
    const seasonalAdjustment = this.seasonalEngine.getSeasonalProfile().riskMultiplier;
    trustScore *= (2 - seasonalAdjustment); // Invert risk to trust (higher risk = lower trust)

    // Apply crowd level bonus (high turnover is good)
    if (timeFactors.crowdLevel === 'high') {
      trustScore *= 1.1;
    } else if (timeFactors.crowdLevel === 'low') {
      trustScore *= 0.9;
    }

    // Apply vendor alertness factor
    const alertnessFactor = timeFactors.vendorAlertness / 10;
    trustScore *= (0.8 + (alertnessFactor * 0.2)); // Scale between 0.8 and 1.0

    // Ensure score stays within bounds
    return Math.max(0, Math.min(10, trustScore));
  }

  /**
   * Get safe food picks based on context
   * Apply context-specific filtering based on stall type, time, and location
   */
  public getSafePicks(context: EvaluationContext): string[] {
    const safePicks: string[] = [];
    
    // Get area specialties that are generally safe
    const areaProfile = this.knowledgeBase.areaProfiles.get(context.location);
    if (areaProfile) {
      // Filter specialties based on current context safety
      const contextSafeSpecialties = areaProfile.specialties.filter(specialty => 
        this.isFoodSafeForContext(specialty, context)
      );
      safePicks.push(...contextSafeSpecialties);
    }

    // Get stall-type safe categories and convert to specific items
    const stallRules = this.knowledgeBase.stallTypeRules.get(context.stallType);
    if (stallRules) {
      const safeItems = this.convertCategoriesToSpecificItems(
        stallRules.safeFoodCategories, 
        context
      );
      safePicks.push(...safeItems);
    }

    // Get time-based recommendations
    const timeFactors = this.knowledgeBase.timeFactors.get(context.timeOfDay);
    if (timeFactors) {
      // Filter time recommendations based on context
      const contextSafeTimeItems = timeFactors.recommendedItems.filter(item =>
        this.isFoodSafeForContext(item, context)
      );
      safePicks.push(...contextSafeTimeItems);
    }

    // Add specific low-risk foods for this context
    const lowRiskFoods = this.getLowRiskFoodsForContext(context);
    safePicks.push(...lowRiskFoods);

    // Filter based on seasonal considerations
    const seasonalProfile = this.seasonalEngine.getSeasonalProfile();
    const seasonalSafePicks = safePicks.filter(item => 
      !seasonalProfile.avoidCategories.some((avoid: string) => 
        this.itemMatchesCategory(item, avoid)
      )
    );

    // Add seasonal preferences that are safe for this context
    const safeSeasonalPrefs = seasonalProfile.preferCategories.filter((category: string) =>
      this.isCategorySafeForContext(category, context)
    );
    seasonalSafePicks.push(...safeSeasonalPrefs);

    // Remove duplicates and return unique items, prioritized by safety
    const uniquePicks = [...new Set(seasonalSafePicks)];
    return this.prioritizeSafePicksByContext(uniquePicks, context);
  }

  /**
   * Get risky food picks to avoid
   * Apply context-specific filtering based on stall type, time, and location
   */
  public getRiskyPicks(context: EvaluationContext): string[] {
    const riskyPicks: string[] = [];

    // Get area-specific risks
    const areaProfile = this.knowledgeBase.areaProfiles.get(context.location);
    if (areaProfile) {
      riskyPicks.push(...areaProfile.commonRisks);
    }

    // Get stall-type risky categories and convert to specific items
    const stallRules = this.knowledgeBase.stallTypeRules.get(context.stallType);
    if (stallRules) {
      const riskyItems = this.convertCategoriesToSpecificItems(
        stallRules.riskyFoodCategories, 
        context
      );
      riskyPicks.push(...riskyItems);
    }

    // Get time-based items to avoid
    const timeFactors = this.knowledgeBase.timeFactors.get(context.timeOfDay);
    if (timeFactors) {
      riskyPicks.push(...timeFactors.avoidItems);
    }

    // Add seasonal risks
    const seasonalProfile = this.seasonalEngine.getSeasonalProfile();
    riskyPicks.push(...seasonalProfile.avoidCategories);

    // Add high-risk food items based on cooking method and season
    const highRiskFoods = this.getHighRiskFoodsForContext(context);
    riskyPicks.push(...highRiskFoods);

    // Add context-specific risky items
    const contextRiskyItems = this.getContextSpecificRiskyItems(context);
    riskyPicks.push(...contextRiskyItems);

    // Remove duplicates and return unique items
    const uniqueRiskyPicks = [...new Set(riskyPicks)];
    return this.prioritizeRiskyPicksByDanger(uniqueRiskyPicks, context);
  }

  /**
   * Generate Delhi-specific cultural reasoning with local explanations
   */
  public getLocalReasoning(context: EvaluationContext): string {
    const reasoningParts: string[] = [];

    // Area-specific cultural reasoning
    const areaProfile = this.knowledgeBase.areaProfiles.get(context.location);
    if (areaProfile) {
      switch (context.location) {
        case 'old_delhi':
          reasoningParts.push('Old Delhi is the heart of Mughlai cuisine with centuries-old food traditions');
          if (areaProfile.reputation >= 8) {
            reasoningParts.push('The narrow gullies here hide some of Delhi\'s most authentic flavors, passed down through generations');
          }
          break;
        case 'chandni_chowk':
          reasoningParts.push('Chandni Chowk is Delhi\'s most famous food destination, where every gully tells a culinary story');
          reasoningParts.push('The sheer volume of customers here ensures rapid turnover and fresh preparations');
          break;
        case 'connaught_place':
          reasoningParts.push('CP offers a more sanitized street food experience, perfect for those new to Delhi\'s food scene');
          break;
        case 'karol_bagh':
          reasoningParts.push('Karol Bagh is where Delhi families have been eating for decades - if it\'s good enough for locals, it\'s good enough for you');
          break;
        case 'lajpat_nagar':
          reasoningParts.push('Lajpat Nagar Central Market is a local institution where authenticity trumps presentation');
          break;
        default:
          if (areaProfile.reputation >= 8) {
            reasoningParts.push(`${context.location.replace('_', ' ')} has built a strong reputation among Delhi food lovers`);
          } else if (areaProfile.reputation <= 5) {
            reasoningParts.push(`${context.location.replace('_', ' ')} requires the street-smart approach - follow the locals and trust your instincts`);
          }
      }

      if (areaProfile.touristFriendly) {
        reasoningParts.push('This area sees many visitors, so vendors are conscious of maintaining standards to protect their reputation');
      } else {
        reasoningParts.push('This is pure local territory - vendors cater to neighborhood regulars who know quality when they taste it');
      }
    }

    // Stall type cultural reasoning
    switch (context.stallType) {
      case 'permanent_shop':
        reasoningParts.push('Permanent shops in Delhi are family legacies - their reputation is built over decades and they can\'t afford to serve bad food');
        break;
      case 'street_cart':
        reasoningParts.push('Delhi\'s street carts are where innovation happens - vendors experiment with flavors and techniques that later become city-wide trends');
        break;
      case 'market_stall':
        reasoningParts.push('Market stalls face the ultimate test - competing directly with neighbors means only the best survive');
        break;
      case 'roadside_vendor':
        reasoningParts.push('Roadside vendors are Delhi\'s most authentic experience - they serve the city\'s working class and can\'t hide behind fancy setups');
        break;
      case 'food_truck':
        reasoningParts.push('Food trucks bring modern hygiene standards to traditional flavors - a new generation of Delhi street food');
        break;
    }

    // Time-based cultural reasoning
    const timeFactors = this.knowledgeBase.timeFactors.get(context.timeOfDay);
    if (timeFactors) {
      switch (context.timeOfDay) {
        case 'early_morning':
          reasoningParts.push('Early morning in Delhi is when the city\'s food cycle begins - vendors are fresh, ingredients are new, and the day\'s first batch is always the best');
          break;
        case 'morning':
          reasoningParts.push('Morning hours catch Delhi at its most honest - no fancy presentations, just solid food for people heading to work');
          break;
        case 'lunch':
          reasoningParts.push('Lunch time is peak performance for Delhi vendors - high demand means constant cooking and maximum freshness');
          break;
        case 'afternoon':
          reasoningParts.push('Delhi afternoons are tricky - the heat tests both food safety and vendor dedication to quality');
          break;
        case 'evening':
          reasoningParts.push('Evening is Delhi\'s chaat time - when the city unwinds with its favorite snacks and the vendors showcase their specialties');
          break;
        case 'night':
          reasoningParts.push('Night eating in Delhi requires local knowledge - stick to what\'s been proven safe by generations of late-night food lovers');
          break;
      }

      if (timeFactors.crowdLevel === 'high') {
        reasoningParts.push('The crowd is your best indicator - Delhiites know their food, and they vote with their feet');
      } else if (timeFactors.crowdLevel === 'low') {
        reasoningParts.push('Lower crowds mean you need to be more selective - without constant turnover, freshness becomes a concern');
      }
    }

    // Seasonal cultural reasoning
    const seasonalProfile = this.seasonalEngine.getSeasonalProfile();
    if (context.seasonalFactors.monsoon) {
      reasoningParts.push('Monsoon in Delhi transforms the street food landscape - only the most dedicated vendors brave the rains, and they deserve your trust');
    } else if (context.seasonalFactors.temperature === 'hot') {
      reasoningParts.push('Delhi summers are the ultimate test of street food safety - vendors who maintain quality in 45°C heat are the real masters');
    } else if (context.seasonalFactors.temperature === 'cold') {
      reasoningParts.push('Winter is Delhi\'s golden season for street food - cool weather means lower spoilage risk and vendors at their creative peak');
    }

    // Cooking method cultural reasoning
    switch (context.cookingMethod) {
      case 'fresh_cooked':
        reasoningParts.push('Fresh cooking is the Delhi way - watching your food being prepared is part of the experience and your guarantee of quality');
        break;
      case 'fried_to_order':
        reasoningParts.push('Fried-to-order is Delhi street food at its safest - the high heat kills concerns and the sizzle promises satisfaction');
        break;
      case 'pre_cooked_hot':
        reasoningParts.push('Pre-cooked items work in Delhi\'s high-turnover environment - if it\'s moving fast and staying hot, it\'s usually safe');
        break;
      case 'pre_cooked_cold':
        reasoningParts.push('Cold pre-cooked items in Delhi require extra judgment - the city\'s heat and humidity don\'t forgive careless storage');
        break;
      case 'raw_assembly':
        reasoningParts.push('Raw assembly items like chaat are Delhi\'s signature - they require skill, fresh ingredients, and your careful observation of the preparation');
        break;
    }

    // Add local wisdom
    reasoningParts.push('Remember, Delhi\'s street food culture is built on trust between vendor and customer - if locals are eating there regularly, there\'s usually a good reason');

    return reasoningParts.join('. ') + '.';
  }

  /**
   * Generate practical street-smart tips with local advice
   */
  public getStreetSmartTip(context: EvaluationContext): string {
    const tips: string[] = [];

    // Area-specific practical tips
    const areaProfile = this.knowledgeBase.areaProfiles.get(context.location);
    if (areaProfile && areaProfile.localTips.length > 0) {
      // Use area-specific tips but make them more actionable
      switch (context.location) {
        case 'old_delhi':
          tips.push('In Old Delhi, ask locals "Yahan ka sabse purana dukaan kahan hai?" (Where\'s the oldest shop here?) - age equals authenticity');
          break;
        case 'chandni_chowk':
          tips.push('At Chandni Chowk, follow the principle: if there\'s no queue, there\'s probably a reason - join the longest line of locals');
          break;
        case 'connaught_place':
          tips.push('In CP, look for vendors who\'ve been in the same spot for years - ask nearby shopkeepers for recommendations');
          break;
        case 'karol_bagh':
          tips.push('Karol Bagh tip: Watch for family groups eating - if it\'s good enough for Delhi families with kids, it\'s safe for you');
          break;
        case 'lajpat_nagar':
          tips.push('Lajpat Nagar secret: The best stalls are often the most crowded and least fancy-looking - authenticity over aesthetics');
          break;
        default:
          tips.push(areaProfile.localTips[0]);
      }
    }

    // Context-specific practical advice
    const contextTip = this.getContextSpecificTip(context);
    if (contextTip) {
      tips.push(contextTip);
    }

    // Stall-specific street-smart advice
    const stallRules = this.knowledgeBase.stallTypeRules.get(context.stallType);
    if (stallRules) {
      const stallAdvice = this.getStallSpecificStreetSmartAdvice(context);
      if (stallAdvice) {
        tips.push(stallAdvice);
      }
    }

    // Time-based practical wisdom
    const timeAdvice = this.getTimeBasedStreetSmartAdvice(context);
    if (timeAdvice) {
      tips.push(timeAdvice);
    }

    // Cooking method specific tips
    const cookingTip = this.getCookingMethodTip(context);
    if (cookingTip) {
      tips.push(cookingTip);
    }

    // Seasonal practical advice
    const seasonalTip = this.getSeasonalStreetSmartTip(context);
    if (seasonalTip) {
      tips.push(seasonalTip);
    }

    // Return the most relevant tip or a general Delhi wisdom
    if (tips.length > 0) {
      return tips[0];
    }

    return 'Delhi street food golden rule: "Jahan bheed hai, wahan khana accha hai" (Where there\'s a crowd, the food is good) - but make sure it\'s a local crowd, not just tourists!';
  }

  /**
   * Get context-specific practical tip
   */
  private getContextSpecificTip(context: EvaluationContext): string | null {
    // Combine multiple factors for specific advice
    if (context.stallType === 'roadside_vendor' && context.timeOfDay === 'night') {
      return 'Night roadside vendors: Ask "Kitne baje se khana bana rahe ho?" (Since what time have you been cooking?) - avoid anything made before 6 PM';
    }

    if (context.cookingMethod === 'raw_assembly' && context.seasonalFactors.temperature === 'hot') {
      return 'For chaat in summer: Watch them make it fresh and ask "Paani filter kiya hai?" (Is the water filtered?) - your stomach will thank you';
    }

    if (context.location === 'chandni_chowk' && context.timeOfDay === 'morning') {
      return 'Chandni Chowk morning tip: Start with Paranthe Wali Gali for breakfast - it\'s been serving the same families for generations';
    }

    return null;
  }

  /**
   * Get stall-specific street-smart advice
   */
  private getStallSpecificStreetSmartAdvice(context: EvaluationContext): string | null {
    switch (context.stallType) {
      case 'street_cart':
        return 'Street cart wisdom: Check if they have a regular spot and regular customers - mobile vendors who keep moving are usually avoiding something';
      case 'permanent_shop':
        return 'Permanent shop test: Look for family photos on the wall - multi-generational businesses don\'t survive by serving bad food';
      case 'market_stall':
        return 'Market stall strategy: Visit during peak hours (11 AM-2 PM or 6-8 PM) when turnover is highest and food is freshest';
      case 'roadside_vendor':
        return 'Roadside vendor rule: If they\'re cooking in front of you and locals are eating standing up, it\'s usually a good sign';
      case 'food_truck':
        return 'Food truck advantage: Check their social media or reviews - modern vendors often maintain online presence and reputation';
      default:
        return null;
    }
  }

  /**
   * Get time-based street-smart advice
   */
  private getTimeBasedStreetSmartAdvice(context: EvaluationContext): string | null {
    switch (context.timeOfDay) {
      case 'early_morning':
        return 'Early morning advantage: Ask "Aaj ka pehla batch hai?" (Is this today\'s first batch?) - first preparations are always the safest';
      case 'morning':
        return 'Morning strategy: Look for vendors serving office-goers - they can\'t afford to make people sick before work';
      case 'lunch':
        return 'Lunch hour tip: Join the office crowd - they know which places won\'t ruin their afternoon productivity';
      case 'afternoon':
        return 'Afternoon caution: Ask "Kitni der se rakha hai?" (How long has it been sitting?) - anything over 2 hours in Delhi heat is risky';
      case 'evening':
        return 'Evening chaat time: This is when vendors showcase their best - but still watch them prepare it fresh';
      case 'night':
        return 'Night eating rule: Stick to vendors who are actively cooking, not just reheating - fresh preparation is your safety net';
      default:
        return null;
    }
  }

  /**
   * Get cooking method specific tip
   */
  private getCookingMethodTip(context: EvaluationContext): string | null {
    switch (context.cookingMethod) {
      case 'fresh_cooked':
        return 'Fresh cooking tip: Don\'t be shy - stand close and watch the process. Good vendors are proud to show their technique';
      case 'fried_to_order':
        return 'Fried food wisdom: Listen for the sizzle and look for bubbling oil - proper frying temperature kills most concerns';
      case 'pre_cooked_hot':
        return 'Pre-cooked safety: Touch the serving container - it should be too hot to hold comfortably';
      case 'pre_cooked_cold':
        return 'Cold food caution: Ask "Kab banaya tha?" (When was it made?) - if they hesitate or don\'t know, walk away';
      case 'raw_assembly':
        return 'Chaat assembly tip: Watch their hands and utensils - clean preparation is everything for raw items';
      default:
        return null;
    }
  }

  /**
   * Get seasonal street-smart tip
   */
  private getSeasonalStreetSmartTip(context: EvaluationContext): string | null {
    if (context.seasonalFactors.monsoon) {
      return 'Monsoon wisdom: Avoid street-side vendors completely - stick to covered stalls and ask "Paani kahan se aata hai?" (Where does the water come from?)';
    }

    if (context.seasonalFactors.temperature === 'hot') {
      return 'Summer survival: Eat only from vendors with proper shade/cooling and avoid anything dairy after 11 AM - Delhi heat shows no mercy';
    }

    if (context.seasonalFactors.temperature === 'cold') {
      return 'Winter opportunity: This is the best time to explore - lower spoilage risk means you can be more adventurous with your choices';
    }

    if (context.seasonalFactors.festival) {
      return 'Festival time: Vendors often prepare special items and take extra care - but also expect crowds and longer waits';
    }

    return null;
  }

  /**
   * Get high-risk foods for the current context
   */
  private getHighRiskFoodsForContext(context: EvaluationContext): string[] {
    const highRiskFoods: string[] = [];
    const currentSeason = this.getCurrentSeason(context.seasonalFactors);

    // Check each food item in the knowledge base
    for (const [foodItem, riskProfile] of this.knowledgeBase.foodItemRisks.entries()) {
      const risk = this.foodRiskAnalyzer.calculateFoodRisk(
        foodItem,
        context.cookingMethod,
        0, // Assume fresh for this calculation
        currentSeason,
        riskProfile
      );

      // Consider high risk if score > 6
      if (risk > 6) {
        highRiskFoods.push(foodItem);
      }
    }

    return highRiskFoods;
  }

  /**
   * Determine current season from seasonal factors
   */
  private getCurrentSeason(seasonalFactors: any): string {
    if (seasonalFactors.monsoon) {
      return 'monsoon';
    } else if (seasonalFactors.temperature === 'hot') {
      return 'summer';
    } else {
      return 'winter';
    }
  }

  /**
   * Check if a food item is safe for the current context
   */
  private isFoodSafeForContext(foodItem: string, context: EvaluationContext): boolean {
    // Check against known risky foods
    const riskProfile = this.findFoodRiskProfile(foodItem);
    if (riskProfile) {
      const currentSeason = this.getCurrentSeason(context.seasonalFactors);
      const risk = this.foodRiskAnalyzer.calculateFoodRisk(
        foodItem,
        context.cookingMethod,
        0, // Assume fresh
        currentSeason,
        riskProfile
      );
      
      // Consider safe if risk <= 5
      if (risk > 5) {
        return false;
      }
    }

    // Check stall type compatibility
    const stallRules = this.knowledgeBase.stallTypeRules.get(context.stallType);
    if (stallRules) {
      return this.stallRulesEngine.isFoodItemSafeForStallType(
        foodItem,
        context.stallType,
        stallRules
      );
    }

    return true; // Default to safe if no specific risk found
  }

  /**
   * Check if a food category is safe for the current context
   */
  private isCategorySafeForContext(category: string, context: EvaluationContext): boolean {
    // Convert category to sample items and check safety
    const sampleItems = this.convertCategoriesToSpecificItems([category], context);
    return sampleItems.length > 0; // If we can find safe items in this category
  }

  /**
   * Convert food categories to specific food items based on context
   */
  private convertCategoriesToSpecificItems(categories: string[], context: EvaluationContext): string[] {
    const specificItems: string[] = [];

    for (const category of categories) {
      const categoryLower = category.toLowerCase();
      
      if (categoryLower.includes('fried') || categoryLower.includes('fried items')) {
        specificItems.push('samosa', 'pakora', 'bhature', 'kachori', 'jalebi');
      } else if (categoryLower.includes('grilled')) {
        specificItems.push('kebab', 'tikka', 'tandoor chicken');
      } else if (categoryLower.includes('fresh cooked') || categoryLower.includes('cooked')) {
        specificItems.push('paratha', 'roti', 'naan', 'chole');
      } else if (categoryLower.includes('chaat')) {
        specificItems.push('aloo tikki', 'papdi chaat', 'bhel puri');
      } else if (categoryLower.includes('sweets')) {
        specificItems.push('jalebi', 'gulab jamun', 'rasgulla');
      } else if (categoryLower.includes('breakfast')) {
        specificItems.push('paratha', 'chole bhature', 'poha', 'upma');
      } else if (categoryLower.includes('snacks')) {
        specificItems.push('samosa', 'kachori', 'pakora', 'chaat');
      } else if (categoryLower.includes('mughlai')) {
        specificItems.push('kebab', 'biryani', 'korma', 'naan');
      } else if (categoryLower.includes('traditional')) {
        specificItems.push('paratha', 'lassi', 'kulfi', 'chaat');
      }
    }

    // Filter items based on context safety
    return specificItems.filter(item => this.isFoodSafeForContext(item, context));
  }

  /**
   * Get low-risk foods specifically good for this context
   */
  private getLowRiskFoodsForContext(context: EvaluationContext): string[] {
    const lowRiskFoods: string[] = [];
    const currentSeason = this.getCurrentSeason(context.seasonalFactors);

    // Check each food item in knowledge base for low risk
    for (const [foodItem, riskProfile] of this.knowledgeBase.foodItemRisks.entries()) {
      const risk = this.foodRiskAnalyzer.calculateFoodRisk(
        foodItem,
        context.cookingMethod,
        0, // Assume fresh
        currentSeason,
        riskProfile
      );

      // Consider low risk if score <= 3
      if (risk <= 3) {
        lowRiskFoods.push(foodItem);
      }
    }

    return lowRiskFoods;
  }

  /**
   * Get context-specific risky items
   */
  private getContextSpecificRiskyItems(context: EvaluationContext): string[] {
    const riskyItems: string[] = [];

    // Time-based risks
    if (context.timeOfDay === 'afternoon' || context.timeOfDay === 'night') {
      riskyItems.push('dairy items', 'water-based chaat', 'pre-cut fruits');
    }

    // Cooking method risks
    if (context.cookingMethod === 'raw_assembly') {
      riskyItems.push('gol gappa', 'pani puri', 'mixed chaat');
    } else if (context.cookingMethod === 'pre_cooked_cold') {
      riskyItems.push('cold dairy items', 'overnight sweets', 'room temperature curries');
    }

    // Stall type risks
    if (context.stallType === 'roadside_vendor') {
      riskyItems.push('water-based items', 'dairy products', 'raw salads');
    }

    // Seasonal risks
    if (context.seasonalFactors.temperature === 'hot') {
      riskyItems.push('kulfi', 'lassi', 'dahi items', 'ice-based drinks');
    }

    if (context.seasonalFactors.monsoon) {
      riskyItems.push('street-side vendors', 'flood-prone area food', 'water-heavy preparations');
    }

    return riskyItems;
  }

  /**
   * Prioritize safe picks by context relevance and safety
   */
  private prioritizeSafePicksByContext(safePicks: string[], context: EvaluationContext): string[] {
    return safePicks.sort((a, b) => {
      const aScore = this.calculateItemSafetyScore(a, context);
      const bScore = this.calculateItemSafetyScore(b, context);
      return bScore - aScore; // Higher score first
    });
  }

  /**
   * Prioritize risky picks by danger level
   */
  private prioritizeRiskyPicksByDanger(riskyPicks: string[], context: EvaluationContext): string[] {
    return riskyPicks.sort((a, b) => {
      const aRisk = this.calculateItemRiskScore(a, context);
      const bRisk = this.calculateItemRiskScore(b, context);
      return bRisk - aRisk; // Higher risk first
    });
  }

  /**
   * Calculate safety score for an item in context
   */
  private calculateItemSafetyScore(item: string, context: EvaluationContext): number {
    const riskProfile = this.findFoodRiskProfile(item);
    if (riskProfile) {
      const currentSeason = this.getCurrentSeason(context.seasonalFactors);
      const risk = this.foodRiskAnalyzer.calculateFoodRisk(
        item,
        context.cookingMethod,
        0,
        currentSeason,
        riskProfile
      );
      return 10 - risk; // Convert risk to safety score
    }
    return 7; // Default moderate safety
  }

  /**
   * Calculate risk score for an item in context
   */
  private calculateItemRiskScore(item: string, context: EvaluationContext): number {
    const riskProfile = this.findFoodRiskProfile(item);
    if (riskProfile) {
      const currentSeason = this.getCurrentSeason(context.seasonalFactors);
      return this.foodRiskAnalyzer.calculateFoodRisk(
        item,
        context.cookingMethod,
        0,
        currentSeason,
        riskProfile
      );
    }
    return 5; // Default moderate risk
  }

  /**
   * Find risk profile for a food item
   */
  private findFoodRiskProfile(foodItem: string): any {
    const lowerItem = foodItem.toLowerCase();
    
    // Direct match
    for (const [profileKey, profile] of this.knowledgeBase.foodItemRisks.entries()) {
      if (lowerItem.includes(profileKey.toLowerCase()) || 
          profileKey.toLowerCase().includes(lowerItem)) {
        return profile;
      }
    }
    
    return null;
  }

  /**
   * Check if item matches category using enhanced matching
   */
  private itemMatchesCategory(item: string, category: string): boolean {
    const itemLower = item.toLowerCase();
    const categoryLower = category.toLowerCase();
    
    // Direct inclusion check
    if (itemLower.includes(categoryLower) || categoryLower.includes(itemLower)) {
      return true;
    }

    // Category-specific matching
    if (categoryLower.includes('dairy') || categoryLower.includes('milk')) {
      return itemLower.includes('dahi') || itemLower.includes('kulfi') || 
             itemLower.includes('lassi') || itemLower.includes('milk') ||
             itemLower.includes('cream') || itemLower.includes('paneer');
    }

    if (categoryLower.includes('water') || categoryLower.includes('liquid')) {
      return itemLower.includes('gol gappa') || itemLower.includes('pani puri') ||
             itemLower.includes('juice') || itemLower.includes('drink');
    }

    if (categoryLower.includes('fried')) {
      return itemLower.includes('samosa') || itemLower.includes('pakora') ||
             itemLower.includes('bhature') || itemLower.includes('kachori') ||
             itemLower.includes('jalebi');
    }

    return false;
  }
}