/*
 * pythagoras.js — logika inti Tripel Pythagoras (tanpa tampilan).
 * Dipakai oleh aplikasi dan oleh pengujian di tests/test_pythagoras.js.
 */
(function (root) {
  "use strict";

  function fmt(n) {
    // Format angka gaya Indonesia: 1369 -> "1.369"
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  }

  function gcd(a, b) {
    a = Math.abs(a); b = Math.abs(b);
    while (b) { var t = b; b = a % b; a = t; }
    return a;
  }

  function sortAsc(nums) {
    return nums.slice().sort(function (x, y) { return x - y; });
  }

  function isTriple(nums) {
    if (!nums || nums.length !== 3) return false;
    for (var i = 0; i < 3; i++) {
      if (!Number.isInteger(nums[i]) || nums[i] <= 0) return false;
    }
    var s = sortAsc(nums);
    return s[0] * s[0] + s[1] * s[1] === s[2] * s[2];
  }

  /* Cara menghitung kuadrat yang ringan untuk siswa.
     Bilangan besar dipecah supaya hitungan tidak membebani. */
  function squareExplain(n) {
    var sq = n * n;
    if (n <= 12) return n + " × " + n + " = " + fmt(sq);
    if (n % 10 === 0) {
      var t = n / 10;
      return n + " × " + n + " = (" + t + " × " + t + ") × 100 = " + fmt(t * t) + " × 100 = " + fmt(sq);
    }
    if (n < 100) {
      var tens = Math.floor(n / 10) * 10, ones = n % 10;
      return n + " × " + n + " = " + n + " × " + tens + " + " + n + " × " + ones +
        " = " + fmt(n * tens) + " + " + fmt(n * ones) + " = " + fmt(sq);
    }
    return n + " × " + n + " = " + fmt(sq);
  }

  /* Menganalisis tiga bilangan dalam urutan apa pun. */
  function analyze(raw) {
    var nums = raw.map(Number);
    for (var i = 0; i < nums.length; i++) {
      if (raw[i] === "" || raw[i] === null || raw[i] === undefined || isNaN(nums[i])) {
        return { ok: false, error: "Isi ketiga kotak dengan bilangan." };
      }
      if (nums[i] <= 0) return { ok: false, error: "Panjang sisi harus lebih dari 0." };
      if (!Number.isInteger(nums[i])) {
        return { ok: false, error: "Tripel Pythagoras hanya untuk bilangan asli (1, 2, 3, …). Hindari bilangan desimal." };
      }
      if (nums[i] > 100000) return { ok: false, error: "Gunakan bilangan maksimal 100.000." };
    }
    var s = sortAsc(nums);
    var a = s[0], b = s[1], c = s[2];
    var a2 = a * a, b2 = b * b, c2 = c * c, sum = a2 + b2;
    var k = gcd(gcd(a, b), c);
    var kind = sum === c2 ? "siku-siku" : (sum > c2 ? "lancip" : "tumpul");
    return {
      ok: true,
      input: nums,
      a: a, b: b, c: c,
      a2: a2, b2: b2, c2: c2, sum: sum,
      triple: sum === c2,
      isTriangle: a + b > c,
      kind: kind,
      k: k,
      base: [a / k, b / k, c / k],
      reordered: !(nums[0] === a && nums[1] === b && nums[2] === c)
    };
  }

  /* Mencari sisi yang belum diketahui pada segitiga siku-siku.
     role "c"   : known = [sisi tegak 1, sisi tegak 2]
     role "leg" : known = [sisi miring, sisi tegak] */
  function missingSide(known, role) {
    var x = known[0], y = known[1];
    if (role === "c") {
      var c2 = x * x + y * y;
      return { value: Math.sqrt(c2), square: c2 };
    }
    var hyp = Math.max(x, y), leg = Math.min(x, y);
    var l2 = hyp * hyp - leg * leg;
    return { value: Math.sqrt(l2), square: l2 };
  }

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  var api = {
    fmt: fmt, gcd: gcd, sortAsc: sortAsc, isTriple: isTriple,
    squareExplain: squareExplain, analyze: analyze, missingSide: missingSide,
    shuffle: shuffle,
    PRIMITIVES: [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41], [12, 35, 37], [11, 60, 61]],
    NEAR_MISSES: [[4, 5, 6], [5, 12, 14], [6, 8, 11], [8, 15, 16], [7, 24, 26], [9, 12, 16], [10, 24, 25], [5, 6, 8], [6, 7, 9], [8, 12, 15]]
  };

  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Pyth = api;
})(this);
