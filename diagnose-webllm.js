/**
 * Diagnostic script to verify WebLLM model connectivity
 * Run with: node diagnose-webllm.js
 */

import fetch from 'node-fetch';

const MODEL_CONFIG = {
  model_id: "Phi-3-mini-128k-instruct-q4f16_1-MLC",
  model: "https://huggingface.co/mlc-ai/phi-3-mini-128k-instruct-q4f16_1-MLC/resolve/main/",
  model_lib: "https://huggingface.co/mlc-ai/webllm-model-lib/resolve/main/phi-3-mini-128k-instruct-q4f16_1-MLC-webllm.wasm",
};

const CRITICAL_FILES = [
  "https://huggingface.co/mlc-ai/phi-3-mini-128k-instruct-q4f16_1-MLC/resolve/main/ndarray-cache.json",
  "https://huggingface.co/mlc-ai/phi-3-mini-128k-instruct-q4f16_1-MLC/resolve/main/config.json",
  "https://huggingface.co/mlc-ai/phi-3-mini-128k-instruct-q4f16_1-MLC/resolve/main/model-00001-of-00003.safetensors",
  "https://huggingface.co/mlc-ai/webllm-model-lib/resolve/main/phi-3-mini-128k-instruct-q4f16_1-MLC-webllm.wasm",
];

async function testURL(url, name) {
  try {
    console.log(`\n🔍 Testing: ${name}`);
    console.log(`   URL: ${url}`);
    
    const response = await fetch(url, { method: 'HEAD', timeout: 5000 });
    
    if (response.ok || response.status === 302 || response.status === 301) {
      console.log(`   ✅ Status: ${response.status} - Accessible`);
      return true;
    } else {
      console.log(`   ❌ Status: ${response.status} - Not accessible`);
      return false;
    }
  } catch (error) {
    console.log(`   ❌ Error: ${error.message}`);
    return false;
  }
}

async function diagnose() {
  console.log('\n═══════════════════════════════════════════════════════════');
  console.log('WebLLM Model Connectivity Diagnosis');
  console.log('═══════════════════════════════════════════════════════════\n');

  console.log('📋 Model Configuration:');
  console.log(`   Model ID: ${MODEL_CONFIG.model_id}`);
  console.log(`   Model Base: ${MODEL_CONFIG.model}`);
  console.log(`   WASM Library: ${MODEL_CONFIG.model_lib}`);

  let passed = 0;
  let failed = 0;

  for (const url of CRITICAL_FILES) {
    const result = await testURL(url, url.split('/').pop());
    result ? passed++ : failed++;
    await new Promise(r => setTimeout(r, 500)); // Rate limit
  }

  console.log('\n═══════════════════════════════════════════════════════════');
  console.log(`Results: ✅ ${passed} passed, ❌ ${failed} failed`);
  console.log('═══════════════════════════════════════════════════════════\n');

  if (failed === 0) {
    console.log('✨ All resources are accessible!');
    console.log('   WebLLM should download and initialize correctly.\n');
  } else {
    console.log('⚠️  Some resources are not accessible.');
    console.log('   WebLLM initialization may fail.\n');
    console.log('💡 Possible solutions:');
    console.log('   1. Check your internet connection');
    console.log('   2. Try using a different network');
    console.log('   3. Check if HuggingFace is accessible from your region\n');
  }

  return failed === 0;
}

diagnose();
