/**
 * Delhi Knowledge Base Implementation
 * Contains area-specific profiles, stall rules, and local food safety knowledge
 */

import {
  DelhiKnowledgeBase,
  AreaProfile,
  StallTypeRules,
  FoodRiskProfile,
  TimeFactors,
  SeasonalAdjustments,
  SeasonalProfile
} from '../types/interfaces';
import { DelhiArea, StallType, TimeOfDay, CookingMethod } from '../types/enums';

export class DelhiKnowledgeBaseImpl implements DelhiKnowledgeBase {
  public readonly areaProfiles: Map<DelhiArea, AreaProfile>;
  public readonly stallTypeRules: Map<StallType, StallTypeRules>;
  public readonly foodItemRisks: Map<string, FoodRiskProfile>;
  public readonly timeFactors: Map<TimeOfDay, TimeFactors>;
  public readonly seasonalAdjustments: SeasonalAdjustments;

  constructor() {
    this.areaProfiles = this.initializeAreaProfiles();
    this.stallTypeRules = this.initializeStallTypeRules();
    this.foodItemRisks = this.initializeFoodItemRisks();
    this.timeFactors = this.initializeTimeFactors();
    this.seasonalAdjustments = this.initializeSeasonalAdjustments();
  }

  private initializeAreaProfiles(): Map<DelhiArea, AreaProfile> {
    const profiles = new Map<DelhiArea, AreaProfile>();

    // Old Delhi - Traditional, authentic but higher risk
    profiles.set(DelhiArea.OLD_DELHI, {
      reputation: 9,
      hygieneLevels: 6,
      touristFriendly: true,
      specialties: ['Mughlai cuisine', 'Traditional sweets', 'Kebabs', 'Parathas'],
      commonRisks: ['Narrow lanes', 'Limited emergency access', 'High tourist density'],
      localTips: [
        'Visit during morning hours for freshest food',
        'Look for stalls with high local customer turnover',
        'Avoid water-based items during peak summer'
      ]
    });

    // Chandni Chowk - Historic food hub
    profiles.set(DelhiArea.CHANDNI_CHOWK, {
      reputation: 10,
      hygieneLevels: 6,
      touristFriendly: true,
      specialties: ['Paranthe Wali Gali parathas', 'Jalebis', 'Kulfi', 'Chaat'],
      commonRisks: ['Extremely crowded', 'Fabric/zari near cooking areas', 'Tourist traps'],
      localTips: [
        'Go early morning or late evening to avoid crowds',
        'Paranthe Wali Gali is safest bet for authentic experience',
        'Stick to established shops with decades of reputation'
      ]
    });

    // Connaught Place - Tourist-friendly, cleaner
    profiles.set(DelhiArea.CONNAUGHT_PLACE, {
      reputation: 7,
      hygieneLevels: 8,
      touristFriendly: true,
      specialties: ['Chole Bhature', 'Kachori', 'Mixed cuisines', 'Modern street food'],
      commonRisks: ['Higher prices', 'Less authentic experience'],
      localTips: [
        'Good for first-time street food experience',
        'Janata Dhaba for authentic chole bhature',
        'Better emergency access and cleaner environment'
      ]
    });

    // Karol Bagh - Local favorite, established vendors
    profiles.set(DelhiArea.KAROL_BAGH, {
      reputation: 8,
      hygieneLevels: 7,
      touristFriendly: false,
      specialties: ['Chole Bhature', 'Kulfi', 'Ice cream', 'Sweets', 'Chaat'],
      commonRisks: ['Crowded market', 'Parking issues'],
      localTips: [
        'Roshan Di Kulfi (est. 1951) for authentic kulfi',
        'Chache Di Hatti for best chole bhature',
        'Family-friendly area with established vendors'
      ]
    });

    // Lajpat Nagar - Authentic local experience
    profiles.set(DelhiArea.LAJPAT_NAGAR, {
      reputation: 8,
      hygieneLevels: 6,
      touristFriendly: false,
      specialties: ['Ram ladoos', 'Dolma Aunty momos', 'Chole Bhature', 'Local chaat'],
      commonRisks: ['Very crowded', 'Limited emergency access', 'Hawker density'],
      localTips: [
        'Central Market is the main food hub',
        'Best visited during weekday evenings',
        'Dolma Aunty momos are legendary but expect queues'
      ]
    });

    // Khan Market - Upscale, expat-friendly
    profiles.set(DelhiArea.KHAN_MARKET, {
      reputation: 7,
      hygieneLevels: 8,
      touristFriendly: true,
      specialties: ['Kebabs', 'Gol gappa', 'International fusion', 'Upscale street food'],
      commonRisks: ['Higher prices', 'Less traditional'],
      localTips: [
        'Good for expats and tourists',
        'Higher hygiene standards',
        'Mix of traditional and modern options'
      ]
    });

    // Sarojini Nagar - Shopping market with food
    profiles.set(DelhiArea.SAROJINI_NAGAR, {
      reputation: 6,
      hygieneLevels: 6,
      touristFriendly: false,
      specialties: ['Quick snacks', 'Chaat', 'Juice stalls', 'Shopping market food'],
      commonRisks: ['Very crowded', 'Focus on shopping over food'],
      localTips: [
        'Better for shopping than food exploration',
        'Stick to established stalls',
        'Avoid during peak shopping hours'
      ]
    });

    // Generic Delhi - Fallback for unknown areas
    profiles.set(DelhiArea.GENERIC_DELHI, {
      reputation: 6,
      hygieneLevels: 6,
      touristFriendly: false,
      specialties: ['Standard Delhi street food', 'Chaat', 'Parathas', 'Local favorites'],
      commonRisks: ['Unknown area reputation', 'Variable quality'],
      localTips: [
        'Look for high customer turnover',
        'Prefer fresh-cooked items',
        'Ask locals for recommendations'
      ]
    });

    return profiles;
  }

  private initializeStallTypeRules(): Map<StallType, StallTypeRules> {
    const rules = new Map<StallType, StallTypeRules>();

    // Street Cart - Mobile, variable quality
    rules.set(StallType.STREET_CART, {
      baseScore: 5,
      cookingMethodMultipliers: new Map([
        [CookingMethod.FRESH_COOKED, 1.3],
        [CookingMethod.FRIED_TO_ORDER, 1.2],
        [CookingMethod.PRE_COOKED_HOT, 0.9],
        [CookingMethod.PRE_COOKED_COLD, 0.6],
        [CookingMethod.RAW_ASSEMBLY, 0.5]
      ]),
      timeOfDayAdjustments: new Map([
        [TimeOfDay.EARLY_MORNING, 1.2],
        [TimeOfDay.MORNING, 1.1],
        [TimeOfDay.LUNCH, 1.0],
        [TimeOfDay.AFTERNOON, 0.9],
        [TimeOfDay.EVENING, 1.0],
        [TimeOfDay.NIGHT, 0.7]
      ]),
      safeFoodCategories: ['Fried items', 'Grilled items', 'Fresh cooked'],
      riskyFoodCategories: ['Water-based items', 'Dairy items', 'Raw assembly']
    });

    // Permanent Shop - Established, better infrastructure
    rules.set(StallType.PERMANENT_SHOP, {
      baseScore: 7,
      cookingMethodMultipliers: new Map([
        [CookingMethod.FRESH_COOKED, 1.2],
        [CookingMethod.FRIED_TO_ORDER, 1.1],
        [CookingMethod.PRE_COOKED_HOT, 1.0],
        [CookingMethod.PRE_COOKED_COLD, 0.8],
        [CookingMethod.RAW_ASSEMBLY, 0.7]
      ]),
      timeOfDayAdjustments: new Map([
        [TimeOfDay.EARLY_MORNING, 1.1],
        [TimeOfDay.MORNING, 1.0],
        [TimeOfDay.LUNCH, 1.0],
        [TimeOfDay.AFTERNOON, 1.0],
        [TimeOfDay.EVENING, 1.0],
        [TimeOfDay.NIGHT, 0.8]
      ]),
      safeFoodCategories: ['All cooked items', 'Established specialties'],
      riskyFoodCategories: ['Items outside specialty']
    });

    // Market Stall - High turnover, good for fresh items
    rules.set(StallType.MARKET_STALL, {
      baseScore: 6,
      cookingMethodMultipliers: new Map([
        [CookingMethod.FRESH_COOKED, 1.3],
        [CookingMethod.FRIED_TO_ORDER, 1.2],
        [CookingMethod.PRE_COOKED_HOT, 0.9],
        [CookingMethod.PRE_COOKED_COLD, 0.7],
        [CookingMethod.RAW_ASSEMBLY, 0.6]
      ]),
      timeOfDayAdjustments: new Map([
        [TimeOfDay.EARLY_MORNING, 1.2],
        [TimeOfDay.MORNING, 1.1],
        [TimeOfDay.LUNCH, 1.0],
        [TimeOfDay.AFTERNOON, 0.9],
        [TimeOfDay.EVENING, 1.1],
        [TimeOfDay.NIGHT, 0.6]
      ]),
      safeFoodCategories: ['High turnover items', 'Market specialties'],
      riskyFoodCategories: ['Low turnover items', 'End of day items']
    });

    // Roadside Vendor - Highest risk, most variable
    rules.set(StallType.ROADSIDE_VENDOR, {
      baseScore: 4,
      cookingMethodMultipliers: new Map([
        [CookingMethod.FRESH_COOKED, 1.4],
        [CookingMethod.FRIED_TO_ORDER, 1.3],
        [CookingMethod.PRE_COOKED_HOT, 0.8],
        [CookingMethod.PRE_COOKED_COLD, 0.5],
        [CookingMethod.RAW_ASSEMBLY, 0.4]
      ]),
      timeOfDayAdjustments: new Map([
        [TimeOfDay.EARLY_MORNING, 1.3],
        [TimeOfDay.MORNING, 1.2],
        [TimeOfDay.LUNCH, 1.0],
        [TimeOfDay.AFTERNOON, 0.8],
        [TimeOfDay.EVENING, 0.9],
        [TimeOfDay.NIGHT, 0.5]
      ]),
      safeFoodCategories: ['Fresh fried items', 'Grilled to order'],
      riskyFoodCategories: ['Water-based', 'Dairy', 'Pre-prepared', 'Raw items']
    });

    // Food Truck - Modern, usually better standards
    rules.set(StallType.FOOD_TRUCK, {
      baseScore: 7,
      cookingMethodMultipliers: new Map([
        [CookingMethod.FRESH_COOKED, 1.2],
        [CookingMethod.FRIED_TO_ORDER, 1.1],
        [CookingMethod.PRE_COOKED_HOT, 1.0],
        [CookingMethod.PRE_COOKED_COLD, 0.8],
        [CookingMethod.RAW_ASSEMBLY, 0.7]
      ]),
      timeOfDayAdjustments: new Map([
        [TimeOfDay.EARLY_MORNING, 1.0],
        [TimeOfDay.MORNING, 1.0],
        [TimeOfDay.LUNCH, 1.1],
        [TimeOfDay.AFTERNOON, 1.0],
        [TimeOfDay.EVENING, 1.1],
        [TimeOfDay.NIGHT, 0.9]
      ]),
      safeFoodCategories: ['Modern preparations', 'Fusion items'],
      riskyFoodCategories: ['Traditional items done non-traditionally']
    });

    return rules;
  }

  private initializeFoodItemRisks(): Map<string, FoodRiskProfile> {
    const risks = new Map<string, FoodRiskProfile>();

    // High-risk water-based items
    risks.set('gol gappa', {
      baseRisk: 8,
      timeDecayFactor: 1.5,
      cookingMethodSafety: new Map([
        [CookingMethod.RAW_ASSEMBLY, 0.3],
        [CookingMethod.FRESH_COOKED, 0.8]
      ]),
      seasonalRisks: new Map([
        ['summer', 1.5],
        ['monsoon', 1.8],
        ['winter', 0.8]
      ])
    });

    risks.set('pani puri', {
      baseRisk: 8,
      timeDecayFactor: 1.5,
      cookingMethodSafety: new Map([
        [CookingMethod.RAW_ASSEMBLY, 0.3],
        [CookingMethod.FRESH_COOKED, 0.8]
      ]),
      seasonalRisks: new Map([
        ['summer', 1.5],
        ['monsoon', 1.8],
        ['winter', 0.8]
      ])
    });

    // Dairy-based items
    risks.set('dahi bhalla', {
      baseRisk: 6,
      timeDecayFactor: 1.3,
      cookingMethodSafety: new Map([
        [CookingMethod.PRE_COOKED_COLD, 0.6],
        [CookingMethod.FRESH_COOKED, 0.9]
      ]),
      seasonalRisks: new Map([
        ['summer', 1.4],
        ['monsoon', 1.2],
        ['winter', 0.9]
      ])
    });

    risks.set('kulfi', {
      baseRisk: 5,
      timeDecayFactor: 1.2,
      cookingMethodSafety: new Map([
        [CookingMethod.PRE_COOKED_COLD, 0.8],
        [CookingMethod.FRESH_COOKED, 1.0]
      ]),
      seasonalRisks: new Map([
        ['summer', 1.3],
        ['monsoon', 1.1],
        ['winter', 0.8]
      ])
    });

    // Fried items - generally safer
    risks.set('chole bhature', {
      baseRisk: 3,
      timeDecayFactor: 0.8,
      cookingMethodSafety: new Map([
        [CookingMethod.FRESH_COOKED, 1.0],
        [CookingMethod.PRE_COOKED_HOT, 0.9],
        [CookingMethod.FRIED_TO_ORDER, 1.1]
      ]),
      seasonalRisks: new Map([
        ['summer', 1.0],
        ['monsoon', 1.0],
        ['winter', 0.9]
      ])
    });

    risks.set('samosa', {
      baseRisk: 2,
      timeDecayFactor: 0.7,
      cookingMethodSafety: new Map([
        [CookingMethod.FRIED_TO_ORDER, 1.0],
        [CookingMethod.PRE_COOKED_HOT, 0.8]
      ]),
      seasonalRisks: new Map([
        ['summer', 0.9],
        ['monsoon', 1.0],
        ['winter', 0.8]
      ])
    });

    risks.set('paratha', {
      baseRisk: 2,
      timeDecayFactor: 0.6,
      cookingMethodSafety: new Map([
        [CookingMethod.FRESH_COOKED, 1.0],
        [CookingMethod.PRE_COOKED_HOT, 0.7]
      ]),
      seasonalRisks: new Map([
        ['summer', 0.9],
        ['monsoon', 1.0],
        ['winter', 0.8]
      ])
    });

    // Grilled items
    risks.set('kebab', {
      baseRisk: 3,
      timeDecayFactor: 0.8,
      cookingMethodSafety: new Map([
        [CookingMethod.FRESH_COOKED, 1.0],
        [CookingMethod.FRIED_TO_ORDER, 1.0],
        [CookingMethod.PRE_COOKED_HOT, 0.7]
      ]),
      seasonalRisks: new Map([
        ['summer', 1.1],
        ['monsoon', 1.0],
        ['winter', 0.9]
      ])
    });

    // Chaat items - mixed risk
    risks.set('aloo tikki', {
      baseRisk: 4,
      timeDecayFactor: 1.0,
      cookingMethodSafety: new Map([
        [CookingMethod.FRESH_COOKED, 1.0],
        [CookingMethod.FRIED_TO_ORDER, 1.1],
        [CookingMethod.RAW_ASSEMBLY, 0.6]
      ]),
      seasonalRisks: new Map([
        ['summer', 1.2],
        ['monsoon', 1.1],
        ['winter', 0.9]
      ])
    });

    risks.set('papdi chaat', {
      baseRisk: 5,
      timeDecayFactor: 1.1,
      cookingMethodSafety: new Map([
        [CookingMethod.RAW_ASSEMBLY, 0.5],
        [CookingMethod.FRESH_COOKED, 0.9]
      ]),
      seasonalRisks: new Map([
        ['summer', 1.3],
        ['monsoon', 1.2],
        ['winter', 0.9]
      ])
    });

    return risks;
  }

  private initializeTimeFactors(): Map<TimeOfDay, TimeFactors> {
    const factors = new Map<TimeOfDay, TimeFactors>();

    factors.set(TimeOfDay.EARLY_MORNING, {
      freshnessMultiplier: 1.3,
      crowdLevel: 'low',
      vendorAlertness: 9,
      recommendedItems: ['Parathas', 'Fresh bread', 'Chole bhature', 'Tea'],
      avoidItems: ['Previous day items', 'Dairy from yesterday']
    });

    factors.set(TimeOfDay.MORNING, {
      freshnessMultiplier: 1.2,
      crowdLevel: 'medium',
      vendorAlertness: 8,
      recommendedItems: ['Breakfast items', 'Fresh cooking', 'Hot items'],
      avoidItems: ['Overnight items']
    });

    factors.set(TimeOfDay.LUNCH, {
      freshnessMultiplier: 1.0,
      crowdLevel: 'high',
      vendorAlertness: 7,
      recommendedItems: ['Full meals', 'High turnover items', 'Fresh batches'],
      avoidItems: ['Items sitting in heat']
    });

    factors.set(TimeOfDay.AFTERNOON, {
      freshnessMultiplier: 0.8,
      crowdLevel: 'low',
      vendorAlertness: 6,
      recommendedItems: ['Fried items', 'Grilled items'],
      avoidItems: ['Dairy items', 'Water-based items', 'Morning leftovers']
    });

    factors.set(TimeOfDay.EVENING, {
      freshnessMultiplier: 1.1,
      crowdLevel: 'high',
      vendorAlertness: 8,
      recommendedItems: ['Chaat', 'Snacks', 'Tea-time items', 'Fresh evening batch'],
      avoidItems: ['Day-old items']
    });

    factors.set(TimeOfDay.NIGHT, {
      freshnessMultiplier: 0.6,
      crowdLevel: 'medium',
      vendorAlertness: 5,
      recommendedItems: ['Fried items', 'Grilled fresh'],
      avoidItems: ['Dairy items', 'Water-based items', 'End of day items']
    });

    return factors;
  }

  private initializeSeasonalAdjustments(): SeasonalAdjustments {
    return {
      summer: {
        riskMultiplier: 1.4,
        avoidCategories: ['Dairy items', 'Water-based items', 'Pre-cut fruits', 'Raw assembly'],
        preferCategories: ['Fried items', 'Grilled items', 'Fresh cooking'],
        specialConsiderations: [
          'Heat spoilage risk very high',
          'Water contamination concerns',
          'Prefer covered stalls',
          'Avoid afternoon eating'
        ]
      },
      monsoon: {
        riskMultiplier: 1.3,
        avoidCategories: ['Street-side vendors', 'Water-based items', 'Flood-prone areas'],
        preferCategories: ['Covered stalls', 'Hot fried items', 'Indoor vendors'],
        specialConsiderations: [
          'Flooding contamination risk',
          'Water quality severely compromised',
          'Prefer established indoor locations',
          'Avoid roadside completely'
        ]
      },
      winter: {
        riskMultiplier: 0.8,
        avoidCategories: [],
        preferCategories: ['All items relatively safer', 'Peak exploration season'],
        specialConsiderations: [
          'Safest season for street food',
          'Lower spoilage risk',
          'Best time for food exploration',
          'All vendors at peak performance'
        ]
      }
    };
  }
}