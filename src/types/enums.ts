/**
 * Core enums for the Street Food Trust Index system
 */

export enum StallType {
  STREET_CART = 'street_cart',
  PERMANENT_SHOP = 'permanent_shop',
  MARKET_STALL = 'market_stall',
  ROADSIDE_VENDOR = 'roadside_vendor',
  FOOD_TRUCK = 'food_truck'
}

export enum TimeOfDay {
  EARLY_MORNING = 'early_morning', // 5-8 AM
  MORNING = 'morning',             // 8-11 AM
  LUNCH = 'lunch',                 // 11 AM-3 PM
  AFTERNOON = 'afternoon',         // 3-6 PM
  EVENING = 'evening',             // 6-9 PM
  NIGHT = 'night'                  // 9 PM-5 AM
}

export enum CookingMethod {
  FRESH_COOKED = 'fresh_cooked',
  PRE_COOKED_HOT = 'pre_cooked_hot',
  PRE_COOKED_COLD = 'pre_cooked_cold',
  RAW_ASSEMBLY = 'raw_assembly',
  FRIED_TO_ORDER = 'fried_to_order'
}

export enum DelhiArea {
  OLD_DELHI = 'old_delhi',
  CONNAUGHT_PLACE = 'connaught_place',
  KAROL_BAGH = 'karol_bagh',
  LAJPAT_NAGAR = 'lajpat_nagar',
  CHANDNI_CHOWK = 'chandni_chowk',
  KHAN_MARKET = 'khan_market',
  SAROJINI_NAGAR = 'sarojini_nagar',
  GENERIC_DELHI = 'generic_delhi'
}