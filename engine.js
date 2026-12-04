/* 번쩍! 회로 구조대 - 회로 계산 엔진 (브라우저/노드 공용) */
(function (root) {
  'use strict';
  var DX = [1, 0, -1, 0], DY = [0, 1, 0, -1];
  var EMF = 1.5, RIN = 0.02, RB = 1, RSW = 0.001, SHORT_I = 8;
  var P0 = Math.pow(EMF / (RB + RIN), 2); // 전지 1개 + 전구 1개일 때 전구 전력(기준)
  var I1 = EMF / (RB + RIN);               // 전지 1개 + 코일 1개일 때 전류(기준)

  function hasTerm(p, d) {
    if (!p || p.t === 'wire') return false;
    var a = p.t === 'bat' ? p.o % 4 : p.o % 2;
    return d === a || d === (a + 2) % 4;
  }

  function levelOf(ratio) {
    return ratio < 0.05 ? 0 : ratio < 0.6 ? 1 : ratio < 1.7 ? 2 : 3;
  }

  /* st = {w,h,cells:[piece|null]} ; piece = {t:'wire'|'bat'|'bulb'|'sw'|'coil', o, on, turns} */
  function evaluate(st) {
    var w = st.w, h = st.h, cells = st.cells, N = w * h * 5, i, j, d, x, y;
    var par = new Int32Array(N);
    for (i = 0; i < N; i++) par[i] = i;
    function find(a) { while (par[a] !== a) { par[a] = par[par[a]]; a = par[a]; } return a; }
    function uni(a, b) { a = find(a); b = find(b); if (a !== b) par[a] = b; }
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) {
      i = y * w + x; var p = cells[i]; if (!p) continue;
      for (d = 0; d < 4; d++) {
        var nx = x + DX[d], ny = y + DY[d];
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
        j = ny * w + nx; var q = cells[j]; if (!q) continue;
        var od = (d + 2) % 4;
        if (p.t === 'wire') {
          if (q.t === 'wire') uni(i * 5 + 4, j * 5 + 4);
          else if (hasTerm(q, od)) uni(i * 5 + 4, j * 5 + od);
        } else if (hasTerm(p, d)) {
          if (q.t === 'wire') uni(i * 5 + d, j * 5 + 4);
          else if (hasTerm(q, od)) uni(i * 5 + d, j * 5 + od);
        }
      }
    }
    var nodeIdx = {}, nn = 0;
    function nid(r) { if (nodeIdx[r] === undefined) nodeIdx[r] = nn++; return nodeIdx[r]; }
    var edges = [];
    for (i = 0; i < w * h; i++) {
      var pc = cells[i]; if (!pc || pc.t === 'wire') continue;
      var e;
      if (pc.t === 'bat') {
        e = { i: i, p: pc, k: 'bat', a: nid(find(i * 5 + pc.o % 4)), b: nid(find(i * 5 + (pc.o + 2) % 4)), g: 1 / RIN };
      } else {
        if (pc.t === 'sw' && !pc.on) continue;
        var t1 = pc.o % 2;
        e = { i: i, p: pc, k: pc.t, a: nid(find(i * 5 + t1)), b: nid(find(i * 5 + t1 + 2)), g: pc.t === 'sw' ? 1 / RSW : 1 / RB };
      }
      edges.push(e);
    }
    var V = new Array(nn), k;
    for (k = 0; k < nn; k++) V[k] = 0;
    // 연결 덩어리마다 기준 마디(접지) 하나
    var cp = []; for (k = 0; k < nn; k++) cp.push(k);
    function cf(a) { while (cp[a] !== a) { cp[a] = cp[cp[a]]; a = cp[a]; } return a; }
    edges.forEach(function (e) { var a = cf(e.a), b = cf(e.b); if (a !== b) cp[a] = b; });
    var ground = {};
    for (k = 0; k < nn; k++) { var r = cf(k); if (ground[r] === undefined) ground[r] = k; }
    if (nn > 0) {
      var G = [], B = [];
      for (k = 0; k < nn; k++) { G.push(new Array(nn).fill(0)); B.push(0); }
      edges.forEach(function (e) {
        if (e.a === e.b) return;
        G[e.a][e.a] += e.g; G[e.b][e.b] += e.g; G[e.a][e.b] -= e.g; G[e.b][e.a] -= e.g;
        if (e.k === 'bat') { var c = EMF * e.g; B[e.a] += c; B[e.b] -= c; }
      });
      for (k = 0; k < nn; k++) if (ground[cf(k)] === k) { for (j = 0; j < nn; j++) G[k][j] = 0; G[k][k] = 1; B[k] = 0; }
      // 가우스 소거
      for (k = 0; k < nn; k++) {
        var piv = k, mv = Math.abs(G[k][k]);
        for (i = k + 1; i < nn; i++) if (Math.abs(G[i][k]) > mv) { mv = Math.abs(G[i][k]); piv = i; }
        if (mv < 1e-12) continue;
        if (piv !== k) { var tr = G[k]; G[k] = G[piv]; G[piv] = tr; var tb = B[k]; B[k] = B[piv]; B[piv] = tb; }
        for (i = k + 1; i < nn; i++) {
          var f = G[i][k] / G[k][k]; if (f === 0) continue;
          for (j = k; j < nn; j++) G[i][j] -= f * G[k][j];
          B[i] -= f * B[k];
        }
      }
      for (k = nn - 1; k >= 0; k--) {
        var s = B[k];
        for (j = k + 1; j < nn; j++) s -= G[k][j] * V[j];
        V[k] = Math.abs(G[k][k]) < 1e-12 ? 0 : s / G[k][k];
      }
    }
    var res = { bulbs: {}, coils: {}, short: false, any: false, live: new Uint8Array(w * h), shortAt: [] };
    var nodeLive = new Uint8Array(nn);
    edges.forEach(function (e) {
      var dv = V[e.a] - V[e.b], cur, ab;
      if (e.k === 'bat') {
        cur = (EMF - dv) * e.g; ab = Math.abs(cur);
        if (ab > SHORT_I) { res.short = true; res.shortAt.push(e.i); }
      } else {
        cur = dv * e.g; ab = Math.abs(cur);
        if (e.k === 'bulb') {
          var ratio = (dv * dv / RB) / P0;
          res.bulbs[e.i] = { ratio: ratio, level: levelOf(ratio) };
        } else if (e.k === 'coil') {
          var s2 = (ab / I1) * (e.p.turns / 50);
          res.coils[e.i] = { clips: ab < 0.05 ? 0 : Math.round(3 * s2), s: s2 };
        }
      }
      if (ab > 0.02) { nodeLive[e.a] = 1; nodeLive[e.b] = 1; res.any = true; }
    });
    for (i = 0; i < w * h; i++) {
      if (cells[i] && cells[i].t === 'wire') {
        var rr = nodeIdx[find(i * 5 + 4)];
        res.live[i] = (rr !== undefined && nodeLive[rr]) ? 1 : 0;
      }
    }
    return res;
  }

  // ---------- 스테이지 해석 ----------
  var FIX = {
    T: { t: 'bulb', o: 0, role: 'target' }, t: { t: 'bulb', o: 1, role: 'target' },
    X: { t: 'bulb', o: 0, role: 'decoy' }, x: { t: 'bulb', o: 1, role: 'decoy' },
    P: { t: 'sw', o: 0, on: false }, p: { t: 'sw', o: 1, on: false },
    Q: { t: 'sw', o: 0, on: true }, q: { t: 'sw', o: 1, on: true },
    W: { t: 'wire' },
    '>': { t: 'bat', o: 0 }, v: { t: 'bat', o: 1 }, '<': { t: 'bat', o: 2 }, '^': { t: 'bat', o: 3 },
    C: { t: 'coil', o: 0, turns: 50, role: 'target' }, c: { t: 'coil', o: 1, turns: 50, role: 'target' },
    E: { t: 'coil', o: 0, turns: 100, role: 'target' }, e: { t: 'coil', o: 1, turns: 100, role: 'target' }
  };
  var PLY = {
    w: { t: 'wire' },
    '>': { t: 'bat', o: 0 }, v: { t: 'bat', o: 1 }, '<': { t: 'bat', o: 2 }, '^': { t: 'bat', o: 3 },
    b: { t: 'bulb', o: 0 }, B: { t: 'bulb', o: 1 },
    o: { t: 'sw', o: 0, on: true }, O: { t: 'sw', o: 1, on: true },
    a: { t: 'sw', o: 0, on: false }, A: { t: 'sw', o: 1, on: false },
    k: { t: 'coil', o: 0, turns: 50 }, j: { t: 'coil', o: 1, turns: 50 },
    K: { t: 'coil', o: 0, turns: 100 }, J: { t: 'coil', o: 1, turns: 100 }
  };
  function copy(o) { return JSON.parse(JSON.stringify(o)); }
  function invKey(p) { return p.t === 'coil' ? 'coil' + p.turns : p.t; }

  function parseRows(rows, w, h, table, fixed) {
    var out = [], x, y;
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) {
      var ch = (rows[y] || '')[x];
      if (!ch || ch === '.' || ch === ' ') continue;
      var pr = table[ch];
      if (pr) { var q = copy(pr); q.x = x; q.y = y; if (fixed) q.fixed = true; out.push(q); }
    }
    return out;
  }

  function buildStage(def, n) {
    var s = copy(def);
    s.n = n;
    if (s.type === 'safety') return s;
    var w = s.F[0].length, h = s.F.length;
    s.w = w; s.h = h;
    s.blocked = [];
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) s.blocked.push(s.F[y][x] === '#' ? 1 : 0);
    s.fixedPieces = parseRows(s.F, w, h, FIX, true);
    s.prePieces = s.P ? parseRows(s.P, w, h, PLY, false) : [];
    s.solPieces = parseRows(s.S, w, h, PLY, false);
    s.targets = s.fixedPieces.filter(function (p) { return p.role === 'target'; });
    s.targets.sort(function (a, b) { return a.y - b.y || a.x - b.x; });
    s.targets.forEach(function (p, k) { p.need = (s.need && s.need[k] != null) ? s.need[k] : 1; });
    s.par = s.solPieces.length + 2;
    return s;
  }

  function initState(s) {
    var cells = new Array(s.w * s.h).fill(null);
    s.fixedPieces.concat(s.prePieces).forEach(function (p) {
      var q = copy(p); cells[p.y * s.w + p.x] = q;
    });
    return { w: s.w, h: s.h, cells: cells };
  }

  function checkGoal(st, res, s) {
    var ok = !res.short, status = [], sum = 0, i;
    s.targets.forEach(function (tp) {
      i = tp.y * st.w + tp.x;
      var met = false;
      if (tp.t === 'bulb') {
        var b = res.bulbs[i]; met = !!b && b.level >= tp.need;
      } else {
        var c = res.coils[i]; met = !!c && c.clips >= tp.need;
      }
      status.push(met); if (!met) ok = false;
    });
    for (i = 0; i < st.cells.length; i++) {
      var p = st.cells[i];
      if (p && p.t === 'bulb' && p.role === 'decoy') {
        var bb = res.bulbs[i]; if (bb && bb.level > 0) ok = false;
      }
      if (p && p.t === 'coil') sum += (res.coils[i] ? res.coils[i].clips : 0);
    }
    if (s.clips && sum < s.clips) ok = false;
    return { ok: ok, status: status, clips: sum };
  }

  // 해답 적용(시험·자동 플레이)
  function applySolution(s) {
    var st = initState(s);
    for (var i = 0; i < st.cells.length; i++) if (st.cells[i] && !st.cells[i].fixed) st.cells[i] = null;
    s.solPieces.forEach(function (p) { st.cells[p.y * s.w + p.x] = copy(p); });
    (s.toggle || []).forEach(function (t) { var c = st.cells[t[1] * s.w + t[0]]; if (c) c.on = !c.on; });
    return st;
  }

  var api = { evaluate: evaluate, buildStage: buildStage, initState: initState, checkGoal: checkGoal,
    applySolution: applySolution, hasTerm: hasTerm, invKey: invKey, levelOf: levelOf, copy: copy,
    DX: DX, DY: DY, P0: P0, I1: I1 };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.CR = Object.assign(root.CR || {}, api);
})(typeof window !== 'undefined' ? window : globalThis);
