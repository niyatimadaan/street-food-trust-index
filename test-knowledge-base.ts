// Quick test to verify DelhiKnowledgeBase implementation
import { DelhiKnowledgeBaseImpl } from './src/knowledge/DelhiKnowledgeBase';
import { DelhiArea, StallType } from './src/types/enums';

const kb = new DelhiKnowledgeBaseImpl();

// Test area profiles
console.log('Testing area profiles...');
const chandniChowk = kb.areaProfiles.get(DelhiArea.CHANDNI_CHOWK);
console.log('Chandni Chowk profile:', chandniChowk);

const connaught = kb.areaProfiles.get(DelhiArea.CONNAUGHT_PLACE);
console.log('Connaught Place profile:', connaught);

// Test stall type rules
console.log('\nTesting stall type rules...');
const streetCart = kb.stallTypeRules.get(StallType.STREET_CART);
console.log('Street Cart rules:', streetCart);

// Test food item risks
console.log('\nTesting food item risks...');
const golGappa = kb.foodItemRisks.get('gol gappa');
console.log('Gol Gappa risk profile:', golGappa);

console.log('\nAll tests completed successfully!');