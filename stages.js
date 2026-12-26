/* 스테이지 데이터. F=고정 판, P=처음부터 놓인 부품, S=해답(시험용), need=목표(전구 밝기 1~3 / 코일 클립 수) */
(function (root) {
  'use strict';
  var A = ['집 마을', '가로등 거리', '놀이공원'];
  var S = [];
  function c(o) { S.push(o); }

  // ===== 1구역: 집 마을 =====
  c({ name: '첫 불빛', area: 0, time: 80, tags: [], F: ['.....', '^...t', '.....'], S: ['wwwww', '.....', 'wwwww'], inv: { wire: 12 } });
  c({ name: '전지 넣기', area: 0, time: 80, tags: [], F: ['.....', '....t', '.....'], S: ['wwwww', '^....', 'wwwww'], inv: { bat: 1, wire: 12 } });
  c({ name: '딸깍 스위치', area: 0, time: 80, tags: ['스위치'], F: ['.......', '^.....t', '.......'], S: ['wwwowww', '.......', 'wwwwwww'], inv: { sw: 1, wire: 13 } });
  c({ name: '반짝 두 배', area: 0, time: 90, tags: ['직렬'], need: [3], F: ['.......', '......t', '.......'], S: ['wwwwwww', '^......', 'www<www'], inv: { bat: 2, wire: 16 } });
  c({ name: '두 집 한 줄', area: 0, time: 90, tags: ['직렬'], need: [1, 1], F: ['..T.T..', '^......', '.......'], S: ['ww.w.ww', '......w', 'wwwwwww'], inv: { wire: 18 } });
  c({ name: '두 집 환하게', area: 0, time: 100, tags: ['직렬', '밝기'], need: [2, 2], F: ['..T.T..', '.......', '.......'], S: ['ww.w.ww', '^.....w', 'www<www'], inv: { bat: 2, wire: 18 } });
  c({ name: '두 갈래 길', area: 0, time: 100, tags: ['병렬'], need: [2, 2], F: ['.......', '...t.t.', '.......'], S: ['wwwwww.', '^......', 'wwwwww.'], inv: { bat: 1, wire: 16 } });
  c({ name: '빈 방 끄기', area: 0, time: 80, tags: ['절약'], need: [2],
    F: ['WWWWWW.', 'W....q.', '^.t..x.', 'W....W.', 'WWWWWW.'], S: ['.......', '..w....', '.......', '..w....', '.......'],
    toggle: [[5, 1]], inv: { wire: 3 } });
  c({ type: 'safety', name: '안전 순찰', area: 0, scene: 'room', tags: ['안전'], items: [
    { k: 'octopus', x: .26, y: .76, haz: 1, fuse: 17 }, { k: 'emptylamp', x: .82, y: .36, haz: 1, fuse: 14 },
    { k: 'charger', x: .7, y: .76, haz: 1, fuse: 12 }, { k: 'fridge', x: .12, y: .3 }, { k: 'readlamp', x: .42, y: .34 } ] });

  // ===== 2구역: 가로등 거리 =====
  c({ name: '가로등 삼형제', area: 1, time: 100, tags: ['병렬'], need: [2, 2, 2], F: ['.........', '...t.t.t.', '.........'], S: ['wwwwwwww.', '^........', 'wwwwwwww.'], inv: { bat: 1, wire: 18 } });
  c({ name: '줄줄이 희미', area: 1, time: 100, tags: ['직렬'], need: [1, 1, 1], F: ['..T.T.T..', '^........', '.........'], S: ['ww.w.w.ww', '........w', 'wwwwwwwww'], inv: { wire: 22 } });
  c({ name: '전지 세 개', area: 1, time: 110, tags: ['직렬', '밝기'], need: [2, 2, 2], F: ['..T.T.T..', '^........', '.........'], S: ['ww.w.w.ww', '........w', 'www<w<www'], inv: { bat: 2, wire: 22 } });
  c({ name: '눈부신 가로등', area: 1, time: 100, tags: ['직렬', '밝기'], need: [3, 3], F: ['..T.T..', '^......', '.......'], S: ['ww.w.ww', '......w', 'ww<w<ww'], inv: { bat: 2, wire: 18 } });
  c({ name: '호수 건너기', area: 1, time: 130, tags: [], blk: 'lake', need: [2],
    F: ['.........', '...#.....', '^.......t', '.....#...', '.........'],
    S: ['..www....', 'www.wwwww', '.........', 'wwwww.www', '....www..'], inv: { wire: 24 } });
  c({ name: '합선 고치기', area: 1, time: 45, tags: [], need: [2],
    F: ['.......', '^.....t', '.......'], P: ['wwwwwww', '...w...', 'wwwwwww'], S: ['wwwwwww', '.......', 'wwwwwww'], inv: { wire: 2 } });
  c({ name: '거꾸로 전지', area: 1, time: 50, tags: ['직렬'], need: [3],
    F: ['.......', '^.....t', '.......'], P: ['wwwwwww', '.......', 'ww>wwww'], S: ['wwwwwww', '.......', 'ww<wwww'], inv: { wire: 2 } });
  c({ name: '가로등 두 줄', area: 1, time: 100, tags: ['직렬', '병렬'], need: [1, 1, 2],
    F: ['.....T.T.', '^..t.....', '.........'], S: ['wwwww.w.w', '........w', 'wwwwwwwww'], inv: { wire: 22 } });
  c({ type: 'safety', name: '안전 순찰', area: 1, scene: 'shop', tags: ['안전'], items: [
    { k: 'wetplug', x: .2, y: .66, haz: 1, fuse: 14 }, { k: 'frayed', x: .8, y: .66, haz: 1, fuse: 12 },
    { k: 'tvstandby', x: .5, y: .34, haz: 1, fuse: 10 }, { k: 'octopus', x: .5, y: .8, haz: 1, fuse: 9 },
    { k: 'fridge', x: .1, y: .3 }, { k: 'tvwatch', x: .86, y: .3 } ] });

  // ===== 3구역: 놀이공원 =====
  c({ name: '번쩍 전자석', area: 2, time: 90, tags: ['전자석'], need: [3], F: ['...C...', '^......', '.......'], S: ['www.www', '......w', 'wwwwwww'], inv: { wire: 16 } });
  c({ name: '전지 더하기', area: 2, time: 100, tags: ['전자석', '직렬'], need: [6], F: ['...C...', '^......', '.......'], S: ['www.www', '......w', 'ww<wwww'], inv: { bat: 1, wire: 16 } });
  c({ name: '코일 고르기', area: 2, time: 100, tags: ['전자석'], clips: 6, F: ['.......', '^......', '.......'], S: ['wwwKwww', '......w', 'wwwwwww'], inv: { coil50: 1, coil100: 1, wire: 16 } });
  c({ name: '쌍둥이 자석', area: 2, time: 100, tags: ['전자석', '병렬'], need: [3, 3], F: ['.......', '...c.c.', '.......'], S: ['wwwwww.', '^......', 'wwwwww.'], inv: { bat: 1, wire: 16 } });
  c({ name: '크레인 출동', area: 2, time: 110, tags: ['전자석', '직렬'], need: [12], F: ['...E...', '^......', '.......'], S: ['www.www', '......w', 'ww<wwww'], inv: { bat: 1, wire: 16 } });
  c({ name: '자석과 전구', area: 2, time: 110, tags: ['전자석', '병렬'], need: [3, 2], F: ['.........', '^..c..t..', '.........'], S: ['wwwwwww..', '.........', 'wwwwwww..'], inv: { wire: 18 } });
  c({ name: '숲속 불빛', area: 2, time: 120, tags: ['병렬'], blk: 'tree', need: [2, 2, 2],
    F: ['.........', '....#....', '^..t.t.t.', '......#..', '.........'],
    S: ['...www...', 'wwww.www.', '.........', 'wwwwww.w.', '.....www.'], inv: { wire: 21 } });
  c({ name: '연쇄 고장', area: 2, time: 70, tags: ['직렬'], need: [3],
    F: ['.......', '^.....t', '.......'], P: ['www.www', '....w..', 'ww>wwww'], S: ['wwwwwww', '.......', 'ww<wwww'], inv: { wire: 2 } });
  c({ name: '대관람차', area: 2, time: 130, tags: ['직렬', '병렬', '밝기'], need: [2, 2, 3],
    F: ['.....T.T.', '^..t.....', '.........'], S: ['wwwww.w.w', '........w', 'ww<wwwwww'], inv: { bat: 1, wire: 18 } });
  c({ type: 'safety', name: '안전 순찰', area: 2, scene: 'park', tags: ['안전', '절약'], items: [
    { k: 'frayed', x: .17, y: .62, haz: 1, fuse: 15 }, { k: 'wetplug', x: .52, y: .57, haz: 1, fuse: 13 },
    { k: 'charger', x: .84, y: .64, haz: 1, fuse: 11 }, { k: 'emptylamp', x: .31, y: .27, haz: 1, fuse: 10 },
    { k: 'octopus', x: .48, y: .86, haz: 1, fuse: 9 }, { k: 'fridge', x: .1, y: .25 },
    { k: 'tvwatch', x: .56, y: .25 }, { k: 'readlamp', x: .82, y: .27 } ] });

  var api = { RAW: S, AREAS: A };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.CR = Object.assign(root.CR || {}, { RAW: S, AREAS: A });
})(typeof window !== 'undefined' ? window : globalThis);
