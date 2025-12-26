# Street Food Trust Index

A knowledge-based advisory system for evaluating street food stalls in Delhi using local cultural knowledge and practical experience.

## Project Structure

```
src/
├── types/           # Core type definitions
│   ├── enums.ts     # Enums for stall types, time, cooking methods, areas
│   ├── interfaces.ts # Core interfaces for the system
│   ├── index.ts     # Type exports
│   └── types.test.ts # Tests for type definitions
└── index.ts         # Main entry point
```

## Setup

1. Install dependencies:
```bash
npm install
```

2. Build the project:
```bash
npm run build
```

3. Run tests:
```bash
npm test
```

4. Run tests in watch mode:
```bash
npm run test:watch
```

## Core Types

- **StallType**: Different types of street food stalls (cart, shop, market stall, etc.)
- **TimeOfDay**: Time periods that affect food safety (morning, lunch, evening, etc.)
- **CookingMethod**: How food is prepared (fresh cooked, pre-cooked, raw assembly, etc.)
- **DelhiArea**: Specific Delhi neighborhoods with different food cultures
- **StallInfo**: Input information about a stall
- **StallEvaluation**: Complete evaluation output with trust score and recommendations
- **EvaluationContext**: Processed context used for evaluation

## Testing

The project uses Vitest for testing with property-based testing support via fast-check. Tests validate:

- Type definitions and enum values
- Interface structure compliance
- Property-based testing generators for comprehensive input coverage

## Development

This project follows the Street Food Trust Index specification with focus on:
- Delhi-specific street food knowledge
- Local cultural practices and hygiene norms
- Experience-based evaluation rather than generic food safety guidelines