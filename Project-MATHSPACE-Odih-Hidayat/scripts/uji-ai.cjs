/*
 * uji-ai.cjs — menguji fitur Petunjuk AI tanpa perlu browser.
 *
 * Cara pakai:
 *   1. Isi kunci di file ".env" (salin dari .env.example).
 *   2. Jalankan:  node scripts/uji-ai.cjs
 *
 * Yang diuji:
 *   - Setiap provider yang kuncinya terisi dikirimi satu permintaan contoh.
 *   - Skenario fallback: panggilan askAI() memilih provider pertama yang berhasil.
 *
 * Catatan: ini memakai kuota AI sungguhan (sedikit). Jalankan secukupnya.
 */
"use strict";

var fs = require("fs");
var path = require("path");

/* Pemuat .env sederhana (tanpa dependensi). */
(function loadEnv() {
  var p = path.join(__dirname, "..", ".env");
  if (!fs.existsSync(p)) return;
  fs.readFileSync(p, "utf8").split(/\r?\n/).forEach(function (line) {
    var m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (!m) return;
    var val = m[2].replace(/^["']|["']$/g, "");
    if (val && process.env[m[1]] === undefined) process.env[m[1]] = val;
  });
})();

var fn = require("../netlify/functions/petunjuk.js");

var contoh = {
  soalId: "uji-1",
  tahap: "Terapkan",
  soalText: "Tangga 5 m disandarkan ke dinding. Jarak kaki tangga ke dinding 3 m. Berapa tinggi ujung tangga?",
  siswa: "Aku bingung mulai dari mana."
};

function garis() { console.log("-".repeat(60)); }

async function main() {
  garis();
  console.log("UJI PETUNJUK AI — MathSpace Pythagoras");
  garis();

  var prompt = fn._internal.buildUserPrompt(contoh);
  var ada = 0;

  // 1) Uji tiap provider satu per satu.
  for (var i = 0; i < fn.PROVIDERS.length; i++) {
    var pr = fn.PROVIDERS[i];
    var key = process.env[pr.env];
    if (!key) {
      console.log("[ - ] " + pr.name + ": kunci " + pr.env + " belum diisi, dilewati.");
      continue;
    }
    ada++;
    try {
      var hint = await pr.call(key, prompt);
      console.log("[OK ] " + pr.name + ": " + JSON.stringify(hint));
    } catch (e) {
      console.log("[GAGAL] " + pr.name + ": " + (e && e.message));
    }
  }

  if (!ada) {
    garis();
    console.log("Tidak ada kunci yang terisi. Isi minimal GEMINI_API_KEY di .env lalu ulangi.");
    process.exit(1);
  }

  // 2) Uji fallback penuh (urutan utama -> cadangan).
  garis();
  try {
    var r = await fn.askAI(contoh);
    console.log("[FALLBACK] berhasil lewat provider: " + r.source);
    console.log("           petunjuk: " + JSON.stringify(r.hint));
  } catch (e) {
    console.log("[FALLBACK] semua provider gagal: " + (e.tried ? e.tried.join(" | ") : e.message));
  }
  garis();
  console.log("Selesai. Untuk menguji perpindahan otomatis, kosongkan sementara GEMINI_API_KEY");
  console.log("lalu jalankan lagi — askAI harus memakai Groq/OpenRouter.");
}

main().catch(function (e) { console.error(e); process.exit(1); });
