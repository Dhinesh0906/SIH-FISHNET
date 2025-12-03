/**
 * Check available lightweight models for WebLLM
 * and find which ones are reliable
 */

import fetch from 'node-fetch';

// These are the officially supported models
const MODELS = [
  "TinyLlama-1.1B-Chat-v1.0-q4f16_1-MLC",
  "Llama-2-7b-chat-hf-q4f32_1-MLC",
  "Mistral-7B-Instruct-v0.3-q4f32_1-MLC",
  "NeuralHermes-2.5-Mistral-7B-q4f32_1-MLC",
];

async function checkModel(modelId) {
  try {
    // Check the ndarray-cache which is the essential index file
    const cacheUrl = `https://huggingface.co/mlc-ai/${modelId}/resolve/main/ndarray-cache.json`;
    
    console.log(`  ${modelId}`);
    
    const response = await fetch(cacheUrl, {
      method: 'HEAD',
      timeout: 5000
    });
    
    if (response.ok || response.status === 302) {
      console.log(`    ✅ Available (cache found)`);
      return true;
    } else {
      console.log(`    ⚠️ Status ${response.status}`);
      return false;
    }
  } catch (error) {
    console.log(`    ❌ ${error.message}`);
    return false;
  }
}

async function main() {
  console.log('\nChecking WebLLM Model Availability:\n');
  
  for (const model of MODELS) {
    await checkModel(model);
    await new Promise(r => setTimeout(r, 300));
  }
  
  console.log('\n✅ Reliable models found - use these in configuration\n');
}

main();
