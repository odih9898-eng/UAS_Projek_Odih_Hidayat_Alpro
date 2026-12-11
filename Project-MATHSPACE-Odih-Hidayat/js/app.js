/*
 * app.js — tampilan dan alur aplikasi MathSpace Pythagoras.
 * Prinsip beban kognitif yang dipakai (lihat README):
 *  - Segmentasi: materi dipecah per layar kecil, satu ide per layar.
 *  - Isyarat (signaling): sisi miring c selalu berwarna oranye di semua layar.
 *  - Kuadrat dihitung/dipecah otomatis agar siswa fokus pada konsep.
 *  - Contoh lengkap -> contoh sebagian -> mandiri (fading).
 *  - Bantuan berkurang seiring naiknya level latihan.
 */
(function () {
  "use strict";
  var P = window.Pyth;
  var fmt = P.fmt;
  var view = document.getElementById("view");

  /* ---------- Penyimpanan (aman bila localStorage tidak tersedia) ---------- */
  var KEY = "mathspace-pythagoras-v1";
  var store = { profile: { nama: "", kelas: "" }, lessons: {}, practice: [], tests: {}, rmt: { amati: false, pola: false, problems: {} } };
  try {
    var saved = JSON.parse(localStorage.getItem(KEY));
    if (saved) store = Object.assign(store, saved);
  } catch (e) { /* tetap jalan tanpa penyimpanan */ }
  // Jaga agar bagian rmt selalu ada walau data lama belum memilikinya (penambahan aman).
  if (!store.rmt) store.rmt = { amati: false, pola: false, problems: {} };
  if (!store.rmt.problems) store.rmt.problems = {};
  function save() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} }

  /* ---------- Klien AI: minta petunjuk (mediator RMT) ----------
     - Memanggil Netlify Function /api/petunjuk (lihat netlify/functions/petunjuk.js).
     - Hanya mengirim teks soal + tahap + tulisan siswa. TIDAK mengirim nama/kelas.
     - Ada jeda antar permintaan, cache per sesi, dan petunjuk cadangan statis
       bila AI gagal/offline, sehingga aplikasi tetap berguna. */
  var AI_ENDPOINT = "/api/petunjuk";
  var AI_COOLDOWN_MS = 6000;
  var aiCooldownUntil = 0;
  var aiCache = {};
  function requestHint(opts, cb) {
    var cacheKey = opts.soalId + "|" + opts.tahap + "|" + (opts.siswa || "");
    if (aiCache[cacheKey]) { cb({ ok: true, hint: aiCache[cacheKey], source: "cache" }); return; }
    var now = Date.now();
    if (now < aiCooldownUntil) {
      cb({ ok: false, hint: opts.staticHint, msg: "Tunggu beberapa detik dulu sebelum meminta petunjuk lagi, ya." });
      return;
    }
    aiCooldownUntil = now + AI_COOLDOWN_MS;
    cb({ loading: true });
    var payload = { soalId: opts.soalId, tahap: opts.tahap, soalText: opts.soalText || "", siswa: opts.siswa || "" };
    var finished = false;
    var guard = setTimeout(function () {
      if (finished) return; finished = true;
      cb({ ok: false, hint: opts.staticHint, msg: "Petunjuk agak lama. Pakai petunjuk cadangan di bawah dulu, ya." });
    }, 15000);
    try {
      fetch(AI_ENDPOINT, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload)
      }).then(function (r) {
        return r.json().then(function (d) { return { status: r.status, d: d }; });
      }).then(function (o) {
        if (finished) return; finished = true; clearTimeout(guard);
        if (o.d && o.d.ok && o.d.hint) {
          aiCache[cacheKey] = o.d.hint;
          cb({ ok: true, hint: o.d.hint, source: o.d.source });
        } else {
          cb({ ok: false, hint: opts.staticHint, msg: (o.d && o.d.error) || "Petunjuk sedang tidak tersedia, coba lagi sebentar ya." });
        }
      }).catch(function () {
        if (finished) return; finished = true; clearTimeout(guard);
        cb({ ok: false, hint: opts.staticHint, msg: "Petunjuk sedang tidak tersedia (mungkin sedang offline). Pakai petunjuk cadangan di bawah, ya." });
      });
    } catch (e) {
      if (!finished) { finished = true; clearTimeout(guard); cb({ ok: false, hint: opts.staticHint, msg: "Petunjuk sedang tidak tersedia. Pakai petunjuk cadangan di bawah." }); }
    }
  }

  /* ---------- Utilitas ---------- */
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }
  function $(sel, rootEl) { return (rootEl || view).querySelector(sel); }
  function $$(sel, rootEl) { return Array.prototype.slice.call((rootEl || view).querySelectorAll(sel)); }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function sq(n) { return n + "²"; }
  function nowStr() {
    var d = new Date();
    function p(x) { return (x < 10 ? "0" : "") + x; }
    return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()) + " " + p(d.getHours()) + ":" + p(d.getMinutes());
  }
  function setTitle(t, showBack) {
    document.getElementById("pageTitle").textContent = t;
    document.getElementById("btnBack").hidden = !showBack;
  }

  /* ---------- Gambar segitiga siku-siku (SVG) ----------
     legA = sisi tegak vertikal, legB = sisi tegak mendatar.
     labels: teks untuk a, b, c. flipH/flipV mengubah posisi segitiga. */
  function triangleSVG(o) {
    var W = 300, H = 210, pad = 38;
    var a = o.legA || 3, b = o.legB || 4;
    var r = Math.max(0.4, Math.min(2, a / b));
    var s = Math.min((W - 2 * pad) / 1, (H - 2 * pad) / r);
    var bw = s, ah = r * s;
    var ox = (W - bw) / 2, oy = (H + ah) / 2;
    function map(p) {
      return [o.flipH ? ox + bw - p[0] : ox + p[0], o.flipV ? oy - ah + p[1] : oy - p[1]];
    }
    var R = map([0, 0]), X = map([bw, 0]), Y = map([0, ah]);
    var cx = (R[0] + X[0] + Y[0]) / 3, cy = (R[1] + X[1] + Y[1]) / 3;
    function labelPos(p, q, off) {
      var mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
      var dx = mx - cx, dy = my - cy, len = Math.sqrt(dx * dx + dy * dy) || 1;
      return [mx + dx / len * off, my + dy / len * off + 5];
    }
    function unit(p, q) {
      var dx = q[0] - p[0], dy = q[1] - p[1], l = Math.sqrt(dx * dx + dy * dy);
      return [dx / l, dy / l];
    }
    var ux = unit(R, X), uy = unit(R, Y), m = 13;
    var ra = [R[0] + ux[0] * m, R[1] + ux[1] * m, R[0] + ux[0] * m + uy[0] * m, R[1] + ux[1] * m + uy[1] * m, R[0] + uy[0] * m, R[1] + uy[1] * m];
    var lab = o.labels || { a: "a", b: "b", c: "c" };
    var hl = o.highlight !== false;
    var sides = [
      { id: "a", p: R, q: Y, cls: hl ? "side" : "side neutral", tcls: hl ? "leg" : "" },
      { id: "b", p: R, q: X, cls: hl ? "side" : "side neutral", tcls: hl ? "leg" : "" },
      { id: "c", p: X, q: Y, cls: hl ? "side hyp" : "side neutral", tcls: hl ? "hyp" : "" }
    ];
    var out = '<svg class="tri" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Segitiga siku-siku">';
    out += '<polygon class="fill" points="' + [R, X, Y].map(function (p) { return p.join(","); }).join(" ") + '"/>';
    out += '<polyline class="ra" points="' + ra[0] + "," + ra[1] + " " + ra[2] + "," + ra[3] + " " + ra[4] + "," + ra[5] + '"/>';
    sides.forEach(function (sd) {
      out += '<line class="' + sd.cls + '" data-side-line="' + sd.id + '" x1="' + sd.p[0] + '" y1="' + sd.p[1] + '" x2="' + sd.q[0] + '" y2="' + sd.q[1] + '"/>';
      if (lab[sd.id] !== "") {
        var lp = labelPos(sd.p, sd.q, sd.id === "c" ? 32 : 20);
        out += '<text class="' + sd.tcls + '" text-anchor="middle" x="' + lp[0] + '" y="' + lp[1] + '">' + esc(lab[sd.id]) + "</text>";
      }
      if (o.clickable) {
        out += '<line class="hit" data-side="' + sd.id + '" x1="' + sd.p[0] + '" y1="' + sd.p[1] + '" x2="' + sd.q[0] + '" y2="' + sd.q[1] + '"/>';
      }
    });
    return out + "</svg>";
  }

  function squareGrid(n, isC) {
    var cells = "";
    for (var i = 0; i < n * n; i++) cells += "<span></span>";
    return '<div class="sq-wrap"><div class="sq' + (isC ? " c" : "") + '" style="grid-template-columns:repeat(' + n + ',12px)">' + cells +
      '</div><div><b class="' + (isC ? "c-hl" : "ab-hl") + '">' + n + "² = " + n * n + "</b></div></div>";
  }

  /* Langkah pemeriksaan tripel; dipakai di Cek Tripel, latihan, dan contoh. */
  function analysisSteps(r) {
    var steps = [];
    steps.push({
      t: "Urutkan dari yang terkecil",
      h: '<span class="math">' + r.input.join(", ") + " → " + r.a + ", " + r.b + ", " + r.c + "</span>" +
        (r.reordered ? '<div class="small muted">Urutan di soal boleh diacak. Yang penting adalah besar bilangannya.</div>' : "")
    });
    steps.push({
      t: "Tentukan sisi miring (c)",
      h: 'Sisi miring adalah bilangan <b>terbesar</b>: <span class="c-hl">c = ' + r.c + "</span>. Sisanya: " +
        '<span class="ab-hl">a = ' + r.a + "</span>, <span class=\"ab-hl\">b = " + r.b + "</span>."
    });
    steps.push({
      t: "Kuadratkan setiap bilangan",
      h: '<div class="math"><span class="ab-hl">' + sq(r.a) + "</span>: " + P.squareExplain(r.a) + "</div>" +
        '<div class="math"><span class="ab-hl">' + sq(r.b) + "</span>: " + P.squareExplain(r.b) + "</div>" +
        '<div class="math"><span class="c-hl">' + sq(r.c) + "</span>: " + P.squareExplain(r.c) + "</div>"
    });
    steps.push({
      t: "Bandingkan a² + b² dengan c²",
      h: '<div class="math"><span class="ab-hl">a² + b²</span> = ' + fmt(r.a2) + " + " + fmt(r.b2) + " = <b>" + fmt(r.sum) + "</b></div>" +
        '<div class="math"><span class="c-hl">c²</span> = <b>' + fmt(r.c2) + "</b></div>" +
        '<div class="math">' + fmt(r.sum) + (r.triple ? " = " : " ≠ ") + fmt(r.c2) + "</div>"
    });
    var concl;
    if (r.triple) {
      concl = '<div class="verdict ok">Ya, (' + r.a + ", " + r.b + ", " + r.c + ") adalah Tripel Pythagoras.</div>";
      if (r.k > 1) {
        concl += '<p class="small" style="margin-top:8px">Cara cepat: ketiganya kelipatan ' + r.k + " dari tripel dasar (" +
          r.base.join(", ") + "), yaitu " + r.k + " × (" + r.base.join(", ") + ").</p>";
      }
    } else {
      concl = '<div class="verdict bad">Bukan Tripel Pythagoras, karena a² + b² ≠ c².</div>';
      if (!r.isTriangle) {
        concl += '<p class="small" style="margin-top:8px">Catatan: ' + r.a + " + " + r.b + " ≤ " + r.c + ", jadi ketiganya bahkan tidak dapat membentuk segitiga.</p>";
      } else {
        concl += '<p class="small" style="margin-top:8px">Segitiga dengan sisi ini adalah segitiga <b>' + r.kind +
          "</b>, bukan siku-siku (a² + b² " + (r.kind === "lancip" ? "&gt;" : "&lt;") + " c²).</p>";
      }
    }
    steps.push({ t: "Kesimpulan", h: concl });
    return steps;
  }
  function stepsHTML(steps) {
    return '<ol class="steps">' + steps.map(function (s) {
      return '<li><span class="t">' + s.t + "</span>" + s.h + "</li>";
    }).join("") + "</ol>";
  }

  /* Kalkulator kuadrat kecil (bantuan agar hitungan tidak membebani). */
  function calcHTML(open) {
    return '<details class="calc"' + (open ? " open" : "") + '><summary>Kalkulator kuadrat</summary>' +
      '<div class="row" style="margin-top:8px"><input type="number" inputmode="numeric" class="calc-in" placeholder="Bilangan" style="flex:1">' +
      '</div><div class="calc-out math" style="margin-top:8px"></div></details>';
  }
  function bindCalc(rootEl) {
    $$(".calc-in", rootEl).forEach(function (inp) {
      inp.addEventListener("input", function () {
        var n = Number(inp.value), out = inp.closest(".calc").querySelector(".calc-out");
        if (inp.value === "" || !Number.isInteger(n) || n <= 0 || n > 100000) { out.textContent = ""; return; }
        out.textContent = P.squareExplain(n);
      });
    });
  }

  /* Skala usaha mental (Paas, 1–9) untuk data penelitian beban kognitif. */
  function effortHTML() {
    var b = "";
    for (var i = 1; i <= 9; i++) b += '<button type="button" data-effort="' + i + '">' + i + "</button>";
    return '<div class="card"><h2>Seberapa berat usaha pikiranmu tadi?</h2>' +
      '<p class="small muted">Pilih satu angka. Jawab jujur, tidak memengaruhi nilai.</p>' +
      '<div class="effort">' + b + '</div><div class="row between small muted"><span>1 = sangat-sangat ringan</span><span>9 = sangat-sangat berat</span></div>' +
      '<button class="btn block" id="effortDone" style="margin-top:12px" disabled>Simpan</button></div>';
  }
  function bindEffort(onDone) {
    var chosen = null;
    $$("[data-effort]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        $$("[data-effort]").forEach(function (x) { x.classList.remove("selected"); });
        btn.classList.add("selected");
        chosen = Number(btn.getAttribute("data-effort"));
        $("#effortDone").disabled = false;
      });
    });
    $("#effortDone").addEventListener("click", function () { onDone(chosen); });
  }

  /* ======================= BERANDA ======================= */
  var LESSON_TITLES = [
    "Mengenal sisi miring",
    "Kuadrat bilangan",
    "Teorema Pythagoras",
    "Tripel Pythagoras",
    "Kelipatan tripel (bilangan besar)",
    "Contoh soal bertahap"
  ];

  function renderHome() {
    setTitle("MathSpace Pythagoras", false);
    var pf = store.profile;
    var doneLessons = Object.keys(store.lessons).length;
    var bestLevel = {};
    store.practice.forEach(function (p) { bestLevel[p.level] = Math.max(bestLevel[p.level] || 0, p.score); });
    var path = [
      { n: 1, t: "Pretest", d: "Cek kemampuan awal (10 soal)", nav: "tes", done: !!store.tests.pre },
      { n: 2, t: "Materi", d: doneLessons + " dari " + LESSON_TITLES.length + " bagian selesai", nav: "materi", done: doneLessons === LESSON_TITLES.length },
      { n: 3, t: "Cek Tripel", d: "Alat bantu periksa tiga bilangan", nav: "lab", done: false },
      { n: 4, t: "Latihan bertahap", d: Object.keys(bestLevel).length + " dari 4 level dicoba", nav: "latihan", done: Object.keys(bestLevel).length === 4 },
      { n: 5, t: "Posttest", d: "Ukur peningkatan pemahamanmu", nav: "tes", done: !!store.tests.post }
    ];
    var html = "";
    if (!pf.nama) {
      html += '<div class="card"><h2>Selamat datang!</h2><p>Aplikasi ini membantumu memahami <b>Tripel Pythagoras</b> sedikit demi sedikit.</p>' +
        '<label class="lbl" for="pfNama">Nama atau kode siswa</label><input type="text" id="pfNama" autocomplete="off">' +
        '<label class="lbl" for="pfKelas" style="margin-top:10px">Kelas</label><input type="text" id="pfKelas" autocomplete="off" placeholder="mis. 8A">' +
        '<button class="btn block" id="pfSave" style="margin-top:14px">Mulai belajar</button></div>';
    } else {
      html += '<div class="card"><h2>Halo, ' + esc(pf.nama) + "!</h2>" +
        '<p class="muted small">Ikuti jalur belajar dari atas ke bawah. Kerjakan pelan-pelan, satu langkah setiap kali.</p></div>';
    }
    var rmtDone = store.rmt.amati && store.rmt.pola && allProblemsDone();
    html += '<button class="menu-item highlight' + (rmtDone ? " done" : "") + '" data-go="rmt"><span class="num">★</span><span class="grow"><b>Belajar Tripel (RMT)</b>' +
      '<span class="small muted">Amati → Temukan Pola → Terapkan (4 soal literasi)</span></span><span>›</span></button>';
    html += "<h3 style=\"margin:4px 4px 10px\">Jalur belajar</h3>";
    path.forEach(function (s) {
      html += '<button class="menu-item' + (s.done ? " done" : "") + '" data-go="' + s.nav + '"><span class="num">' + (s.done ? "✓" : s.n) +
        '</span><span class="grow"><b>' + s.t + '</b><span class="small muted">' + s.d + "</span></span><span>›</span></button>";
    });
    html += '<button class="menu-item" data-go="hasil"><span class="num">≡</span><span class="grow"><b>Hasil belajar</b><span class="small muted">Nilai pretest, posttest, dan latihan</span></span><span>›</span></button>';
    view.innerHTML = html;
    if (!pf.nama) {
      $("#pfSave").addEventListener("click", function () {
        var n = $("#pfNama").value.trim();
        if (!n) { $("#pfNama").focus(); return; }
        store.profile = { nama: n, kelas: $("#pfKelas").value.trim() };
        save(); renderHome();
      });
    }
    $$("[data-go]").forEach(function (b) { b.addEventListener("click", function () { go(b.getAttribute("data-go")); }); });
  }

  /* ======================= MATERI ======================= */
  function renderMateri() {
    setTitle("Materi", false);
    var html = '<p class="muted small">Pelajari berurutan. Setiap bagian singkat dan diakhiri satu pertanyaan cek pemahaman.</p>';
    LESSON_TITLES.forEach(function (t, i) {
      var done = store.lessons[i + 1];
      html += '<button class="menu-item' + (done ? " done" : "") + '" data-lesson="' + (i + 1) + '"><span class="num">' + (done ? "✓" : i + 1) +
        '</span><span class="grow"><b>' + t + "</b></span><span>›</span></button>";
    });
    view.innerHTML = html;
    $$("[data-lesson]").forEach(function (b) {
      b.addEventListener("click", function () { go("lesson", Number(b.getAttribute("data-lesson"))); });
    });
  }

  /* Setiap slide: { html, setup?(done), check?{q, options, answer, why}, fill?[...] }.
     Tombol "Lanjut" aktif setelah aktivitas di slide selesai. */
  function lessonSlides(n) {
    switch (n) {
      case 1: return [
        { html: "<h2>Sisi pada segitiga siku-siku</h2>" + triangleSVG({ legA: 3, legB: 4, labels: { a: "sisi tegak", b: "sisi tegak", c: "sisi miring" } }) +
          "<p>Segitiga siku-siku punya satu sudut 90° (tanda kotak kecil).</p>" +
          '<p><span class="c-hl">Sisi miring (c)</span> adalah sisi yang <b>berhadapan dengan sudut siku-siku</b>. Sisi miring selalu menjadi <b>sisi terpanjang</b>.</p>' +
          '<p>Dua sisi lainnya disebut <span class="ab-hl">sisi tegak (a dan b)</span>.</p>' },
        { html: "<h2>Ayo coba: ketuk sisi miring</h2><p class=\"muted small\">Posisi segitiga akan berubah. Cari sisi di depan sudut siku-siku.</p>" +
          '<div id="tapArea"></div><div id="tapFb"></div>',
          setup: function (done) {
            var rounds = [{ flipH: true, flipV: false }, { flipH: false, flipV: true }, { flipH: true, flipV: true }], k = 0;
            function draw() {
              var o = rounds[k];
              $("#tapArea").innerHTML = '<p class="small"><b>Soal ' + (k + 1) + " dari 3</b></p>" +
                triangleSVG({ legA: 3 + k, legB: 4, flipH: o.flipH, flipV: o.flipV, labels: { a: "", b: "", c: "" }, highlight: false, clickable: true });
              $$("#tapArea .hit").forEach(function (h) {
                h.addEventListener("click", function () {
                  var side = h.getAttribute("data-side");
                  if (side === "c") {
                    $$('#tapArea [data-side-line="c"]').forEach(function (l) { l.setAttribute("class", "side hyp"); });
                    $("#tapFb").innerHTML = '<div class="feedback ok">Tepat! Itu sisi miring, berhadapan dengan sudut siku-siku.</div>';
                    k++;
                    if (k < rounds.length) setTimeout(function () { $("#tapFb").innerHTML = ""; draw(); }, 900);
                    else done();
                  } else {
                    $("#tapFb").innerHTML = '<div class="feedback bad">Belum tepat. Cari dulu tanda kotak kecil (sudut siku-siku), lalu pilih sisi di seberangnya.</div>';
                  }
                });
              });
            }
            draw();
          } },
        { html: "<h2>Cek pemahaman</h2>",
          check: { q: "Segitiga siku-siku memiliki sisi 10, 6, dan 8. Manakah sisi miringnya?", options: ["10", "6", "8"], answer: 0, inline: true,
            why: "Sisi miring adalah sisi terpanjang, yaitu 10, walaupun ditulis paling depan. Urutan penulisan di soal tidak menentukan sisi miring." } }
      ];
      case 2: return [
        { html: "<h2>Kuadrat = luas persegi</h2><p><b>5²</b> dibaca “lima kuadrat”, artinya 5 × 5 = 25.</p>" +
          '<div class="squares">' + squareGrid(5, false) + "</div>" +
          "<p>Bayangkan persegi dengan sisi 5 satuan. Luasnya ada 25 kotak kecil.</p>" },
        { html: "<h2>Cara ringan untuk bilangan besar</h2>" +
          '<p><b>Kelipatan 10:</b></p><p class="math">30² = (3 × 3) × 100 = 900</p>' +
          '<p><b>Pecah menjadi puluhan dan satuan:</b></p><p class="math">24² = 24 × 20 + 24 × 4 = 480 + 96 = 576</p>' +
          '<p class="small muted">Coba sendiri dengan kalkulator di bawah. Ketik bilangan apa saja.</p>' + calcHTML(true),
          setup: function (done) { bindCalc(view); done(); } },
        { html: "<h2>Cek pemahaman</h2>",
          check: { q: "Berapakah 13²?", options: ["26", "169", "139", "196"], answer: 1,
            why: "13² = 13 × 13 = 13 × 10 + 13 × 3 = 130 + 39 = 169. Hati-hati: 13² bukan 13 × 2." } }
      ];
      case 3: return [
        { html: "<h2>Teorema Pythagoras</h2><p>Pada segitiga siku-siku, luas persegi pada sisi miring sama dengan jumlah luas persegi pada dua sisi tegak.</p>" +
          '<div class="squares">' + squareGrid(3, false) + '<span class="op">+</span>' + squareGrid(4, false) + '<span class="op">=</span>' + squareGrid(5, true) + "</div>" +
          '<p style="text-align:center" class="big"><span class="ab-hl">a²</span> + <span class="ab-hl">b²</span> = <span class="c-hl">c²</span></p>' +
          '<p style="text-align:center" class="math">9 + 16 = 25</p>' },
        { html: "<h2>Ingat: c sendirian</h2><p>Sisi miring <span class=\"c-hl\">c</span> selalu berada sendirian di ruas kanan.</p>" +
          '<div class="feedback ok"><b>Benar:</b> <span class="math">3² + 4² = 5²</span> → 9 + 16 = 25</div>' +
          '<div class="feedback bad"><b>Keliru:</b> <span class="math">3² + 5² = 4²</span> → 9 + 25 = 34, bukan 16</div>' +
          "<p>Jadi, sebelum menghitung, <b>tentukan dulu sisi miringnya</b> (bilangan terbesar).</p>" },
        { html: "<h2>Cek pemahaman</h2>",
          check: { q: "Segitiga siku-siku memiliki sisi 6, 10, dan 8. Persamaan yang benar adalah …",
            options: ["6² + 10² = 8²", "6² + 8² = 10²", "8² + 10² = 6²"], answer: 1,
            why: "Sisi terpanjang 10 adalah sisi miring, jadi 10² sendirian di ruas kanan: 36 + 64 = 100." } }
      ];
      case 4: return [
        { html: "<h2>Apa itu Tripel Pythagoras?</h2><p>Tripel Pythagoras adalah <b>tiga bilangan asli</b> a, b, c yang memenuhi <span class=\"math\">a² + b² = c²</span> (c bilangan terbesar).</p>" +
          "<h3>4 langkah memeriksa</h3>" +
          stepsHTML([
            { t: "Urutkan", h: "Susun dari yang terkecil." },
            { t: "Tentukan c", h: 'Bilangan terbesar = <span class="c-hl">sisi miring c</span>.' },
            { t: "Kuadratkan", h: "Hitung a², b², dan c²." },
            { t: "Bandingkan", h: "Jika a² + b² = c², maka Tripel Pythagoras." }
          ]) },
        { html: "<h2>Contoh dan bukan contoh</h2><div class=\"tbl-wrap\"><table><tr><th>Bilangan</th><th>a² + b²</th><th>c²</th><th></th></tr>" +
          [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [4, 5, 6], [6, 8, 11]].map(function (t) {
            var r = P.analyze(t);
            return "<tr><td>" + t.join(", ") + '</td><td class="math">' + r.sum + '</td><td class="math">' + r.c2 + "</td><td>" +
              (r.triple ? '<span class="badge ok">Tripel</span>' : '<span class="badge">Bukan</span>') + "</td></tr>";
          }).join("") + "</table></div><p class=\"small muted\" style=\"margin-top:10px\">Hafalkan empat tripel dasar pertama. Ini sangat membantu untuk soal dengan bilangan besar.</p>" },
        { html: "<h2>Cek pemahaman</h2>",
          check: { q: "Apakah 6, 7, 9 merupakan Tripel Pythagoras?", options: ["Ya", "Bukan"], answer: 1,
            why: "6² + 7² = 36 + 49 = 85, sedangkan 9² = 81. Karena 85 ≠ 81, maka bukan Tripel Pythagoras." } }
      ];
      case 5: return [
        { html: "<h2>Kelipatan tripel</h2><p>Jika (3, 4, 5) dikalikan bilangan yang sama, hasilnya tetap Tripel Pythagoras.</p>" +
          '<div class="tbl-wrap"><table><tr><th>Pengali</th><th>Hasil</th></tr>' +
          [2, 3, 10].map(function (k) { return "<tr><td>× " + k + "</td><td>" + (3 * k) + ", " + (4 * k) + ", " + (5 * k) + "</td></tr>"; }).join("") +
          "</table></div><p style=\"margin-top:10px\">Untuk bilangan besar, coba bagi ketiga bilangan dengan <b>FPB</b>-nya. Jika hasilnya tripel dasar, berarti tripel juga. Hitungan jadi jauh lebih ringan.</p>" },
        { html: "<h2>Contoh: 45, 60, 75</h2>" + stepsHTML([
            { t: "Cari FPB", h: "FPB dari 45, 60, 75 adalah 15." },
            { t: "Bagi dengan FPB", h: '<span class="math">45 : 15 = 3, 60 : 15 = 4, 75 : 15 = 5</span>' },
            { t: "Kenali tripel dasar", h: "(3, 4, 5) adalah tripel dasar." },
            { t: "Kesimpulan", h: '<div class="verdict ok">45, 60, 75 adalah Tripel Pythagoras (15 × (3, 4, 5)).</div>' }
          ]) },
        { html: "<h2>Cek pemahaman</h2>",
          check: { q: "Apakah 50, 120, 130 merupakan Tripel Pythagoras?", options: ["Ya", "Bukan"], answer: 0,
            why: "50, 120, 130 = 10 × (5, 12, 13). Karena (5, 12, 13) tripel dasar, maka 50, 120, 130 juga Tripel Pythagoras." } }
      ];
      case 6: {
        var r1 = P.analyze([15, 17, 8]);
        return [
          { html: "<h2>Contoh 1 (dibahas lengkap)</h2><p>Apakah <b>15, 17, 8</b> Tripel Pythagoras? Tekan tombol untuk membuka langkah satu per satu.</p><div id=\"we\"></div>",
            setup: function (done) { revealSteps($("#we"), analysisSteps(r1), done); } },
          { html: "<h2>Contoh 2 (lengkapi)</h2><p>Apakah <b>25, 7, 24</b> Tripel Pythagoras?</p>" +
              stepsHTML([
                { t: "Urutkan", h: '<span class="math">7, 24, 25</span>' },
                { t: "Tentukan c", h: '<span class="c-hl">c = 25</span>, <span class="ab-hl">a = 7, b = 24</span>' },
                { t: "Kuadratkan", h: '<span class="math">7² = 49, 24² = 576, 25² = 625</span>' }
              ]) + "<p><b>Sekarang giliranmu:</b></p>",
            fill: [{ label: "a² + b² = 49 + 576 =", answer: 625 }],
            check: { q: "Bandingkan dengan c² = 625. Kesimpulannya?", options: ["Tripel Pythagoras", "Bukan Tripel Pythagoras"], answer: 0,
              why: "49 + 576 = 625 = 25². Jadi 7, 24, 25 adalah Tripel Pythagoras." } },
          { html: "<h2>Contoh 3 (mandiri)</h2><p>Apakah <b>20, 29, 21</b> Tripel Pythagoras? Isi setiap langkah.</p>",
            fill: [
              { label: "Sisi miring c =", answer: 29 },
              { label: "a² + b² = 20² + 21² =", answer: 841 },
              { label: "c² = 29² =", answer: 841 }
            ],
            check: { q: "Kesimpulannya?", options: ["Tripel Pythagoras", "Bukan Tripel Pythagoras"], answer: 0,
              why: "400 + 441 = 841 = 29². Jadi 20, 21, 29 adalah Tripel Pythagoras." } }
        ];
      }
    }
    return [];
  }

  function revealSteps(container, steps, done) {
    var shown = 0;
    function draw() {
      container.innerHTML = stepsHTML(steps.slice(0, shown)) +
        (shown < steps.length
          ? '<div class="row"><button class="btn secondary" id="rvNext">Langkah ' + (shown + 1) + ": " + steps[shown].t + ' ›</button>' +
            '<button class="btn ghost" id="rvAll">Tampilkan semua</button></div>'
          : "");
      if (shown < steps.length) {
        container.querySelector("#rvNext").addEventListener("click", function () { shown++; draw(); });
        container.querySelector("#rvAll").addEventListener("click", function () { shown = steps.length; draw(); });
      } else if (done) done();
    }
    draw();
  }

  function choiceHTML(c) {
    return '<p><b>' + c.q + '</b></p><div class="options' + (c.inline ? " inline" : "") + '">' +
      c.options.map(function (o, i) { return '<button class="opt" data-opt="' + i + '">' + o + "</button>"; }).join("") +
      '</div><div class="fb"></div>';
  }
  /* Pilihan ganda dengan umpan balik penjelasan. Mengizinkan mencoba lagi sekali. */
  function bindChoice(box, c, onDone) {
    var tries = 0;
    $$(".opt", box).forEach(function (b) {
      b.addEventListener("click", function () {
        var i = Number(b.getAttribute("data-opt"));
        tries++;
        if (i === c.answer || tries >= 2) {
          $$(".opt", box).forEach(function (x) { x.disabled = true; });
          $$(".opt", box)[c.answer].classList.add("correct");
          if (i !== c.answer) b.classList.add("wrong");
          box.querySelector(".fb").innerHTML = '<div class="feedback ' + (i === c.answer ? "ok" : "bad") + '"><b>' +
            (i === c.answer ? "Benar!" : "Jawaban yang tepat ditandai hijau.") + "</b> " + c.why + "</div>";
          onDone(i === c.answer);
        } else {
          b.classList.add("wrong"); b.disabled = true;
          box.querySelector(".fb").innerHTML = '<div class="feedback bad">Belum tepat. Baca lagi pertanyaannya, lalu coba sekali lagi.</div>';
        }
      });
    });
  }

  function fillHTML(fields) {
    return fields.map(function (f, i) {
      return '<div class="fill-row" data-fill="' + i + '"' + (i > 0 ? " hidden" : "") + ' style="margin-bottom:10px">' +
        '<label class="lbl">' + f.label + '</label><div class="row"><input type="number" inputmode="numeric" style="flex:1">' +
        '<button class="btn secondary fill-ok">Cek</button></div><div class="ffb"></div></div>';
    }).join("");
  }
  function bindFill(fields, onDone) {
    var idx = 0;
    $$(".fill-row").forEach(function (row, i) {
      var tries = 0, inp = row.querySelector("input");
      function check() {
        if (inp.value === "") return;
        tries++;
        var ok = Number(inp.value) === fields[i].answer;
        if (ok || tries >= 2) {
          inp.disabled = true; row.querySelector(".fill-ok").disabled = true;
          row.querySelector(".ffb").innerHTML = ok ? '<div class="feedback ok">Benar!</div>'
            : '<div class="feedback bad">Jawaban yang tepat: <b>' + fmt(fields[i].answer) + "</b>. Gunakan kalkulator kuadrat bila perlu.</div>";
          if (!ok) inp.value = fields[i].answer;
          idx++;
          var next = $('[data-fill="' + idx + '"]');
          if (next) { next.hidden = false; next.querySelector("input").focus(); } else onDone();
        } else {
          row.querySelector(".ffb").innerHTML = '<div class="feedback bad">Belum tepat, coba hitung lagi.</div>';
        }
      }
      row.querySelector(".fill-ok").addEventListener("click", check);
      inp.addEventListener("keydown", function (e) { if (e.key === "Enter") check(); });
    });
  }

  function renderLesson(n) {
    var slides = lessonSlides(n), i = 0;
    setTitle(n + ". " + LESSON_TITLES[n - 1], true);
    function draw() {
      var s = slides[i];
      var dots = slides.map(function (_, k) { return "<i" + (k <= i ? ' class="on"' : "") + "></i>"; }).join("");
      var html = '<div class="dots">' + dots + '</div><div class="card" id="slide">' + s.html;
      if (s.fill) html += fillHTML(s.fill) + (s.fill.length ? calcHTML(false) : "");
      if (s.check) html += '<div id="chk"' + (s.fill ? " hidden" : "") + ">" + choiceHTML(s.check) + "</div>";
      html += '</div><div class="row between"><button class="btn ghost" id="prev"' + (i === 0 ? " disabled" : "") + '>‹ Sebelumnya</button>' +
        '<button class="btn" id="next" disabled>' + (i === slides.length - 1 ? "Selesai" : "Lanjut ›") + "</button></div>";
      view.innerHTML = html;
      view.scrollTop = 0; window.scrollTo(0, 0);

      var pending = 0;
      function finished() { pending--; if (pending <= 0) $("#next").disabled = false; }
      if (s.setup) pending++;
      if (s.fill) pending++;
      if (s.check) pending++;
      if (pending === 0) $("#next").disabled = false;
      if (s.setup) s.setup(finished);
      if (s.fill) {
        bindCalc(view);
        bindFill(s.fill, function () { var c = $("#chk"); if (c) c.hidden = false; finished(); });
      }
      if (s.check) bindChoice($("#chk"), s.check, finished);

      $("#prev").addEventListener("click", function () { i--; draw(); });
      $("#next").addEventListener("click", function () {
        if (i < slides.length - 1) { i++; draw(); }
        else { store.lessons[n] = true; save(); go("materi"); }
      });
    }
    draw();
  }

  /* ======================= CEK TRIPEL (LAB) ======================= */
  function renderLab() {
    setTitle("Cek Tripel", false);
    view.innerHTML = '<div class="card"><h2>Periksa tiga bilangan</h2>' +
      '<p class="small muted">Masukkan dalam urutan apa saja. Aplikasi akan menentukan sisi miring dan menunjukkan langkahnya.</p>' +
      '<div class="inputs3"><input type="number" inputmode="numeric" id="n1" aria-label="Bilangan pertama"><input type="number" inputmode="numeric" id="n2" aria-label="Bilangan kedua"><input type="number" inputmode="numeric" id="n3" aria-label="Bilangan ketiga"></div>' +
      '<div class="chips"><span class="small muted">Contoh:</span>' +
      ["3,4,5", "13,5,12", "30,50,40", "17,8,15", "6,7,9", "65,33,56"].map(function (c) { return '<button class="chip" data-ex="' + c + '">' + c.replace(/,/g, ", ") + "</button>"; }).join("") +
      '</div><button class="btn block" id="check" style="margin-top:14px">Periksa</button></div><div id="labOut"></div>' +
      '<div class="card"><h2>Kalkulator kuadrat</h2>' + calcHTML(true).replace("<summary>Kalkulator kuadrat</summary>", "<summary>Buka/tutup</summary>") + "</div>";
    bindCalc(view);
    function run() {
      var r = P.analyze([$("#n1").value, $("#n2").value, $("#n3").value]);
      var out = $("#labOut");
      if (!r.ok) { out.innerHTML = '<div class="feedback bad">' + r.error + "</div>"; return; }
      var tri = r.triple
        ? triangleSVG({ legA: r.a, legB: r.b, labels: { a: "a = " + r.a, b: "b = " + r.b, c: "c = " + r.c } })
        : "";
      out.innerHTML = '<div class="card">' + tri + '<div id="labSteps"></div></div>';
      revealSteps($("#labSteps"), analysisSteps(r));
    }
    $("#check").addEventListener("click", run);
    $$(".inputs3 input").forEach(function (inp) { inp.addEventListener("keydown", function (e) { if (e.key === "Enter") run(); }); });
    $$("[data-ex]").forEach(function (b) {
      b.addEventListener("click", function () {
        var v = b.getAttribute("data-ex").split(",");
        $("#n1").value = v[0]; $("#n2").value = v[1]; $("#n3").value = v[2];
        run();
      });
    });
  }

  /* ======================= LATIHAN BERTAHAP ======================= */
  var LEVELS = [
    { n: 1, t: "Menemukan sisi miring", d: "Bilangan diacak posisinya. Petunjuk tersedia." },
    { n: 2, t: "Tripel atau bukan?", d: "Bilangan kecil. Tabel kuadrat bisa dibuka." },
    { n: 3, t: "Bilangan besar & sisi yang hilang", d: "Gunakan kelipatan tripel dasar." },
    { n: 4, t: "Soal cerita", d: "Kenali sisi miring dalam situasi sehari-hari." }
  ];

  function renderLatihan() {
    setTitle("Latihan", false);
    var best = {};
    store.practice.forEach(function (p) { best[p.level] = Math.max(best[p.level] || 0, p.score); });
    var html = '<p class="muted small">Mulai dari Level 1. Semakin tinggi level, semakin sedikit bantuan yang diberikan.</p>';
    LEVELS.forEach(function (L) {
      var b = best[L.n];
      html += '<button class="menu-item' + (b >= 4 ? " done" : "") + '" data-level="' + L.n + '"><span class="num">' + L.n +
        '</span><span class="grow"><b>' + L.t + '</b><span class="small muted">' + L.d + "</span>" +
        (b !== undefined ? '<span class="badge' + (b >= 4 ? " ok" : "") + '" style="margin-top:4px">Skor terbaik ' + b + "/5</span>" : "") +
        "</span><span>›</span></button>";
    });
    view.innerHTML = html;
    $$("[data-level]").forEach(function (b) {
      b.addEventListener("click", function () { go("practice", Number(b.getAttribute("data-level"))); });
    });
  }

  function genLevel(level) {
    var items = [], i;
    if (level === 1) {
      for (i = 0; i < 5; i++) {
        var base = pick(P.PRIMITIVES.slice(0, 5)), k = pick([1, 1, 2, 3]);
        var t = base.map(function (x) { return x * k; }), c = Math.max.apply(null, t);
        var sh = P.shuffle(t);
        if (i % 3 !== 2 && sh[2] === c) { sh[2] = sh[0]; sh[0] = c; } // sisi miring sering tidak di akhir
        items.push({
          type: "choice", inline: true,
          q: "Sebuah segitiga siku-siku memiliki sisi <b>" + sh.join(", ") + "</b>. Manakah sisi miringnya?",
          options: sh.map(String), answer: sh.indexOf(c),
          hint: "Sisi miring selalu sisi <b>terpanjang</b>, di mana pun letaknya dalam soal.",
          autoHint: i < 2,
          why: "Bilangan terbesar adalah <b class=\"c-hl\">" + c + "</b>, jadi sisi miring c = " + c + ". Urutan penulisan di soal tidak berpengaruh."
        });
      }
    } else if (level === 2) {
      var pool = [];
      P.shuffle(P.PRIMITIVES.slice(0, 4)).slice(0, 3).forEach(function (b) {
        var kk = b[2] <= 13 ? pick([1, 2]) : 1;
        pool.push(b.map(function (x) { return x * kk; }));
      });
      P.shuffle(P.NEAR_MISSES).slice(0, 2).forEach(function (b) { pool.push(b); });
      P.shuffle(pool).forEach(function (t2, j) {
        var nums = P.shuffle(t2), r = P.analyze(nums);
        items.push({
          type: "choice",
          q: "Apakah <b>" + nums.join(", ") + "</b> merupakan Tripel Pythagoras?",
          options: ["Ya, Tripel Pythagoras", "Bukan Tripel Pythagoras"], answer: r.triple ? 0 : 1,
          hint: "Tabel kuadrat: " + [r.a, r.b, r.c].map(function (x) { return x + "² = " + fmt(x * x); }).join(" · ") +
            '<br>Ingat: bilangan terbesar (<span class="c-hl">' + r.c + "</span>) adalah c.",
          autoHint: j < 2,
          why: stepsHTML(analysisSteps(r))
        });
      });
    } else if (level === 3) {
      var bases = P.shuffle(P.PRIMITIVES.slice(0, 6));
      for (i = 0; i < 5; i++) {
        var b3 = bases[i % bases.length], k3 = i === 0 ? 1 : pick([2, 3, 4, 5, 10]);
        var A = b3[0] * k3, B = b3[1] * k3, C = b3[2] * k3;
        var role = i % 2 === 0 ? "c" : "leg";
        var q, ans, known, hint, why;
        if (role === "c") {
          q = "Sisi tegak segitiga siku-siku <b>" + A + "</b> dan <b>" + B + "</b>. Berapa panjang sisi miringnya?";
          ans = C; known = [A, B];
          why = '<p class="math">c² = ' + A + "² + " + B + "² = " + fmt(A * A) + " + " + fmt(B * B) + " = " + fmt(C * C) + "</p>" +
            '<p class="math">c = √' + fmt(C * C) + " = <b class=\"c-hl\">" + C + "</b></p>";
        } else {
          var legGiven = pick([A, B]), legAns = legGiven === A ? B : A;
          q = "Sisi miring segitiga siku-siku <b>" + C + "</b> dan salah satu sisi tegaknya <b>" + legGiven + "</b>. Berapa panjang sisi tegak yang lain?";
          ans = legAns; known = [C, legGiven];
          why = '<p class="math">b² = ' + C + "² − " + legGiven + "² = " + fmt(C * C) + " − " + fmt(legGiven * legGiven) + " = " + fmt(legAns * legAns) + "</p>" +
            '<p class="math">b = √' + fmt(legAns * legAns) + " = <b>" + legAns + "</b></p>";
        }
        if (k3 > 1) {
          hint = "Perhatikan: " + known.join(" dan ") + " adalah kelipatan " + k3 + ". Bagi dengan " + k3 + " → " +
            known.map(function (x) { return x / k3; }).join(" dan ") + ". Itu bagian dari tripel dasar (" + b3.join(", ") + "). Lalu kalikan kembali dengan " + k3 + ".";
          why = "<p><b>Cara cepat:</b> " + A + ", " + B + ", " + C + " = " + k3 + " × (" + b3.join(", ") + "). Jawaban: <b>" + ans + "</b>.</p><p><b>Cara rumus:</b></p>" + why;
        } else {
          hint = role === "c" ? "Gunakan c² = a² + b², lalu cari akarnya." : "Gunakan b² = c² − a², lalu cari akarnya.";
        }
        items.push({ type: "number", q: q, answer: ans, hint: hint, autoHint: false, why: why, calc: true });
      }
    } else {
      P.shuffle(STORIES).slice(0, 5).forEach(function (s) {
        var x = s.known[0], y = s.known[1], why;
        if (s.role === "c") {
          why = '<p class="math">c² = ' + x + "² + " + y + "² = " + fmt(x * x) + " + " + fmt(y * y) + " = " + fmt(x * x + y * y) + "</p>" +
            '<p class="math">c = √' + fmt(x * x + y * y) + " = <b>" + s.answer + " " + s.unit + "</b></p>";
        } else {
          var h = Math.max(x, y), l = Math.min(x, y);
          why = '<p class="math">sisi tegak² = ' + h + "² − " + l + "² = " + fmt(h * h) + " − " + fmt(l * l) + " = " + fmt(h * h - l * l) + "</p>" +
            '<p class="math">sisi tegak = √' + fmt(h * h - l * l) + " = <b>" + s.answer + " " + s.unit + "</b></p>";
        }
        items.push({
          type: "story", text: s.text,
          step1: { q: "Langkah 1: Bagian manakah yang menjadi <span class=\"c-hl\">sisi miring</span>?", options: s.parts, answer: s.hypIndex,
            why: "Sisi miring adalah sisi terpanjang yang berhadapan dengan sudut siku-siku: <b>" + s.parts[s.hypIndex] + "</b>." },
          q: "Langkah 2: Hitung jawabannya (dalam " + s.unit + ").",
          answer: s.answer,
          hint: s.role === "c" ? "Yang ditanya adalah sisi miring, jadi <b>jumlahkan</b> kuadrat dua sisi tegak." : "Sisi miring sudah diketahui, jadi <b>kurangkan</b>: sisi miring² − sisi tegak².",
          why: why, calc: true
        });
      });
    }
    return items;
  }

  function renderPractice(level) {
    var L = LEVELS[level - 1];
    setTitle("Level " + level + ": " + L.t, true);
    var items = genLevel(level), idx = 0, score = 0;

    function draw() {
      var it = items[idx];
      var html = '<div class="row between small muted"><span>Soal ' + (idx + 1) + " dari " + items.length + "</span><span>Benar: " + score + "</span></div>" +
        '<div class="progress"><div style="width:' + (idx / items.length * 100) + '%"></div></div><div class="card" id="pcard">';
      if (it.type === "story") {
        html += "<p>" + it.text + '</p><div id="s1">' + choiceHTML(it.step1) + '</div><div id="s2" hidden>';
      }
      if (it.type === "choice") html += choiceHTML({ q: it.q, options: it.options, inline: it.inline });
      if (it.type === "number" || it.type === "story") {
        html += "<p><b>" + it.q + '</b></p><div class="row"><input type="number" inputmode="numeric" id="ans" style="flex:1"><button class="btn" id="ansOk">Jawab</button></div><div id="numFb"></div>';
      }
      html += '<div class="hint" id="hint"' + (it.autoHint ? "" : " hidden") + "><b>Petunjuk:</b> " + it.hint + "</div>";
      if (!it.autoHint) html += '<button class="btn ghost" id="showHint">Lihat petunjuk</button>';
      if (it.calc) html += calcHTML(false);
      if (it.type === "story") html += "</div>";
      html += '</div><button class="btn block" id="pnext" hidden>' + (idx === items.length - 1 ? "Lihat hasil" : "Soal berikutnya ›") + "</button>";
      view.innerHTML = html;
      window.scrollTo(0, 0);
      bindCalc(view);
      var hb = $("#showHint");
      if (hb) hb.addEventListener("click", function () { $("#hint").hidden = false; hb.hidden = true; });

      function finish(correct, whyHtml, box) {
        if (correct) score++;
        if (whyHtml) {
          var d = document.createElement("div");
          d.innerHTML = '<div class="feedback ' + (correct ? "ok" : "bad") + '"><b>' + (correct ? "Benar!" : "Belum tepat. Perhatikan pembahasannya:") + "</b>" + whyHtml + "</div>";
          (box || $("#pcard")).appendChild(d);
        }
        if (hb) hb.hidden = true;
        $("#pnext").hidden = false;
      }

      if (it.type === "choice") {
        // Satu kali jawab di latihan, langsung pembahasan.
        $$(".opt").forEach(function (b) {
          b.addEventListener("click", function () {
            var i = Number(b.getAttribute("data-opt")), ok = i === it.answer;
            $$(".opt").forEach(function (x) { x.disabled = true; });
            $$(".opt")[it.answer].classList.add("correct");
            if (!ok) b.classList.add("wrong");
            finish(ok, " " + it.why);
          });
        });
      }
      if (it.type === "story") {
        bindChoice($("#s1"), it.step1, function () { $("#s2").hidden = false; $("#ans").focus(); });
      }
      if (it.type === "number" || it.type === "story") {
        var submit = function () {
          var v = $("#ans").value;
          if (v === "") return;
          var ok = Number(v) === it.answer;
          $("#ans").disabled = true; $("#ansOk").disabled = true;
          finish(ok, (ok ? "" : " Jawaban yang tepat: <b>" + it.answer + "</b>.") + it.why, $("#numFb"));
        };
        $("#ansOk").addEventListener("click", submit);
        $("#ans").addEventListener("keydown", function (e) { if (e.key === "Enter") submit(); });
      }
      $("#pnext").addEventListener("click", function () {
        idx++;
        if (idx < items.length) draw(); else done();
      });
    }

    function done() {
      var msg = score >= 4 ? "Hebat! Kamu siap ke level berikutnya." : score >= 3 ? "Bagus! Coba sekali lagi agar makin mantap." : "Tidak apa-apa. Ulangi level ini atau buka kembali materinya.";
      view.innerHTML = '<div class="card" style="text-align:center"><p class="muted">Skor Level ' + level + '</p><p class="big">' + score + " / 5</p><p>" + msg + "</p></div>" + effortHTML();
      bindEffort(function (eff) {
        store.practice.push({ level: level, score: score, total: 5, effort: eff, time: nowStr() });
        save();
        view.innerHTML = '<div class="card" style="text-align:center"><p>Tersimpan. Terima kasih!</p><div class="row" style="justify-content:center">' +
          '<button class="btn secondary" id="again">Ulangi level</button>' +
          (level < 4 ? '<button class="btn" id="nextL">Level ' + (level + 1) + " ›</button>" : '<button class="btn" id="toTes">Ke Posttest ›</button>') + "</div></div>";
        $("#again").addEventListener("click", function () { renderPractice(level); });
        var nl = $("#nextL"); if (nl) nl.addEventListener("click", function () { go("practice", level + 1); });
        var tt = $("#toTes"); if (tt) tt.addEventListener("click", function () { go("tes"); });
      });
    }
    draw();
  }

  /* ======================= TES (PRETEST / POSTTEST) ======================= */
  function renderTes() {
    setTitle("Tes Pemahaman", false);
    var html = '<div class="card"><h2>Tes pemahaman konsep</h2><p class="small muted">Kerjakan <b>Pretest</b> sebelum belajar dan <b>Posttest</b> setelah menyelesaikan materi dan latihan. ' +
      "Selama tes tidak ada petunjuk dan kalkulator. Kerjakan sendiri dengan jujur.</p></div>";
    ["pre", "post"].forEach(function (f) {
      var t = store.tests[f];
      html += '<button class="menu-item' + (t ? " done" : "") + '" data-test="' + f + '"><span class="num">' + (t ? "✓" : (f === "pre" ? "A" : "B")) +
        '</span><span class="grow"><b>' + TESTS[f].title + '</b><span class="small muted">' +
        (t ? "Nilai " + t.score + " · " + t.time + " (tekan untuk mengulang)" : "10 soal") + "</span></span><span>›</span></button>";
    });
    html += '<button class="menu-item" data-go="hasil"><span class="num">≡</span><span class="grow"><b>Lihat hasil</b></span><span>›</span></button>';
    view.innerHTML = html;
    $$("[data-test]").forEach(function (b) {
      b.addEventListener("click", function () {
        var f = b.getAttribute("data-test");
        if (store.tests[f] && !confirm("Kamu sudah mengerjakan " + TESTS[f].title + ". Ulangi dan ganti nilai lama?")) return;
        go("test", f);
      });
    });
    $$("[data-go]").forEach(function (b) { b.addEventListener("click", function () { go("hasil"); }); });
  }

  function renderTest(form) {
    var T = TESTS[form], idx = 0, answers = new Array(T.items.length), started = Date.now();
    setTitle(T.title, true);
    function draw() {
      var it = T.items[idx];
      var html = '<div class="row between small muted"><span>Soal ' + (idx + 1) + " dari " + T.items.length + "</span></div>" +
        '<div class="progress"><div style="width:' + ((idx + 1) / T.items.length * 100) + '%"></div></div><div class="card"><p><b>' + it.q + "</b></p>";
      if (it.type === "mc") {
        html += '<div class="options">' + it.options.map(function (o, i) {
          return '<button class="opt' + (answers[idx] === i ? " selected" : "") + '" data-opt="' + i + '">' + String.fromCharCode(65 + i) + ". " + o + "</button>";
        }).join("") + "</div>";
      } else {
        html += '<input type="number" inputmode="numeric" id="tans" value="' + (answers[idx] !== undefined ? answers[idx] : "") + '">';
      }
      html += '</div><div class="row between"><button class="btn ghost" id="tprev"' + (idx === 0 ? " disabled" : "") + '>‹ Sebelumnya</button>' +
        '<button class="btn" id="tnext">' + (idx === T.items.length - 1 ? "Kumpulkan" : "Berikutnya ›") + "</button></div>";
      view.innerHTML = html;
      window.scrollTo(0, 0);
      $$(".opt").forEach(function (b) {
        b.addEventListener("click", function () {
          answers[idx] = Number(b.getAttribute("data-opt"));
          $$(".opt").forEach(function (x) { x.classList.remove("selected"); });
          b.classList.add("selected");
        });
      });
      function keep() {
        var ti = $("#tans");
        if (ti) answers[idx] = ti.value === "" ? undefined : Number(ti.value);
      }
      $("#tprev").addEventListener("click", function () { keep(); idx--; draw(); });
      $("#tnext").addEventListener("click", function () {
        keep();
        if (idx < T.items.length - 1) { idx++; draw(); return; }
        var empty = answers.filter(function (a) { return a === undefined; }).length;
        if (empty && !confirm("Masih ada " + empty + " soal yang belum dijawab. Tetap kumpulkan?")) return;
        submit();
      });
    }
    function submit() {
      var perInd = {}, correct = 0;
      T.items.forEach(function (it, i) {
        var ok = answers[i] === it.answer;
        if (ok) correct++;
        perInd[it.ind] = perInd[it.ind] || { benar: 0, total: 0 };
        perInd[it.ind].total++;
        if (ok) perInd[it.ind].benar++;
      });
      var result = {
        score: Math.round(correct / T.items.length * 100), correct: correct, total: T.items.length,
        perInd: perInd, answers: answers, minutes: Math.round((Date.now() - started) / 6000) / 10, time: nowStr()
      };
      view.innerHTML = '<div class="card" style="text-align:center"><p class="muted">' + T.title + '</p><p class="big">' + result.score + "</p><p>" +
        correct + " dari " + T.items.length + " soal benar</p></div>" + effortHTML();
      bindEffort(function (eff) {
        result.effort = eff;
        store.tests[form] = result;
        save();
        go("hasil");
      });
    }
    draw();
  }

  /* ======================= HASIL ======================= */
  function renderHasil() {
    setTitle("Hasil Belajar", true);
    var pre = store.tests.pre, post = store.tests.post, html = "";
    html += '<div class="card"><h2>' + esc(store.profile.nama || "Siswa") + (store.profile.kelas ? " · " + esc(store.profile.kelas) : "") + "</h2>";
    if (!pre && !post) html += '<p class="muted">Belum ada nilai tes.</p>';
    else {
      html += '<div class="tbl-wrap"><table><tr><th></th><th class="n">Pretest</th><th class="n">Posttest</th></tr>' +
        '<tr><td>Nilai</td><td class="n">' + (pre ? pre.score : "–") + '</td><td class="n">' + (post ? post.score : "–") + "</td></tr>" +
        '<tr><td>Usaha mental (1–9)</td><td class="n">' + (pre && pre.effort ? pre.effort : "–") + '</td><td class="n">' + (post && post.effort ? post.effort : "–") + "</td></tr>";
      Object.keys(INDICATORS).forEach(function (k) {
        function cell(t) { return t && t.perInd[k] ? t.perInd[k].benar + "/" + t.perInd[k].total : "–"; }
        html += '<tr><td class="small">' + INDICATORS[k] + '</td><td class="n">' + cell(pre) + '</td><td class="n">' + cell(post) + "</td></tr>";
      });
      html += "</table></div>";
      if (pre && post) {
        var g = pre.score >= 100 ? null : (post.score - pre.score) / (100 - pre.score);
        var cat = g === null ? "–" : g >= 0.7 ? "tinggi" : g >= 0.3 ? "sedang" : "rendah";
        html += '<p style="margin-top:12px">N-gain: <b>' + (g === null ? "–" : g.toFixed(2)) + "</b> (" + cat + ")</p>";
      }
    }
    html += "</div>";
    if (store.practice.length) {
      html += '<div class="card"><h2>Riwayat latihan</h2><div class="tbl-wrap"><table><tr><th>Waktu</th><th>Level</th><th class="n">Skor</th><th class="n">Usaha</th></tr>' +
        store.practice.slice().reverse().map(function (p) {
          return '<tr><td class="small">' + p.time + "</td><td>" + p.level + '</td><td class="n">' + p.score + "/" + p.total + '</td><td class="n">' + (p.effort || "–") + "</td></tr>";
        }).join("") + "</table></div></div>";
    }
    var rmtDoneList = RMT_PROBLEMS.filter(function (p) { return store.rmt.problems[p.id] && store.rmt.problems[p.id].done; });
    if (rmtDoneList.length) {
      html += '<div class="card"><h2>Soal literasi (RMT)</h2><div class="tbl-wrap"><table><tr><th>Soal</th><th class="n">Skor otomatis</th><th class="n">Dinilai guru</th><th class="n">Petunjuk</th></tr>' +
        rmtDoneList.map(function (p) {
          var r = store.rmt.problems[p.id], m = rmtMaxes(p);
          return "<tr><td class=\"small\">" + esc(p.title) + '</td><td class="n">' + r.autoScore + "/" + m.autoMax + '</td><td class="n">' + (m.teacherMax ? "0/" + m.teacherMax : "–") + '</td><td class="n">' + (r.hintCount || 0) + "</td></tr>";
        }).join("") + '</table></div><p class="small muted" style="margin-top:8px">Kolom "dinilai guru" diisi guru dari jawaban alasan (unduh di bawah).</p></div>';
    }
    html += '<div class="stack"><button class="btn block" id="csv">Unduh data (CSV) untuk guru/peneliti</button>' +
      (rmtDoneList.length ? '<button class="btn block" id="csvRmt">Unduh jawaban literasi (CSV)</button>' : "") +
      '<button class="btn ghost block" id="reset">Hapus semua data di perangkat ini</button></div>';
    view.innerHTML = html;
    $("#csv").addEventListener("click", exportCSV);
    var cr = $("#csvRmt"); if (cr) cr.addEventListener("click", exportRMTCSV);
    $("#reset").addEventListener("click", function () {
      if (!confirm("Semua nilai dan progres di perangkat ini akan dihapus. Lanjutkan?")) return;
      store = { profile: { nama: "", kelas: "" }, lessons: {}, practice: [], tests: {}, rmt: { amati: false, pola: false, problems: {} } };
      save(); go("home");
    });
  }

  function exportCSV() {
    var pf = store.profile, rows = [];
    var head = ["nama", "kelas", "jenis", "bagian", "skor", "benar", "total", "usaha_mental_1_9", "durasi_menit", "waktu"];
    Object.keys(INDICATORS).forEach(function (k) { head.push("ind" + k + "_" + INDICATORS[k].replace(/\s+/g, "_")); });
    rows.push(head);
    ["pre", "post"].forEach(function (f) {
      var t = store.tests[f];
      if (!t) return;
      var r = [pf.nama, pf.kelas, "tes", TESTS[f].title, t.score, t.correct, t.total, t.effort || "", t.minutes, t.time];
      Object.keys(INDICATORS).forEach(function (k) { r.push(t.perInd[k] ? t.perInd[k].benar + "/" + t.perInd[k].total : ""); });
      rows.push(r);
    });
    store.practice.forEach(function (p) {
      rows.push([pf.nama, pf.kelas, "latihan", "Level " + p.level, Math.round(p.score / p.total * 100), p.score, p.total, p.effort || "", "", p.time]);
    });
    var csv = rows.map(function (r) {
      return r.map(function (v) { v = String(v === undefined ? "" : v); return /[",;\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }).join(",");
    }).join("\n");
    var blob = new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "mathspace-" + (pf.nama || "siswa").replace(/[^\w-]+/g, "_") + ".csv";
    document.body.appendChild(a); a.click(); a.remove();
  }

  /* CSV khusus jawaban literasi RMT: skor otomatis + jawaban alasan untuk dinilai guru. */
  function exportRMTCSV() {
    var pf = store.profile, rows = [];
    rows.push(["nama", "kelas", "soal", "indikator", "skor_otomatis", "maks_otomatis", "poin_dinilai_guru", "jml_petunjuk", "waktu", "jawaban_alasan"]);
    RMT_PROBLEMS.forEach(function (p) {
      var r = store.rmt.problems[p.id];
      if (!r || !r.done) return;
      var m = rmtMaxes(p);
      var alasan = p.stages.filter(function (s) { return s.grade === "teacher"; }).map(function (s) {
        var st = r.stages[s.id];
        return s.label + ": " + (st && st.answer ? st.answer : "(kosong)");
      }).join("  ||  ");
      rows.push([pf.nama, pf.kelas, p.title, p.indikator, r.autoScore, m.autoMax, m.teacherMax, r.hintCount || 0, r.time || "", alasan]);
    });
    var csv = rows.map(function (r) {
      return r.map(function (v) { v = String(v === undefined ? "" : v); return /[",;\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }).join(",");
    }).join("\n");
    var blob = new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "mathspace-literasi-" + (pf.nama || "siswa").replace(/[^\w-]+/g, "_") + ".csv";
    document.body.appendChild(a); a.click(); a.remove();
  }

  /* ======================= RMT (Amati → Temukan Pola → Terapkan) ======================= */
  function numVal(v) { return Number(String(v).replace(/[.\s]/g, "")); } // "3.000.000" -> 3000000
  function findProblem(id) { for (var i = 0; i < RMT_PROBLEMS.length; i++) if (RMT_PROBLEMS[i].id === id) return RMT_PROBLEMS[i]; return null; }
  function nextProblemId(id) {
    for (var i = 0; i < RMT_PROBLEMS.length; i++) if (RMT_PROBLEMS[i].id === id) return i + 1 < RMT_PROBLEMS.length ? RMT_PROBLEMS[i + 1].id : null;
    return null;
  }
  function rmtMaxes(p) {
    var a = 0, t = 0;
    p.stages.forEach(function (s) { if (s.grade === "teacher") t += s.points; else a += s.points; });
    return { autoMax: a, teacherMax: t };
  }
  function allProblemsDone() {
    return RMT_PROBLEMS.every(function (p) { return store.rmt.problems[p.id] && store.rmt.problems[p.id].done; });
  }
  function rmtStepDone(step) {
    if (step === "amati") return !!store.rmt.amati;
    if (step === "pola") return !!store.rmt.pola;
    if (step === "terapkan") return allProblemsDone();
    return false;
  }
  function rmtProgress(active) {
    var steps = [["amati", "Amati"], ["pola", "Temukan Pola"], ["terapkan", "Terapkan"]];
    return '<div class="rmt-steps">' + steps.map(function (s) {
      var cls = s[0] === active ? "on" : (rmtStepDone(s[0]) ? "done" : "");
      return '<span class="rmt-step ' + cls + '">' + s[1] + "</span>";
    }).join('<span class="rmt-sep">›</span>') + "</div>";
  }

  function renderRMT() {
    setTitle("Belajar Tripel (RMT)", true);
    var html = rmtProgress(null) +
      '<div class="card"><h2>Belajar lewat 3 tahap</h2><p class="small muted">Kamu akan menemukan sendiri konsep Tripel Pythagoras, lalu menerapkannya pada soal nyata. Kerjakan berurutan.</p></div>';
    var items = [
      { nav: "amati", t: "1. Amati", d: "Amati tabel segitiga dan hitung kuadratnya", done: store.rmt.amati },
      { nav: "pola", t: "2. Temukan Pola", d: "Temukan sendiri aturan a² + b² = c²", done: store.rmt.pola },
      { nav: "terapkan", t: "3. Terapkan", d: "4 soal literasi dengan bantuan petunjuk", done: allProblemsDone() }
    ];
    items.forEach(function (s) {
      html += '<button class="menu-item' + (s.done ? " done" : "") + '" data-go="' + s.nav + '"><span class="num">' + (s.done ? "✓" : "›") +
        '</span><span class="grow"><b>' + s.t + '</b><span class="small muted">' + s.d + "</span></span><span>›</span></button>";
    });
    view.innerHTML = html;
    $$("[data-go]").forEach(function (b) { b.addEventListener("click", function () { go(b.getAttribute("data-go")); }); });
  }

  function renderAmati() {
    setTitle("Amati", true);
    var html = rmtProgress("amati") +
      '<div class="card"><h2>Amati pola bilangan</h2><p class="small muted">Untuk tiap segitiga, hitung a² + b² lalu bandingkan dengan c². Sisi miring <span class="c-hl">c</span> ditandai oranye.</p>' +
      '<div class="tbl-wrap"><table><tr><th>a, b, c</th><th>a² + b²</th><th>c²</th><th>Hasil</th></tr>';
    AMATI_ROWS.forEach(function (r, i) {
      html += '<tr><td class="math">' + r.a + ", " + r.b + ', <span class="c-hl">' + r.c + "</span></td>" +
        '<td><input type="number" inputmode="numeric" class="am-ab" data-i="' + i + '"></td>' +
        '<td><input type="number" inputmode="numeric" class="am-c" data-i="' + i + '"></td>' +
        '<td class="am-res" data-i="' + i + '">–</td></tr>';
    });
    html += '</table></div><button class="btn block" id="amCheck" style="margin-top:12px">Periksa</button><div id="amNote"></div></div>' +
      '<button class="btn block" id="amNext" hidden>Lanjut: Temukan Pola ›</button>';
    view.innerHTML = html;
    $("#amCheck").addEventListener("click", function () {
      AMATI_ROWS.forEach(function (r, i) {
        var ab = r.a * r.a + r.b * r.b, c2 = r.c * r.c, same = ab === c2;
        var abIn = $('.am-ab[data-i="' + i + '"]'), cIn = $('.am-c[data-i="' + i + '"]');
        if (abIn.value === "") abIn.value = ab; else abIn.classList.add(numVal(abIn.value) === ab ? "okfield" : "badfield");
        if (cIn.value === "") cIn.value = c2; else cIn.classList.add(numVal(cIn.value) === c2 ? "okfield" : "badfield");
        $('.am-res[data-i="' + i + '"]').innerHTML = same ? '<span class="badge ok">= siku-siku</span>' : '<span class="badge">≠ bukan</span>';
      });
      $("#amNote").innerHTML = '<div class="feedback ok" style="margin-top:10px">Perhatikan: baris yang <b>a² + b² = c²</b> adalah segitiga siku-siku. Lanjut untuk menemukan aturannya.</div>';
      store.rmt.amati = true; save();
      $("#amNext").hidden = false;
    });
    $("#amNext").addEventListener("click", function () { go("pola"); });
  }

  function renderPola() {
    setTitle("Temukan Pola", true);
    var html = rmtProgress("pola") + '<div class="card"><h2>Data dari tahap Amati</h2><div class="tbl-wrap"><table><tr><th>a, b, c</th><th>a²+b²</th><th>c²</th><th>Siku-siku?</th></tr>';
    AMATI_ROWS.forEach(function (r) {
      var ab = r.a * r.a + r.b * r.b, c2 = r.c * r.c;
      html += '<tr><td class="math">' + r.a + ", " + r.b + ", " + r.c + '</td><td class="math">' + ab + '</td><td class="math">' + c2 + "</td><td>" +
        (ab === c2 ? '<span class="badge ok">Ya</span>' : '<span class="badge">Bukan</span>') + "</td></tr>";
    });
    html += '</table></div></div><div class="card"><h2>Jawab pertanyaan pemandu</h2><div id="polaQ"></div></div><div id="polaReveal"></div>' +
      '<button class="btn block" id="polaNext" hidden>Lanjut: Terapkan ›</button>';
    view.innerHTML = html;
    var qi = 0;
    function drawQ() {
      if (qi >= POLA_QUESTIONS.length) { reveal(); return; }
      var c = POLA_QUESTIONS[qi];
      $("#polaQ").innerHTML = '<p class="small muted">Pertanyaan ' + (qi + 1) + " dari " + POLA_QUESTIONS.length + "</p>" + choiceHTML(c);
      bindChoice($("#polaQ"), c, function () { qi++; setTimeout(drawQ, 1400); });
    }
    function reveal() {
      $("#polaQ").innerHTML = "";
      $("#polaReveal").innerHTML = '<div class="card"><h2>Kesimpulan</h2><div class="verdict ok">(a, b, c) adalah <b>Tripel Pythagoras</b> jika a² + b² = c².</div>' +
        '<p class="small muted" style="margin-top:8px">Aturan ini kamu temukan sendiri dari pola di atas.</p></div>';
      store.rmt.pola = true; save();
      $("#polaNext").hidden = false;
    }
    drawQ();
    $("#polaNext").addEventListener("click", function () { go("terapkan"); });
  }

  function renderTerapkan() {
    setTitle("Terapkan", true);
    var html = rmtProgress("terapkan") +
      '<p class="muted small">Kerjakan 4 soal literasi. Tiap tahap bisa dibantu tombol <b>Minta petunjuk</b> — petunjuk hanya memandu, bukan memberi jawaban.</p>';
    RMT_PROBLEMS.forEach(function (p, i) {
      var rec = store.rmt.problems[p.id], m = rmtMaxes(p);
      var status = rec && rec.done
        ? "Skor otomatis " + rec.autoScore + "/" + m.autoMax + (m.teacherMax ? " · " + m.teacherMax + " poin dinilai guru" : "")
        : p.maxScore + " poin";
      html += '<button class="menu-item' + (rec && rec.done ? " done" : "") + '" data-prob="' + p.id + '"><span class="num">' + (rec && rec.done ? "✓" : (i + 1)) +
        '</span><span class="grow"><b>' + esc(p.title) + '</b><span class="small muted">' + esc(p.indikator) + " · " + status + "</span></span><span>›</span></button>";
    });
    view.innerHTML = html;
    $$("[data-prob]").forEach(function (b) { b.addEventListener("click", function () { go("problem", b.getAttribute("data-prob")); }); });
  }

  function renderProblem(id) {
    var p = findProblem(id);
    if (!p) { go("terapkan"); return; }
    setTitle(p.title, true);
    var maxes = rmtMaxes(p);
    var rec = store.rmt.problems[id];

    function showSummary() {
      var html = rmtProgress("terapkan") +
        '<div class="card" style="text-align:center"><p class="muted">' + esc(p.title) + '</p>' +
        '<p class="big">' + rec.autoScore + " / " + maxes.autoMax + '</p><p class="small muted">skor otomatis (hitung &amp; keputusan)</p>' +
        (maxes.teacherMax ? '<p class="small muted">' + maxes.teacherMax + ' poin alasan akan dinilai gurumu.</p>' : "") +
        '<p class="small muted">Petunjuk diminta: ' + (rec.hintCount || 0) + ' kali.</p></div><div class="stack">' +
        '<button class="btn secondary block" id="again">Ulangi soal ini</button>';
      var ni = nextProblemId(id);
      html += ni ? '<button class="btn block" id="nextP">Soal berikutnya ›</button>' : '<button class="btn block" id="toHub">Kembali ke daftar soal</button>';
      html += "</div>";
      view.innerHTML = html;
      $("#again").addEventListener("click", function () { delete store.rmt.problems[id]; save(); go("problem", id); });
      var np = $("#nextP"); if (np) np.addEventListener("click", function () { go("problem", ni); });
      var th = $("#toHub"); if (th) th.addEventListener("click", function () { go("terapkan"); });
    }

    if (rec && rec.done) { showSummary(); return; }

    // Lanjutkan attempt yang belum selesai, atau mulai baru.
    if (!rec) rec = { title: p.title, indikator: p.indikator, maxScore: p.maxScore, autoMax: maxes.autoMax, teacherMax: maxes.teacherMax, autoScore: 0, stages: {}, hintCount: 0, done: false };
    store.rmt.problems[id] = rec;
    var idx = 0;
    while (idx < p.stages.length && rec.stages[p.stages[idx].id]) idx++;

    function finalize() {
      var auto = 0;
      p.stages.forEach(function (s) { var st = rec.stages[s.id]; if (st && s.grade !== "teacher") auto += st.points || 0; });
      rec.autoScore = auto; rec.done = true; rec.time = nowStr();
      store.rmt.problems[id] = rec; save();
      showSummary();
    }

    function drawStage() {
      if (idx >= p.stages.length) { finalize(); return; }
      var s = p.stages[idx];
      var html = '<div class="row between small muted"><span>' + esc(s.label) + "</span><span>" + (idx + 1) + " / " + p.stages.length + "</span></div>" +
        '<div class="progress"><div style="width:' + (idx / p.stages.length * 100) + '%"></div></div>' +
        '<div class="rmt-head"><span class="badge">' + esc(p.indikator) + '</span></div>' +
        '<div class="card soal"><p>' + esc(p.text) + "</p></div>" +
        '<div class="card" id="stg"><p><b>' + esc(s.prompt) + "</b></p>";
      if (s.type === "choice") {
        html += '<div class="options">' + s.options.map(function (o, i) { return '<button class="opt" data-opt="' + i + '">' + esc(o) + "</button>"; }).join("") + "</div>";
      } else if (s.type === "number") {
        html += '<div class="row"><input type="number" inputmode="numeric" id="stgNum" style="flex:1">' + (s.unit ? '<span class="unit">' + esc(s.unit) + "</span>" : "") + '<button class="btn" id="stgOk">Jawab</button></div>';
      } else if (s.type === "multinum") {
        html += s.fields.map(function (f, i) { return '<div class="fill-row"><label class="lbl">' + esc(f.label) + '</label><input type="number" inputmode="numeric" class="mn" data-i="' + i + '"></div>'; }).join("") +
          '<button class="btn" id="stgOk" style="margin-top:8px">Jawab</button>';
      } else {
        html += '<textarea id="stgText" rows="4" placeholder="Tulis jawabanmu di sini…"></textarea><button class="btn" id="stgOk" style="margin-top:8px">Simpan jawaban</button>' +
          '<p class="small muted" style="margin-top:6px">Bagian alasan ini akan diperiksa gurumu.</p>';
      }
      html += '<div style="margin-top:10px"><button class="btn ghost" id="hintBtn">Minta petunjuk</button></div><div id="hintBox"></div><div id="stgFb"></div></div>' +
        '<button class="btn block" id="stgNext" hidden>' + (idx === p.stages.length - 1 ? "Selesai" : "Lanjut ›") + "</button>";
      view.innerHTML = html; window.scrollTo(0, 0);

      function siswaText() {
        if (s.type === "number") { var e = $("#stgNum"); return e ? e.value : ""; }
        if (s.type === "text") { var t = $("#stgText"); return t ? t.value : ""; }
        return "";
      }
      $("#hintBtn").addEventListener("click", function () {
        requestHint({ soalId: id + "-" + s.id, tahap: s.label, soalText: p.text + " — " + s.prompt, siswa: siswaText(), staticHint: s.hint }, function (res) {
          var box = $("#hintBox"); if (!box) return;
          if (res.loading) { box.innerHTML = '<div class="hint">Memuat petunjuk…</div>'; rec.hintCount++; save(); return; }
          box.innerHTML = '<div class="hint"></div>';
          box.querySelector(".hint").textContent = res.ok ? ("Petunjuk: " + res.hint) : ((res.msg || "") + (res.hint ? (" Petunjuk cadangan: " + res.hint) : ""));
        });
      });

      function lockInputs() {
        $$("#stg input, #stg textarea, #stg .opt").forEach(function (x) { try { x.disabled = true; } catch (e) {} });
        var ok = $("#stgOk"); if (ok) ok.disabled = true;
        var hb = $("#hintBtn"); if (hb) hb.disabled = true;
      }
      function reveal(label, cls) {
        $("#stgFb").innerHTML = '<div class="feedback ' + cls + '"><b>' + label + '</b><div class="model" style="margin-top:6px">Kunci: ' + esc(s.model) + "</div></div>";
        $("#stgNext").hidden = false;
      }
      function record(answerVal, earned, correct) {
        rec.stages[s.id] = { grade: s.grade, type: s.type, answer: answerVal, points: earned, max: s.points, correct: correct };
        save();
      }

      if (s.type === "choice") {
        $$(".opt").forEach(function (b) {
          b.addEventListener("click", function () {
            var i = Number(b.getAttribute("data-opt")), ok = i === s.answer;
            $$(".opt").forEach(function (x) { x.disabled = true; });
            $$(".opt")[s.answer].classList.add("correct");
            if (!ok) b.classList.add("wrong");
            lockInputs();
            record(i, ok ? s.points : 0, ok);
            reveal(ok ? "Tepat!" : "Belum tepat. Jawaban yang benar ditandai hijau.", ok ? "ok" : "bad");
          });
        });
      } else if (s.type === "number") {
        var submitN = function () {
          var raw = $("#stgNum").value; if (raw === "") return;
          var ok = numVal(raw) === s.answer;
          lockInputs(); record(raw, ok ? s.points : 0, ok);
          reveal(ok ? "Benar!" : "Belum tepat.", ok ? "ok" : "bad");
        };
        $("#stgOk").addEventListener("click", submitN);
        $("#stgNum").addEventListener("keydown", function (e) { if (e.key === "Enter") submitN(); });
      } else if (s.type === "multinum") {
        $("#stgOk").addEventListener("click", function () {
          var inputs = $$(".mn");
          if (!inputs.some(function (x) { return x.value !== ""; })) return;
          var correct = 0;
          inputs.forEach(function (x) {
            var i = Number(x.getAttribute("data-i"));
            if (numVal(x.value) === s.fields[i].answer) { correct++; x.classList.add("okfield"); } else x.classList.add("badfield");
          });
          var earned = Math.round(correct / s.fields.length * s.points);
          lockInputs();
          record(inputs.map(function (x) { return x.value; }), earned, correct === s.fields.length);
          reveal(correct === s.fields.length ? "Semua benar!" : ("Benar " + correct + " dari " + s.fields.length + "."), correct === s.fields.length ? "ok" : "bad");
        });
      } else {
        $("#stgOk").addEventListener("click", function () {
          var t = $("#stgText").value.trim();
          if (!t && !confirm("Jawaban masih kosong. Lanjut tanpa menulis?")) return;
          lockInputs(); record(t, 0, null);
          $("#stgFb").innerHTML = '<div class="feedback ok"><b>Jawabanmu disimpan.</b> Bandingkan dengan contoh jawaban:<div class="model" style="margin-top:6px">' + esc(s.model) + "</div></div>";
          $("#stgNext").hidden = false;
        });
      }

      $("#stgNext").addEventListener("click", function () { idx++; drawStage(); });
    }

    drawStage();
  }

  /* ======================= NAVIGASI ======================= */
  var navStack = [];
  var current = null;
  var TAB_OF = {
    home: "home", hasil: "home", materi: "materi", lesson: "materi", lab: "lab", latihan: "latihan", practice: "latihan", tes: "tes", test: "tes",
    rmt: "home", amati: "home", pola: "home", terapkan: "home", problem: "home"
  };

  function go(name, arg, isBack) {
    if (current && !isBack) navStack.push(current);
    current = { name: name, arg: arg };
    $$("[data-nav]", document).forEach(function (b) { b.classList.toggle("active", b.getAttribute("data-nav") === TAB_OF[name]); });
    ({
      home: renderHome, materi: renderMateri, lesson: renderLesson, lab: renderLab, latihan: renderLatihan,
      practice: renderPractice, tes: renderTes, test: renderTest, hasil: renderHasil,
      rmt: renderRMT, amati: renderAmati, pola: renderPola, terapkan: renderTerapkan, problem: renderProblem
    })[name](arg);
    window.scrollTo(0, 0);
  }

  $$("[data-nav]", document).forEach(function (b) {
    b.addEventListener("click", function () {
      if (current && (current.name === "test") && !confirm("Keluar dari tes? Jawabanmu belum tersimpan.")) return;
      navStack = [];
      go(b.getAttribute("data-nav"));
    });
  });
  document.getElementById("btnBack").addEventListener("click", function () {
    if (current && current.name === "test" && !confirm("Keluar dari tes? Jawabanmu belum tersimpan.")) return;
    var prev = navStack.pop();
    var parent = { lesson: "materi", practice: "latihan", test: "tes", hasil: "home",
      rmt: "home", amati: "rmt", pola: "rmt", terapkan: "rmt", problem: "terapkan" }[current && current.name];
    if (prev && prev.name !== current.name) go(prev.name, prev.arg, true);
    else go(parent || "home", undefined, true);
  });

  if ("serviceWorker" in navigator && location.protocol.indexOf("http") === 0) {
    navigator.serviceWorker.register("sw.js").catch(function () {});
  }

  go("home");
})();
