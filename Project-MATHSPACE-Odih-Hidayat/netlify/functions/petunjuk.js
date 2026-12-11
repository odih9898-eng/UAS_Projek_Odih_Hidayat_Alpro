/*
 * petunjuk.js — Netlify Function "mediator AI" (model RMT).
 *
 * MENGAPA ada file ini:
 *  - Fitur AI harus GRATIS dan praktis tidak pernah berhenti saat satu kelas memakainya.
 *    Karena setiap layanan AI gratis punya batas (rate limit), kita pakai beberapa
 *    provider dan berpindah otomatis bila yang satu gagal/kena limit/timeout.
 *  - API Key TIDAK BOLEH ada di frontend. Hanya function ini yang memegang kunci,
 *    diambil dari Environment Variables Netlify.
 *  - Peran AI = MEDIATOR: memberi pertanyaan pancingan / petunjuk bertahap,
 *    BUKAN jawaban akhir (sesuai Rigorous Mathematical Thinking).
 *
 * Alur: aplikasi -> /api/petunjuk (function ini) -> provider AI -> balik ke aplikasi.
 */
"use strict";

/* Urutan fallback: Gemini (utama) -> Groq -> OpenRouter.
   Hanya provider yang kuncinya terisi yang ikut dicoba. */
var PROVIDERS = [
  { name: "gemini", env: "GEMINI_API_KEY", call: callGemini },
  { name: "groq", env: "GROQ_API_KEY", call: callGroq },
  { name: "openrouter", env: "OPENROUTER_API_KEY", call: callOpenRouter }
];

var TIMEOUT_MS = 12000;    // batas tunggu tiap provider sebelum pindah
var MAX_TOKENS = 200;      // petunjuk harus singkat -> hemat kuota
var RATE_WINDOW_MS = 6000; // jeda minimal antar permintaan per siswa
var CACHE_TTL_MS = 60 * 60 * 1000; // simpan petunjuk sama selama 1 jam

/* Catatan: instance serverless bersifat sementara, jadi cache & pembatas laju ini
   bersifat "sebaik mungkin" (best-effort) per instance, cukup untuk meredam
   permintaan berulang dalam satu sesi kelas. */
var cache = new Map();
var lastHit = new Map();

/* System prompt: aturan mediator RMT + konteks materi. */
var SYSTEM_PROMPT = [
  "Kamu adalah tutor matematika untuk siswa SMP kelas 8 di Indonesia.",
  "Materi: Teorema Pythagoras dan Tripel Pythagoras (menentukan serta mengidentifikasi tripel).",
  "Perankan dirimu sebagai MEDIATOR (Rigorous Mathematical Thinking), BUKAN pemberi jawaban.",
  "Aturan wajib:",
  "1. JANGAN pernah memberi jawaban akhir, hasil hitungan, atau angka jawabannya.",
  "2. Beri SATU pertanyaan pancingan atau satu petunjuk bertahap agar siswa menemukan sendiri.",
  "3. Bahasa Indonesia yang ramah dan sederhana untuk anak SMP; sapa dengan 'kamu'.",
  "4. Maksimal 3 kalimat pendek supaya tidak menambah beban pikiran.",
  "5. Hanya membahas materi Pythagoras. Jika siswa bertanya di luar topik, arahkan kembali dengan sopan.",
  "6. Jangan memakai rumus rumit atau istilah asing yang belum dikenal siswa."
].join(" ");

/* Membentuk pesan untuk AI dari data yang dikirim aplikasi. */
function buildUserPrompt(p) {
  var lines = [];
  if (p.soalText) lines.push("Soal yang sedang dikerjakan: " + p.soalText);
  if (p.tahap) lines.push("Tahap penyelesaian saat ini: " + p.tahap + ".");
  lines.push("Yang ditulis/ditanyakan siswa: " + (p.siswa ? p.siswa : "(belum menulis apa-apa, siswa baru mulai)"));
  lines.push("Berikan satu petunjuk atau pertanyaan pancingan yang sesuai tahap ini. Ingat: jangan beri jawaban akhirnya.");
  return lines.join("\n");
}

/* ---------- Pemanggil tiap provider ---------- */
/* Semua mengembalikan string petunjuk, atau melempar error agar dicoba provider berikutnya. */

/* Error yang membawa kode status, agar bisa dibedakan mana yang pantas dicoba ulang. */
function httpError(who, status, text) {
  var e = new Error(who + " status " + status);
  e.status = status;
  // Ikut sertakan pesan singkat dari server untuk catatan (tanpa kunci).
  if (text) e.body = String(text).slice(0, 160);
  return e;
}
function sleep(ms) { return new Promise(function (res) { setTimeout(res, ms); }); }
/* Layak dicoba ulang: gangguan sementara (padat/limit/timeout), bukan salah konfigurasi. */
function isRetryable(e) {
  if (e && e.name === "AbortError") return true;        // timeout
  var s = e && e.status;
  return s === 429 || (s >= 500 && s < 600);            // limit / server sibuk
}

function fetchJSON(url, options) {
  var ctrl = new AbortController();
  var timer = setTimeout(function () { ctrl.abort(); }, TIMEOUT_MS);
  options.signal = ctrl.signal;
  return fetch(url, options).then(function (res) {
    return res.text().then(function (text) {
      return { status: res.status, text: text };
    });
  }).finally(function () { clearTimeout(timer); });
}

/* Daftar model Gemini: utama lalu cadangan yang lebih ringan.
   Saat model utama 503 (server padat), model lite biasanya punya kapasitas lebih. */
function geminiModels() {
  var list = [
    process.env.GEMINI_MODEL || "gemini-3.8-flash",
    process.env.GEMINI_MODEL_FALLBACK || "gemini-flash-lite-latest"
  ];
  var seen = {}, out = [];
  list.forEach(function (m) { if (m && !seen[m]) { seen[m] = 1; out.push(m); } });
  return out;
}

function geminiBody(prompt, withThinking) {
  var gc = { temperature: 0.5, maxOutputTokens: 400 };
  // MATIKAN "thinking": model Gemini terbaru bisa menghabiskan jatah token untuk
  // berpikir lalu mengembalikan teks kosong. Tapi sebagian model (lite) TIDAK
  // mengenal field ini dan menolak dengan 400 -> ditangani di callGeminiModel.
  if (withThinking) gc.thinkingConfig = { thinkingBudget: 0 };
  return {
    systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
    contents: [{ role: "user", parts: [{ text: prompt }] }],
    generationConfig: gc
  };
}

async function callGeminiModel(key, model, prompt) {
  var url = "https://generativelanguage.googleapis.com/v1beta/models/" +
    model + ":generateContent?key=" + encodeURIComponent(key);
  function send(withThinking) {
    return fetchJSON(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(geminiBody(prompt, withThinking))
    });
  }
  var r = await send(true);
  // Model yang tak mendukung thinkingConfig membalas 400 -> ulangi tanpa field itu.
  if (r.status === 400) r = await send(false);
  if (r.status !== 200) throw httpError("gemini(" + model + ")", r.status, r.text);
  var data = JSON.parse(r.text);
  var c = data.candidates && data.candidates[0];
  var text = c && c.content && c.content.parts && c.content.parts.map(function (x) { return x.text || ""; }).join("");
  if (!text) throw new Error("gemini(" + model + ") kosong");
  return text.trim();
}

/* Coba model utama; bila gangguan sementara (503/limit/timeout), coba model cadangan. */
async function callGemini(key, prompt) {
  var models = geminiModels(), lastErr;
  for (var i = 0; i < models.length; i++) {
    try {
      return await callGeminiModel(key, models[i], prompt);
    } catch (e) {
      lastErr = e;
      if (i < models.length - 1 && isRetryable(e)) continue; // coba model yang lebih ringan
      throw e;
    }
  }
  throw lastErr;
}

/* Groq & OpenRouter sama-sama memakai format OpenAI chat completions.
   extraBody: field tambahan (mis. max_tokens besar / reasoning_effort). */
function callOpenAIStyle(url, key, model, prompt, extraHeaders, extraBody) {
  var headers = { "Content-Type": "application/json", "Authorization": "Bearer " + key };
  if (extraHeaders) for (var k in extraHeaders) headers[k] = extraHeaders[k];
  var body = {
    model: model,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: prompt }
    ],
    temperature: 0.5,
    max_tokens: MAX_TOKENS
  };
  if (extraBody) for (var b in extraBody) body[b] = extraBody[b];
  return fetchJSON(url, { method: "POST", headers: headers, body: JSON.stringify(body) }).then(function (r) {
    if (r.status !== 200) throw httpError("provider", r.status, r.text);
    var data = JSON.parse(r.text);
    var msg = data.choices && data.choices[0] && data.choices[0].message;
    var text = msg && msg.content;
    if (!text) throw new Error("balasan kosong");
    return text.trim();
  });
}

function callGroq(key, prompt) {
  var model = process.env.GROQ_MODEL || "openai/gpt-oss-20b";
  // Model gpt-oss melakukan penalaran internal. Beri ruang token lebih besar dan
  // reasoning_effort "low" agar isi jawaban tidak kosong karena jatah token habis.
  return callOpenAIStyle("https://api.groq.com/openai/v1/chat/completions", key, model, prompt,
    null, { max_tokens: 512, reasoning_effort: "low" });
}

function callOpenRouter(key, prompt) {
  var model = process.env.OPENROUTER_MODEL || "meta-llama/llama-3.1-8b-instruct:free";
  return callOpenAIStyle("https://openrouter.ai/api/v1/chat/completions", key, model, prompt, {
    // OpenRouter menyarankan header ini; tidak berisi data siswa.
    "HTTP-Referer": "https://mathspace-pythagoras.netlify.app",
    "X-Title": "MathSpace Pythagoras"
  });
}

/* ---------- Inti: coba tiap provider sampai ada yang berhasil ---------- */
async function askAI(payload) {
  var prompt = buildUserPrompt(payload);
  var tried = [];
  for (var i = 0; i < PROVIDERS.length; i++) {
    var pr = PROVIDERS[i];
    var key = process.env[pr.env];
    if (!key) continue; // provider ini belum dikonfigurasi, lewati
    // Dua percobaan per provider: sekali ulang bila gangguan sementara (mis. 503 padat).
    for (var attempt = 1; attempt <= 2; attempt++) {
      try {
        var hint = await pr.call(key, prompt);
        return { ok: true, hint: hint, source: pr.name };
      } catch (e) {
        tried.push(pr.name + "#" + attempt + ":" + (e && e.message ? e.message : "gagal"));
        if (attempt < 2 && isRetryable(e)) { await sleep(1200); continue; }
        break; // menyerah pada provider ini, pindah ke berikutnya
      }
    }
  }
  var err = new Error("semua provider gagal");
  err.tried = tried;
  err.noProvider = tried.length === 0;
  throw err;
}

/* ---------- Utilitas handler ---------- */
function clientIp(event) {
  var h = event.headers || {};
  return h["x-nf-client-connection-ip"] || h["x-forwarded-for"] || "anon";
}
function norm(s) { return String(s || "").toLowerCase().replace(/\s+/g, " ").trim(); }
function json(statusCode, obj) {
  return {
    statusCode: statusCode,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
    body: JSON.stringify(obj)
  };
}

/* ---------- Handler Netlify ---------- */
exports.handler = async function (event) {
  if (event.httpMethod !== "POST") {
    return json(405, { ok: false, error: "Gunakan POST." });
  }

  var payload;
  try {
    payload = JSON.parse(event.body || "{}");
  } catch (e) {
    return json(400, { ok: false, error: "Permintaan tidak valid." });
  }

  // Batasi panjang teks agar hemat kuota dan aman.
  payload.soalText = String(payload.soalText || "").slice(0, 1000);
  payload.siswa = String(payload.siswa || "").slice(0, 500);
  payload.tahap = String(payload.tahap || "").slice(0, 60);
  payload.soalId = String(payload.soalId || "").slice(0, 80);

  // 1) Cek cache dulu (tidak menghitung sebagai permintaan baru).
  var key = payload.soalId + "|" + payload.tahap + "|" + norm(payload.siswa);
  var hit = cache.get(key);
  if (hit && Date.now() - hit.ts < CACHE_TTL_MS) {
    return json(200, { ok: true, hint: hit.hint, source: hit.source, cached: true });
  }

  // 2) Pembatas laju per siswa (meredam pemakaian kuota bersamaan).
  var ip = clientIp(event);
  var now = Date.now();
  var last = lastHit.get(ip) || 0;
  if (now - last < RATE_WINDOW_MS) {
    return json(429, { ok: false, error: "Sebentar ya, tunggu beberapa detik sebelum meminta petunjuk lagi." });
  }
  lastHit.set(ip, now);

  // 3) Panggil AI dengan fallback.
  try {
    var result = await askAI(payload);
    // Simpan ke cache (bersihkan bila terlalu besar).
    if (cache.size > 1000) cache.clear();
    cache.set(key, { hint: result.hint, source: result.source, ts: Date.now() });
    return json(200, { ok: true, hint: result.hint, source: result.source });
  } catch (e) {
    // Pesan ramah; aplikasi akan menampilkan petunjuk cadangan statis bila ada.
    return json(503, {
      ok: false,
      fallback: true,
      error: "Petunjuk sedang tidak tersedia, coba lagi sebentar ya.",
      detail: e && e.noProvider ? "no_provider" : "all_failed"
    });
  }
};

/* Diekspor juga untuk pengujian lokal (scripts/uji-ai.cjs). Netlify hanya memakai handler. */
exports.askAI = askAI;
exports.PROVIDERS = PROVIDERS;
exports._internal = { callGemini: callGemini, callGroq: callGroq, callOpenRouter: callOpenRouter, buildUserPrompt: buildUserPrompt };
