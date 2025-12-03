Place your model assets here when hosting locally (example TinyLlama):

REQUIRED (non-binary besides shards and wasm):
- tokenizer.json (or tokenizer.model)
- config.json
- metadata.json

ALSO REQUIRED (binary):
- params_shard*.bin (multiple files)
- TinyLlama-1.1B-Chat-v1.0-q4f16_1-MLC-webllm.wasm

Serve this directory as:
  /webllm/TinyLlama-1.1B-Chat-v1.0-q4f16_1-MLC/

Then set in aiEngine.ts:
  // model_path: './webllm'

Note: If you stick with CDN, you do NOT need this folder; WebLLM downloads everything automatically.
