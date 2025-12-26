#!/usr/bin/env node
/**
 * Web Server for Street Food Trust Index
 * Provides REST API and simple web interface
 */

import express from 'express';
import cors from 'cors';
import { StallEvaluator } from './StallEvaluator';
import { StallInfo } from './types/interfaces';

const app = express();
const port = process.env.PORT || 3000;
const evaluator = new StallEvaluator();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Health check endpoint
app.get('/health', async (req, res) => {
  try {
    const health = await evaluator.healthCheck();
    res.json(health);
  } catch (error) {
    res.status(500).json({ error: 'Health check failed', details: error });
  }
});

// Main evaluation endpoint
app.post('/api/evaluate', async (req, res) => {
  try {
    const stallInfo: StallInfo = req.body;
    const result = await evaluator.evaluateStall(stallInfo);
    res.json(result);
  } catch (error) {
    res.status(400).json({ error: 'Evaluation failed', details: error });
  }
});

// Get available options for dropdowns
app.get('/api/options', (req, res) => {
  res.json({
    stallTypes: ['street_cart', 'permanent_shop', 'market_stall', 'roadside_vendor', 'food_truck'],
    timeOfDay: ['early_morning', 'morning', 'lunch', 'afternoon', 'evening', 'night'],
    cookingMethods: ['fresh_cooked', 'pre_cooked_hot', 'pre_cooked_cold', 'raw_assembly', 'fried_to_order'],
    areas: ['old_delhi', 'connaught_place', 'karol_bagh', 'lajpat_nagar', 'chandni_chowk', 'khan_market', 'sarojini_nagar', 'generic_delhi']
  });
});

// Simple HTML interface
app.get('/', (req, res) => {
  res.send(`
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>🍛 Street Food Trust Index</title>
    <style>
        body { 
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            max-width: 800px; 
            margin: 0 auto; 
            padding: 20px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
        }
        .container {
            background: white;
            border-radius: 15px;
            padding: 30px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.2);
        }
        h1 { 
            color: #333; 
            text-align: center;
            margin-bottom: 30px;
        }
        .form-group { 
            margin-bottom: 20px; 
        }
        label { 
            display: block; 
            margin-bottom: 5px; 
            font-weight: 600;
            color: #555;
        }
        input, select, textarea { 
            width: 100%; 
            padding: 12px; 
            border: 2px solid #e1e5e9;
            border-radius: 8px;
            font-size: 16px;
            transition: border-color 0.3s;
        }
        input:focus, select:focus, textarea:focus {
            outline: none;
            border-color: #667eea;
        }
        button { 
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white; 
            padding: 15px 30px; 
            border: none; 
            border-radius: 8px;
            cursor: pointer; 
            font-size: 18px;
            font-weight: 600;
            width: 100%;
            transition: transform 0.2s;
        }
        button:hover {
            transform: translateY(-2px);
        }
        button:disabled {
            opacity: 0.6;
            cursor: not-allowed;
            transform: none;
        }
        .result { 
            margin-top: 30px; 
            padding: 25px; 
            background: #f8f9fa;
            border-radius: 10px;
            border-left: 5px solid #667eea;
        }
        .trust-score {
            font-size: 24px;
            font-weight: bold;
            color: #333;
            text-align: center;
            margin-bottom: 15px;
        }
        .verdict {
            text-align: center;
            padding: 10px;
            border-radius: 8px;
            font-weight: bold;
            margin-bottom: 20px;
        }
        .verdict.eat { background: #d4edda; color: #155724; }
        .verdict.eat-carefully { background: #fff3cd; color: #856404; }
        .verdict.avoid { background: #f8d7da; color: #721c24; }
        .picks { margin-bottom: 15px; }
        .picks h4 { margin-bottom: 8px; color: #333; }
        .picks ul { margin: 0; padding-left: 20px; }
        .tip {
            background: #e3f2fd;
            padding: 15px;
            border-radius: 8px;
            border-left: 4px solid #2196f3;
            font-style: italic;
        }
        .loading {
            text-align: center;
            color: #667eea;
            font-weight: 600;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>🍛 Street Food Trust Index</h1>
        <p style="text-align: center; color: #666; margin-bottom: 30px;">
            Get AI-powered advice for street food stalls in Delhi
        </p>
        
        <form id="evaluationForm">
            <div class="form-group">
                <label for="location">Location in Delhi:</label>
                <input type="text" id="location" placeholder="e.g., Chandni Chowk, Connaught Place">
            </div>
            
            <div class="form-group">
                <label for="stallType">Stall Type:</label>
                <select id="stallType">
                    <option value="">Select stall type</option>
                    <option value="street_cart">Street Cart</option>
                    <option value="permanent_shop">Permanent Shop</option>
                    <option value="market_stall">Market Stall</option>
                    <option value="roadside_vendor">Roadside Vendor</option>
                    <option value="food_truck">Food Truck</option>
                </select>
            </div>
            
            <div class="form-group">
                <label for="timeOfDay">Time of Day:</label>
                <select id="timeOfDay">
                    <option value="">Select time</option>
                    <option value="early_morning">Early Morning (5-8 AM)</option>
                    <option value="morning">Morning (8-11 AM)</option>
                    <option value="lunch">Lunch (11 AM-3 PM)</option>
                    <option value="afternoon">Afternoon (3-6 PM)</option>
                    <option value="evening">Evening (6-9 PM)</option>
                    <option value="night">Night (9 PM-5 AM)</option>
                </select>
            </div>
            
            <div class="form-group">
                <label for="cookingMethod">Cooking Method:</label>
                <select id="cookingMethod">
                    <option value="">Select cooking method</option>
                    <option value="fresh_cooked">Fresh Cooked</option>
                    <option value="fried_to_order">Fried to Order</option>
                    <option value="pre_cooked_hot">Pre-cooked (Hot)</option>
                    <option value="pre_cooked_cold">Pre-cooked (Cold)</option>
                    <option value="raw_assembly">Raw Assembly</option>
                </select>
            </div>
            
            <div class="form-group">
                <label for="foodItems">Food Items (comma-separated):</label>
                <input type="text" id="foodItems" placeholder="e.g., gol gappa, aloo tikki, samosa">
            </div>
            
            <div class="form-group">
                <label for="additionalContext">Additional Context:</label>
                <textarea id="additionalContext" rows="3" placeholder="e.g., crowded area, summer season, tourist spot"></textarea>
            </div>
            
            <button type="submit">🔍 Evaluate Stall</button>
        </form>
        
        <div id="result" style="display: none;"></div>
    </div>

    <script>
        document.getElementById('evaluationForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const button = e.target.querySelector('button');
            const resultDiv = document.getElementById('result');
            
            button.disabled = true;
            button.textContent = '🔍 Evaluating...';
            resultDiv.style.display = 'none';
            
            const formData = {
                location: document.getElementById('location').value,
                stallType: document.getElementById('stallType').value || undefined,
                timeOfDay: document.getElementById('timeOfDay').value || undefined,
                cookingMethod: document.getElementById('cookingMethod').value || undefined,
                foodItems: document.getElementById('foodItems').value.split(',').map(s => s.trim()).filter(s => s),
                additionalContext: document.getElementById('additionalContext').value || undefined
            };
            
            try {
                const response = await fetch('/api/evaluate', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(formData)
                });
                
                const result = await response.json();
                
                if (response.ok) {
                    displayResult(result);
                } else {
                    throw new Error(result.error || 'Evaluation failed');
                }
            } catch (error) {
                resultDiv.innerHTML = \`<div class="result"><h3 style="color: red;">Error: \${error.message}</h3></div>\`;
                resultDiv.style.display = 'block';
            } finally {
                button.disabled = false;
                button.textContent = '🔍 Evaluate Stall';
            }
        });
        
        function displayResult(result) {
            const verdictClass = result.verdict.toLowerCase().replace(' ', '-');
            const resultDiv = document.getElementById('result');
            
            resultDiv.innerHTML = \`
                <div class="result">
                    <div class="trust-score">Trust Score: \${result.trustScore}/10</div>
                    <div class="verdict \${verdictClass}">\${result.verdict}</div>
                    
                    <div class="picks">
                        <h4>✅ Safe Picks:</h4>
                        <ul>\${result.safePicks.slice(0, 5).map(item => \`<li>\${item}</li>\`).join('')}</ul>
                    </div>
                    
                    <div class="picks">
                        <h4>⚠️ Risky Items:</h4>
                        <ul>\${result.riskyPicks.slice(0, 5).map(item => \`<li>\${item}</li>\`).join('')}</ul>
                    </div>
                    
                    <div class="tip">
                        <strong>💡 Street Smart Tip:</strong> \${result.streetSmartTip}
                    </div>
                    
                    <details style="margin-top: 15px;">
                        <summary style="cursor: pointer; font-weight: bold;">📝 Detailed Reasoning</summary>
                        <p style="margin-top: 10px; line-height: 1.6;">\${result.localReasoning}</p>
                    </details>
                </div>
            \`;
            
            resultDiv.style.display = 'block';
            resultDiv.scrollIntoView({ behavior: 'smooth' });
        }
    </script>
</body>
</html>
  `);
});

// Start server
app.listen(port, () => {
  console.log(`🍛 Street Food Trust Index Server`);
  console.log(`🌐 Web Interface: http://localhost:${port}`);
  console.log(`🔗 API Health Check: http://localhost:${port}/health`);
  console.log(`📡 API Endpoint: POST http://localhost:${port}/api/evaluate`);
  console.log(`\n✅ Server running on port ${port}`);
});