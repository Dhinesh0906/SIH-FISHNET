# C Kit: Minimal AI Chat UI + Connector

This folder contains a portable, minimal chat UI plus the WebLLM connector. It defaults to CDN loading; you can later self-host models. No binaries are included.

## What’s Inside
- `portable/src/components/AIChat.slim.tsx`: Drop-in React component (two-sentence answers enforced).
- `portable/src/services/aiEngine.ts`: Minimal WebLLM connector (CDN by default).
- `portable/src/styles/ai-chat.css`: Small, dependency-free styles.
- `portable/src/index.ts`: Barrel exports for easier imports.
- `assets-template/webllm/...`: Folder layout template for local/self-hosted models.
- `offline/test.html`: Standalone UI demo (template responses; no model required).

## Quick Try (Offline Demo)
Serve a static server in the `C/offline` folder and open the page:

PowerShell (Node):
```
npx http-server "C/offline" -p 5175 -c-1
```

PowerShell (Python):
```
python -m http.server 5175 --directory "C/offline"
```

Then visit: http://localhost:5175/test.html

## Use in Your Project
1. Copy `C/portable/src` into your app (e.g., `src/ai/`).
2. Import via the barrel and render:
    ```tsx
    import { AIChatSlim } from './ai';
    export default function Page() {
       return <AIChatSlim />;
    }
    ```
3. Styles are already imported by the component.
4. Default is CDN model fetch. For strict offline, see “Self-Hosting Models.”

## CDN vs npm Import
The connector uses a dynamic CDN import which works in most browsers. If your bundler or CSP blocks remote imports, install the package locally and switch to a package import.

Install:
```
npm i @mlc-ai/web-llm
```

Change the import in `portable/src/services/aiEngine.ts` from remote URL to package:
```ts
// Old (CDN):
const lib = await import('https://esm.run/@mlc-ai/web-llm');

// New (npm):
const lib = await import('@mlc-ai/web-llm');
```

Keep the rest the same:
```ts
const engine = await (lib as any).CreateMLCEngine(modelName, {
   // model_path: './webllm',
   initProgressCallback: (r:any) => onProgress?.(r)
});
```

## Self-Hosting Models (What You Must Provide)
If you run fully local (no CDN), besides the `.bin` shard files and the model-specific `*-webllm.wasm`, you must also host:
- `tokenizer.json` (or `tokenizer.model`): tokenizer for the model
- `config.json`: model configuration
- `metadata.json`: runtime/quantization metadata
- Optional: `model.yaml` if provided by the model release

Example folder shape WebLLM expects:
```
public/
   webllm/
      TinyLlama-1.1B-Chat-v1.0-q4f16_1-MLC/
         params_shard*.bin
         tokenizer.json
         config.json
         metadata.json
         TinyLlama-1.1B-Chat-v1.0-q4f16_1-MLC-webllm.wasm
```

Then open `portable/src/services/aiEngine.ts` and set:
```ts
// model_path: './webllm',
```
Ensure your static server exposes `/webllm/...` at that path (under `public/` in Vite/Next).

## Behavior Constraints
- Two sentences: The UI trims to exactly two complete sentences.
- Concision: `max_tokens = 90`, `temperature = 0.2`.
- Model swap: Change `modelName` in `aiEngine.ts`.

That’s it — you bring the model assets when/if you go offline.

## Quick Commands (PowerShell)

Run The Offline Demo (PowerShell)

Node:
```
npx http-server "C/offline" -p 5175 -c-1
```

Python:
```
python -m http.server 5175 --directory "C/offline"
```

Open: http://localhost:5175/test.html

Switch To npm Import (if CSP blocks CDN)

Install:
```
npm i @mlc-ai/web-llm
```

In `portable/src/services/aiEngine.ts`, change:
```ts
// from
const lib = await import('https://esm.run/@mlc-ai/web-llm');
// to
const lib = await import('@mlc-ai/web-llm');
```

Self-Hosting Models (reminder)

Provide: `params_shard*.bin`, `*-webllm.wasm`, `tokenizer.json|tokenizer.model`, `config.json`, `metadata.json`.

Place under `public/webllm/<model>/` and set `model_path: './webllm'` in `aiEngine.ts`.
