/* Chạy bộ chấm phát âm (nhận ra từng âm) ngay trên điện thoại, không gửi tiếng đi đâu. */
import { pipeline, env } from "./vendor/transformers.min.js";

env.allowLocalModels = false;
env.useBrowserCache = true;
env.backends.onnx.wasm.wasmPaths = new URL("./vendor/", import.meta.url).href;
if (!self.crossOriginIsolated) env.backends.onnx.wasm.numThreads = 1;

const MODEL = "robg/speako-phoneme-recognizer";
let asr = null, loading = null;

function prog(p) {
  if (!p) return;
  self.postMessage({type: "progress", status: p.status, file: p.file || p.name || "", loaded: p.loaded || 0, total: p.total || 0, progress: p.progress || 0});
}

self.onmessage = async e => {
  const m = e.data || {};
  if (m.type === "load") {
    try {
      if (!loading) loading = pipeline("automatic-speech-recognition", MODEL, {dtype: "q8", device: "wasm", progress_callback: prog});
      asr = await loading;
      // chạy thử một đoạn lặng để lần chấm đầu không bị chậm
      try { await asr(new Float32Array(16000)); } catch (x) {}
      self.postMessage({type: "ready", threads: self.crossOriginIsolated ? (env.backends.onnx.wasm.numThreads || "auto") : 1});
    } catch (err) {
      loading = null;
      self.postMessage({type: "error", message: String((err && err.message) || err)});
    }
  } else if (m.type === "run") {
    try {
      if (!asr) throw new Error("not loaded");
      const t0 = performance.now();
      const out = await asr(m.audio);
      self.postMessage({type: "result", id: m.id, text: (out && out.text) || "", ms: Math.round(performance.now() - t0)});
    } catch (err) {
      self.postMessage({type: "error", id: m.id, message: String((err && err.message) || err)});
    }
  }
};
