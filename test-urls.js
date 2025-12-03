/**
 * Test corrected model URLs
 */

import fetch from 'node-fetch';

const URLS_TO_TEST = [
  {
    name: "Phi-3 WASM (Official)",
    url: "https://huggingface.co/mlc-ai/WebLLM/resolve/main/phi-3-mini-128k-instruct-q4f16_1-MLC-webllm.wasm",
  },
  {
    name: "TinyLlama WASM",
    url: "https://huggingface.co/mlc-ai/WebLLM/resolve/main/TinyLlama-1.1B-Chat-v1.0-q4f16_1-MLC-webllm.wasm",
  },
  {
    name: "Phi-3 ndarray cache",
    url: "https://huggingface.co/mlc-ai/phi-3-mini-128k-instruct-q4f16_1-MLC/resolve/main/ndarray-cache.json",
  },
];

async function testURL(url, name) {
  try {
    const response = await fetch(url, { method: 'HEAD', timeout: 5000 });
    const status = response.status;
    const accessible = status === 200 || status === 302;
    
    console.log(`${accessible ? '✅' : '❌'} ${name}`);
    console.log(`   Status: ${status}`);
    return accessible;
  } catch (error) {
    console.log(`❌ ${name}`);
    console.log(`   Error: ${error.message}`);
    return false;
  }
}

async function main() {
  console.log('\nTesting Corrected Model URLs\n');
  
  for (const item of URLS_TO_TEST) {
    await testURL(item.url, item.name);
    await new Promise(r => setTimeout(r, 300));
  }
  
  console.log();
}

main();
