# Requirements Document

## Introduction

The Street Food Trust Index is an expert local street-food advisory system for Indian cities that provides realistic, experience-based guidance for evaluating street food stalls. The system evaluates stalls based on city-specific food culture, local hygiene norms, and unwritten local rules that locals follow instinctively, rather than generic food safety advice.

## Glossary

- **Trust_Score**: A numerical rating from 0-10 indicating the safety level of a street food stall
- **Street_Food_Advisor**: The core system that evaluates street food stalls
- **Stall_Evaluation**: A comprehensive assessment including trust score, food recommendations, and local insights
- **Safe_Picks**: Foods that locals typically trust at a particular stall type and context
- **Risky_Picks**: Foods that locals typically avoid in a specific context
- **Local_Reasoning**: City-specific cultural and practical factors that influence food safety
- **Street_Smart_Tip**: Practical local knowledge or questions to help users make informed decisions

## Requirements

### Requirement 1: Stall Evaluation System

**User Story:** As a person visiting Delhi, I want to get a trust evaluation of a street food stall, so that I can make informed decisions about what to eat safely.

#### Acceptance Criteria

1. WHEN a user provides stall details (location, type, time of day), THE Street_Food_Advisor SHALL generate a Trust_Score between 0 and 10
2. WHEN evaluating a stall, THE Street_Food_Advisor SHALL consider city-specific food culture and local hygiene norms
3. WHEN generating an evaluation, THE Street_Food_Advisor SHALL provide Safe_Picks specific to that stall type and context
4. WHEN generating an evaluation, THE Street_Food_Advisor SHALL identify Risky_Picks that locals avoid in that context
5. WHEN completing an evaluation, THE Street_Food_Advisor SHALL provide Local_Reasoning explaining the cultural and practical factors

### Requirement 2: Structured Output Generation

**User Story:** As a user seeking street food advice, I want to receive comprehensive structured information, so that I can quickly understand the key safety factors and recommendations.

#### Acceptance Criteria

1. THE Street_Food_Advisor SHALL generate output containing exactly these six components: Trust_Score, Safe_Picks, Risky_Picks, Local_Reasoning, Street_Smart_Tip, and Verdict
2. WHEN generating a Trust_Score, THE Street_Food_Advisor SHALL provide a numerical value from 0 to 10
3. WHEN providing Safe_Picks, THE Street_Food_Advisor SHALL list specific foods that locals trust in the given context
4. WHEN providing Risky_Picks, THE Street_Food_Advisor SHALL list specific foods that locals avoid in the given context
5. WHEN generating a Verdict, THE Street_Food_Advisor SHALL provide exactly one of: "Eat", "Eat Carefully", or "Avoid"

### Requirement 3: Local Context Integration

**User Story:** As someone unfamiliar with local food culture, I want advice based on actual local practices and unwritten rules, so that I can eat like a knowledgeable local rather than following generic guidelines.

#### Acceptance Criteria

1. WHEN evaluating stalls, THE Street_Food_Advisor SHALL prioritize local hygiene norms over textbook hygiene standards
2. WHEN considering time of day, THE Street_Food_Advisor SHALL factor in how cooking methods and food freshness vary throughout the day
3. WHEN analyzing stall types, THE Street_Food_Advisor SHALL apply different safety criteria based on cooking method and food preparation style
4. WHEN information is incomplete, THE Street_Food_Advisor SHALL make reasonable local assumptions and clearly state them
5. THE Street_Food_Advisor SHALL provide Street_Smart_Tips that include practical local tricks or specific questions to ask vendors

### Requirement 4: Delhi-Specific Knowledge Base

**User Story:** As someone eating street food in Delhi, I want advice that reflects Delhi's specific food culture and practices, so that the recommendations are relevant and accurate for this city.

#### Acceptance Criteria

1. WHEN evaluating stalls in Delhi, THE Street_Food_Advisor SHALL apply Delhi-specific food culture knowledge
2. WHEN providing recommendations, THE Street_Food_Advisor SHALL reference local Delhi practices and preferences
3. WHEN generating Local_Reasoning, THE Street_Food_Advisor SHALL explain factors specific to Delhi's street food scene
4. THE Street_Food_Advisor SHALL maintain knowledge of popular Delhi street food items and their typical preparation methods
5. THE Street_Food_Advisor SHALL understand Delhi's neighborhood-specific food safety patterns and vendor reputation systems

### Requirement 5: User-Friendly Communication

**User Story:** As someone seeking street food advice, I want the system to communicate in a friendly and practical tone, so that I feel like I'm getting advice from a knowledgeable local friend.

#### Acceptance Criteria

1. THE Street_Food_Advisor SHALL use a friendly, practical, and slightly opinionated tone in all communications
2. WHEN providing advice, THE Street_Food_Advisor SHALL avoid generic food safety language and focus on experience-based guidance
3. WHEN explaining reasoning, THE Street_Food_Advisor SHALL use language that reflects local knowledge and street-smart thinking
4. THE Street_Food_Advisor SHALL present information in a way that feels like advice from a local friend rather than formal guidelines
5. WHEN users request evaluations, THE Street_Food_Advisor SHALL respond with confidence and practical specificity

### Requirement 6: Information Processing and Assumptions

**User Story:** As a user providing limited information about a stall, I want the system to make reasonable assumptions and still provide useful advice, so that I can get guidance even when I don't have complete details.

#### Acceptance Criteria

1. WHEN user information is incomplete, THE Street_Food_Advisor SHALL make reasonable assumptions based on local knowledge
2. WHEN making assumptions, THE Street_Food_Advisor SHALL clearly state what assumptions are being made
3. WHEN processing stall information, THE Street_Food_Advisor SHALL extract relevant details about location, stall type, cooking method, and timing
4. THE Street_Food_Advisor SHALL provide useful evaluations even with minimal input information
5. WHEN assumptions significantly impact the evaluation, THE Street_Food_Advisor SHALL explain how different assumptions might change the recommendation