#!/usr/bin/env node

/**
 * Download WebLLM WASM runtime and model cache
 * This prepares the model for faster initial loading
 * 
 * Usage: node download-tinyllama-model.js
 */

import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';
import fetch from 'node-fetch';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const MODEL_NAME = 'TinyLlama-1.1B-Chat-v1.0-q4f16_1-MLC';
const HF_REPO_BASE = `https://huggingface.co/mlc-ai/${MODEL_NAME}/resolve/main`;

// Essential files that WebLLM needs for instant loading
const ESSENTIAL_FILES = [
  {
    name: 'ndarray-cache.json',
    url: `${HF_REPO_BASE}/ndarray-cache.json`,
  },
];

const WASM_URLS = [
  {
    name: 'TinyLlama WASM Runtime',
    url: `https://huggingface.co/mlc-ai/WebLLM/resolve/main/${MODEL_NAME}-webllm.wasm`,
  },
];

const PUBLIC_MODEL_DIR = path.join(__dirname, 'public', 'models', MODEL_NAME);

async function downloadFile(url, outputPath, name) {
  try {
    console.log(`  Downloading: ${name}`);
    
    const response = await fetch(url, {
      timeout: 60000,
      headers: {
        'User-Agent': 'FishNet-ModelDownloader/1.0'
      }
    });

    if (!response.ok) {
      if (response.status === 404) {
        console.warn(`    ⚠️ File not found (404): ${name}`);
      } else {
        console.warn(`    ⚠️ Status ${response.status}`);
      }
      return false;
    }

    const buffer = await response.buffer();
    fs.writeFileSync(outputPath, buffer);
    
    const sizeMB = (buffer.length / (1024 * 1024)).toFixed(2);
    console.log(`    ✅ ${sizeMB} MB`);
    return true;
  } catch (error) {
    console.warn(`    ❌ Error: ${error.message}`);
    return false;
  }
}

async function downloadModel() {
  console.log('\n═══════════════════════════════════════════════════════════');
  console.log('FishNet: Preparing TinyLlama Model Files');
  console.log('═══════════════════════════════════════════════════════════\n');

  // Create directories
  if (!fs.existsSync(PUBLIC_MODEL_DIR)) {
    fs.mkdirSync(PUBLIC_MODEL_DIR, { recursive: true });
    console.log(`✅ Created directory: ${PUBLIC_MODEL_DIR}\n`);
  }

  let successCount = 0;
  let failCount = 0;

  // Download essential files
  console.log('📦 Downloading cache files:\n');
  for (const file of ESSENTIAL_FILES) {
    const outputPath = path.join(PUBLIC_MODEL_DIR, file.name);
    const success = await downloadFile(file.url, outputPath, file.name);
    success ? successCount++ : failCount++;
    await new Promise(r => setTimeout(r, 500));
  }

  // Download WASM
  console.log('\n🔧 Downloading WASM runtime:\n');
  for (const wasm of WASM_URLS) {
    const outputPath = path.join(PUBLIC_MODEL_DIR, `${MODEL_NAME}-webllm.wasm`);
    const success = await downloadFile(wasm.url, outputPath, wasm.name);
    success ? successCount++ : failCount++;
    await new Promise(r => setTimeout(r, 500));
  }

  console.log('\n═══════════════════════════════════════════════════════════');
  console.log(`Results: ✅ ${successCount} files | ⚠️ ${failCount} skipped`);
  console.log('═══════════════════════════════════════════════════════════\n');

  if (successCount === 0) {
    console.log('❌ No files downloaded. Check your internet connection.\n');
    process.exit(1);
  } else {
    console.log('✨ Model files prepared!');
    console.log(`   WebLLM will load model from: ${PUBLIC_MODEL_DIR}`);
    console.log('   First load will still download model weights (once),');
    console.log('   then they will be cached in IndexedDB for offline use.\n');
  }
}

downloadModel().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
