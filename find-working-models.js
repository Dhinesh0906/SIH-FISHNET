/**
 * Test different model configurations for WebLLM
 */

import fetch from 'node-fetch';

const MODEL_CONFIGS = [
  {
    name: "Phi-3-mini (Official WebLLM)",
    model_id: "Phi-3-mini-128k-instruct-q4f16_1-MLC",
    urls: [
      "https://huggingface.co/mlc-ai/phi-3-mini-128k-instruct-q4f16_1-MLC/resolve/main/ndarray-cache.json",
    ]
  },
  {
    name: "Phi-3-mini-4k (Alternative)",
    model_id: "Phi-3-mini-4k-instruct-q4f32_1-MLC",
    urls: [
      "https://huggingface.co/mlc-ai/phi-3-mini-4k-instruct-q4f32_1-MLC/resolve/main/ndarray-cache.json",
    ]
  },
  {
    name: "TinyLlama",
    model_id: "TinyLlama-1.1B-Chat-v1.0-q4f16_1-MLC",
    urls: [
      "https://huggingface.co/mlc-ai/TinyLlama-1.1B-Chat-v1.0-q4f16_1-MLC/resolve/main/ndarray-cache.json",
    ]
  },
  {
    name: "Llama-2-7b-chat",
    model_id: "Llama-2-7b-chat-hf-q4f16_1-MLC",
    urls: [
      "https://huggingface.co/mlc-ai/Llama-2-7b-chat-hf-q4f16_1-MLC/resolve/main/ndarray-cache.json",
    ]
  }
];

async function testModel(config) {
  try {
    console.log(`\n🔍 Testing: ${config.name}`);
    console.log(`   Model ID: ${config.model_id}`);
    
    for (const url of config.urls) {
      const response = await fetch(url, { method: 'HEAD', timeout: 5000 });
      if (response.ok || response.status === 302) {
        console.log(`   ✅ Available`);
        return true;
      }
    }
    console.log(`   ❌ Not available`);
    return false;
  } catch (error) {
    console.log(`   ❌ Error: ${error.message}`);
    return false;
  }
}

async function findWorkingModels() {
  console.log('\n═══════════════════════════════════════════════════════════');
  console.log('Searching for Working WebLLM Models');
  console.log('═══════════════════════════════════════════════════════════');

  const results = [];
  for (const config of MODEL_CONFIGS) {
    const available = await testModel(config);
    if (available) {
      results.push(config);
    }
    await new Promise(r => setTimeout(r, 300));
  }

  console.log('\n═══════════════════════════════════════════════════════════');
  if (results.length > 0) {
    console.log(`Found ${results.length} working model(s):\n`);
    results.forEach(r => {
      console.log(`✅ ${r.name}`);
      console.log(`   ID: ${r.model_id}\n`);
    });
  } else {
    console.log('❌ No working models found');
  }
  console.log('═══════════════════════════════════════════════════════════\n');
}

findWorkingModels();
