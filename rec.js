/* Thu âm và bộ chấm phát âm chạy trên máy. */
(function (G) {
  "use strict";

  /* ---------- Thu âm ---------- */
  const REC = {
    on: false, ctx: null, stream: null, src: null, proc: null, chunks: [], rate: 48000,
    started: 0, voiced: 0, lastVoice: 0, floor: 0, floorN: 0, opts: null, done: null,
    supported: () => !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && (G.AudioContext || G.webkitAudioContext)),
    // opts: {maxMs, onLevel(0..1), onAuto()} . Trả về promise khi micro đã mở.
    async start(opts) {
      if (REC.on) return;
      REC.opts = opts || {};
      REC.stream = await navigator.mediaDevices.getUserMedia({audio: {channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true}});
      const AC = G.AudioContext || G.webkitAudioContext;
      REC.ctx = new AC();
      if (REC.ctx.state === "suspended") { try { await REC.ctx.resume(); } catch (e) {} }
      REC.rate = REC.ctx.sampleRate;
      REC.src = REC.ctx.createMediaStreamSource(REC.stream);
      REC.proc = REC.ctx.createScriptProcessor(4096, 1, 1);
      REC.chunks = []; REC.voiced = 0; REC.lastVoice = 0; REC.floor = 0; REC.floorN = 0;
      REC.started = performance.now(); REC.on = true;
      REC.proc.onaudioprocess = e => {
        if (!REC.on) return;
        const d = e.inputBuffer.getChannelData(0);
        REC.chunks.push(new Float32Array(d));
        let sum = 0; for (let i = 0; i < d.length; i++) sum += d[i] * d[i];
        const rms = Math.sqrt(sum / d.length), now = performance.now(), t = now - REC.started;
        if (t < 350) { REC.floor = (REC.floor * REC.floorN + rms) / (++REC.floorN); }
        const thr = Math.max(0.012, REC.floor * 3);
        if (rms > thr) { if (!REC.voiced) REC.voiced = now; REC.lastVoice = now; }
        if (REC.opts.onLevel) REC.opts.onLevel(Math.min(1, rms / 0.15));
        const max = REC.opts.maxMs || 6000;
        const quietAfter = REC.voiced && now - REC.lastVoice > 1100 && now - REC.voiced > 300;
        const nothing = !REC.voiced && t > 5000;
        if (t > max || quietAfter || nothing) { if (REC.opts.onAuto) REC.opts.onAuto(); }
      };
      REC.src.connect(REC.proc); REC.proc.connect(REC.ctx.destination);
    },
    // Dừng và trả về {pcm: Float32Array 16 kHz đã cắt khoảng lặng, url: tiếng để nghe lại, voiced}
    async stop() {
      if (!REC.on) return null;
      REC.on = false;
      try { REC.src.disconnect(); REC.proc.disconnect(); } catch (e) {}
      REC.stream.getTracks().forEach(t => t.stop());
      const len = REC.chunks.reduce((a, c) => a + c.length, 0), all = new Float32Array(len);
      let o = 0; REC.chunks.forEach(c => { all.set(c, o); o += c.length; });
      const rate = REC.rate, voiced = !!REC.voiced;
      try { REC.ctx.close(); } catch (e) {}
      REC.chunks = [];
      const pcm = trim(await resample(all, rate, 16000), 16000);
      return {pcm, voiced: voiced && pcm.length > 1600, url: URL.createObjectURL(wav(pcm, 16000))};
    },
    cancel() { if (REC.on) REC.stop().catch(() => {}); }
  };

  async function resample(data, from, to) {
    if (from === to || !data.length) return data;
    const OAC = G.OfflineAudioContext || G.webkitOfflineAudioContext;
    if (OAC) {
      try {
        const n = Math.ceil(data.length * to / from), oc = new OAC(1, n, to);
        const buf = oc.createBuffer(1, data.length, from); buf.copyToChannel ? buf.copyToChannel(data, 0) : buf.getChannelData(0).set(data);
        const s = oc.createBufferSource(); s.buffer = buf; s.connect(oc.destination); s.start();
        const r = await oc.startRendering();
        return r.getChannelData(0).slice();
      } catch (e) {}
    }
    const ratio = from / to, n = Math.floor(data.length / ratio), out = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const a = Math.floor(i * ratio), b = Math.min(data.length, Math.floor((i + 1) * ratio));
      let s = 0; for (let k = a; k < b; k++) s += data[k]; out[i] = s / Math.max(1, b - a);
    }
    return out;
  }
  // Cắt khoảng lặng đầu và cuối, chừa 0,2 giây.
  function trim(p, rate) {
    const win = Math.round(rate * 0.02), e = [];
    for (let i = 0; i + win <= p.length; i += win) { let s = 0; for (let k = i; k < i + win; k++) s += p[k] * p[k]; e.push(Math.sqrt(s / win)); }
    if (!e.length) return p;
    const sorted = e.slice().sort((a, b) => a - b), floor = sorted[Math.floor(sorted.length * 0.1)], peak = sorted[sorted.length - 1];
    const thr = Math.max(floor * 3, peak * 0.08, 0.004);
    let a = e.findIndex(x => x > thr), b = e.length - 1 - e.slice().reverse().findIndex(x => x > thr);
    if (a < 0) return p;
    const pad = Math.round(rate * 0.2);
    return p.slice(Math.max(0, a * win - pad), Math.min(p.length, (b + 1) * win + pad));
  }
  function wav(p, rate) {
    const b = new ArrayBuffer(44 + p.length * 2), v = new DataView(b);
    const W = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
    W(0, "RIFF"); v.setUint32(4, 36 + p.length * 2, true); W(8, "WAVE"); W(12, "fmt "); v.setUint32(16, 16, true);
    v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true);
    v.setUint16(32, 2, true); v.setUint16(34, 16, true); W(36, "data"); v.setUint32(40, p.length * 2, true);
    for (let i = 0; i < p.length; i++) { const s = Math.max(-1, Math.min(1, p[i])); v.setInt16(44 + i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true); }
    return new Blob([b], {type: "audio/wav"});
  }

  /* ---------- Bộ chấm phát âm (chạy trong worker) ---------- */
  const MODEL_URL = "https://huggingface.co/robg/speako-phoneme-recognizer/resolve/main/onnx/model_quantized.onnx";
  const ASR = {
    worker: null, state: "idle", // idle | loading | ready | error
    loadP: null, jobs: {}, seq: 0, onProgress: null, err: "", files: {},
    MB: 355,
    ensure() {
      if (ASR.worker) return ASR.worker;
      ASR.worker = new Worker("asr-worker.js", {type: "module"});
      ASR.worker.onmessage = e => {
        const m = e.data;
        if (m.type === "progress") {
          if (m.file) ASR.files[m.file] = {loaded: m.loaded || 0, total: m.total || 0};
          let L = 0, T = 0; Object.values(ASR.files).forEach(f => { L += f.loaded; T += f.total; });
          if (ASR.onProgress) ASR.onProgress(L, Math.max(T, ASR.MB * 1e6), m.status);
        } else if (m.type === "ready") { ASR.state = "ready"; ASR._res && ASR._res(true); }
        else if (m.type === "result") { const j = ASR.jobs[m.id]; delete ASR.jobs[m.id]; j && j.ok(m); }
        else if (m.type === "error") {
          if (m.id != null) { const j = ASR.jobs[m.id]; delete ASR.jobs[m.id]; j && j.no(new Error(m.message)); }
          else { ASR.state = "error"; ASR.err = m.message; ASR.loadP = null; ASR._rej && ASR._rej(new Error(m.message)); }
        }
      };
      ASR.worker.onerror = e => {
        ASR.state = "error"; ASR.err = (e && e.message) || "worker";
        ASR.loadP = null; ASR._rej && ASR._rej(new Error(ASR.err));
        Object.values(ASR.jobs).forEach(j => j.no(new Error(ASR.err))); ASR.jobs = {};
        try { ASR.worker.terminate(); } catch (x) {} ASR.worker = null;
      };
      return ASR.worker;
    },
    load(onProgress) {
      if (onProgress) ASR.onProgress = onProgress;
      if (ASR.state === "ready") return Promise.resolve(true);
      if (ASR.loadP) return ASR.loadP;
      ASR.state = "loading"; ASR.files = {};
      ASR.loadP = new Promise((res, rej) => { ASR._res = res; ASR._rej = rej; });
      ASR.ensure().postMessage({type: "load"});
      return ASR.loadP;
    },
    run(pcm) {
      return ASR.load().then(() => new Promise((ok, no) => {
        const id = ++ASR.seq; ASR.jobs[id] = {ok, no};
        ASR.worker.postMessage({type: "run", id, audio: pcm}, [pcm.buffer]);
      }));
    },
    // Đã tải bộ chấm về máy chưa (xem trong bộ nhớ đệm của trình duyệt).
    async cached() {
      try {
        if (!G.caches) return false;
        const c = await caches.open("transformers-cache");
        const r = await c.match(MODEL_URL);
        return !!r;
      } catch (e) { return false; }
    }
  };

  G.REC = REC; G.ASR = ASR;
})(window);
