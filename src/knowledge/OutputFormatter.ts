/**
 * Output Formatter Implementation
 * Formats structured output with all six required components
 * Applies friendly, local tone to all text generation
 * Ensures Delhi-specific language and cultural references
 */

import { StallEvaluation, EvaluationContext } from '../types/interfaces';

export class OutputFormatter {
  /**
   * Format structured output with all six required components
   * Applies friendly, local tone and Delhi-specific language
   */
  public formatEvaluation(
    trustScore: number,
    safePicks: string[],
    riskyPicks: string[],
    localReasoning: string,
    streetSmartTip: string,
    context: EvaluationContext
  ): StallEvaluation {
    return {
      trustScore: this.formatTrustScore(trustScore),
      safePicks: this.formatSafePicks(safePicks, context),
      riskyPicks: this.formatRiskyPicks(riskyPicks, context),
      localReasoning: this.formatLocalReasoning(localReasoning, context),
      streetSmartTip: this.formatStreetSmartTip(streetSmartTip, context),
      verdict: this.generateVerdict(trustScore, context)
    };
  }

  /**
   * Format trust score ensuring it's within 0-10 range
   */
  private formatTrustScore(score: number): number {
    return Math.max(0, Math.min(10, Math.round(score * 10) / 10));
  }

  /**
   * Format safe picks with friendly, local tone
   */
  private formatSafePicks(picks: string[], context: EvaluationContext): string[] {
    if (picks.length === 0) {
      return this.getDefaultSafePicks(context);
    }

    return picks
      .slice(0, 5) // Limit to top 5 recommendations
      .map(pick => this.addLocalFlair(pick, 'safe'))
      .filter(pick => pick.length > 0);
  }

  /**
   * Format risky picks with cautionary but friendly tone
   */
  private formatRiskyPicks(picks: string[], context: EvaluationContext): string[] {
    if (picks.length === 0) {
      return this.getDefaultRiskyPicks(context);
    }

    return picks
      .slice(0, 5) // Limit to top 5 warnings
      .map(pick => this.addLocalFlair(pick, 'risky'))
      .filter(pick => pick.length > 0);
  }

  /**
   * Format local reasoning with Delhi-specific cultural references
   */
  private formatLocalReasoning(reasoning: string, context: EvaluationContext): string {
    if (!reasoning || reasoning.trim().length === 0) {
      return this.generateDefaultReasoning(context);
    }

    // Enhance reasoning with local expressions and cultural context
    let formattedReasoning = reasoning;

    // Add Delhi-specific expressions and local wisdom
    formattedReasoning = this.enhanceWithDelhiExpressions(formattedReasoning);
    
    // Ensure friendly, conversational tone
    formattedReasoning = this.applyFriendlyTone(formattedReasoning);

    return formattedReasoning;
  }

  /**
   * Format street smart tip with practical, local advice
   */
  private formatStreetSmartTip(tip: string, context: EvaluationContext): string {
    if (!tip || tip.trim().length === 0) {
      return this.generateDefaultStreetSmartTip(context);
    }

    // Ensure tip is actionable and locally relevant
    let formattedTip = tip;

    // Add practical urgency and local context
    formattedTip = this.makeActionable(formattedTip);
    
    // Ensure Delhi-specific language
    formattedTip = this.addDelhiContext(formattedTip);

    return formattedTip;
  }

  /**
   * Generate verdict based on trust score and contextual factors
   */
  public generateVerdict(trustScore: number, context: EvaluationContext): 'Eat' | 'Eat Carefully' | 'Avoid' {
    // Base verdict on trust score
    let baseVerdict: 'Eat' | 'Eat Carefully' | 'Avoid';
    
    if (trustScore >= 7.5) {
      baseVerdict = 'Eat';
    } else if (trustScore >= 5.0) {
      baseVerdict = 'Eat Carefully';
    } else {
      baseVerdict = 'Avoid';
    }

    // Apply contextual adjustments
    return this.adjustVerdictForContext(baseVerdict, trustScore, context);
  }

  /**
   * Adjust verdict based on contextual factors beyond numerical score
   */
  private adjustVerdictForContext(
    baseVerdict: 'Eat' | 'Eat Carefully' | 'Avoid',
    trustScore: number,
    context: EvaluationContext
  ): 'Eat' | 'Eat Carefully' | 'Avoid' {
    // Monsoon season - be more cautious
    if (context.seasonalFactors.monsoon) {
      if (baseVerdict === 'Eat' && trustScore < 8.5) {
        return 'Eat Carefully';
      }
      if (baseVerdict === 'Eat Carefully' && trustScore < 6.5) {
        return 'Avoid';
      }
    }

    // Raw assembly during hot weather - extra caution
    if (context.cookingMethod === 'raw_assembly' && context.seasonalFactors.temperature === 'hot') {
      if (baseVerdict === 'Eat' && trustScore < 8.0) {
        return 'Eat Carefully';
      }
      if (baseVerdict === 'Eat Carefully' && trustScore < 6.0) {
        return 'Avoid';
      }
    }

    // Night time roadside vendors - be cautious
    if (context.stallType === 'roadside_vendor' && context.timeOfDay === 'night') {
      if (baseVerdict === 'Eat' && trustScore < 8.0) {
        return 'Eat Carefully';
      }
    }

    // Pre-cooked cold items in afternoon/evening - extra caution
    if (context.cookingMethod === 'pre_cooked_cold' && 
        (context.timeOfDay === 'afternoon' || context.timeOfDay === 'evening')) {
      if (baseVerdict === 'Eat' && trustScore < 8.5) {
        return 'Eat Carefully';
      }
      if (baseVerdict === 'Eat Carefully' && trustScore < 7.0) {
        return 'Avoid';
      }
    }

    // High-reputation areas can be more lenient
    if (context.location === 'chandni_chowk' || context.location === 'old_delhi') {
      if (baseVerdict === 'Eat Carefully' && trustScore >= 6.5) {
        return 'Eat';
      }
    }

    // Fresh cooked items get bonus confidence (but only for higher scores)
    if (context.cookingMethod === 'fresh_cooked' || context.cookingMethod === 'fried_to_order') {
      if (baseVerdict === 'Eat Carefully' && trustScore >= 6.5) {
        return 'Eat';
      }
    }

    return baseVerdict;
  }

  /**
   * Add local flair to food recommendations
   */
  private addLocalFlair(item: string, type: 'safe' | 'risky'): string {
    const itemLower = item.toLowerCase();

    if (type === 'safe') {
      // Add encouraging local expressions for safe items
      if (itemLower.includes('paratha')) {
        return 'Fresh parathas (Delhi\'s breakfast champion)';
      }
      if (itemLower.includes('samosa')) {
        return 'Hot samosas (crispy and safe when fresh)';
      }
      if (itemLower.includes('chaat')) {
        return 'Fresh chaat (Delhi\'s evening specialty)';
      }
      if (itemLower.includes('kebab')) {
        return 'Grilled kebabs (sizzling hot = safe bet)';
      }
      if (itemLower.includes('jalebi')) {
        return 'Fresh jalebi (sweet and safe when hot)';
      }
      if (itemLower.includes('chole')) {
        return 'Hot chole (Delhi comfort food)';
      }
      if (itemLower.includes('tikka')) {
        return 'Tandoor tikka (high heat = high safety)';
      }
    } else {
      // Add cautionary but friendly warnings for risky items
      if (itemLower.includes('gol gappa') || itemLower.includes('pani puri')) {
        return 'Gol gappa/Pani puri (check water source first)';
      }
      if (itemLower.includes('kulfi')) {
        return 'Kulfi (dairy risk in heat)';
      }
      if (itemLower.includes('lassi')) {
        return 'Lassi (dairy + Delhi heat = caution)';
      }
      if (itemLower.includes('water')) {
        return 'Water-based items (source matters)';
      }
      if (itemLower.includes('dairy')) {
        return 'Dairy products (heat sensitive)';
      }
      if (itemLower.includes('pre-cut') || itemLower.includes('cut fruit')) {
        return 'Pre-cut fruits (sitting time unknown)';
      }
    }

    return item; // Return original if no specific flair found
  }

  /**
   * Get default safe picks when none provided
   */
  private getDefaultSafePicks(context: EvaluationContext): string[] {
    const defaults = ['Fresh parathas', 'Hot samosas', 'Grilled items'];
    
    // Add context-specific defaults
    if (context.timeOfDay === 'morning') {
      defaults.unshift('Fresh breakfast items');
    } else if (context.timeOfDay === 'evening') {
      defaults.push('Evening chaat specials');
    }

    if (context.cookingMethod === 'fried_to_order') {
      defaults.unshift('Fried-to-order items');
    }

    return defaults.slice(0, 3);
  }

  /**
   * Get default risky picks when none provided
   */
  private getDefaultRiskyPicks(context: EvaluationContext): string[] {
    const defaults = ['Water-based chaat', 'Dairy items in heat', 'Pre-cooked cold items'];
    
    // Add context-specific risks
    if (context.seasonalFactors.monsoon) {
      defaults.unshift('Street-side preparations');
    }
    
    if (context.seasonalFactors.temperature === 'hot') {
      defaults.unshift('Dairy products');
    }

    if (context.timeOfDay === 'afternoon' || context.timeOfDay === 'night') {
      defaults.push('Items sitting for hours');
    }

    return defaults.slice(0, 3);
  }

  /**
   * Generate default reasoning when none provided
   */
  private generateDefaultReasoning(context: EvaluationContext): string {
    const parts = [];

    // Area-based reasoning
    switch (context.location) {
      case 'chandni_chowk':
        parts.push('Chandni Chowk is Delhi\'s food capital with centuries of culinary tradition');
        break;
      case 'old_delhi':
        parts.push('Old Delhi represents authentic Mughlai cuisine with time-tested vendors');
        break;
      case 'connaught_place':
        parts.push('Connaught Place offers a more tourist-friendly street food experience');
        break;
      default:
        parts.push('This area follows Delhi\'s general street food patterns');
    }

    // Time-based reasoning
    if (context.timeOfDay === 'morning') {
      parts.push('Morning hours ensure fresh preparations and active cooking');
    } else if (context.timeOfDay === 'evening') {
      parts.push('Evening is Delhi\'s prime chaat time with vendors at their best');
    } else if (context.timeOfDay === 'night') {
      parts.push('Night eating requires extra caution and local knowledge');
    }

    // Stall type reasoning
    if (context.stallType === 'permanent_shop') {
      parts.push('Permanent shops have reputation to maintain and regular local customers');
    } else if (context.stallType === 'street_cart') {
      parts.push('Street carts offer authentic Delhi flavors with visible preparation');
    }

    return parts.join('. ') + '.';
  }

  /**
   * Generate default street smart tip when none provided
   */
  private generateDefaultStreetSmartTip(context: EvaluationContext): string {
    // Context-specific default tips
    if (context.timeOfDay === 'night') {
      return 'Night rule: "Jahan roshni hai, wahan khana safe hai" (Where there\'s light, food is safe) - stick to well-lit, active stalls';
    }

    if (context.seasonalFactors.monsoon) {
      return 'Monsoon wisdom: Ask "Paani filter kiya hai?" (Is water filtered?) and avoid anything that could have been contaminated by rain';
    }

    if (context.cookingMethod === 'raw_assembly') {
      return 'Chaat safety: Watch them prepare it fresh and ask "Sabzi dhoya hai?" (Are vegetables washed?) - your eyes are your best protection';
    }

    if (context.stallType === 'roadside_vendor') {
      return 'Roadside rule: Look for vendors with regular customers and ask locals "Yahan ka khana kaisa hai?" (How\'s the food here?)';
    }

    return 'Delhi golden rule: "Bheed dekho, phir khao" (Watch the crowd, then eat) - locals know best, but make sure it\'s a local crowd!';
  }

  /**
   * Enhance reasoning with Delhi-specific expressions
   */
  private enhanceWithDelhiExpressions(reasoning: string): string {
    let enhanced = reasoning;

    // Add local expressions where appropriate
    enhanced = enhanced.replace(/food is good/gi, 'khana accha hai');
    enhanced = enhanced.replace(/very good/gi, 'bahut accha');
    enhanced = enhanced.replace(/be careful/gi, 'sambhal ke');
    
    // Add cultural context
    if (enhanced.includes('reputation')) {
      enhanced += ' In Delhi, "naam kamana" (earning a name) takes years but can be lost in one bad meal';
    }

    if (enhanced.includes('local') && !enhanced.includes('Delhi')) {
      enhanced = enhanced.replace(/local/g, 'Delhi local');
    }

    return enhanced;
  }

  /**
   * Apply friendly, conversational tone
   */
  private applyFriendlyTone(text: string): string {
    let friendly = text;

    // Make it more conversational
    friendly = friendly.replace(/The system/gi, 'We');
    friendly = friendly.replace(/It is recommended/gi, 'I\'d suggest');
    friendly = friendly.replace(/One should/gi, 'You should');
    friendly = friendly.replace(/It is advised/gi, 'My advice is');

    // Add friendly connectors
    friendly = friendly.replace(/\. Additionally/gi, '. Plus');
    friendly = friendly.replace(/\. Furthermore/gi, '. Also');
    friendly = friendly.replace(/\. However/gi, '. But here\'s the thing');

    return friendly;
  }

  /**
   * Make tips more actionable
   */
  private makeActionable(tip: string): string {
    let actionable = tip;

    // Ensure it starts with an action word or question
    if (!actionable.match(/^(Ask|Look|Watch|Check|Avoid|Choose|Find|Listen|Pro tip|Delhi)/i)) {
      if (actionable.includes('?')) {
        actionable = 'Ask: ' + actionable;
      } else {
        actionable = 'Pro tip: ' + actionable;
      }
    }

    return actionable;
  }

  /**
   * Add Delhi-specific context to tips
   */
  private addDelhiContext(tip: string): string {
    let contextual = tip;

    // Add Delhi references where missing
    if (!contextual.includes('Delhi') && !contextual.includes('दिल्ली')) {
      if (contextual.includes('local')) {
        contextual = contextual.replace(/local/g, 'Delhi local');
      } else {
        contextual += ' - this is pure Delhi street food wisdom';
      }
    }

    return contextual;
  }
}