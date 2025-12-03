export interface InitProgressReport { text?: string; progress?: number; total?: number }

// Minimal WebLLM connector: CDN by default. Uncomment model_path for local hosting.
export async function initEngine(onProgress?: (r: InitProgressReport) => void) {
  const lib = await import('https://esm.run/@mlc-ai/web-llm');
  const modelName = 'TinyLlama-1.1B-Chat-v1.0-q4f16_1-MLC';
  const engine = await (lib as any).CreateMLCEngine(modelName, {
    // model_path: './webllm',
    initProgressCallback: (report: any) => onProgress?.(report)
  });
  return engine;
}

export async function complete(engine: any, userText: string, systemPrompt: string) {
  const res = await engine.chat.completions.create({
    messages: [ { role: 'system', content: systemPrompt }, { role: 'user', content: userText } ],
    max_tokens: 90,
    temperature: 0.2
  });
  return res.choices?.[0]?.message?.content || '';
}
