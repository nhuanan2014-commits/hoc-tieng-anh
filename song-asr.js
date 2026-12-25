/* Máy nghe thử lời bài hát (Whisper) và dịch câu Anh Việt (opus-mt) ngay trên điện thoại, không gửi gì đi đâu. */
import { pipeline, env } from "./vendor/transformers.min.js";

env.allowLocalModels = false;
env.useBrowserCache = true;
env.backends.onnx.wasm.wasmPaths = new URL("./vendor/", import.meta.url).href;
if (!self.crossOriginIsolated) env.backends.onnx.wasm.numThreads = 1;

let asr = null;
self.onmessage = async e => {
  const m = e.data || {};
  try {
    if (m.type === "load") {
      asr = await pipeline(m.task || "automatic-speech-recognition", m.model, {dtype: "q8", device: "wasm", progress_callback: p => {
        if (p && p.file) self.postMessage({type: "progress", file: p.file, loaded: p.loaded || 0, total: p.total || 0});
      }});
      self.postMessage({type: "ready"});
    } else if (m.type === "run") {
      const out = await asr(m.audio, {return_timestamps: true});
      self.postMessage({type: "result", id: m.id, chunks: (out && out.chunks) || [{text: (out && out.text) || "", timestamp: [0, null]}]});
    } else if (m.type === "tr") {
      const out = await asr(m.text, {max_new_tokens: 80});
      self.postMessage({type: "result", id: m.id, text: (out && out[0] && out[0].translation_text) || ""});
    }
  } catch (err) { self.postMessage({type: "error", id: m.id, message: String((err && err.message) || err)}); }
};
