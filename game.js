/* 번쩍! 회로 구조대 - 화면·조작·그림 */
(function () {
  'use strict';
  window.onerror = function (m, s, l) { document.title = 'ERR ' + m + ' @' + l; };
  var CR = window.CR, E = CR;
  var STG = CR.RAW.map(function (d, i) { return E.buildStage(d, i + 1); });
  var NS = STG.length;
  var $ = function (id) { return document.getElementById(id); };
  var KEY = 'circuit-rescue:v1';
  var Q = {}; location.search.replace(/^\?/, '').split('&').forEach(function (kv) { if (kv) { var a = kv.split('='); Q[a[0]] = a[1] === undefined ? '1' : a[1]; } });
  var save = (function () { try { var s = JSON.parse(localStorage.getItem(KEY)); if (s && s.stars) return s; } catch (e) {} return { stars: {}, level: 1, sound: true }; })();
  function persist() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} }
  var LVN = ['편하게', '보통', '도전'], LVT = [1.7, 1, 0.75];
  var TAGS = ['직렬', '병렬', '스위치', '밝기', '전자석', '절약', '안전'];

  // ---------- 소리 ----------
  var AC = null;
  function ac() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } if (AC && AC.state === 'suspended') AC.resume(); return AC; }
  function tone(f, d, type, v, f2, delay) {
    if (!save.sound) return; var a = ac(); if (!a) return;
    var t = a.currentTime + (delay || 0), o = a.createOscillator(), g = a.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(v || 0.1, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
    o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + d + 0.03);
  }
  var SFX = {
    place: function () { tone(520, .07, 'triangle', .09, 800); },
    tick: function () { tone(700, .04, 'square', .04); },
    rot: function () { tone(400, .06, 'triangle', .08, 560); },
    sw: function () { tone(220, .05, 'square', .1); tone(330, .05, 'square', .08, 0, .05); },
    on: function () { tone(660, .12, 'sine', .1); tone(990, .18, 'sine', .09, 0, .08); },
    err: function () { tone(200, .15, 'sawtooth', .07, 120); },
    buzz: function () { tone(90, .25, 'sawtooth', .09, 60); tone(1200, .05, 'square', .03); },
    win: function () { [523, 659, 784, 1046].forEach(function (f, i) { tone(f, .2, 'triangle', .12, 0, i * .11); }); },
    fail: function () { tone(400, .3, 'triangle', .1, 160); tone(300, .35, 'triangle', .1, 100, .22); },
    fix: function () { tone(880, .1, 'sine', .1); tone(1320, .14, 'sine', .08, 0, .08); }
  };
  function sfx(n) { try { SFX[n](); } catch (e) {} }

  // ---------- 화면 ----------
  var scr = 'title', cv = $('cv'), cx = cv.getContext('2d'), W = 0, H = 0, DPR = 1;
  function resize() {
    DPR = Math.min(2, window.devicePixelRatio || 1); W = window.innerWidth; H = window.innerHeight;
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR); cx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  window.addEventListener('resize', resize); resize();
  function show(n) {
    scr = n;
    ['title', 'map', 'game'].forEach(function (k) { $(k).classList.toggle('hide', k !== n); });
    $('res').classList.add('hide');
    if (n === 'map') buildMap();
  }
  function toast(msg, ms) { var t = $('toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(function () { t.classList.remove('on'); }, ms || 1800); }
  function totalStars() { var n = 0; for (var k in save.stars) n += save.stars[k]; return n; }
  function stars(i) { return save.stars[i + 1] || 0; }
  function unlocked(i) { return i === 0 || stars(i - 1) > 0 || stars(i) > 0 || Q.all; }

  // 타이틀
  function buildTitle() {
    var row = $('lvRow'); row.innerHTML = '';
    LVN.forEach(function (n, i) {
      var b = document.createElement('button'); b.className = 'chip' + (save.level === i ? ' on' : ''); b.textContent = n;
      b.onclick = function () { save.level = i; persist(); buildTitle(); sfx('tick'); }; row.appendChild(b);
    });
    $('sndT').textContent = save.sound ? '소리 켬' : '소리 끔';
  }
  $('btnStart').onclick = function () { ac(); sfx('on'); show('map'); };
  $('sndT').onclick = function () { save.sound = !save.sound; persist(); buildTitle(); sfx('tick'); };
  $('gSnd').onclick = function () { save.sound = !save.sound; persist(); $('gSnd').style.opacity = save.sound ? 1 : .4; sfx('tick'); };
  $('mapBack').onclick = function () { show('title'); };

  // 지도
  function lerp(a, b, t) { return Math.round(a + (b - a) * t); }
  function buildMap() {
    var tot = totalStars(), p = Math.min(1, tot / (NS * 3));
    $('starTot').textContent = '★ ' + tot;
    var top = [lerp(8, 255, p * .8), lerp(12, 160, p * .8), lerp(44, 120, p * .8)];
    var bot = [lerp(40, 255, p), lerp(42, 214, p), lerp(100, 150, p)];
    $('map').style.background = 'linear-gradient(rgb(' + top + '),rgb(' + bot + '))';
    $('orb').style.background = 'radial-gradient(circle at 35% 35%,rgb(' + [lerp(240, 255, p), lerp(240, 190, p), lerp(255, 70, p)] + '),rgb(' + [lerp(170, 255, p), lerp(180, 130, p), lerp(210, 30, p)] + '))';
    $('orb').style.boxShadow = '0 0 ' + (20 + 60 * p) + 'px rgba(255,' + lerp(240, 190, p) + ',' + lerp(200, 90, p) + ',.8)';
    var bd = $('badges'); bd.innerHTML = '';
    TAGS.forEach(function (t) {
      var got = STG.some(function (s, i) { return stars(i) > 0 && s.tags && s.tags.indexOf(t) >= 0; });
      var e = document.createElement('span'); e.className = 'bdg' + (got ? ' on' : ''); e.textContent = t; bd.appendChild(e);
    });
    var meds = [[24, '동'], [48, '은'], [72, '금']].filter(function (m) { return tot >= m[0]; });
    meds.forEach(function (m) { var e = document.createElement('span'); e.className = 'bdg on'; e.textContent = m[1] + '메달'; bd.appendChild(e); });
    var bands = $('bands'); bands.innerHTML = '';
    var cur = -1; for (var k = 0; k < NS; k++) if (unlocked(k) && stars(k) === 0) { cur = k; break; }
    CR.AREAS.forEach(function (an, a) {
      var band = document.createElement('div'); band.className = 'band';
      var inA = STG.filter(function (s) { return s.area === a; }), got = 0;
      inA.forEach(function (s) { if (stars(s.n - 1) > 0) got++; });
      var h3 = document.createElement('h3'); h3.innerHTML = an + ' <i>' + '●'.repeat(got) + '○'.repeat(inA.length - got) + '</i>'; band.appendChild(h3);
      var nd = document.createElement('div'); nd.className = 'nodes';
      inA.forEach(function (s) {
        var i = s.n - 1, st = stars(i), ok = unlocked(i);
        var b = document.createElement('button'); b.className = 'node a' + a + (st ? ' lit' : '') + (ok ? '' : ' lock') + (i === cur ? ' cur' : '') + (s.type === 'safety' ? ' safe' : '');
        b.innerHTML = '<i class="bd"></i><b>' + s.n + '</b><s>' + (st ? '★'.repeat(st) + '☆'.repeat(3 - st) : '') + '</s>';
        b.onclick = function () { if (ok) { sfx('tick'); startStage(i); } else { sfx('err'); toast('앞 단계를 먼저 밝혀요'); } };
        nd.appendChild(b);
      });
      band.appendChild(nd); bands.appendChild(band);
    });
    if (cur >= 0) { var cn = bands.querySelector('.cur'); if (cn && cn.scrollIntoView) cn.scrollIntoView({ block: 'center' }); }
  }

  // ---------- 게임 상태 ----------
  var G = null, T = 0, last = 0, parts = [], SPD = parseFloat(Q.speed) || 1;
  var TOOLS = [['wire', '전선'], ['bat', '전지'], ['bulb', '전구'], ['sw', '스위치'], ['coil50', '코일 50'], ['coil100', '코일 100']];

  function startStage(i) {
    var s = STG[i]; var lv = save.level;
    G = { i: i, s: s, ended: false, hold: 0, hintT: 0, hintUsed: false, shake: {}, prevLvl: {}, dirty: true, buzzT: 0, t0: T };
    if (s.type === 'safety') {
      G.mode = 'safety'; G.hearts = 3;
      G.items = s.items.map(function (it) { return { k: it.k, x: it.x, y: it.y, haz: !!it.haz, fuse: it.fuse * (lv === 0 ? 1.4 : lv === 2 ? .8 : 1) + 2, max: 0, fixed: false, shk: 0 }; });
      G.items.forEach(function (it) { it.max = it.fuse; });
      G.nHaz = G.items.filter(function (it) { return it.haz; }).length;
      $('tBar').classList.add('hide'); $('cBar').classList.add('hide'); $('cLab').classList.add('hide'); document.querySelectorAll('#bars .lab').forEach(function (e) { e.classList.add('hide'); }); $('hearts').classList.remove('hide'); $('chipClip').classList.add('hide');
      $('tray').classList.add('hide'); $('gHint').classList.add('hide');
    } else {
      G.mode = 'circuit'; G.st = E.initState(s); G.inv = E.copy(s.inv);
      G.timeMax = Math.round(s.time * LVT[lv]); G.time = G.timeMax; G.charge = 100; G.tool = 'wire';
      G.res = E.evaluate(G.st); G.goal = E.checkGoal(G.st, G.res, s);
      $('tBar').classList.remove('hide'); $('cBar').classList.remove('hide'); document.querySelectorAll('#bars .lab').forEach(function (e) { e.classList.remove('hide'); }); $('hearts').classList.add('hide');
      $('tray').classList.remove('hide'); $('gHint').classList.toggle('hide', lv === 2);
      $('chipClip').classList.toggle('hide', !s.clips);
      buildTray();
      if (Q.auto) { G.autoQ = []; G.st.cells.forEach(function (c, ix) { if (c && !c.fixed) { var sp = s.solPieces.filter(function (q) { return q.y * s.w + q.x === ix; })[0]; if (!sp || sp.t !== c.t || sp.o !== c.o) G.autoQ.push({ set: ix, to: sp || null }); } }); G.autoQ = G.autoQ.concat(s.solPieces.filter(function (q) { var c = G.st.cells[q.y * s.w + q.x]; return !c; })); (s.toggle || []).forEach(function (t) { G.autoQ.push({ tg: t }); }); G.autoT = 0.5; }
    }
    $('gName').textContent = s.n + '. ' + s.name; $('gSnd').style.opacity = save.sound ? 1 : .4;
    show('game'); $('res').classList.add('hide');
    if (!Q.auto) toast(goalText(s), 3200);
    if (s.n === 1 && !stars(0)) G.hintT = 1e6;
    if (G.mode === 'safety' && Q.auto) { G.autoT = 1; }
  }

  function goalText(s) {
    if (s.type === 'safety') return '위험하거나 전기를 낭비하는 곳을 눌러요';
    if (s.n === 1) return '전선을 끌어 전지와 전구를 이어요';
    if (s.inv.sw) return '스위치를 넣고, 눌러서 전구를 켜요';
    if (s.prePieces.length) return '고장 난 곳을 찾아 고쳐요';
    if (s.fixedPieces.some(function (p) { return p.role === 'decoy'; })) return '빈 방 불은 끄고, 남은 방 불을 켜요';
    if (s.clips) return '전자석에 클립 ' + s.clips + '개를 붙여요';
    var b = s.targets.filter(function (p) { return p.t === 'bulb'; }), c = s.targets.filter(function (p) { return p.t === 'coil'; });
    if (c.length) return (c.length > 1 ? '전자석마다 ' : '전자석에 ') + '클립 ' + c[0].need + '개를 붙' + (b.length ? '이고 전구를 켜요' : '여요');
    var hi = b.filter(function (p) { return p.need === 3; }).length, n = b.length > 1 ? '전구 ' + b.length + '개를 ' : '전구를 ';
    if (hi === b.length) return n + '아주 밝게 켜요';
    if (hi) return n + '켜요. 점 세 개는 아주 밝게!';
    return b.every(function (p) { return p.need === 1; }) ? n + (b.length > 1 ? '모두 켜요' : '켜요') : n + (b.length > 1 ? '환하게 켜요' : '켜요');
  }

  function buildTray() {
    var tr = $('tray'); tr.innerHTML = ''; G.btn = {};
    function add(key, label, drawer, cnt) {
      var b = document.createElement('button'); b.className = 'tool'; b.setAttribute('aria-label', label);
      var c = document.createElement('canvas'); c.width = 96; c.height = 96; b.appendChild(c);
      var g = c.getContext('2d'); drawer(g);
      if (cnt !== undefined) { var em = document.createElement('em'); em.textContent = cnt; b.appendChild(em); b.em = em; }
      b.onclick = function () { ac(); selectTool(key); };
      tr.appendChild(b); G.btn[key] = b;
    }
    var s = G.s;
    TOOLS.forEach(function (t) {
      var k = t[0]; if (s.inv[k] === undefined) return;
      add(k, t[1], function (g) { toolIcon(g, k); }, G.inv[k]);
    });
    var gp = document.createElement('div'); gp.className = 'gap'; tr.appendChild(gp);
    add('rot', '돌리기', function (g) { toolIcon(g, 'rot'); });
    add('erase', '지우개', function (g) { toolIcon(g, 'erase'); });
    selectTool(s.inv.wire !== undefined ? 'wire' : (TOOLS.filter(function (t) { return s.inv[t[0]] !== undefined; })[0] || ['rot'])[0]);
  }
  function selectTool(k) {
    G.tool = k; sfx('tick');
    for (var n in G.btn) G.btn[n].classList.toggle('sel', n === k);
  }
  function refreshTray() {
    for (var k in G.inv) { var b = G.btn[k]; if (b && b.em) { b.em.textContent = G.inv[k]; b.classList.toggle('zero', G.inv[k] <= 0); } }
  }
  function shakeBtn(k) { var b = G.btn[k]; if (!b) return; b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); }

  function toolIcon(g, k) {
    g.clearRect(0, 0, 96, 96);
    if (k === 'wire') { g.lineCap = 'round'; g.lineWidth = 20; g.strokeStyle = '#6b3d17'; g.beginPath(); g.moveTo(16, 66); g.lineTo(48, 66); g.lineTo(48, 30); g.lineTo(80, 30); g.stroke(); g.lineWidth = 12; g.strokeStyle = '#ee9d55'; g.stroke(); }
    else if (k === 'bat') drawPart(g, { t: 'bat', o: 0 }, 48, 48, 96, {});
    else if (k === 'bulb') drawPart(g, { t: 'bulb', o: 0 }, 48, 48, 96, { level: 2, area: -1 });
    else if (k === 'sw') drawPart(g, { t: 'sw', o: 0, on: true }, 48, 48, 96, {});
    else if (k === 'coil50') { drawPart(g, { t: 'coil', o: 0, turns: 50 }, 48, 48, 96, {}); g.fillStyle = '#fff'; g.font = 'bold 20px sans-serif'; g.textAlign = 'center'; g.fillText('50', 48, 90); }
    else if (k === 'coil100') { drawPart(g, { t: 'coil', o: 0, turns: 100 }, 48, 48, 96, {}); g.fillStyle = '#fff'; g.font = 'bold 20px sans-serif'; g.textAlign = 'center'; g.fillText('100', 48, 90); }
    else if (k === 'rot') { g.strokeStyle = '#8fe3ff'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.arc(48, 50, 24, -0.4, 4.6); g.stroke(); g.fillStyle = '#8fe3ff'; g.beginPath(); g.moveTo(70, 18); g.lineTo(86, 40); g.lineTo(58, 42); g.fill(); }
    else if (k === 'erase') { g.save(); g.translate(48, 50); g.rotate(-0.5); g.fillStyle = '#ff8fb0'; rr(g, -28, -16, 56, 32, 8); g.fill(); g.fillStyle = '#fff'; rr(g, -28, -16, 22, 32, 8); g.fill(); g.restore(); }
  }

  // ---------- 판 배치 ----------
  var L = { ox: 0, oy: 0, cs: 40, bx: 0, by: 0, bw: 0, bh: 0 };
  function layout() {
    var r = $('stagebox').getBoundingClientRect();
    L.bx = r.left; L.by = r.top; L.bw = r.width; L.bh = r.height;
    if (G && G.mode === 'circuit') {
      var w = G.s.w, h = G.s.h, m = 12;
      L.cs = Math.max(20, Math.min((r.width - m * 2) / w, (r.height - m * 2) / h, 112));
      L.ox = r.left + (r.width - L.cs * w) / 2; L.oy = r.top + (r.height - L.cs * h) / 2;
    }
  }
  function cellAt(px, py) {
    var w = G.s.w, h = G.s.h, x = Math.floor((px - L.ox) / L.cs), y = Math.floor((py - L.oy) / L.cs);
    if (x < 0 || y < 0 || x >= w || y >= h) return -1; return y * w + x;
  }
  function used() { var n = 0; G.st.cells.forEach(function (p) { if (p && !p.fixed) n++; }); return n; }

  function connectable(i, d) { // i 칸의 d 방향 이웃이 이어질 수 있는 것?
    var w = G.s.w, x = i % w + E.DX[d], y = Math.floor(i / w) + E.DY[d];
    if (x < 0 || y < 0 || x >= w || y >= G.s.h) return false;
    var q = G.st.cells[y * w + x]; if (!q) return false;
    return q.t === 'wire' || E.hasTerm(q, (d + 2) % 4);
  }
  function autoO(i, bat) {
    var h = (connectable(i, 0) ? 1 : 0) + (connectable(i, 2) ? 1 : 0), v = (connectable(i, 1) ? 1 : 0) + (connectable(i, 3) ? 1 : 0);
    var vert = v > h; return bat ? (vert ? 3 : 0) : (vert ? 1 : 0);
  }
  function mkPiece(tool, i) {
    if (tool === 'wire') return { t: 'wire' };
    if (tool === 'bat') return { t: 'bat', o: autoO(i, true) };
    if (tool === 'bulb') return { t: 'bulb', o: autoO(i) };
    if (tool === 'sw') return { t: 'sw', o: autoO(i), on: false };
    if (tool === 'coil50') return { t: 'coil', o: autoO(i), turns: 50 };
    if (tool === 'coil100') return { t: 'coil', o: autoO(i), turns: 100 };
  }
  function place(i, tool, quiet) {
    if (G.s.blocked[i] || G.st.cells[i]) return false;
    if ((G.inv[tool] || 0) <= 0) { shakeBtn(tool); if (!quiet) sfx('err'); return false; }
    G.inv[tool]--; G.st.cells[i] = mkPiece(tool, i); G.dirty = true; refreshTray(); return true;
  }
  function removeAt(i) {
    var p = G.st.cells[i]; if (!p || p.fixed) return false;
    G.inv[E.invKey(p)] = (G.inv[E.invKey(p)] || 0) + 1; G.st.cells[i] = null; G.dirty = true; refreshTray(); return true;
  }
  function tapCell(i, tool) {
    var p = G.st.cells[i];
    if (p && p.t === 'wire' && !p.fixed && tool !== 'wire' && (G.inv[tool] || 0) > 0) { removeAt(i); if (place(i, tool)) sfx('place'); return; } // 전선 자리에 바로 부품 끼우기
    if (G.s.blocked[i]) { sfx('err'); return; }
    if (!p) { if (tool === 'rot' || tool === 'erase') return; if (place(i, tool)) sfx(tool === 'wire' ? 'tick' : 'place'); return; }
    if (p.fixed) {
      if (p.t === 'sw') { p.on = !p.on; G.dirty = true; sfx('sw'); } else { G.shake[i] = .3; sfx('err'); }
      return;
    }
    if (tool === 'erase') { if (removeAt(i)) sfx('tick'); return; }
    if (tool === 'rot') { rotate(p); G.dirty = true; sfx('rot'); return; }
    if (tool === 'wire' && p.t === 'wire') { if (removeAt(i)) sfx('tick'); return; }
    if (p.t === 'sw') { p.on = !p.on; G.dirty = true; sfx('sw'); } else if (p.t !== 'wire') { rotate(p); G.dirty = true; sfx('rot'); }
  }
  function alignTo(i, d) { // 전선을 잇는 쪽으로 놓인 부품 방향 맞추기(이미 이어진 부품은 그대로)
    var p = G.st.cells[i]; if (!p || p.fixed || p.t === 'wire' || E.hasTerm(p, d)) return;
    for (var k = 0; k < 4; k++) if (E.hasTerm(p, k) && connectable(i, k)) return;
    rotate(p); G.dirty = true;
  }
  function rotate(p) { p.o = p.t === 'bat' ? (p.o + 1) % 4 : (p.o + 1) % 2; }

  // 포인터
  var drag = null;
  function pt(e) { var r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  cv.addEventListener('pointerdown', function (e) {
    if (scr !== 'game' || !G || G.ended) return; ac();
    var q = pt(e); layout();
    if (G.mode === 'safety') { tapSafety(q[0], q[1]); return; }
    var i = cellAt(q[0], q[1]); if (i < 0) return;
    cv.setPointerCapture && cv.setPointerCapture(e.pointerId);
    var tool = G.tool, p = G.st.cells[i];
    if (tool === 'wire') {
      // 빈칸이면 바로 놓고, 전지·전구·전선에서 끌기 시작하면 거기서부터 잇는다. 끌지 않고 떼면 누른 것으로 본다
      drag = { mode: 'add', last: i, tap: !!p };
      if (!p) { if (G.s.blocked[i]) sfx('err'); else if (place(i, 'wire')) sfx('tick'); }
    } else if (tool === 'erase') { drag = { mode: 'era', last: i }; tapCell(i, tool); }
    else tapCell(i, tool);
  });
  cv.addEventListener('pointermove', function (e) {
    if (!drag || !G || G.ended) return; var q = pt(e), i = cellAt(q[0], q[1]); if (i < 0 || i === drag.last) return;
    drag.tap = false;
    var w = G.s.w, x0 = drag.last % w, y0 = Math.floor(drag.last / w), x1 = i % w, y1 = Math.floor(i / w);
    var n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (var k = 1; k <= n; k++) {
      var cxx = Math.round(x0 + (x1 - x0) * k / n), cyy = Math.round(y0 + (y1 - y0) * k / n), j = cyy * w + cxx;
      var p = G.st.cells[j];
      if (drag.mode === 'add') { var pv = drag.at === undefined ? drag.last : drag.at, ds = [1, w, -1, -w].indexOf(j - pv); if (ds >= 0) { alignTo(pv, ds); alignTo(j, (ds + 2) % 4); } drag.at = j; }
      if (drag.mode === 'add' && !p && !G.s.blocked[j]) { if (place(j, 'wire', true)) sfx('tick'); }
      else if (drag.mode === 'era' && p && !p.fixed) { removeAt(j); }
    }
    drag.last = i;
  });
  function endDrag() { drag = null; }
  cv.addEventListener('pointerup', function () { if (drag && drag.tap && G && !G.ended && G.mode === 'circuit') tapCell(drag.last, 'wire'); endDrag(); }); cv.addEventListener('pointercancel', endDrag);
  window.addEventListener('keydown', function (e) {
    if (scr !== 'game' || !G || G.mode !== 'circuit') return;
    var n = parseInt(e.key, 10); var ks = Object.keys(G.btn);
    if (n >= 1 && n <= ks.length) selectTool(ks[n - 1]);
  });

  $('gBack').onclick = function () { show('map'); };
  $('gHint').onclick = function () { if (!G || G.mode !== 'circuit' || G.ended) return; G.hintT = 6; G.hintUsed = true; sfx('on'); };

  // ---------- 판정/진행 ----------
  function update(dt) {
    if (!G || scr !== 'game' || G.ended) return;
    var sdt = dt * SPD;
    if (G.mode === 'circuit') updCircuit(dt, sdt); else updSafety(dt, sdt);
    for (var i = parts.length - 1; i >= 0; i--) { var p = parts[i]; p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.g || 600) * dt; if (p.life <= 0) parts.splice(i, 1); }
    for (var k in G.shake) { G.shake[k] -= dt; if (G.shake[k] <= 0) delete G.shake[k]; }
    if (G.hintT > 0) G.hintT -= dt;
  }
  function updCircuit(dt, sdt) {
    var s = G.s, st = G.st;
    if (G.autoQ && G.autoQ.length) {
      G.autoT -= dt;
      if (G.autoT <= 0) {
        G.autoT = 0.09; var a = G.autoQ.shift();
        if (a.set !== undefined) { var tp = a.to ? E.copy(a.to) : null; if (tp) { delete tp.x; delete tp.y; } st.cells[a.set] = tp; G.dirty = true; sfx('tick'); }
        else if (a.tg) { var c = st.cells[a.tg[1] * s.w + a.tg[0]]; if (c) { c.on = !c.on; G.dirty = true; } }
        else {
          var key = E.invKey(a), idx = a.y * s.w + a.x;
          if ((G.inv[key] || 0) > 0 && !st.cells[idx]) { G.inv[key]--; var pp = E.copy(a); pp.x = pp.y = undefined; delete pp.x; delete pp.y; st.cells[idx] = pp; G.dirty = true; refreshTray(); sfx('tick'); }
        }
      }
    }
    if (G.dirty) {
      G.dirty = false; var old = G.res; G.res = E.evaluate(st); G.goal = E.checkGoal(st, G.res, s);
      for (var bi in G.res.bulbs) { var lv = G.res.bulbs[bi].level, pv = G.prevLvl[bi] || 0; if (lv > pv) { sfx('on'); burst(cellX(bi), cellY(bi), '#fff3a0', 10); } G.prevLvl[bi] = lv; }
      if (G.res.short && !(old && old.short)) { sfx('buzz'); toast('합선! 전지가 빨리 닳아요'); }
    }
    G.time -= sdt;
    var res = G.res;
    if (res.short) {
      G.charge -= 10 * sdt; G.buzzT -= dt;
      res.shortAt.forEach(function (i) { if (Math.random() < dt * 30) burst(cellX(i), cellY(i), '#ffe066', 2, 220); });
      if (G.buzzT <= 0) { sfx('buzz'); G.buzzT = 0.6; }
    } else if (res.any) G.charge -= 0.2 * sdt;
    if (G.goal.ok) { G.hold += dt; if (G.hold > 0.9) return win(); } else G.hold = Math.max(0, G.hold - dt * 2);
    if (G.charge <= 0) return fail('battery');
    if (G.time <= 0) return fail('time');
    // HUD
    $('tBar').firstElementChild.style.width = Math.max(0, G.time / G.timeMax * 100) + '%';
    $('tBar').classList.toggle('low', G.time / G.timeMax < .25);
    $('cBar').firstElementChild.style.width = Math.max(0, G.charge) + '%';
    $('cBar').classList.toggle('low', G.charge < 30);
    if (s.clips) $('chipClip').textContent = '클립 ' + G.goal.clips + ' / ' + s.clips;
  }
  function cellX(i) { return L.ox + (i % G.s.w + .5) * L.cs; }
  function cellY(i) { return L.oy + (Math.floor(i / G.s.w) + .5) * L.cs; }
  function burst(x, y, col, n, sp) {
    for (var k = 0; k < n; k++) { var a = Math.random() * 6.28, v = (sp || 160) * (.4 + Math.random()); parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, life: .5 + Math.random() * .5, col: col, r: 2 + Math.random() * 3 }); }
  }

  function endScreen(good, title, msg, nst) {
    G.ended = true;
    var card = $('resCard'); card.className = good ? '' : 'bad';
    $('resT').textContent = title;
    $('resS').innerHTML = good ? '★'.repeat(nst) + '<span class="off">' + '★'.repeat(3 - nst) + '</span>' : '';
    $('resM').textContent = msg;
    var b = $('resB'); b.innerHTML = '';
    function mk(t, cls, f) { var x = document.createElement('button'); x.className = 'btn ' + (cls || ''); x.textContent = t; x.onclick = f; b.appendChild(x); }
    if (good && G.i < NS - 1) mk('다음 구조!', '', function () { startStage(G.i + 1); });
    mk(good ? '다시 하기' : '다시 도전!', good && G.i < NS - 1 ? 'sub' : '', function () { startStage(G.i); });
    mk('지도', 'sub', function () { show('map'); });
    $('res').classList.remove('hide');
  }
  function win() {
    var nst, tip = '';
    if (G.mode === 'circuit') {
      nst = 1;
      if (!G.hintUsed && used() <= G.s.par) nst++; else tip = G.hintUsed ? '힌트를 안 보면 별 하나 더!' : '부품을 ' + G.s.par + '개까지만 쓰면 별 하나 더!';
      if (G.time / G.timeMax >= .4) nst++; else tip = '더 빨리 이으면 별 하나 더!';
    } else { nst = Math.max(1, G.hearts); if (nst < 3) tip = '하트를 지키면 별을 더 받아요'; }
    save.stars[G.s.n] = Math.max(save.stars[G.s.n] || 0, nst); persist();
    sfx('win'); for (var k = 0; k < 40; k++) burst(L.bx + L.bw / 2, L.by + L.bh / 2, ['#ffd23f', '#7fe0ff', '#ff7ab0', '#9bff7a'][k % 4], 1, 380);
    var msgs = ['마을에 불이 들어왔어요!', '번쩍! 대성공이에요', '멋진 구조대원이에요', '전기가 힘차게 흘러요'];
    endScreen(true, G.mode === 'safety' ? '안전 순찰 끝!' : '불이 켜졌어요!', tip || msgs[(G.s.n + nst) % msgs.length], nst);
  }
  function fail(why) {
    sfx('fail');
    var m = { time: ['앗, 시간이 다 됐어요', '괜찮아요! 다시 이어 봐요'], battery: ['전지가 다 닳았어요', '전지의 두 끝이 바로 이어지면 안 돼요'], hearts: ['아쉬워요!', '위험한 곳을 먼저 찾아봐요'] }[why];
    endScreen(false, m[0], m[1], 0);
  }

  // 안전 순찰
  var MSG = {
    octopus: '문어발 콘센트는 불이 날 수 있어요', frayed: '벗겨진 전선은 만지지 말고 어른께 알려요', wetplug: '젖은 손으로 플러그를 만지면 위험해요',
    emptylamp: '아무도 없으면 불을 꺼요', charger: '안 쓰는 충전기는 뽑아요', tvstandby: '안 보는 TV는 꺼요'
  };
  function itemPos(it) { return [L.bx + it.x * L.bw, L.by + it.y * L.bh]; }
  function itemSize() { return Math.min(L.bw / 5.2, L.bh / 3.6); }
  function tapSafety(px, py) {
    var s = itemSize(), best = null, bd = 1e9;
    G.items.forEach(function (it) { var p = itemPos(it), d = Math.hypot(px - p[0], py - p[1]); if (d < s * 0.95 && d < bd) { bd = d; best = it; } });
    if (!best) return; safetyHit(best);
  }
  function safetyHit(it) {
    var g0 = G;
    if (it.fixed) return;
    if (it.haz) {
      it.fixed = true; sfx('fix'); var p = itemPos(it); burst(p[0], p[1], '#7fffa0', 14); toast(MSG[it.k]);
      if (G.items.every(function (x) { return !x.haz || x.fixed; })) setTimeout(function () { if (G === g0 && scr === 'game' && !G.ended) win(); }, 700);
    } else {
      it.shk = .4; G.hearts--; sfx('err'); toast(it.k === 'fridge' ? '냉장고는 계속 켜 둬야 해요' : '지금 쓰고 있어요'); if (G.hearts <= 0) setTimeout(function () { if (G === g0 && scr === 'game' && !G.ended) fail('hearts'); }, 500);
    }
  }
  function updSafety(dt, sdt) {
    if (G.autoT !== undefined) { G.autoT -= dt; if (G.autoT <= 0) { G.autoT = .6; var t = G.items.filter(function (x) { return x.haz && !x.fixed; })[0]; if (t) safetyHit(t); } }
    G.items.forEach(function (it) {
      if (it.shk > 0) it.shk -= dt;
      if (!it.haz || it.fixed) return;
      it.fuse -= sdt;
      if (it.fuse <= 0) { it.fuse = it.max; G.hearts--; sfx('buzz'); var p = itemPos(it); burst(p[0], p[1], '#ffe066', 20, 260); toast('앗! 불꽃이 튀었어요'); if (G.hearts <= 0) fail('hearts'); }
    });
    var h = ''; for (var k = 0; k < 3; k++) h += k < G.hearts ? '♥' : '♡'; $('hearts').textContent = h;
  }

  // ---------- 그리기 ----------
  function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  var SKY = [['#0a1030', '#2f3a86'], ['#1a1040', '#7a3a70'], ['#0d0a2e', '#4a2090']];
  var STARS = []; for (var si = 0; si < 70; si++) STARS.push([Math.random(), Math.random() * .7, Math.random() * 6.28, .5 + Math.random() * 1.5]);
  var SKYL = []; for (var bi2 = 0; bi2 < 22; bi2++) SKYL.push([bi2 / 22, .08 + Math.random() * .16, .03 + Math.random() * .03, Math.random()]);
  function drawBg(area, prog) {
    var g = cx, sk = SKY[Math.max(0, area)];
    var gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, sk[0]); gr.addColorStop(1, sk[1]); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    STARS.forEach(function (s) { g.globalAlpha = .35 + .35 * Math.sin(T * s[3] + s[2]); g.fillStyle = '#fff'; g.fillRect(s[0] * W, s[1] * H, 2, 2); });
    g.globalAlpha = 1;
    g.fillStyle = '#e9efff'; g.beginPath(); g.arc(W * .88, H * .14, Math.min(W, H) * .045, 0, 6.28); g.fill();
    g.fillStyle = sk[0]; g.beginPath(); g.arc(W * .88 + Math.min(W, H) * .02, H * .14 - Math.min(W, H) * .01, Math.min(W, H) * .04, 0, 6.28); g.fill();
    SKYL.forEach(function (b) {
      var bx = b[0] * W, bh = b[1] * H, bw = b[2] * W + 8, by = H - bh;
      g.fillStyle = 'rgba(8,10,34,.85)'; g.fillRect(bx, by, bw, bh);
      var lit = b[3] < (prog || 0);
      for (var yy = by + 8; yy < H - 8; yy += 16) for (var xx = bx + 5; xx < bx + bw - 6; xx += 11) { if (((xx * 7 + yy * 3) | 0) % 5 < (lit ? 4 : 1)) { g.fillStyle = lit ? '#ffd966' : '#2a3068'; g.fillRect(xx, yy, 5, 7); } }
    });
  }

  function drawPart(g, p, x, y, s, o) {
    o = o || {}; g.save(); g.translate(x, y);
    var lw = s * .13;
    if (p.role && o.area >= 0) drawSkin(g, p, s, o);
    g.rotate((p.t === 'bat' ? p.o : p.o % 2) * Math.PI / 2);
    g.lineCap = 'round';
    // 접점 선(양쪽 끝)
    var live = o.live;
    g.strokeStyle = '#6b3d17'; g.lineWidth = s * .2; g.beginPath(); g.moveTo(-s / 2, 0); g.lineTo(-s * .26, 0); g.moveTo(s * .26, 0); g.lineTo(s / 2, 0); g.stroke();
    g.strokeStyle = live ? '#ffd54a' : '#ee9d55'; g.lineWidth = lw; g.beginPath(); g.moveTo(-s / 2, 0); g.lineTo(-s * .26, 0); g.moveTo(s * .26, 0); g.lineTo(s / 2, 0); g.stroke();
    if (p.t === 'bat') {
      rr(g, -s * .3, -s * .21, s * .6, s * .42, s * .07); g.fillStyle = '#25a85f'; g.fill(); g.lineWidth = s * .03; g.strokeStyle = '#0e5a30'; g.stroke();
      g.fillStyle = '#1b7c45'; g.fillRect(-s * .3, s * .06, s * .6, s * .15);
      rr(g, s * .3, -s * .1, s * .09, s * .2, s * .03); g.fillStyle = '#d9dde8'; g.fill(); g.stroke();
      g.fillStyle = '#d9dde8'; g.fillRect(s * .18, -s * .21, s * .12, s * .42);
      g.strokeStyle = '#fff'; g.lineWidth = s * .055; g.beginPath(); g.moveTo(s * .2, -s * .1); g.lineTo(s * .28, -s * .1); g.moveTo(s * .24, -s * .14); g.lineTo(s * .24, -s * .06); g.stroke();
      g.strokeStyle = '#d9ffe8'; g.beginPath(); g.moveTo(-s * .26, -s * .1); g.lineTo(-s * .18, -s * .1); g.stroke();
      g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(-s * .27, -s * .19, s * .5, s * .05);
    } else if (p.t === 'bulb') {
      g.rotate(-(p.o % 2) * Math.PI / 2);
      var lv = o.level || 0;
      if (lv > 0) { var R = s * (.55 + .28 * lv) * (1 + .03 * Math.sin(T * 9)); var rg = g.createRadialGradient(0, 0, s * .1, 0, 0, R); rg.addColorStop(0, 'rgba(255,240,150,' + (.35 + .2 * lv) + ')'); rg.addColorStop(1, 'rgba(255,200,60,0)'); g.fillStyle = rg; g.beginPath(); g.arc(0, 0, R, 0, 6.28); g.fill(); }
      g.beginPath(); g.arc(0, 0, s * .27, 0, 6.28); g.fillStyle = lv > 0 ? (lv === 1 ? '#ffe9a0' : lv === 2 ? '#fff3b0' : '#ffffff') : '#98a3c4'; g.fill();
      g.lineWidth = s * .03; g.strokeStyle = lv > 0 ? '#fff' : '#5a648c'; g.stroke();
      g.strokeStyle = lv > 0 ? '#ff9a1f' : '#454d76'; g.lineWidth = s * .035; g.beginPath(); g.moveTo(-s * .14, s * .1); g.lineTo(-s * .07, -s * .1); g.lineTo(0, s * .1); g.lineTo(s * .07, -s * .1); g.lineTo(s * .14, s * .1); g.stroke();
      g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.arc(-s * .1, -s * .13, s * .04, 0, 6.28); g.fill();
    } else if (p.t === 'sw') {
      rr(g, -s * .28, -s * .15, s * .56, s * .3, s * .08); g.fillStyle = '#e9e2cf'; g.fill(); g.strokeStyle = '#8a8470'; g.lineWidth = s * .03; g.stroke();
      g.fillStyle = '#555'; g.beginPath(); g.arc(-s * .19, 0, s * .045, 0, 6.28); g.arc(s * .19, 0, s * .045, 0, 6.28); g.fill();
      g.strokeStyle = p.on ? '#25b060' : '#e0534f'; g.lineWidth = s * .075; g.beginPath(); g.moveTo(-s * .19, 0);
      if (p.on) g.lineTo(s * .19, 0); else g.lineTo(s * .13, -s * .26); g.stroke();
    } else if (p.t === 'coil') {
      var cl = o.clips > 0;
      if (cl) { var mg = g.createRadialGradient(0, 0, s * .1, 0, 0, s * .6); mg.addColorStop(0, 'rgba(120,200,255,.6)'); mg.addColorStop(1, 'rgba(120,200,255,0)'); g.fillStyle = mg; g.beginPath(); g.arc(0, 0, s * .6, 0, 6.28); g.fill(); }
      g.fillStyle = '#aab2c8'; rr(g, -s * .3, -s * .06, s * .6, s * .12, s * .05); g.fill();
      var n = p.turns >= 100 ? 7 : 4, st = s * .5 / n;
      for (var k = 0; k < n; k++) { var xx = -s * .25 + st * (k + .5); g.strokeStyle = '#6b3d17'; g.lineWidth = s * .1; g.beginPath(); g.ellipse(xx, 0, s * .05, s * .17, 0, 0, 6.28); g.stroke(); g.strokeStyle = cl ? '#ffb347' : '#dd8a3a'; g.lineWidth = s * .06; g.stroke(); }
    }
    g.restore();
  }
  function drawSkin(g, p, s, o) {
    var tg = p.role === 'target', dim = !tg, area = o.area || 0;
    rr(g, -s * .44, -s * .44, s * .88, s * .88, s * .14); g.fillStyle = dim ? '#3a2430' : '#262f66'; g.fill();
    g.lineWidth = s * .04; g.strokeStyle = dim ? '#9a5060' : (o.met ? '#7fffa0' : '#5a6ad0'); g.stroke();
    if (p.t === 'coil') return;
    g.fillStyle = dim ? '#5a3a44' : (o.level > 0 ? '#ffb347' : '#6a4a6a');
    if (area === 0) { g.beginPath(); g.moveTo(-s * .36, -s * .12); g.lineTo(0, -s * .42); g.lineTo(s * .36, -s * .12); g.closePath(); g.fillStyle = dim ? '#6a3a4a' : '#e0584a'; g.fill(); }
    else if (area === 1) { g.fillStyle = dim ? '#6a3a4a' : '#7fa0d8'; g.beginPath(); g.arc(0, -s * .06, s * .36, Math.PI, 0); g.fill(); }
    else { g.strokeStyle = dim ? '#6a3a4a' : '#ff7ab0'; g.lineWidth = s * .035; g.beginPath(); g.arc(0, 0, s * .4, 0, 6.28); g.stroke(); for (var k = 0; k < 4; k++) { g.beginPath(); g.moveTo(Math.cos(k * .785) * s * .4, Math.sin(k * .785) * s * .4); g.lineTo(-Math.cos(k * .785) * s * .4, -Math.sin(k * .785) * s * .4); g.stroke(); } }
  }

  function drawCircuit() {
    var s = G.s, st = G.st, res = G.res, cs = L.cs, w = s.w, h = s.h, g = cx, i, x, y;
    drawBg(s.area, Math.min(1, totalStars() / (NS * 3)));
    // 판
    rr(g, L.ox - 8, L.oy - 8, cs * w + 16, cs * h + 16, 18); g.fillStyle = 'rgba(10,15,44,.78)'; g.fill();
    g.lineWidth = 3; g.strokeStyle = res.short ? 'rgba(255,90,90,' + (.5 + .5 * Math.sin(T * 14)) + ')' : 'rgba(120,150,255,.5)'; g.stroke();
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) {
      i = y * w + x; var px = L.ox + x * cs, py = L.oy + y * cs;
      rr(g, px + 2, py + 2, cs - 4, cs - 4, cs * .12); g.fillStyle = (x + y) % 2 ? '#222c62' : '#1c2556'; g.fill();
      if (s.blocked[i]) drawBlock(g, px + cs / 2, py + cs / 2, cs, s.blk);
    }
    // 전선
    var DXs = E.DX, DYs = E.DY; g.lineCap = 'round'; g.lineJoin = 'round';
    for (var pass = 0; pass < 3; pass++) {
      g.save();
      for (i = 0; i < w * h; i++) {
        var p = st.cells[i]; if (!p || p.t !== 'wire') continue;
        var live = res.live[i]; if (pass === 2 && !live) continue;
        x = i % w; y = Math.floor(i / w); var cxx = L.ox + (x + .5) * cs, cyy = L.oy + (y + .5) * cs;
        if (pass === 0) { g.lineWidth = cs * .2; g.strokeStyle = '#5a3416'; g.setLineDash([]); }
        else if (pass === 1) { g.lineWidth = cs * .13; g.strokeStyle = live ? '#ffd54a' : '#e69a50'; g.setLineDash([]); }
        else { g.lineWidth = cs * .06; g.strokeStyle = '#fffbe0'; g.setLineDash([cs * .1, cs * .3]); g.lineDashOffset = -T * cs * 1.3; }
        g.beginPath(); g.moveTo(cxx, cyy); g.lineTo(cxx, cyy);
        for (var d = 0; d < 4; d++) if (connectable(i, d)) { g.moveTo(cxx, cyy); g.lineTo(cxx + DXs[d] * cs / 2, cyy + DYs[d] * cs / 2); }
        g.stroke();
      }
      g.restore();
    }
    // 부품
    for (i = 0; i < w * h; i++) {
      var q = st.cells[i]; if (!q || q.t === 'wire') continue;
      x = i % w; y = Math.floor(i / w); var qx = L.ox + (x + .5) * cs, qy = L.oy + (y + .5) * cs;
      var sh = G.shake[i] ? Math.sin(T * 60) * 4 : 0;
      var info = { area: s.area, live: res.any }, bl = res.bulbs[i], cl = res.coils[i];
      if (bl) info.level = bl.level; if (cl) info.clips = cl.clips;
      var ti = s.targets.findIndex(function (tp) { return tp.x === x && tp.y === y; });
      if (ti >= 0) info.met = G.goal.status[ti];
      drawPart(g, q, qx + sh, qy, cs, info);
      if (q.fixed && q.t === 'sw') { g.strokeStyle = '#ffd23f'; g.lineWidth = 2; g.setLineDash([4, 4]); rr(g, qx - cs * .4, qy - cs * .4, cs * .8, cs * .8, cs * .1); g.stroke(); g.setLineDash([]); }
      if (q.role === 'target') {
        if (q.t === 'bulb') for (var k = 0; k < q.need; k++) { g.beginPath(); g.arc(qx + (k - (q.need - 1) / 2) * cs * .16, qy + cs * .33, cs * .055, 0, 6.28); g.fillStyle = info.level > k ? '#ffe066' : 'rgba(255,255,255,.28)'; g.fill(); }
        else { g.fillStyle = info.met ? '#9bff7a' : '#fff'; g.font = 'bold ' + Math.round(cs * .2) + 'px sans-serif'; g.textAlign = 'center'; g.fillText((cl ? cl.clips : 0) + '/' + q.need, qx, qy - cs * .33); }
      } else if (q.role === 'decoy') {
        g.strokeStyle = '#ff6a7a'; g.lineWidth = cs * .05; g.beginPath(); g.moveTo(qx - cs * .3, qy + cs * .3); g.lineTo(qx + cs * .3, qy - cs * .3); g.stroke();
      }
      if (cl && cl.clips > 0) drawClips(g, qx, qy + cs * .5, cs, Math.min(cl.clips, 12));
    }
    // 힌트
    if (G.hintT > 0) {
      g.save(); g.globalAlpha = .45 + .3 * Math.sin(T * 8);
      s.solPieces.forEach(function (sp) {
        var c = st.cells[sp.y * w + sp.x]; if (c && c.t === sp.t) return;
        var hx = L.ox + (sp.x + .5) * cs, hy = L.oy + (sp.y + .5) * cs;
        g.strokeStyle = '#7fe0ff'; g.fillStyle = 'rgba(127,224,255,.3)';
        if (sp.t === 'wire') { g.beginPath(); g.arc(hx, hy, cs * .13, 0, 6.28); g.fill(); }
        else { g.lineWidth = 3; g.setLineDash([6, 4]); rr(g, hx - cs * .38, hy - cs * .38, cs * .76, cs * .76, cs * .1); g.fill(); g.stroke(); g.setLineDash([]); drawPart(g, sp, hx, hy, cs * .8, {}); }
      });
      (s.toggle || []).forEach(function (t) { var hx = L.ox + (t[0] + .5) * cs, hy = L.oy + (t[1] + .5) * cs; g.strokeStyle = '#7fe0ff'; g.lineWidth = 4; g.beginPath(); g.arc(hx, hy, cs * .5, 0, 6.28); g.stroke(); });
      g.restore();
    }
    drawParts();
  }
  function drawClips(g, x, y, cs, n) {
    g.strokeStyle = '#c9d0e4'; g.lineWidth = Math.max(1.5, cs * .03);
    for (var k = 0; k < n; k++) { var cxk = x + ((k % 6) - 2.5) * cs * .13, cyk = y - Math.floor(k / 6) * cs * .13 - cs * .05 + Math.sin(T * 3 + k) * 1.2; g.beginPath(); rr(g, cxk - cs * .04, cyk - cs * .06, cs * .08, cs * .12, cs * .04); g.stroke(); }
  }
  function drawBlock(g, x, y, cs, kind) {
    if (kind === 'lake') {
      rr(g, x - cs * .46, y - cs * .46, cs * .92, cs * .92, cs * .2); g.fillStyle = '#2a7fd0'; g.fill();
      g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = cs * .04; for (var k = -1; k <= 1; k++) { g.beginPath(); g.moveTo(x - cs * .3, y + k * cs * .22); g.quadraticCurveTo(x - cs * .15, y + k * cs * .22 - cs * .08, x, y + k * cs * .22); g.quadraticCurveTo(x + cs * .15, y + k * cs * .22 + cs * .08, x + cs * .3, y + k * cs * .22); g.stroke(); }
    } else {
      g.fillStyle = '#6b4423'; g.fillRect(x - cs * .05, y + cs * .05, cs * .1, cs * .32);
      g.fillStyle = '#2f9a4f'; g.beginPath(); g.arc(x, y - cs * .08, cs * .28, 0, 6.28); g.arc(x - cs * .17, y + cs * .08, cs * .2, 0, 6.28); g.arc(x + cs * .17, y + cs * .08, cs * .2, 0, 6.28); g.fill();
    }
  }
  function drawParts() {
    var g = cx; parts.forEach(function (p) { g.globalAlpha = Math.max(0, Math.min(1, p.life * 2)); g.fillStyle = p.col; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 6.28); g.fill(); }); g.globalAlpha = 1;
  }

  // ----- 안전 장면 -----
  var SCENE = { room: ['#3b4a8c', '#5a4a3a', '#243060'], shop: ['#2b6f7a', '#4a4a56', '#1a4650'], park: ['#2a3f66', '#2f5a3a', '#14233f'] };
  function drawSafety() {
    var g = cx, sc = SCENE[G.s.scene];
    drawBg(G.s.area, 0);
    rr(g, L.bx + 6, L.by + 6, L.bw - 12, L.bh - 12, 20); g.save(); g.clip();
    g.fillStyle = sc[0]; g.fillRect(L.bx, L.by, L.bw, L.bh);
    g.fillStyle = sc[1]; g.fillRect(L.bx, L.by + L.bh * .52, L.bw, L.bh * .5);
    g.fillStyle = 'rgba(255,255,255,.08)'; for (var k = 0; k < 9; k++) g.fillRect(L.bx + k * L.bw / 8, L.by + L.bh * .52, 3, L.bh);
    g.fillStyle = sc[2]; rr(g, L.bx + L.bw * .34, L.by + L.bh * .06, L.bw * .32, L.bh * .24, 10); g.fill(); g.fillStyle = '#9ec6ff'; g.fillRect(L.bx + L.bw * .35, L.by + L.bh * .075, L.bw * .30, L.bh * .21);
    g.fillStyle = '#0d1744'; g.fillRect(L.bx + L.bw * .35, L.by + L.bh * .075, L.bw * .30, L.bh * .21); g.fillStyle = '#fff'; g.fillRect(L.bx + L.bw * .4, L.by + L.bh * .12, 3, 3); g.fillRect(L.bx + L.bw * .55, L.by + L.bh * .17, 3, 3);
    g.restore(); g.lineWidth = 3; g.strokeStyle = 'rgba(160,190,255,.5)'; rr(g, L.bx + 6, L.by + 6, L.bw - 12, L.bh - 12, 20); g.stroke();
    var s = itemSize();
    G.items.forEach(function (it) {
      var p = itemPos(it), x = p[0] + (it.shk > 0 ? Math.sin(T * 60) * 5 : 0), y = p[1];
      drawItem(g, it.k, x, y, s, it.fixed);
      if (it.haz && !it.fixed && it.fuse / it.max < .35) {
        var f = Math.max(0, it.fuse / it.max / .35); g.lineWidth = 6; g.strokeStyle = 'rgba(0,0,0,.5)'; g.beginPath(); g.arc(x, y, s * .8, 0, 6.28); g.stroke();
        g.strokeStyle = f > .5 ? '#7fff9a' : f > .25 ? '#ffd23f' : '#ff5a5a'; if (f < .25) g.globalAlpha = .5 + .5 * Math.sin(T * 16);
        g.beginPath(); g.arc(x, y, s * .8, -Math.PI / 2, -Math.PI / 2 + 6.283 * f); g.stroke(); g.globalAlpha = 1;
      }
      if (it.fixed && it.haz) { g.fillStyle = '#7fff9a'; g.font = 'bold ' + Math.round(s * .5) + 'px sans-serif'; g.textAlign = 'center'; g.fillText('✓', x + s * .55, y - s * .4); }
    });
    drawParts();
  }
  function drawItem(g, k, x, y, s, f) {
    g.save(); g.translate(x, y); g.lineCap = 'round'; g.lineJoin = 'round';
    var u = s / 2;
    if (k === 'octopus') {
      rr(g, -u * 1.5, u * .15, u * 3, u * .55, u * .15); g.fillStyle = '#eef0f6'; g.fill(); g.fillStyle = '#8a90a8'; for (var a = 0; a < 5; a++) g.fillRect(-u * 1.2 + a * u * .6, u * .32, u * .35, u * .1);
      var cols = ['#ff5a5a', '#ffd23f', '#4cc3ff', '#7fff9a', '#ff7ab0'], n = f ? 1 : 5;
      for (var j = 0; j < n; j++) { var ox = f ? 0 : (j - 2) * u * .6; g.strokeStyle = cols[j]; g.lineWidth = u * .16; g.beginPath(); g.moveTo(ox, u * .15); g.quadraticCurveTo(ox * 1.5, -u * .6, ox * 1.8 + (f ? 0 : (j - 2) * u * .2), -u * 1.1); g.stroke(); g.fillStyle = '#ddd'; g.fillRect(ox - u * .1, u * .05, u * .2, u * .14); }
      if (!f) { g.fillStyle = 'rgba(255,120,40,' + (.5 + .4 * Math.sin(T * 10)) + ')'; g.beginPath(); g.arc(0, u * .4, u * .3, 0, 6.28); g.fill(); }
    } else if (k === 'frayed') {
      g.strokeStyle = '#2a2a33'; g.lineWidth = u * .28; g.beginPath(); g.moveTo(-u * 1.5, u * .5); g.bezierCurveTo(-u * .8, -u * .6, u * .8, u * 1.1, u * 1.5, u * .1); g.stroke();
      if (f) { g.strokeStyle = '#3a7cff'; g.lineWidth = u * .34; g.beginPath(); g.moveTo(-u * .3, u * .25); g.lineTo(u * .3, u * .25); g.stroke(); }
      else { g.strokeStyle = '#ff9a3a'; g.lineWidth = u * .07; for (var c = 0; c < 4; c++) { g.beginPath(); g.moveTo(-u * .1 + c * u * .1, u * .25); g.lineTo(-u * .25 + c * u * .17, -u * .2 + Math.sin(T * 12 + c) * u * .08); g.stroke(); } g.strokeStyle = '#ffe066'; g.lineWidth = u * .06; g.beginPath(); g.moveTo(0, -u * .25); g.lineTo(u * .15, -u * .5); g.lineTo(-u * .05, -u * .6); g.lineTo(u * .1, -u * .95); g.stroke(); }
    } else if (k === 'wetplug') {
      rr(g, -u * .5, -u * .6, u, u * 1.2, u * .15); g.fillStyle = '#eef0f6'; g.fill(); g.fillStyle = '#6a7090'; g.fillRect(-u * .22, -u * .25, u * .12, u * .3); g.fillRect(u * .1, -u * .25, u * .12, u * .3);
      if (!f) { g.fillStyle = '#333'; rr(g, -u * .26, -u * .05, u * .52, u * .55, u * .1); g.fill(); g.fillStyle = '#f5c9a0'; g.beginPath(); g.ellipse(-u * 1.0, u * .1, u * .55, u * .4, -0.3, 0, 6.28); g.fill(); g.fillStyle = '#4cc3ff'; for (var d2 = 0; d2 < 3; d2++) { g.beginPath(); g.ellipse(-u * 1.1 + d2 * u * .3, u * .6 + ((T * 40 + d2 * 17) % 24), u * .08, u * .13, 0, 0, 6.28); g.fill(); } }
      else { g.fillStyle = '#f5c9a0'; g.globalAlpha = .5; g.beginPath(); g.ellipse(-u * 1.0, u * .1, u * .5, u * .36, -0.3, 0, 6.28); g.fill(); g.globalAlpha = 1; }
    } else if (k === 'emptylamp' || k === 'readlamp') {
      var on = !(f && k === 'emptylamp');
      if (on) { var rg = g.createRadialGradient(0, -u * .6, 2, 0, -u * .6, u * 1.6); rg.addColorStop(0, 'rgba(255,230,120,.7)'); rg.addColorStop(1, 'rgba(255,230,120,0)'); g.fillStyle = rg; g.beginPath(); g.arc(0, -u * .6, u * 1.6, 0, 6.28); g.fill(); }
      g.fillStyle = '#6a5a4a'; g.fillRect(-u * .4, u * .75, u * .8, u * .16); g.fillRect(-u * .06, -u * .2, u * .12, u * 1);
      g.fillStyle = on ? '#ffd966' : '#8a8a98'; g.beginPath(); g.moveTo(-u * .6, -u * .15); g.lineTo(-u * .35, -u * .95); g.lineTo(u * .35, -u * .95); g.lineTo(u * .6, -u * .15); g.closePath(); g.fill();
      if (k === 'readlamp') { g.fillStyle = '#f5c9a0'; g.beginPath(); g.arc(u * 1.05, u * .15, u * .26, 0, 6.28); g.fill(); g.fillStyle = '#e0584a'; rr(g, u * .8, u * .4, u * .5, u * .5, u * .1); g.fill(); g.fillStyle = '#fff'; g.fillRect(u * .75, u * .55, u * .35, u * .25); }
    } else if (k === 'charger') {
      rr(g, -u * .9, -u * .7, u * 1.8, u * 1.4, u * .18); g.fillStyle = '#e8eaf2'; g.fill(); g.fillStyle = '#6a7090'; g.fillRect(-u * .2, -u * .3, u * .12, u * .22); g.fillRect(u * .1, -u * .3, u * .12, u * .22);
      if (!f) { g.fillStyle = '#fff'; rr(g, -u * .35, u * .0, u * .7, u * .5, u * .1); g.fill(); g.strokeStyle = '#2a2a33'; g.lineWidth = u * .12; g.beginPath(); g.moveTo(0, u * .5); g.lineTo(0, u * .95); g.stroke(); g.fillStyle = '#4cff7a'; g.beginPath(); g.arc(u * .5, u * .22, u * .08 + Math.sin(T * 6) * u * .02, 0, 6.28); g.fill(); }
      else { g.fillStyle = '#fff'; g.globalAlpha = .5; rr(g, -u * .35, u * .85, u * .7, u * .4, u * .1); g.fill(); g.globalAlpha = 1; }
    } else if (k === 'tvstandby' || k === 'tvwatch') {
      rr(g, -u * 1.2, -u * .8, u * 2.4, u * 1.5, u * .15); g.fillStyle = '#1a1a22'; g.fill();
      if (f) { g.fillStyle = '#05050a'; } else { var gg = g.createLinearGradient(-u, -u * .6, u, u * .5); gg.addColorStop(0, '#7fd0ff'); gg.addColorStop(.5, '#ff7ab0'); gg.addColorStop(1, '#ffd23f'); g.fillStyle = gg; }
      g.fillRect(-u * 1.05, -u * .65, u * 2.1, u * 1.2);
      g.fillStyle = '#333'; g.fillRect(-u * .5, u * .7, u, u * .15);
      if (k === 'tvwatch') { g.fillStyle = '#f5c9a0'; g.beginPath(); g.arc(-u * .6, u * .5, u * .2, 0, 6.28); g.fill(); g.fillStyle = '#3a7cff'; rr(g, -u * .85, u * .68, u * .5, u * .5, u * .1); g.fill(); }
    } else if (k === 'fridge') {
      rr(g, -u * .65, -u * 1.1, u * 1.3, u * 2.2, u * .15); g.fillStyle = '#cfe6ff'; g.fill(); g.strokeStyle = '#7a9cc8'; g.lineWidth = u * .06; g.stroke();
      g.beginPath(); g.moveTo(-u * .65, -u * .2); g.lineTo(u * .65, -u * .2); g.stroke(); g.fillStyle = '#7a9cc8'; g.fillRect(u * .35, -u * .8, u * .1, u * .4); g.fillRect(u * .35, -u * .05, u * .1, u * .5);
    }
    g.restore();
  }

  // ---------- 메인 루프 ----------
  var titleP = 0;
  function step(ts) {
    var dt = Math.min(.05, (ts - last) / 1000 || 0); last = ts; T += dt;
    if (scr === 'game' && G) { layout(); update(dt); }
  }
  function render() {
    cx.setTransform(DPR, 0, 0, DPR, 0, 0);
    if (scr === 'game' && G) {
      layout();
      if (G.mode === 'circuit') drawCircuit(); else drawSafety();
    } else {
      drawBg(Math.floor(T / 6) % 3, titleP || Math.min(1, totalStars() / (NS * 3)));
      if (scr === 'title') drawTitleBulbs();
    }
  }
  var TESTLOOP = !!(Q.auto || Q.speed || Q.step);
  function frame(ts) { if (!TESTLOOP) step(ts); render(); requestAnimationFrame(frame); }
  function tickTest() { step(performance.now()); setTimeout(tickTest, 33); }
  function sched() { if (TESTLOOP) tickTest(); requestAnimationFrame(frame); }
  function drawTitleBulbs() {
    var g = cx;
    for (var k = 0; k < 7; k++) {
      var x = W * (k + .5) / 7, y = H * .93 - 20, ph = Math.sin(T * 2 + k * 1.3);
      if (ph > -.2) { var rg = g.createRadialGradient(x, y, 2, x, y, 40); rg.addColorStop(0, 'rgba(255,230,120,.9)'); rg.addColorStop(1, 'rgba(255,230,120,0)'); g.fillStyle = rg; g.beginPath(); g.arc(x, y, 40, 0, 6.28); g.fill(); }
    }
  }

  // ---------- 시작 ----------
  buildTitle();
  var qs = parseInt(Q.stage, 10);
  if (Q.level !== undefined) { save.level = parseInt(Q.level, 10) || 0; }
  if (qs >= 1 && qs <= NS) { startStage(qs - 1); }
  else if (Q.map) show('map');
  sched();
  window.CRG = { start: startStage, get G() { return G; } };
})();
