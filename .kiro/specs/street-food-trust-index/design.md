# Design Document: Street Food Trust Index

## Overview

The Street Food Trust Index is a knowledge-based advisory system that evaluates street food stalls in Delhi using local cultural knowledge and practical experience. The system takes user input about a stall's context (location, type, time, cooking method) and generates a comprehensive evaluation including a numerical trust score, specific food recommendations, local reasoning, and practical tips.

The system operates as an expert system that encodes local Delhi street food knowledge, cultural norms, and unwritten rules that locals use to assess food safety. Rather than applying generic food safety guidelines, it mimics the decision-making process of an experienced Delhi local who understands the nuances of different neighborhoods, stall types, and contextual factors.

## Architecture

The system follows a knowledge-based architecture with three main layers:

```mermaid
graph TD
    A[User Input] --> B[Input Parser]
    B --> C[Context Analyzer]
    C --> D[Knowledge Engine]
    D --> E[Evaluation Generator]
    E --> F[Output Formatter]
    F --> G[Structured Response]
    
    H[Delhi Knowledge Base] --> D
    I[Stall Type Rules] --> D
    J[Time-based Factors] --> D
    K[Local Hygiene Norms] --> D
```

### Input Layer
- **Input Parser**: Extracts stall details from user descriptions
- **Context Analyzer**: Identifies key contextual factors (location, time, stall type, cooking method)

### Knowledge Layer
- **Delhi Knowledge Base**: City-specific food culture, neighborhood characteristics, popular items
- **Stall Type Rules**: Different evaluation criteria for different stall types (cart, permanent shop, market stall)
- **Time-based Factors**: How safety varies by time of day and food freshness cycles
- **Local Hygiene Norms**: Practical local standards vs. textbook hygiene

### Output Layer
- **Evaluation Generator**: Applies knowledge rules to generate trust scores and recommendations
- **Output Formatter**: Structures the response in the required six-component format

## Components and Interfaces

### StallEvaluator
The main component that orchestrates the evaluation process.

```typescript
interface StallEvaluator {
  evaluateStall(stallInfo: StallInfo): Promise<StallEvaluation>
}

interface StallInfo {
  location?: string
  stallType?: StallType
  timeOfDay?: TimeOfDay
  cookingMethod?: CookingMethod
  foodItems?: string[]
  additionalContext?: string
}

interface StallEvaluation {
  trustScore: number // 0-10
  safePicks: string[]
  riskyPicks: string[]
  localReasoning: string
  streetSmartTip: string
  verdict: 'Eat' | 'Eat Carefully' | 'Avoid'
}
```

### KnowledgeEngine
Encodes Delhi-specific street food knowledge and evaluation rules.

```typescript
interface KnowledgeEngine {
  calculateTrustScore(context: EvaluationContext): number
  getSafePicks(context: EvaluationContext): string[]
  getRiskyPicks(context: EvaluationContext): string[]
  getLocalReasoning(context: EvaluationContext): string
  getStreetSmartTip(context: EvaluationContext): string
}

interface EvaluationContext {
  stallType: StallType
  location: DelhiArea
  timeOfDay: TimeOfDay
  cookingMethod: CookingMethod
  seasonalFactors: SeasonalFactors
}
```

### ContextAnalyzer
Processes user input and fills in missing information with reasonable local assumptions.

```typescript
interface ContextAnalyzer {
  analyzeStallInfo(input: StallInfo): EvaluationContext
  makeLocalAssumptions(partialInfo: Partial<StallInfo>): AssumptionSet
}

interface AssumptionSet {
  assumptions: string[]
  confidence: number
  impactOnEvaluation: 'Low' | 'Medium' | 'High'
}
```

## Data Models

### Core Types

```typescript
enum StallType {
  STREET_CART = 'street_cart',
  PERMANENT_SHOP = 'permanent_shop',
  MARKET_STALL = 'market_stall',
  ROADSIDE_VENDOR = 'roadside_vendor',
  FOOD_TRUCK = 'food_truck'
}

enum TimeOfDay {
  EARLY_MORNING = 'early_morning', // 5-8 AM
  MORNING = 'morning',             // 8-11 AM
  LUNCH = 'lunch',                 // 11 AM-3 PM
  AFTERNOON = 'afternoon',         // 3-6 PM
  EVENING = 'evening',             // 6-9 PM
  NIGHT = 'night'                  // 9 PM-5 AM
}

enum CookingMethod {
  FRESH_COOKED = 'fresh_cooked',
  PRE_COOKED_HOT = 'pre_cooked_hot',
  PRE_COOKED_COLD = 'pre_cooked_cold',
  RAW_ASSEMBLY = 'raw_assembly',
  FRIED_TO_ORDER = 'fried_to_order'
}

enum DelhiArea {
  OLD_DELHI = 'old_delhi',
  CONNAUGHT_PLACE = 'connaught_place',
  KAROL_BAGH = 'karol_bagh',
  LAJPAT_NAGAR = 'lajpat_nagar',
  CHANDNI_CHOWK = 'chandni_chowk',
  KHAN_MARKET = 'khan_market',
  SAROJINI_NAGAR = 'sarojini_nagar',
  GENERIC_DELHI = 'generic_delhi'
}
```

### Knowledge Base Structure

```typescript
interface DelhiKnowledgeBase {
  areaProfiles: Map<DelhiArea, AreaProfile>
  stallTypeRules: Map<StallType, StallTypeRules>
  foodItemRisks: Map<string, FoodRiskProfile>
  timeFactors: Map<TimeOfDay, TimeFactors>
  seasonalAdjustments: SeasonalAdjustments
}

interface AreaProfile {
  reputation: number // 1-10
  hygieneLevels: number // 1-10
  touristFriendly: boolean
  specialties: string[]
  commonRisks: string[]
  localTips: string[]
}

interface StallTypeRules {
  baseScore: number
  cookingMethodMultipliers: Map<CookingMethod, number>
  timeOfDayAdjustments: Map<TimeOfDay, number>
  safeFoodCategories: string[]
  riskyFoodCategories: string[]
}

interface FoodRiskProfile {
  baseRisk: number // 1-10
  timeDecayFactor: number
  cookingMethodSafety: Map<CookingMethod, number>
  seasonalRisks: Map<string, number>
}
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

Based on the prework analysis and property reflection, the following properties ensure the Street Food Trust Index system behaves correctly across all inputs:

### Property 1: Complete Structured Output
*For any* stall information input, the system should generate output containing exactly six components: Trust_Score (0-10), Safe_Picks (non-empty list), Risky_Picks (non-empty list), Local_Reasoning (non-empty string), Street_Smart_Tip (non-empty string), and Verdict (one of "Eat", "Eat Carefully", "Avoid")
**Validates: Requirements 1.1, 2.1, 2.2, 2.3, 2.4, 2.5**

### Property 2: Contextual Food Recommendations
*For any* stall context (type, location, time), the safe picks and risky picks should be appropriate for that specific context and should not overlap
**Validates: Requirements 1.3, 1.4**

### Property 3: Time-Based Evaluation Consistency
*For any* stall with identical characteristics except time of day, changing the time should produce different trust scores that reflect how food safety varies throughout the day
**Validates: Requirements 3.2**

### Property 4: Stall Type Differentiation
*For any* two stalls that differ only in stall type or cooking method, the evaluations should differ in ways that reflect the different safety profiles of those stall types
**Validates: Requirements 3.3**

### Property 5: Local Cultural Content
*For any* evaluation, the local reasoning should contain Delhi-specific cultural references and the recommendations should reference local Delhi practices
**Validates: Requirements 1.5, 4.2, 4.3**

### Property 6: Friendly Local Tone
*For any* system output, the language should use friendly, practical, experience-based terminology while avoiding generic food safety language and formal guidelines
**Validates: Requirements 5.1, 5.2, 5.3, 5.4, 5.5**

### Property 7: Assumption Documentation
*For any* incomplete input, the system should make reasonable local assumptions, clearly state what assumptions were made, and explain their impact when significant
**Validates: Requirements 3.4, 6.1, 6.2, 6.5**

### Property 8: Minimal Input Handling
*For any* input with minimal information, the system should still produce a complete evaluation with all six required components
**Validates: Requirements 6.4**

### Property 9: Information Extraction
*For any* stall information input, the system should correctly extract and utilize relevant details about location, stall type, cooking method, and timing
**Validates: Requirements 6.3**

## Error Handling

The system should gracefully handle various error conditions and edge cases:

### Input Validation
- **Invalid or nonsensical input**: Return a helpful error message suggesting what information is needed
- **Contradictory information**: Make reasonable assumptions and document the contradiction
- **Empty input**: Prompt for basic information (location or stall type at minimum)

### Knowledge Base Gaps
- **Unknown location**: Fall back to generic Delhi patterns and note the limitation
- **Unrecognized food items**: Categorize based on preparation method and ingredients
- **Missing stall type**: Infer from cooking method or default to generic street vendor

### Output Generation Failures
- **Insufficient context for recommendations**: Provide general Delhi street food guidance
- **Conflicting evaluation factors**: Err on the side of caution (lower trust score)
- **Missing cultural knowledge**: Use available information and note limitations

### Graceful Degradation
The system should always provide some level of useful advice, even when optimal evaluation isn't possible. Priority order:
1. Safety verdict (most important)
2. Trust score (numerical guidance)
3. Basic safe/risky picks (general categories if specific items unavailable)
4. Minimal reasoning (even if not fully culturally informed)
5. Generic street smart tip (fallback advice)

## Testing Strategy

The Street Food Trust Index will use a dual testing approach combining unit tests for specific scenarios and property-based tests for comprehensive coverage.

### Unit Testing Approach
Unit tests will focus on:
- **Specific Delhi scenarios**: Test known stall types in specific Delhi locations with expected outcomes
- **Edge cases**: Empty inputs, contradictory information, unknown locations
- **Integration points**: Knowledge base lookups, assumption generation, output formatting
- **Error conditions**: Invalid inputs, missing data, system failures

Example unit tests:
- Chandni Chowk evening chaat stall evaluation
- Unknown location with minimal information
- Contradictory time and cooking method information
- Empty input handling

### Property-Based Testing Configuration
Property tests will use a suitable property-based testing library (such as fast-check for TypeScript/JavaScript) with:
- **Minimum 100 iterations** per property test to ensure comprehensive input coverage
- **Custom generators** for realistic stall information, Delhi locations, and food items
- **Shrinking capabilities** to find minimal failing examples when properties fail

Each property test will be tagged with a comment referencing its design document property:
- **Feature: street-food-trust-index, Property 1: Complete Structured Output**
- **Feature: street-food-trust-index, Property 2: Contextual Food Recommendations**
- And so forth for all nine properties

### Test Data Strategy
- **Real Delhi knowledge**: Use actual Delhi neighborhood names, popular food items, and cultural practices
- **Realistic scenarios**: Generate test cases that reflect real-world usage patterns
- **Cultural accuracy**: Ensure test expectations align with actual local practices
- **Seasonal variations**: Include time-of-year factors in test scenarios

### Coverage Goals
- **Functional coverage**: All evaluation paths and decision branches
- **Cultural coverage**: All Delhi areas, stall types, and food categories
- **Input coverage**: All input formats and information completeness levels
- **Output coverage**: All possible verdict types and score ranges

The combination of unit and property-based testing ensures both concrete correctness (specific scenarios work as expected) and general correctness (universal properties hold across all inputs).