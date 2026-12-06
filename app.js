'use strict';
/* ============================================================================
   🏐 배구선수 키우기 — career simulation
   ========================================================================== */

/* ---------------------------------- utils --------------------------------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.prototype.slice.call(r.querySelectorAll(s));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const sleep = ms => new Promise(r => setTimeout(r, ms));
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---------------------------------- data ---------------------------------- */
const STATS = [
  { k: 'spike', n: '스파이크' },
  { k: 'serve', n: '서브' },
  { k: 'receive', n: '리시브' },
  { k: 'block', n: '블로킹' },
  { k: 'stamina', n: '체력' },
  { k: 'mental', n: '멘탈' }
];

const POS = {
  OH: {
    code: 'OH', name: '아웃사이드 히터', tag: '주포 · 리시브 겸업', note: '공수 양면을 책임지는 코트의 일꾼',
    base: { spike: 46, serve: 38, receive: 41, block: 31, stamina: 42, mental: 38 },
    w: { spike: .34, serve: .12, receive: .22, block: .10, stamina: .10, mental: .12 },
    keys: ['spike', 'receive']
  },
  OP: {
    code: 'OP', name: '아포짓', tag: '라이트 공격수', note: '오른쪽에서 결정타를 때리는 해결사',
    base: { spike: 50, serve: 40, receive: 27, block: 35, stamina: 40, mental: 36 },
    w: { spike: .42, serve: .16, receive: .06, block: .12, stamina: .12, mental: .12 },
    keys: ['spike', 'serve']
  },
  MB: {
    code: 'MB', name: '미들블로커', tag: '속공 · 블로킹', note: '네트 앞을 지키는 벽',
    base: { spike: 38, serve: 30, receive: 25, block: 50, stamina: 45, mental: 33 },
    w: { spike: .20, serve: .08, receive: .06, block: .40, stamina: .14, mental: .12 },
    keys: ['block', 'spike']
  },
  S: {
    code: 'S', name: '세터', tag: '경기 조율', note: '모든 공격의 시작점, 팀의 두뇌',
    base: { spike: 25, serve: 43, receive: 33, block: 28, stamina: 38, mental: 49 },
    w: { spike: .06, serve: .20, receive: .16, block: .08, stamina: .14, mental: .36 },
    keys: ['mental', 'serve']
  },
  L: {
    code: 'L', name: '리베로', tag: '수비 전문', note: '바닥을 지키는 마지막 방패',
    base: { spike: 18, serve: 27, receive: 52, block: 16, stamina: 47, mental: 43 },
    w: { spike: .04, serve: .08, receive: .48, block: .04, stamina: .20, mental: .16 },
    keys: ['receive', 'stamina']
  }
};
const POS_ORDER = ['OH', 'OP', 'MB', 'S', 'L'];

/* 고교 배구 명문 (남자부) */
const HS_TEAMS = [
  { name: '수성고 배구부', short: '수성고', rating: 58, region: '대구' },
  { name: '제천산업고 배구부', short: '제천산업고', rating: 57, region: '충북' },
  { name: '인하사대부고 배구부', short: '인하사대부고', rating: 55, region: '인천' },
  { name: '남성고 배구부', short: '남성고', rating: 54, region: '경기' },
  { name: '송산고 배구부', short: '송산고', rating: 53, region: '경기' },
  { name: '진주동명고 배구부', short: '진주동명고', rating: 52, region: '경남' },
  { name: '영생고 배구부', short: '영생고', rating: 51, region: '경기' },
  { name: '옥천고 배구부', short: '옥천고', rating: 50, region: '충북' }
];
const HS_LEAGUE = '고교 배구';

/* 대학 배구 U-리그 */
const COLLEGE_TEAMS = [
  { name: '인하대 배구부', short: '인하대', rating: 68, tag: 'U-리그 최강' },
  { name: '성균관대 배구부', short: '성균관대', rating: 67, tag: '전통의 명문' },
  { name: '경기대 배구부', short: '경기대', rating: 66, tag: '조직력 강점' },
  { name: '한양대 배구부', short: '한양대', rating: 65, tag: '높이의 팀' },
  { name: '경희대 배구부', short: '경희대', rating: 64, tag: '배구 명가' },
  { name: '중부대 배구부', short: '중부대', rating: 63, tag: '수비 중심' },
  { name: '홍익대 배구부', short: '홍익대', rating: 62, tag: '기복 없는 팀' },
  { name: '조선대 배구부', short: '조선대', rating: 61, tag: '반란의 후보' }
];
const COLLEGE_LEAGUE = '대학 배구 U-리그';

/* V-리그 남자부 7개 구단 */
const PRO_TEAMS = [
  { name: '대한항공 점보스', short: '대한항공', rating: 78 },
  { name: '현대캐피탈 스카이워커스', short: '현대캐피탈', rating: 77 },
  { name: '우리카드 우리WON', short: '우리카드', rating: 74 },
  { name: 'OK저축은행 읏맨', short: 'OK저축은행', rating: 73 },
  { name: 'KB손해보험 스타즈', short: 'KB손보', rating: 72 },
  { name: '삼성화재 블루팡스', short: '삼성화재', rating: 71 },
  { name: '한국전력 빅스톰', short: '한국전력', rating: 70 }
];

/* 한국 실업배구 남자부 1부 5개 팀 (한국실업배구연맹) — V-리그와 완전히 별개 무대 */
const SEMI_TEAMS = [
  { name: '국군체육부대(상무)', short: '상무', rating: 66, region: '문경' },
  { name: '화성시청 배구단', short: '화성시청', rating: 65, region: '화성' },
  { name: '부산시체육회 배구단', short: '부산시체육회', rating: 62, region: '부산' },
  { name: '영천시체육회 배구단', short: '영천시체육회', rating: 61, region: '영천' },
  { name: '현대제철 배구단', short: '현대제철', rating: 60, region: '인천' }
];
const SEMI_LEAGUE = '실업 배구';
const OLD_SEMI_TEAM = '충무 실업단';

function semiTeamObj(t) {
  return { name: t.name, short: t.short, rating: t.rating, country: 'KR', leagueKey: 'KR', league: SEMI_LEAGUE };
}
function semiTeamFor(seed) {
  // 미지명 선수가 입단할 실업팀 — 이름이 같으면 항상 같은 팀이 나오도록
  const s = String(seed || '') + '|semi';
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 100000;
  const pool = SEMI_TEAMS.filter(t => t.rating <= 62);
  return pool[h % pool.length];
}

function hsTeamByShort(short) {
  const t = HS_TEAMS.find(x => x.short === short) || HS_TEAMS[0];
  return { name: t.name, short: t.short, rating: t.rating, country: 'KR', leagueKey: 'HS', league: HS_LEAGUE };
}

const LEAGUES = {
  JPN: {
    key: 'JPN', name: 'SV.LEAGUE', country: '일본', cur: 'JPY', sym: '¥', rate: 9.2, flag: '🇯🇵',
    cup: '아시아 클럽선수권', sal: [80000000, 160000000],
    teams: [
      { name: '도쿄 아르고스', short: '도쿄', rating: 81 },
      { name: '오사카 블레이즈', short: '오사카', rating: 79 },
      { name: '나고야 윙스', short: '나고야', rating: 77 }
    ]
  },
  ITA: {
    key: 'ITA', name: '세리에 A1', country: '이탈리아', cur: 'EUR', sym: '€', rate: 1450, flag: '🇮🇹',
    cup: 'CEV 챔피언스리그', sal: [400000, 1100000],
    teams: [
      { name: '페루자 발리', short: '페루자', rating: 88 },
      { name: '트렌티노 발리', short: '트렌티노', rating: 85 },
      { name: '모데나 볼리', short: '모데나', rating: 82 }
    ]
  },
  TUR: {
    key: 'TUR', name: '에펠레르 리기', country: '튀르키예', cur: 'EUR', sym: '€', rate: 1450, flag: '🇹🇷',
    cup: 'CEV 챔피언스리그', sal: [350000, 950000],
    teams: [
      { name: '이스탄불 아나톨리아', short: '이스탄불', rating: 84 },
      { name: '앙카라 스포르', short: '앙카라', rating: 81 }
    ]
  },
  POL: {
    key: 'POL', name: '플루스리가', country: '폴란드', cur: 'EUR', sym: '€', rate: 1450, flag: '🇵🇱',
    cup: 'CEV 챔피언스리그', sal: [300000, 850000],
    teams: [
      { name: '바르샤바 레기아', short: '바르샤바', rating: 83 },
      { name: '그단스크 발리', short: '그단스크', rating: 80 }
    ]
  }
};

const INTL_OPP = [
  { name: '일본 대표팀', short: '일본', rating: 84 },
  { name: '폴란드 대표팀', short: '폴란드', rating: 88 },
  { name: '이탈리아 대표팀', short: '이탈리아', rating: 86 },
  { name: '브라질 대표팀', short: '브라질', rating: 89 },
  { name: '프랑스 대표팀', short: '프랑스', rating: 83 }
];

const KIND_META = {
  'hs-league': { label: '고교 리그전', short: '리그전' },
  'hs-cup': { label: '전국체전', short: '전국체전' },
  'col-league': { label: 'U-리그 정규리그', short: '리그전' },
  'col-cup': { label: 'U-리그 챔피언전', short: '챔피언전' },
  'pro-league': { label: 'V-리그 정규리그', short: '정규리그' },
  'pro-playoff': { label: 'V-리그 포스트시즌', short: '플레이오프' },
  'os-league': { label: '해외 리그', short: '리그전' },
  'os-cup': { label: '국제 클럽대회', short: '클럽 챔스' },
  'intl': { label: '국가대표 국제대회', short: '국제대회' }
};

/* ------------------------------ commentary -------------------------------- */
const PLAYS = {
  OH: ['오픈 공격을 강하게 때려냅니다', '후위에서 터지는 강타', '블로커를 등지고 각을 만드는 페인트', '라인을 꿰뚫는 크로스'],
  OP: ['백어택을 통렬하게 꽂습니다', '오른쪽에서 내려찍는 강타', '오포짓 특유의 각도를 만듭니다', '블로커 위로 넘기는 터치아웃'],
  MB: ['속공을 빠르게 내려찍습니다', '퀵오픈이 그대로 통합니다', '이동 공격으로 블로커를 흔듭니다', '원블로킹으로 상대 공격을 막아냅니다'],
  S: ['세트 플레이로 상대 블로킹을 흔듭니다', '절묘한 덤프로 빈자리를 찌릅니다', '2차 공격으로 흐름을 바꿉니다', '블로킹에 가담해 길을 막습니다'],
  L: ['몸을 날려 디그를 성공시킵니다', '정확한 리시브로 공격의 발판을 만듭니다', '상대 강타를 온몸으로 받아냅니다', '코트를 가로지르는 수비로 랠리를 살립니다']
};
const LEFT_LINES = [
  '왼손잡이 특유의 날카로운 크로스! 블로커가 손을 대지 못합니다',
  '왼손 각도에서 떨어지는 페인트! 수비가 미처 반응하지 못합니다',
  '블로커가 예상하지 못한 왼손 강타가 코트에 꽂힙니다',
  '왼손에서 나오는 까다로운 궤적! 리시버가 흔들립니다'
];
const OPP_PLAYS = [
  '상대 ${n}의 강타가 코트에 떨어집니다',
  '상대 블로킹이 ${me}의 공격을 막아냅니다',
  '상대 ${n}가 페인트로 빈자리를 찔러냅니다',
  '상대 서브가 리시브를 흔듭니다',
  '상대 ${n}의 시간차 공격이 통합니다',
  '우리 팀 세트가 흔들리며 범실이 나옵니다'
];
const SURNAME = ['김', '이', '박', '최', '정', '강', '조', '윤', '장', '임', '한', '오', '서', '신', '권', '황', '안', '송', '류', '홍'];
const GIVEN = ['도현', '재원', '민재', '성훈', '준영', '현우', '태양', '지후', '규민', '승우', '동혁', '정우', '시우', '하람', '윤성', '건우'];
const FOREIGN = ['마르코', '루카', '안드레', '파비오', '다비드', '요나스', '미겔', '토마스', '세르히오', '니콜라', '알렉스', '레안드로', '나가이', '사토', '다나카', '하야시'];

/* ------------------------------- tactics ---------------------------------- */
const TACTICS = {
  OH: [
    { id: 'power', name: '강스파이크', stat: 'spike', base: .42, slope: .0075, risk: 'mid', riskTxt: '승부수', pop: 1.2,
      desc: '정면 승부로 분위기를 가져옵니다', win: '강스파이크가 블로커를 뚫고 코트를 갈랐습니다!', fail: '강타가 블로킹에 막히고 말았습니다.' },
    { id: 'paint', name: '페인트 연타', stat: 'spike', base: .56, slope: .006, risk: 'safe', riskTxt: '안정', pop: .6,
      desc: '블로커 손끝을 노려 각을 만듭니다', win: '페인트가 블로커 손끝을 스치고 아웃!', fail: '페인트가 코트를 벗어났습니다.' },
    { id: 'ace', name: '서브 에이스 노리기', stat: 'serve', base: .30, slope: .008, risk: 'risk', riskTxt: '도박', pop: 1.8,
      desc: '강서브로 리시브를 무너뜨립니다', win: '서브가 코트 구석에 꽂히며 에이스!', fail: '강서브가 네트에 걸렸습니다.' },
    { id: 'block', name: '블로킹 가담', stat: 'block', base: .45, slope: .0068, risk: 'safe', riskTxt: '안정', pop: .7,
      desc: '상대 공격을 네트에서 막아냅니다', win: '2단 블로킹이 상대 강타를 그대로 막아냅니다!', fail: '블로킹 손끝을 맞고 공이 밖으로 나갔습니다.' }
  ],
  OP: [
    { id: 'back', name: '백어택 강타', stat: 'spike', base: .44, slope: .0075, risk: 'mid', riskTxt: '승부수', pop: 1.3,
      desc: '후위에서 뛰어올라 결정타', win: '백어택이 블로커 머리 위를 넘어 꽂혔습니다!', fail: '백어택 타이밍이 어긋났습니다.' },
    { id: 'power', name: '오른쪽 강타', stat: 'spike', base: .54, slope: .0062, risk: 'safe', riskTxt: '안정', pop: .7,
      desc: '익숙한 각도에서 안정적으로', win: '오른쪽 강타가 라인을 정확히 찔렀습니다!', fail: '강타가 수비에 걸렸습니다.' },
    { id: 'ace', name: '서브 에이스 노리기', stat: 'serve', base: .31, slope: .008, risk: 'risk', riskTxt: '도박', pop: 1.8,
      desc: '강서브로 상대 리시브를 흔듭니다', win: '서브 에이스! 상대 리시브가 완전히 무너졌습니다.', fail: '서브가 아웃되었습니다.' },
    { id: 'time', name: '시간차 페인트', stat: 'spike', base: .48, slope: .0064, risk: 'mid', riskTxt: '변칙', pop: 1.1,
      desc: '블로커 타이밍을 빼앗습니다', win: '시간차에 블로커가 먼저 내려앉았습니다!', fail: '상대 블로커가 그대로 버텼습니다.' }
  ],
  MB: [
    { id: 'quick', name: '속공 강타', stat: 'spike', base: .46, slope: .007, risk: 'mid', riskTxt: '승부수', pop: 1.1,
      desc: '세터와 호흡해 빠르게 내려찍습니다', win: '속공이 블로킹 사이를 갈랐습니다!', fail: '속공이 블로킹에 걸렸습니다.' },
    { id: 'wall', name: '2단 블로킹', stat: 'block', base: .58, slope: .006, risk: 'safe', riskTxt: '안정', pop: .8,
      desc: '벽을 세워 상대 공격을 막습니다', win: '2단 블로킹이 완벽하게 막아냈습니다!', fail: '블로킹 사이로 공이 빠져나갔습니다.' },
    { id: 'move', name: '이동 공격', stat: 'block', base: .45, slope: .0065, risk: 'mid', riskTxt: '변칙', pop: 1,
      desc: '블로커를 끌고 다니며 각을 만듭니다', win: '이동 공격에 상대 블로킹이 무너졌습니다!', fail: '이동 공격이 상대 리시브에 걸렸습니다.' },
    { id: 'serve', name: '서브 노리기', stat: 'serve', base: .32, slope: .0078, risk: 'risk', riskTxt: '도박', pop: 1.5,
      desc: '강한 서브로 흐름을 끊습니다', win: '서브가 상대 리시브를 완전히 흔들었습니다!', fail: '서브가 네트를 맞고 떨어졌습니다.' }
  ],
  S: [
    { id: 'trick', name: '세트 플레이', stat: 'mental', base: .52, slope: .0065, risk: 'safe', riskTxt: '안정', pop: .8,
      desc: '블로커를 속이는 세트로 결정타를 만듭니다', win: '세트 플레이에 상대 블로킹이 엉켰습니다!', fail: '세트가 상대에게 읽혔습니다.' },
    { id: 'dump', name: '덤프 공격', stat: 'mental', base: .38, slope: .007, risk: 'risk', riskTxt: '도박', pop: 1.6,
      desc: '세터가 직접 노려 2차 공격', win: '덤프가 빈자리에 떨어지며 통했습니다!', fail: '덤프가 상대 리베로에게 걸렸습니다.' },
    { id: 'serve', name: '서브 에이스 노리기', stat: 'serve', base: .36, slope: .0078, risk: 'mid', riskTxt: '승부수', pop: 1.3,
      desc: '강서브로 상대 리시브를 흔듭니다', win: '서브가 코트 깊숙이 꽂혔습니다!', fail: '서브가 살짝 아웃되었습니다.' },
    { id: 'block', name: '블로킹 가담', stat: 'block', base: .40, slope: .0068, risk: 'safe', riskTxt: '안정', pop: .7,
      desc: '앞으로 나가 블로킹에 가담', win: '세터의 블로킹이 상대 공격을 막았습니다!', fail: '블로킹이 늦었습니다.' }
  ],
  L: [
    { id: 'dig', name: '디그 → 역습', stat: 'receive', base: .52, slope: .0062, risk: 'safe', riskTxt: '안정', pop: .9,
      desc: '몸을 던져 받아내고 역습으로', win: '디그가 살아나며 역습 득점!', fail: '디그가 손끝을 벗어났습니다.' },
    { id: 'receive', name: '정확한 리시브', stat: 'receive', base: .60, slope: .0055, risk: 'safe', riskTxt: '안정', pop: .6,
      desc: '흔들림 없이 리시브를 올립니다', win: '완벽한 리시브로 공격이 살아났습니다!', fail: '리시브가 네트 쪽으로 흔들렸습니다.' },
    { id: 'read', name: '블로킹 리드', stat: 'mental', base: .44, slope: .0068, risk: 'mid', riskTxt: '변칙', pop: 1,
      desc: '상대 공격 방향을 읽어 수비진을 배치', win: '읽어낸 방향으로 수비가 붙어 막아냈습니다!', fail: '상대가 각도를 바꿔버렸습니다.' },
    { id: 'serve', name: '서브 노리기', stat: 'serve', base: .33, slope: .0078, risk: 'risk', riskTxt: '도박', pop: 1.5,
      desc: '서브로 상대 리듬을 끊습니다', win: '서브가 상대 리시브를 무너뜨렸습니다!', fail: '서브가 아웃되었습니다.' }
  ]
};

/* --------------------------------- state ---------------------------------- */
const SAVE_KEY = 'vb:save:1';
let G = null;
let M = null;
let UI = { screen: 'hub', busy: false };
let DRAFT_CHAR = { name: '', pos: 'OH', hand: 'R', school: HS_TEAMS[0].short };
const RALLY_MS = 84;

function save() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(G)); } catch (e) { /* ignore */ }
}
function load() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const g = JSON.parse(raw);
    if (!g || !g.v || !g.pos) return null;
    // older saves: replace the old fictional school with a real one, fill new fields
    if (g.colYear == null) g.colYear = 0;
    if (g.proStartYear == null) g.proStartYear = 0;
    if (g.stage === 'hs' && g.team && (g.team.name === '청람고 배구부' || !HS_TEAMS.some(t => t.short === g.team.short))) {
      const t = pick(HS_TEAMS);
      g.team = hsTeamByShort(t.short);
      g.hsSchool = t.short;
    }
    if (!g.hsSchool) g.hsSchool = (g.team && g.team.short) || HS_TEAMS[0].short;
    let migrated = false;
    // older saves: 실업 무대인데 가상 구단이나 V-리그 프로 구단이 들어간 경우 -> 실제 실업팀
    if (g.stage === 'semi') { g.stage = 'pro'; migrated = true; }
    const semiSave = g.stage === 'pro' && g.team &&
      (g.team.league === SEMI_LEAGUE || g.team.name === OLD_SEMI_TEAM || g.team.short === '충무');
    if (semiSave) {
      const real = SEMI_TEAMS.find(t => t.name === g.team.name || t.short === g.team.short);
      g.team = semiTeamObj(real || semiTeamFor(g.name));
      if (!g.proYear) g.proYear = 1;
      migrated = true;
    }
    // older saves: fictional pro clubs -> real V-리그 clubs
    const OLD_PRO = ['서울 크림슨', '수원 스톰', '인천 하버', '부산 타이드', '대전 볼텍스', '광주 피닉스', '안양 세이버스'];
    if (g.stage === 'pro' && g.team && OLD_PRO.indexOf(g.team.name) >= 0) {
      const t = PRO_TEAMS[Math.min(OLD_PRO.indexOf(g.team.name), PRO_TEAMS.length - 1)];
      g.team = { name: t.name, short: t.short, rating: t.rating, country: 'KR', leagueKey: 'KR', league: 'V-리그' };
      migrated = true;
    }
    // 마이그레이션 결과를 바로 저장해 두어 다시 열어도 같은 상태가 유지된다
    if (migrated) { try { localStorage.setItem(SAVE_KEY, JSON.stringify(g)); } catch (e2) { } }
    return g;
  } catch (e) { return null; }
}
function resetGame() {
  try { localStorage.removeItem(SAVE_KEY); } catch (e) { }
  G = null; M = null;
  DRAFT_CHAR = { name: '', pos: 'OH', hand: 'R', school: pick(HS_TEAMS).short };
  UI.screen = 'create';
  render();
}

function newGame(name, posKey, hand, school) {
  const p = POS[posKey];
  const stats = {};
  for (const k in p.base) stats[k] = clamp(p.base[k] + rnd(-3, 3), 1, 99);
  if (hand === 'L') {
    stats.spike = clamp(stats.spike + 2, 1, 99);
    stats.serve = clamp(stats.serve + 2, 1, 99);
    if (posKey === 'OP') stats.spike = clamp(stats.spike + 2, 1, 99);
  } else {
    stats.spike = clamp(stats.spike + 1, 1, 99);
    stats.mental = clamp(stats.mental + 1, 1, 99);
  }
  return {
    v: 1, created: Date.now(),
    name: name, pos: posKey, hand: hand, jersey: rnd(2, 27),
    age: 16, stage: 'hs', yearIndex: 1, colYear: 0, proYear: 0, turn: 0,
    hsSchool: hsTeamByShort(school).short, proStartYear: 0,
    stats: stats,
    fatigue: 10, injuryRisk: 3, injuryOut: 0,
    team: hsTeamByShort(school),
    salary: 0, assets: 0, maxSalary: 0, popularity: 6, adapt: 100,
    season: { m: 0, w: 0, pts: 0, titles: 0 },
    career: { m: 0, w: 0, l: 0, pts: 0, awards: [], peak: 0 },
    trophy: { cup: 0, league: 0, intl: 0 },
    national: false, nationalGames: 0,
    draft: null, pending: [], transferYear: 0,
    clutchStat: { n: 0, w: 0 },
    bestSeason: 0
  };
}

/* -------------------------------- derived --------------------------------- */
function overall() {
  const w = POS[G.pos].w;
  let s = 0;
  for (const k in w) s += G.stats[k] * w[k];
  return s;
}
function cond() {
  return clamp(Math.round(100 - G.fatigue * 0.55 - G.injuryRisk * 0.35), 0, 100);
}
function isOverseas() { return G.stage === 'pro' && G.team.country && G.team.country !== 'KR'; }
function isSemi() { return !!(G && G.stage === 'pro' && G.team && !isOverseas() && G.team.league === SEMI_LEAGUE); }
function leagueOf() { return G.team.leagueKey && LEAGUES[G.team.leagueKey] ? LEAGUES[G.team.leagueKey] : null; }
function salaryKRW() {
  const L = leagueOf();
  if (G.cur === 'KRW' || !L) return G.salary;
  return Math.round(G.salary * L.rate);
}
function curSym() {
  const L = leagueOf();
  return L ? L.sym : '₩';
}
function salaryText() {
  if (!G.salary) return '—';
  if (G.cur === 'KRW') return wonText(G.salary);
  const L = leagueOf();
  if (!L) return wonText(salaryKRW());
  const s = G.salary >= 1e6 ? (G.salary / 1e6).toFixed(1).replace(/\.0$/, '') + 'M' : Math.round(G.salary / 1e3) + 'K';
  return L.sym + s;
}
function wonText(n) {
  if (n >= 1e8) {
    const v = n / 1e8;
    return (v >= 10 ? v.toFixed(0) : v.toFixed(1).replace(/\.0$/, '')) + '억원';
  }
  if (n >= 1e4) return Math.round(n / 1e4).toLocaleString('ko-KR') + '만원';
  return Math.round(n).toLocaleString('ko-KR') + '원';
}
function stageLabel() {
  if (G.stage === 'hs') return '고' + G.yearIndex + ' · ' + ['봄 시즌', '여름 시즌', '가을 시즌'][G.turn];
  if (G.stage === 'college') return '대학 ' + G.colYear + '년차 · ' + (G.turn === 0 ? '정규리그' : '챔피언전');
  if (G.stage === 'retired') return '은퇴';
  if (isSemi()) return '실업 ' + G.proYear + '년차 · ' + (G.turn === 0 ? '리그전' : '챔피언전');
  return '프로 ' + G.proYear + '년차 · ' + (G.turn === 0 ? '정규리그' : '포스트시즌');
}
function seasonYear() {
  if (G.stage === 'hs') return 2027 + (G.yearIndex - 1);
  if (G.stage === 'college') return 2029 + G.colYear;
  return (G.proStartYear || 2030) + (G.proYear - 1);
}
function stageName() {
  if (G.stage === 'hs') return '고' + G.yearIndex;
  if (G.stage === 'college') return '대학 ' + G.colYear + '년차';
  return G.proYear + '년차';
}
function perfScore() {
  const s = G.season;
  if (!s || !s.m) return 0;
  const wr = s.w / s.m;
  const ov = clamp((overall() - 45) / 45, 0, 1);
  const pt = clamp(s.pts / (s.m * 11), 0, 1);
  return clamp(wr * 0.44 + ov * 0.44 + pt * 0.12, 0, 1);
}
function winRate() {
  const c = G.career;
  if (!c.m) return 0;
  return c.w / c.m;
}

/* ------------------------------ save helpers ------------------------------ */
function pushPending(ev) { G.pending.push(ev); }

function advanceCalendar() {
  G.turn++;
  const maxTurn = G.stage === 'hs' ? 3 : 2;
  if (G.turn >= maxTurn) {
    G.turn = 0;
    endOfYear();
  }
  G.fatigue = clamp(G.fatigue - 6, 0, 100);
  G.injuryRisk = clamp(G.injuryRisk - 4, 0, 100);
  if (G.injuryOut > 0) {
    G.injuryOut--;
    if (G.injuryOut === 0) G.fatigue = clamp(G.fatigue - 12, 0, 100);
  }
  save();
}

function endOfYear() {
  const s = G.season;
  const perf = perfScore();
  const isPro = G.stage === 'pro';
  let earned = 0;
  let oldSalary = G.salary;

  if (isPro) {
    earned = salaryKRW();
    G.assets += earned;
    if (earned > G.maxSalary) G.maxSalary = earned;
  }

  const awards = [];
  const isCollege = G.stage === 'college';
  if ((isPro || isCollege) && s.m > 0) {
    const mvpName = isCollege ? 'U-리그 MVP' : 'MVP';
    const b7Name = isCollege ? 'U-리그 베스트7' : '베스트7';
    if (perf >= 0.72 && Math.random() < 0.62) awards.push(mvpName);
    if (perf >= 0.56 && Math.random() < 0.6 && awards.indexOf(mvpName) < 0) awards.push(b7Name);
    if (isPro && G.proYear === 1 && perf >= 0.44) awards.push('신인상');
    if (s.w >= 5 && G.season.titles > 0 && awards.indexOf(mvpName) < 0 && Math.random() < 0.5) awards.push(b7Name);
  }
  awards.forEach(a => addAward(a));

  const popGain = Math.round(clamp(perf * 11 + s.w * 0.8, 0, 15));
  if (popGain > 0) G.popularity = clamp(G.popularity + popGain, 0, 100);

  const bestNow = perf;
  if (bestNow > (G.bestSeason || 0)) G.bestSeason = bestNow;
  if (overall() > G.career.peak) G.career.peak = overall();

  const summary = {
    year: seasonYear(),
    stage: G.stage,
    yearIndex: G.yearIndex,
    colYear: G.colYear,
    proYear: G.proYear,
    m: s.m, w: s.w, pts: s.pts,
    perf: Math.round(perf * 100),
    awards: awards,
    popGain: popGain,
    earned: earned,
    oldSalary: oldSalary,
    newSalary: 0,
    isPro: isPro
  };

  G.season = { m: 0, w: 0, pts: 0, titles: 0 };
  pushPending({ type: 'season', data: summary });

  if (G.stage === 'hs') {
    if (G.yearIndex >= 3) {
      pushPending({ type: 'route' });
    } else {
      G.yearIndex++;
      G.age++;
    }
  } else if (G.stage === 'college') {
    G.colYear++;
    G.age++;
    if (G.colYear >= 4) {
      pushPending({ type: 'draft', data: { year: seasonYear() } });
    } else if (G.colYear === 3) {
      pushPending({ type: 'colchoice' });
    }
  } else {
    if (G.proYear >= 10 || G.age >= 34) {
      pushPending({ type: 'retire' });
    } else {
      G.proYear++;
      G.age++;
      contractUpdate(perf, summary);
      maybeNational();
      maybeCallup(perf);
      maybeTransfer(perf);
    }
  }
}

function contractUpdate(perf, summary) {
  const L = leagueOf();
  if (G.cur === 'KRW') {
    const factor = 0.92 + perf * 0.5;
    G.salary = Math.round(G.salary * factor / 100000) * 100000;
  } else if (L) {
    const factor = 0.94 + perf * 0.42;
    G.salary = Math.round(G.salary * factor / 10000) * 10000;
  }
  if (summary) summary.newSalary = G.salary;
}

function addAward(name) {
  const where = G.stage === 'hs' ? '고' + G.yearIndex : G.stage === 'college' ? '대학 ' + G.colYear + '년차' : '프로 ' + G.proYear + '년차';
  G.career.awards.push({ name: name, where: where, year: seasonYear() });
}

function maybeNational() {
  if (G.national) return;
  if (G.proYear < 2) return;
  if (overall() >= 78 && G.popularity >= 52) {
    pushPending({ type: 'national' });
  }
}

function maybeCallup(perf) {
  if (!isSemi()) return;
  if (G.pending.some(p => p.type === 'callup')) return;
  if (overall() >= 62 && perf >= 0.42) {
    const teams = PRO_TEAMS.slice().sort((a, b) => a.rating - b.rating);
    pushPending({ type: 'callup', data: { team: teams[0], salary: Math.max(30000000, G.salary) } });
  }
}

function maybeTransfer(perf) {
  if (G.pending.some(p => p.type === 'transfer')) return;
  const ov = overall();
  const mvp = G.career.awards.filter(a => a.name === 'MVP').length;
  let eligible = false;
  if (!isOverseas()) {
    eligible = ov >= 81 && G.proYear >= 3 && G.popularity >= 55 && (mvp >= 1 || G.national || perf >= 0.7);
  } else {
    eligible = ov >= 84 && perf >= 0.55;
  }
  if (eligible && Math.random() < 0.85) {
    pushPending({ type: 'transfer', data: makeOffer() });
  }
}

function makeOffer() {
  const ov = overall();
  let key;
  if (!isOverseas()) {
    key = ov >= 87 ? 'ITA' : ov >= 84 ? 'TUR' : ov >= 82 ? 'POL' : 'JPN';
  } else {
    const order = ['ITA', 'TUR', 'POL', 'JPN'];
    const cur = G.team.leagueKey;
    const idx = order.indexOf(cur);
    key = order[Math.max(0, idx - 1)] || 'ITA';
    if (key === cur) key = 'ITA';
  }
  const L = LEAGUES[key];
  const teams = L.teams.filter(t => t.name !== G.team.name);
  const team = pick(teams.length ? teams : L.teams);
  const t = clamp((ov - 78) / 14, 0, 1);
  const raw = L.sal[0] + (L.sal[1] - L.sal[0]) * t;
  const salary = Math.round(raw / 10000) * 10000;
  return { leagueKey: key, team: team, salary: salary };
}

/* ---------------------------------- UI ------------------------------------ */
function toast(msg) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  document.body.appendChild(el);
  requestAnimationFrame(() => el.classList.add('in'));
  setTimeout(() => { el.classList.remove('in'); setTimeout(() => el.remove(), 260); }, 1900);
}
function row(k, v, cls) {
  return '<div class="rrow"><span class="rk">' + k + '</span><span class="rv ' + (cls || '') + '">' + v + '</span></div>';
}
function showResultSheet(opt) {
  return new Promise(resolve => {
    const el = document.createElement('div');
    el.className = 'sheet-wrap';
    el.innerHTML =
      '<div class="sheet"><div class="grab"></div>' +
      '<div class="sh-title">' + opt.title + '</div>' +
      (opt.sub ? '<div class="sh-sub">' + opt.sub + '</div>' : '') +
      (opt.rows ? '<div class="sh-body">' + opt.rows + '</div>' : '') +
      '<div style="margin-top:18px"><button class="btn" id="sheetok">' + (opt.btn || '계속') + '</button></div>' +
      '</div>';
    document.body.appendChild(el);
    requestAnimationFrame(() => el.classList.add('in'));
    el.querySelector('#sheetok').onclick = () => {
      el.classList.remove('in');
      setTimeout(() => { el.remove(); resolve(); }, 180);
    };
  });
}
function confirmSheet(opt) {
  return new Promise(resolve => {
    const el = document.createElement('div');
    el.className = 'sheet-wrap';
    el.innerHTML =
      '<div class="sheet"><div class="grab"></div>' +
      '<div class="sh-title">' + opt.title + '</div>' +
      '<div class="sh-sub">' + opt.sub + '</div>' +
      '<div style="margin-top:18px">' +
      '<button class="btn" id="yes">' + opt.yes + '</button>' +
      '<button class="btn ghost" id="no">' + (opt.no || '취소') + '</button>' +
      '</div></div>';
    document.body.appendChild(el);
    requestAnimationFrame(() => el.classList.add('in'));
    const close = v => { el.classList.remove('in'); setTimeout(() => { el.remove(); resolve(v); }, 180); };
    el.querySelector('#yes').onclick = () => close(true);
    el.querySelector('#no').onclick = () => close(false);
  });
}

/* ------------------------------- rendering -------------------------------- */
function render() {
  const app = $('#app');
  if (UI.screen === 'match') return;
  if (!G) { app.innerHTML = createHTML(); bindCreate(); return; }
  if (G.stage === 'retired') { app.innerHTML = retireHTML(); bindRetire(); return; }
  if (G.pending.length) { renderPending(); return; }
  app.innerHTML = hubHTML();
  bindHub();
}

function icon(name) {
  const paths = {
    train: '<path d="M4 9v6M7 6.5v11M17 6.5v11M20 9v6M7 12h10"/>',
    match: '<circle cx="12" cy="12" r="9"/><path d="M12 3c-3 3.7-3.4 10.6-.6 15.4M3.3 9.9c3.9-.5 8.4 1.4 10.6 5.1M20.7 9.9c-3.9-.6-8 1.2-10.1 4.9"/>',
    rest: '<path d="M3 18v-5.5A2.5 2.5 0 0 1 5.5 10h13A2.5 2.5 0 0 1 21 12.5V18"/><path d="M3 18h18M6.5 10V7.5A2.5 2.5 0 0 1 9 5h6a2.5 2.5 0 0 1 2.5 2.5V10"/>',
    media: '<rect x="9" y="2.8" width="6" height="11" rx="3"/><path d="M5.2 11a6.8 6.8 0 0 0 13.6 0M12 17.8V21"/>'
  };
  return '<svg class="ai" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + paths[name] + '</svg>';
}

/* ------------------------------ create screen ----------------------------- */
function createHTML() {
  const hand = DRAFT_CHAR.hand;
  const cards = POS_ORDER.map(k => {
    const p = POS[k];
    const on = DRAFT_CHAR.pos === k ? ' on' : '';
    const solo = k === 'L' ? ' solo' : '';
    return '<button class="poscard' + on + solo + '" data-pos="' + k + '">' +
      '<div class="pc">' + p.code + '</div>' +
      '<div class="pn">' + p.name + '</div>' +
      '<div class="pt">' + p.tag + '</div>' +
      '<div class="pk"><span>' + STATS.find(s => s.k === p.keys[0]).n + ' <b>' + p.base[p.keys[0]] + '</b></span>' +
      '<span>' + STATS.find(s => s.k === p.keys[1]).n + ' <b>' + p.base[p.keys[1]] + '</b></span></div>' +
      '</button>';
  }).join('');

  return '<div class="create">' +
    '<div class="hero">' +
    '<svg class="ball" viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="2.2">' +
    '<circle cx="50" cy="50" r="44"/>' +
    '<path d="M50 6C27 27 27 73 50 94"/>' +
    '<path d="M12 27c30 13 42 33 74 46"/>' +
    '<path d="M88 27c-30 13-42 33-74 46"/>' +
    '</svg>' +
    '<div class="kicker">V-리그 커리어 시뮬레이션</div>' +
    '<h1>배구선수 <em>키우기</em></h1>' +
    '<p>고교 무대에서 시작해 드래프트, 프로, 해외 리그까지.<br>당신의 커리어를 직접 만들어 보세요.</p>' +
    '</div>' +

    '<div class="field"><div class="fl"><span class="lbl">선수 이름</span></div>' +
    '<input class="nameinput" id="pname" maxlength="10" placeholder="예: 이현우" value="' + esc(DRAFT_CHAR.name) + '"></div>' +

    '<div class="field"><div class="fl"><span class="lbl">포지션</span></div>' +
    '<div class="posgrid">' + cards + '</div></div>' +

    '<div class="field"><div class="fl"><span class="lbl">주 사용 손</span></div>' +
    '<div class="seg">' +
    '<button class="segbtn' + (hand === 'R' ? ' on' : '') + '" data-hand="R"><div class="sl">오른손</div><div class="ss">안정적인 각도 · 스파이크 +1</div></button>' +
    '<button class="segbtn' + (hand === 'L' ? ' on' : '') + '" data-hand="L"><div class="sl">왼손</div><div class="ss">변칙 각도 · 아포짓 보너스</div></button>' +
    '</div>' +
    '<div class="hint">' + (hand === 'L'
      ? '<b>왼손잡이</b> — 오른쪽(아포짓) 공격과 서브에서 변칙 각도 보너스. 경기 승부처에서 <b>+4%</b>, 전용 중계 로그가 나옵니다.'
      : '<b>오른손잡이</b> — 안정적인 타점과 멘탈 +1. 모든 포지션에서 무난하게 강합니다.') +
    '</div></div>' +

    '<div class="field"><div class="fl"><span class="lbl">소속 고교</span><button class="reroll" id="rollschool">다른 학교 뽑기</button></div>' +
    '<div class="schoolcard"><b>' + esc(DRAFT_CHAR.school) + '</b>' +
    '<span>' + (hsTeamByShort(DRAFT_CHAR.school).league) + ' · ' + (HS_TEAMS.find(t => t.short === DRAFT_CHAR.school) || {}).region + '</span></div>' +
    '</div>' +

    '<div class="acts" style="margin-top:22px"><button class="act primary wide" id="startbtn">' +
    icon('match') + '<div class="at">커리어 시작</div><div class="as">' + esc(DRAFT_CHAR.school) + ' · ' + POS[DRAFT_CHAR.pos].name + ' · ' + (hand === 'L' ? '왼손' : '오른손') + '</div></button></div>' +
    '<div class="foot"><span class="fnote">진행 상황은 자동 저장됩니다.<br>언제 닫아도 이어서 할 수 있어요.</span></div>' +
    '</div>';
}

function bindCreate() {
  const nameEl = $('#pname');
  if (nameEl) {
    nameEl.addEventListener('input', () => { DRAFT_CHAR.name = nameEl.value; });
  }
  $$('[data-pos]').forEach(b => b.onclick = () => { DRAFT_CHAR.pos = b.dataset.pos; render(); });
  $$('[data-hand]').forEach(b => b.onclick = () => { DRAFT_CHAR.hand = b.dataset.hand; render(); });
  const roll = $('#rollschool');
  if (roll) roll.onclick = () => { DRAFT_CHAR.school = pick(HS_TEAMS).short; render(); };
  const s = $('#startbtn');
  if (s) s.onclick = () => {
    const nm = (DRAFT_CHAR.name || '').trim();
    if (!nm) { toast('선수 이름을 입력해 주세요'); if (nameEl) nameEl.focus(); return; }
    G = newGame(nm.slice(0, 10), DRAFT_CHAR.pos, DRAFT_CHAR.hand, DRAFT_CHAR.school);
    save();
    UI.screen = 'hub';
    render();
  };
}

/* ---------------------------------- hub ----------------------------------- */
function hubHTML() {
  const p = POS[G.pos];
  const ov = Math.round(overall());
  const c = cond();
  const ovs = isOverseas();
  const L = leagueOf();
  const condColor = c >= 70 ? 'var(--mint)' : c >= 45 ? 'var(--amber)' : 'var(--danger)';
  const risk = Math.round(G.injuryRisk);

  const statRows = STATS.map(s => {
    const key = p.keys.indexOf(s.k) >= 0;
    const v = G.stats[s.k];
    const col = key ? 'var(--accent)' : 'rgba(148,163,184,.6)';
    return '<div class="srow' + (key ? ' key' : '') + '"><span class="sn">' + s.n + '</span>' +
      '<div class="track"><i style="width:' + v + '%;background:' + col + '"></i></div>' +
      '<span class="sv">' + v + '</span></div>';
  }).join('');

  const awards = G.career.awards;
  const shelfItems = [];
  if (G.trophy.cup) shelfItems.push('<span class="chip volt">🏆 전국체전 ' + G.trophy.cup + '회</span>');
  if (G.trophy.league) shelfItems.push('<span class="chip volt">🏆 리그 우승 ' + G.trophy.league + '회</span>');
  if (G.trophy.intl) shelfItems.push('<span class="chip gold">🌍 국제대회 ' + G.trophy.intl + '회</span>');
  awards.slice(-3).reverse().forEach(a => shelfItems.push('<span class="chip gold">' + a.name + '</span>'));
  if (!shelfItems.length) shelfItems.push('<span class="chip empty">아직 트로피가 없습니다</span>');

  const bcastTitle = ovs
    ? L.name + ' · ' + seasonYear()
    : G.team.league + ' · ' + seasonYear();

  const injuryBlock = G.injuryOut > 0;

  let actHTML = '';
  actHTML += '<button class="act" data-act="train">' + icon('train') +
    '<div class="at">개인 훈련</div><div class="as">선택한 능력 +2~5 · 피로 증가</div></button>';
  actHTML += '<button class="act primary" data-act="match"' + (injuryBlock ? ' disabled' : '') + '>' + icon('match') +
    '<div class="at">경기 출전</div><div class="as">' + (injuryBlock ? '부상 결장 ' + G.injuryOut + '턴' : 'vs ' + nextOppName()) + '</div>' +
    (injuryBlock ? '<span class="lock">결장</span>' : '') + '</button>';
  actHTML += '<button class="act" data-act="rest">' + icon('rest') +
    '<div class="at">휴식 / 재활</div><div class="as">피로 −35 · 부상 위험 ↓</div></button>';
  if (G.stage === 'pro') {
    actHTML += '<button class="act" data-act="media">' + icon('media') +
      '<div class="at">미디어 · 협상</div><div class="as">' + (ovs && G.adapt < 75 ? '현지 적응 · 인기' : '팬 인기 · 연봉') + '</div></button>';
  } else {
    actHTML += '<button class="act" data-act="rest2" disabled>' + icon('media') +
      '<div class="at">미디어</div><div class="as">프로 데뷔 후 해금</div></button>';
  }

  const stripCells =
    '<div class="cell' + (ovs ? ' gold' : '') + '"><div class="cv">' + salaryText() + '</div><div class="cs">연봉' + (ovs && G.salary ? ' · 약 ' + wonText(salaryKRW()) : '') + '</div></div>' +
    '<div class="cell"><div class="cv">' + wonText(G.assets) + '</div><div class="cs">자산</div></div>' +
    '<div class="cell volt"><div class="cv">' + Math.round(G.popularity) + '</div><div class="cs">팬 인기도</div></div>';

  return '<div class="bcast">' +
    '<span class="live"><i></i>생중계</span>' +
    '<span class="bcast-title">' + esc(bcastTitle) + '</span>' +
    '<span class="bcast-round">' + stageLabel() + '</span>' +
    '</div>' +

    '<div class="idcard">' +
    '<div class="id-top">' +
    '<div class="jersey">' + G.jersey + '</div>' +
    '<div class="who">' +
    '<div class="pname">' + esc(G.name) + '</div>' +
    '<div class="badges"><span class="badge pos">' + p.code + '</span>' +
    '<span class="badge">' + p.name + '</span>' +
    '<span class="badge hand">' + (G.hand === 'L' ? '왼손' : '오른손') + '</span>' +
    (ovs ? '<span class="badge ovs">' + L.key + ' · ' + L.name + '</span>' : '') +
    (G.national ? '<span class="badge ovs">국가대표</span>' : '') +
    '</div>' +
    '<div class="teamline"><b>' + esc(G.team.name) + '</b> · ' + stageName() + '</div>' +
    '</div></div>' +
    '<div class="gauges">' +
    '<div class="gauge"><div class="gl"><span class="lbl">컨디션</span><span class="gv" style="color:' + condColor + '">' + c + '</span></div>' +
    '<div class="track"><i style="width:' + c + '%;background:' + condColor + '"></i></div></div>' +
    '<div class="gauge"><div class="gl"><span class="lbl">부상 위험</span><span class="gv" style="color:' + (risk > 55 ? 'var(--danger)' : 'var(--muted)') + '">' + risk + '%</span></div>' +
    '<div class="track"><i style="width:' + risk + '%;background:' + (risk > 55 ? 'var(--danger)' : 'rgba(148,163,184,.45)') + '"></i></div></div>' +
    '</div>' +
    (ovs ? '<div class="gauges" style="margin-top:10px"><div class="gauge"><div class="gl"><span class="lbl">현지 적응</span><span class="gv" style="color:var(--accent-2)">' + Math.round(G.adapt) + '</span></div><div class="track"><i style="width:' + G.adapt + '%;background:var(--accent-2)"></i></div></div>' +
      '<div class="gauge"><div class="gl"><span class="lbl">소속 리그</span><span class="gv" style="color:var(--muted)">' + L.name + '</span></div></div></div>' : '') +
    '</div>' +

    '<div class="strip">' + stripCells + '</div>' +

    '<div class="section">' +
    '<div class="sec-head"><h2>능력치</h2><div class="ov"><b>' + ov + '</b> 종합</div></div>' +
    '<div class="stats">' + statRows + '</div>' +
    '</div>' +

    '<div class="section">' +
    '<div class="sec-head"><h2>수상 기록</h2><div class="ov">' + G.career.m + '경기 ' + G.career.w + '승</div></div>' +
    '<div class="shelf">' + shelfItems.join('') + '</div>' +
    '</div>' +

    '<div class="acts">' + actHTML + '</div>' +

    '<div class="foot"><span class="fnote">' + esc(G.team.name) + ' · ' + stageLabel() + '<br>커리어 ' + G.career.m + '경기 ' + G.career.w + '승 ' + G.career.l + '패 · ' + G.career.pts + '점</span>' +
    '<button class="linkbtn" id="resetlink">새 커리어 시작</button></div>';
}

function nextOppName() {
  const k = matchKind();
  const o = chooseOpponent(k);
  return o.short + ' · ' + KIND_META[k].short;
}

function bindHub() {
  $$('[data-act]').forEach(b => {
    b.onclick = () => {
      if (b.disabled || UI.busy) return;
      onAction(b.dataset.act);
    };
  });
  const r = $('#resetlink');
  if (r) r.onclick = async () => {
    const ok = await confirmSheet({
      title: '새 커리어를 시작할까요?',
      sub: '지금까지의 커리어 기록이 모두 사라집니다. 되돌릴 수 없어요.',
      yes: '새 커리어 시작'
    });
    if (ok) resetGame();
  };
}

function onAction(act) {
  if (UI.busy) return;
  if (act === 'train') openTrain();
  else if (act === 'match') doMatch();
  else if (act === 'rest') doRest();
  else if (act === 'media') openMedia();
}

/* --------------------------------- actions -------------------------------- */
function trainGroups() {
  return [
    {
      id: 'atk', name: '공격 훈련', desc: '스파이크 집중 + 서브 감각', stats: { spike: [3, 5], serve: [0, 2] }, fat: 15
    },
    {
      id: 'def', name: '수비 훈련', desc: '리시브 · 블로킹 집중', stats: { receive: [3, 5], block: [1, 2] }, fat: 13
    },
    {
      id: 'srv', name: '서브 훈련', desc: '서브 정확도 + 멘탈', stats: { serve: [3, 5], mental: [0, 2] }, fat: 12
    },
    {
      id: 'phy', name: '피지컬 훈련', desc: '체력 · 블로킹 강화', stats: { stamina: [3, 5], block: [0, 2] }, fat: 11
    }
  ];
}

function openTrain() {
  const gs = trainGroups();
  const eff = G.fatigue > 65 ? 0.55 : G.fatigue > 40 ? 0.8 : 1;
  const el = document.createElement('div');
  el.className = 'sheet-wrap';
  el.innerHTML = '<div class="sheet"><div class="grab"></div>' +
    '<div class="sh-title">개인 훈련</div>' +
    '<div class="sh-sub">이번 시즌 집중할 훈련을 고르세요. 피로가 높으면 성장이 줄어듭니다.' +
    (eff < 1 ? ' <b style="color:var(--amber)">현재 성장 효율 ' + Math.round(eff * 100) + '%</b>' : '') + '</div>' +
    '<div class="sh-body">' + gs.map((g, i) => {
      const keys = Object.keys(g.stats);
      const preview = keys.map(k => {
        const s = STATS.find(x => x.k === k);
        return s.n + ' +' + Math.round(g.stats[k][0] * eff) + '~' + Math.round(g.stats[k][1] * eff);
      }).join(' · ');
      return '<button class="act" style="width:100%;margin-bottom:8px" data-g="' + i + '">' +
        '<div class="at">' + g.name + '</div><div class="as">' + preview + ' · 피로 +' + g.fat + '</div></button>';
    }).join('') + '</div>' +
    '<button class="btn ghost" id="cancel">취소</button></div>';
  document.body.appendChild(el);
  requestAnimationFrame(() => el.classList.add('in'));
  const close = () => { el.classList.remove('in'); setTimeout(() => el.remove(), 180); };
  el.querySelector('#cancel').onclick = close;
  $$('[data-g]', el).forEach(b => b.onclick = () => {
    close();
    doTrain(gs[+b.dataset.g], eff);
  });
}

async function doTrain(g, eff) {
  UI.busy = true;
  const gains = [];
  let any = false;
  Object.keys(g.stats).forEach(k => {
    const lo = g.stats[k][0], hi = g.stats[k][1];
    if (hi <= 0) return;
    const dim = clamp(1 - (G.stats[k] - 70) / 55, 0.25, 1);
    let add = Math.round(rnd(lo, hi) * eff * dim);
    if (G.stats[k] >= 97) add = 0;
    if (add > 0) {
      G.stats[k] = clamp(G.stats[k] + add, 1, 99);
      gains.push(row(STATS.find(s => s.k === k).n, '+' + add, 'up'));
      any = true;
    }
  });
  G.fatigue = clamp(G.fatigue + g.fat, 0, 100);
  G.injuryRisk = clamp(G.injuryRisk + (g.id === 'phy' ? 5 : 3), 0, 100);
  if (g.id === 'atk' && G.hand === 'L' && Math.random() < 0.25) {
    G.stats.serve = clamp(G.stats.serve + 1, 1, 99);
    gains.push(row('왼손 서브 감각', '+1', 'gold'));
  }
  gains.push(row('피로도', '+' + g.fat, 'down'));
  if (!any) gains.unshift(row('성장', '한계에 가깝습니다', 'down'));
  save();
  UI.busy = false;
  await showResultSheet({ title: g.name + ' 완료', sub: '구슬땀을 흘렸습니다. 다음 경기에 반영됩니다.', rows: gains.join('') });
  finishAction();
}

function doRest() {
  const before = G.fatigue;
  G.fatigue = clamp(G.fatigue - 35, 0, 100);
  G.injuryRisk = clamp(G.injuryRisk - 14, 0, 100);
  G.stats.mental = clamp(G.stats.mental + 1, 1, 99);
  if (G.injuryOut > 0) {
    G.injuryOut = Math.max(0, G.injuryOut - 1);
  }
  const healed = before - G.fatigue;
  save();
  showResultSheet({
    title: '휴식 & 재활',
    sub: '몸을 회복했습니다. 체력 관리도 실력입니다.',
    rows: row('피로도', '−' + healed, 'up') + row('부상 위험', '−14', 'up') + row('멘탈', '+1', 'up')
  }).then(finishAction);
}

function openMedia() {
  const L = leagueOf();
  const opts = [];
  opts.push({ id: 'interview', t: '인터뷰 · 방송 출연', d: '팬 인기도 크게 상승' });
  opts.push({ id: 'sns', t: 'SNS 라이브', d: '가볍게 인기 관리' });
  opts.push({ id: 'agent', t: '에이전트와 연봉 협상', d: '성적이 좋으면 연봉 상승' });
  if (isOverseas() && G.adapt < 90) opts.push({ id: 'adapt', t: '현지 적응 훈련', d: L.country + ' 생활 · 언어 적응' });

  const el = document.createElement('div');
  el.className = 'sheet-wrap';
  el.innerHTML = '<div class="sheet"><div class="grab"></div>' +
    '<div class="sh-title">미디어 · 협상</div>' +
    '<div class="sh-sub">코트 밖에서도 커리어가 만들어집니다.</div>' +
    '<div class="sh-body">' + opts.map((o, i) =>
      '<button class="act" style="width:100%;margin-bottom:8px" data-o="' + i + '"><div class="at">' + o.t + '</div><div class="as">' + o.d + '</div></button>'
    ).join('') + '</div>' +
    '<button class="btn ghost" id="cancel">취소</button></div>';
  document.body.appendChild(el);
  requestAnimationFrame(() => el.classList.add('in'));
  const close = () => { el.classList.remove('in'); setTimeout(() => el.remove(), 180); };
  el.querySelector('#cancel').onclick = close;
  $$('[data-o]', el).forEach(b => b.onclick = () => { close(); doMedia(opts[+b.dataset.o]); });
}

async function doMedia(o) {
  UI.busy = true;
  const rows = [];
  if (o.id === 'interview') {
    const g = rnd(4, 9) + (G.popularity > 60 ? 2 : 0);
    G.popularity = clamp(G.popularity + g, 0, 100);
    G.fatigue = clamp(G.fatigue + 4, 0, 100);
    G.stats.mental = clamp(G.stats.mental + 1, 1, 99);
    rows.push(row('팬 인기도', '+' + g, 'up'));
    rows.push(row('멘탈', '+1', 'up'));
    rows.push(row('피로도', '+4', 'down'));
  } else if (o.id === 'sns') {
    const hit = Math.random() < 0.22;
    const g = hit ? rnd(8, 14) : rnd(2, 5);
    G.popularity = clamp(G.popularity + g, 0, 100);
    rows.push(row('팬 인기도', '+' + g, hit ? 'gold' : 'up'));
    if (hit) rows.push(row('화제성', '영상이 터졌습니다!', 'gold'));
  } else if (o.id === 'agent') {
    const perf = perfScore();
    if (perf >= 0.55 || Math.random() < 0.45) {
      const before = salaryText();
      G.salary = Math.round(G.salary * (1 + 0.06 + perf * 0.12) / 10000) * 10000;
      rows.push(row('연봉', before + ' → ' + salaryText(), 'up'));
    } else {
      G.popularity = clamp(G.popularity - 1, 0, 100);
      rows.push(row('협상', '구단이 난색을 보였습니다', 'down'));
      rows.push(row('팬 인기도', '−1', 'down'));
    }
    G.fatigue = clamp(G.fatigue + 3, 0, 100);
  } else if (o.id === 'adapt') {
    const L = leagueOf();
    const g = rnd(6, 12);
    G.adapt = clamp(G.adapt + g, 0, 100);
    G.stats.mental = clamp(G.stats.mental + 1, 1, 99);
    rows.push(row('현지 적응도', '+' + g, 'up'));
    rows.push(row('멘탈', '+1', 'up'));
    if (G.adapt >= 80) rows.push(row('언어', L.country + '어 인터뷰 가능', 'gold'));
  }
  save();
  UI.busy = false;
  await showResultSheet({ title: o.t, sub: '오늘의 일정을 마쳤습니다.', rows: rows.join('') });
  finishAction();
}

function finishAction() {
  advanceCalendar();
  save();
  UI.screen = 'hub';
  render();
}

/* --------------------------------- match ---------------------------------- */
function matchKind() {
  if (G.stage === 'hs') return G.turn >= 2 ? 'hs-cup' : 'hs-league';
  if (G.stage === 'college') return G.turn === 0 ? 'col-league' : 'col-cup';
  if (isOverseas()) return G.turn === 0 ? 'os-league' : 'os-cup';
  return G.turn === 0 ? 'pro-league' : 'pro-playoff';
}

function oppPlayers(n, foreign) {
  const arr = [];
  const isForeign = foreign != null ? foreign : (isOverseas() || (M && M.kind === 'intl'));
  for (let i = 0; i < n; i++) {
    arr.push(isForeign ? pick(FOREIGN) : pick(SURNAME) + pick(GIVEN));
  }
  return arr;
}

function chooseOpponent(kind) {
  if (kind === 'hs-league' || kind === 'hs-cup') {
    const pool = HS_TEAMS.filter(t => t.short !== G.team.short);
    const o = pool[detIndex(pool.length, 1)] || HS_TEAMS[0];
    return { name: o.name, short: o.short, rating: o.rating + (G.yearIndex - 1) * 2, players: oppPlayers(6, false) };
  }
  if (kind === 'col-league' || kind === 'col-cup') {
    const pool = COLLEGE_TEAMS.filter(t => t.short !== G.team.short);
    const o = pool[detIndex(pool.length, 4)] || COLLEGE_TEAMS[0];
    return { name: o.name, short: o.short, rating: o.rating + (G.colYear - 1) * 2 + (kind === 'col-cup' ? 2 : 0), players: oppPlayers(6, false) };
  }
  if (kind === 'intl') {
    const o = pick(INTL_OPP);
    return { name: o.name, short: o.short, rating: o.rating, players: oppPlayers(6, true) };
  }
  if (kind === 'os-league' || kind === 'os-cup') {
    const L = leagueOf();
    const pool = L.teams.filter(t => t.name !== G.team.name);
    const arr = pool.length ? pool : L.teams;
    const o = arr[detIndex(arr.length, 3)];
    return { name: o.name, short: o.short, rating: o.rating + (G.season.m % 3), players: oppPlayers(6, true) };
  }
  if (isSemi()) {
    // 실업 리그전 상대는 실업팀만 — V-리그 구단과 섞이지 않는다
    const pool = SEMI_TEAMS.filter(t => t.short !== G.team.short);
    const arr = pool.length ? pool : SEMI_TEAMS;
    const o = arr[detIndex(arr.length, 2)];
    return { name: o.name, short: o.short, rating: o.rating + (G.season.m % 3) - 1, players: oppPlayers(6, false) };
  }
  const pool = PRO_TEAMS.filter(t => t.name !== G.team.name);
  const o = pool[detIndex(pool.length, 2)];
  return { name: o.name, short: o.short, rating: o.rating + (G.season.m % 3) - 1, players: oppPlayers(6, false) };
}

function detIndex(n, salt) {
  const s = G.name + '|' + G.turn + '|' + G.yearIndex + '|' + G.proYear + '|' + G.career.m + '|' + salt;
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 100000;
  return h % n;
}

function rallyP() {
  const my = overall() * 0.62 + G.team.rating * 0.38;
  const opp = M.opp.rating;
  let p = 0.5 + (my - opp) / 150;
  p -= G.fatigue * 0.0011;
  if (isOverseas() && G.adapt < 70) p -= (70 - G.adapt) * 0.0014;
  if (M.kind === 'intl') p -= 0.015;
  if (M.kind === 'os-cup') p -= 0.02;
  if (M.kind === 'pro-playoff' || M.kind === 'hs-cup') p += 0.005;
  return clamp(p, 0.28, 0.74);
}

function doMatch() {
  if (UI.busy) return;
  if (G.injuryOut > 0) { toast('부상으로 결장 중입니다'); return; }
  startMatch(matchKind());
}

function startMatch(kind, opts) {
  if (UI.busy) return;
  UI.busy = true;
  UI.screen = 'match';
  const opp = (opts && opts.opp) ? opts.opp : chooseOpponent(kind);
  if (!opp.players) opp.players = oppPlayers(6, true);
  M = {
    kind: kind, opp: opp,
    sets: [], mySets: 0, oppSets: 0,
    a: 0, b: 0, pts: 0, kills: 0,
    clutch: 0, speed: RALLY_MS, over: false, lastWin: true,
    noAdvance: !!(opts && opts.noAdvance),
    title: (opts && opts.title) || KIND_META[kind].label
  };
  renderMatchScreen();
  (async () => {
    await sleep(560);
    let guard = 0;
    while (M && M.mySets < 3 && M.oppSets < 3 && guard < 5) {
      guard++;
      await playSet(guard);
      if (M.mySets >= 3 || M.oppSets >= 3) break;
    }
    await finishMatch();
  })();
}

function renderMatchScreen() {
  const app = $('#app');
  const meta = KIND_META[M.kind];
  let title = M.title;
  if (M.kind === 'os-cup' && leagueOf()) title = leagueOf().cup;
  if (M.kind === 'os-league' && leagueOf()) title = leagueOf().name + ' 리그전';
  if (M.kind === 'pro-league' && G.team.league === '실업 배구') title = '실업 리그전';
  if (M.kind === 'pro-playoff' && G.team.league === '실업 배구') title = '실업 챔피언전';
  app.innerHTML =
    '<div class="mtop">' +
    '<span class="live"><i></i>생중계</span>' +
    '<div class="mk"><b>' + esc(title) + '</b><span>' + esc(M.opp.name) + ' · ' + seasonYear() + '</span></div>' +
    '<button class="skipbtn" id="skip">빨리감기 »</button>' +
    '</div>' +
    '<div class="board" id="board"></div>' +
    '<div class="setline"><span class="sl-l" id="setlbl"><span class="pulse"></span>1세트 진행 중</span><span class="sl-r" id="setinfo">25점제 · 5세트</span></div>' +
    '<div class="feed" id="feed"></div>';
  const sk = $('#skip');
  if (sk) sk.onclick = () => { M.speed = 6; toast('빨리감기'); };
  renderBoard();
}

function renderBoard() {
  const b = $('#board');
  if (!b || !M) return;
  const done = M.sets.length;
  const playing = !M.over && M.mySets < 3 && M.oppSets < 3;

  let head = '<div class="brow hd"><span class="bt">팀</span>';
  for (let i = 0; i < 5; i++) {
    let txt = 'S' + (i + 1);
    if (i === done && playing) txt = '진행';
    head += '<span class="bs' + (i === done && playing ? ' now' : '') + '">' + txt + '</span>';
  }
  head += '</div>';

  function teamRow(cls, name, isMe) {
    let s = '<div class="brow ' + cls + '"><span class="bt">' +
      (isMe && M.lastWin ? '<i class="server"></i>' : '') + esc(name) + '</span>';
    for (let i = 0; i < 5; i++) {
      if (i < done) {
        const st = M.sets[i];
        const mine = isMe ? st.a : st.b;
        const other = isMe ? st.b : st.a;
        s += '<span class="bs' + (mine > other ? ' win' : '') + '">' + mine + '</span>';
      } else if (i === done && playing) {
        s += '<span class="bs now">' + (isMe ? M.a : M.b) + '</span>';
      } else {
        s += '<span class="bs">–</span>';
      }
    }
    return s + '</div>';
  }

  b.innerHTML = head + teamRow('me', G.team.short, true) + teamRow('opp', M.opp.short, false);

  const lbl = $('#setlbl');
  if (lbl) {
    const setNo = Math.min(done + 1, 5);
    lbl.innerHTML = playing
      ? '<span class="pulse"></span>' + setNo + '세트 진행 중 · ' + (M.mySets + ' : ' + M.oppSets)
      : '경기 종료 · 세트 ' + M.mySets + ' : ' + M.oppSets;
  }
  const info = $('#setinfo');
  if (info) info.textContent = (Math.min(done + 1, 5) === 5 ? '15점제' : '25점제') + ' · 5세트 경기';
}

function feedEl() { return $('#feed'); }

function addFeed(kind, html) {
  const f = feedEl();
  if (!f) return;
  const d = document.createElement('div');
  d.className = 'fline ' + kind;
  d.innerHTML = html;
  f.insertBefore(d, f.firstChild);
  while (f.children.length > 26) f.removeChild(f.lastChild);
}

function scoreTag() {
  return '<span class="fs">' + M.a + '-' + M.b + '</span>';
}

function sysLine(txt) {
  addFeed('sys', '<span class="ft">' + txt + '</span>');
}

function rally() {
  const p = rallyP();
  const win = Math.random() < p;
  if (win) {
    M.a++; M.lastWin = true;
    const mine = Math.random() < (G.pos === 'L' ? 0.10 : 0.26);
    if (mine) {
      M.pts++;
      M.kills++;
      let line;
      if (G.hand === 'L' && Math.random() < 0.45 && G.pos !== 'L') {
        line = pick(LEFT_LINES);
      } else {
        line = pick(PLAYS[G.pos]);
      }
      addFeed('me', scoreTag() + '<span class="ft"><b>' + esc(G.name) + '</b> — ' + line + '</span>');
    } else {
      const mate = pick(SURNAME) + pick(GIVEN);
      addFeed('me', scoreTag() + '<span class="ft">' + mate + '의 공격이 통했습니다</span>');
    }
  } else {
    M.b++; M.lastWin = false;
    const oppName = pick(M.opp.players);
    const t = pick(OPP_PLAYS).replace('${n}', oppName).replace('${me}', G.name);
    addFeed('opp', scoreTag() + '<span class="ft">' + t + '</span>');
  }
}

function shouldClutch(tgt) {
  if (M.clutch >= 1) return false;
  const dec = (M.setNow === 5) || (M.mySets === 2) || (M.oppSets === 2);
  if (!dec) return false;
  const mp = (M.a >= tgt - 1 && M.a > M.b) || (M.b >= tgt - 1 && M.b > M.a);
  return mp;
}

async function playSet(setNo) {
  const tgt = setNo === 5 ? 15 : 25;
  M.setNow = setNo;
  M.a = 0; M.b = 0;
  sysLine(setNo + '세트 시작 · ' + (setNo === 5 ? '15점제' : '25점제'));
  renderBoard();
  await sleep(420);
  let guard = 0;
  while (M && guard++ < 500) {
    if (M.a >= tgt && M.a - M.b >= 2) { await closeSet(true); return; }
    if (M.b >= tgt && M.b - M.a >= 2) { await closeSet(false); return; }
    if (shouldClutch(tgt)) { await runClutch(tgt); renderBoard(); await sleep(M.speed); continue; }
    rally();
    renderBoard();
    await sleep(M.speed);
  }
  if (M.a >= M.b) await closeSet(true); else await closeSet(false);
}

async function closeSet(win) {
  if (win) M.mySets++; else M.oppSets++;
  M.sets.push({ a: M.a, b: M.b });
  sysLine('세트 종료 · ' + M.a + ' : ' + M.b + (win ? '  우리 팀이 가져갑니다' : '  상대가 가져갑니다'));
  renderBoard();
  await sleep(600);
}

/* ----- clutch ----- */
function tacticProb(t) {
  const st = G.stats[t.stat];
  const men = G.stats.mental;
  let p = t.base + (st - 45) * t.slope + (men - 45) * 0.0024;
  p -= G.fatigue * 0.0009;
  if (G.hand === 'L' && (t.stat === 'spike' || t.stat === 'serve')) p += 0.035;
  if (isOverseas() && G.adapt < 60) p -= 0.02;
  return clamp(p, 0.08, 0.94);
}

async function runClutch(tgt) {
  M.clutch++;
  const list = TACTICS[G.pos].map(t => ({ t: t, p: tacticProb(t) }));
  const choice = await new Promise(res => renderClutch(list, res));
  const ok = Math.random() < choice.p;
  G.clutchStat.n++;
  if (ok) {
    M.a++; M.lastWin = true;
    if (Math.random() < 0.6) M.pts++;
    G.clutchStat.w++;
    G.popularity = clamp(G.popularity + (choice.t.pop || 0.6), 0, 100);
    G.stats.mental = clamp(G.stats.mental + 1, 1, 99);
  } else {
    M.b++; M.lastWin = false;
    G.stats.mental = clamp(G.stats.mental - 1, 1, 99);
  }
  G.fatigue = clamp(G.fatigue + 2, 0, 100);
  addFeed(ok ? 'big' : 'opp', scoreTag() + '<span class="ft"><b>' + esc(G.name) + '</b> — ' + (ok ? choice.t.win : choice.t.fail) + '</span>');
  save();
  await showClutchResult(ok, choice.t);
}

function renderClutch(list, resolve) {
  const el = document.createElement('div');
  el.className = 'clutch';
  const myMP = M.a > M.b;
  const setNo = M.setNow || (M.sets.length + 1);
  const deuce = M.a >= (setNo === 5 ? 15 : 25);
  const sub = myMP
    ? '이 한 점을 잡으면 경기가 끝납니다. 어떤 작전으로 마무리할까요?'
    : '상대에게 매치포인트. 한 점을 막아내야 경기가 계속됩니다.';
  el.innerHTML = '<div class="clutch-in">' +
    '<div class="clutch-tag">승부처 · ' + setNo + '세트</div>' +
    '<div class="clutch-score"><span>' + M.a + '</span> : ' + M.b + '</div>' +
    '<div class="clutch-title">' + (myMP ? '매치포인트! 마지막 한 점을 잡아라' : '상대 매치포인트 · 막아라') + '</div>' +
    '<div class="clutch-sub">' + sub + (deuce ? ' <b style="color:var(--amber)">듀스 승부</b>' : '') + '</div>' +
    '<div class="tacts">' + list.map((o, i) => {
      const t = o.t;
      const pct = Math.round(o.p * 100);
      return '<button class="tact' + (i === 0 ? ' t0' : '') + '" data-i="' + i + '">' +
        '<div><div class="tn">' + t.name + '</div>' +
        '<div class="td"><span class="risk-tag ' + t.risk + '">' + t.riskTxt + '</span>' +
        STATS.find(s => s.k === t.stat).n + ' ' + G.stats[t.stat] + ' · ' + t.desc + '</div></div>' +
        '<div class="pc"><b>' + pct + '%</b><i>성공 확률</i></div>' +
        '</button>';
    }).join('') + '</div>' +
    '</div>';
  document.body.appendChild(el);
  $$('.tact', el).forEach(b => {
    b.onclick = () => {
      const c = list[+b.dataset.i];
      el.remove();
      resolve(c);
    };
  });
}

function showClutchResult(ok, t) {
  return new Promise(res => {
    const el = document.createElement('div');
    el.className = 'clutch-result';
    el.innerHTML = '<div class="crbox">' +
      '<div class="crstamp ' + (ok ? 'ok' : 'no') + '">' + (ok ? '성공' : '실패') + '</div>' +
      '<div class="crtext">' + (ok ? t.win : t.fail) + '</div>' +
      '<div class="crmeta">' + (ok ? '결정적인 한 점! 분위기를 가져옵니다' : '상대가 한 점을 가져갑니다') + '</div>' +
      '</div>';
    document.body.appendChild(el);
    let done = false;
    const fin = () => { if (done) return; done = true; el.remove(); res(); };
    el.onclick = fin;
    setTimeout(fin, 1750);
  });
}

/* ----- match end ----- */
function applyMatchResult(win) {
  const kind = M.kind;
  const rows = [];
  const fatBefore = G.fatigue;
  G.season.m++; G.career.m++;
  if (win) { G.season.w++; G.career.w++; } else { G.career.l++; }
  G.season.pts += M.pts; G.career.pts += M.pts;

  let popBase = { 'hs-league': 2, 'hs-cup': 5, 'col-league': 3, 'col-cup': 6, 'pro-league': 2.5, 'pro-playoff': 6, 'os-league': 2.5, 'os-cup': 7, 'intl': 8 }[kind] || 2;
  if (isSemi()) popBase = kind === 'pro-playoff' ? 3 : 1.2;
  const pop = Math.round(win ? popBase : popBase * 0.35);
  if (pop > 0) { G.popularity = clamp(G.popularity + pop, 0, 100); rows.push(row('팬 인기도', '+' + pop, 'up')); }

  G.fatigue = clamp(G.fatigue + rnd(10, 16), 0, 100);
  G.injuryRisk = clamp(G.injuryRisk + rnd(4, 9), 0, 100);
  rows.push(row('피로도', '+' + Math.round(G.fatigue - fatBefore), 'down'));

  const pool = POS[G.pos].keys.concat(['stamina', 'mental']);
  const picked = [];
  for (let i = 0; i < 2; i++) {
    const k = pick(pool);
    if (picked.indexOf(k) >= 0) continue;
    picked.push(k);
    const dim = clamp(1 - (G.stats[k] - 70) / 55, 0.3, 1);
    const add = Math.max(0, Math.round(rnd(1, 2) * dim * (win ? 1.2 : 0.8)));
    if (add > 0) {
      G.stats[k] = clamp(G.stats[k] + add, 1, 99);
      rows.push(row(STATS.find(s => s.k === k).n, '+' + add, 'up'));
    }
  }

  if (win) {
    if (kind === 'hs-cup') { G.trophy.cup++; G.season.titles++; addAward('전국체전 우승'); rows.push(row('트로피', '전국체전 우승', 'gold')); }
    if (kind === 'col-cup') { G.season.titles++; addAward('U-리그 챔피언'); rows.push(row('트로피', 'U-리그 우승', 'gold')); }
    if (kind === 'pro-playoff') {
      G.trophy.league++; G.season.titles++;
      addAward(isSemi() ? '실업 챔피언' : 'V-리그 챔피언');
      rows.push(row('트로피', (isSemi() ? '실업' : 'V-리그') + ' 우승', 'gold'));
    }
    if (kind === 'os-cup') { G.trophy.intl++; G.season.titles++; addAward('국제 클럽대회 우승'); rows.push(row('트로피', '국제대회 우승', 'gold')); }
    if (kind === 'intl') { G.trophy.intl++; G.nationalGames++; addAward('국가대표 국제대회 우승'); rows.push(row('트로피', '국제대회 우승', 'gold')); }
  } else if (kind === 'intl') {
    G.nationalGames++;
  }

  if (G.stage === 'pro' && win) {
    const bonus = Math.round(salaryKRW() * 0.012);
    if (bonus > 0) { G.assets += bonus; rows.push(row('승리 수당', '+' + wonText(bonus), 'gold')); }
  }

  // injury roll
  if (G.injuryRisk > 62 && Math.random() < 0.28) {
    const turns = rnd(1, 2);
    G.injuryOut = turns;
    G.fatigue = clamp(G.fatigue + 15, 0, 100);
    G.injuryRisk = clamp(G.injuryRisk - 20, 0, 100);
    rows.push(row('부상', turns + '턴 결장', 'down'));
  }
  save();
  return rows;
}

async function finishMatch() {
  M.over = true;
  const win = M.mySets > M.oppSets;
  renderBoard();
  await sleep(480);
  const rows = applyMatchResult(win);
  const score = M.sets.map(s => s.a + ':' + s.b).join('  ');
  const kind = M.kind;
  const title = win ? '경기 승리' : '경기 패배';
  const sub = esc(G.team.short) + ' <b style="color:var(--accent)">' + M.mySets + '</b> : <b style="color:var(--danger)">' + M.oppSets + '</b> ' + esc(M.opp.short) +
    '<br><span style="color:var(--dim);font-size:12.5px">세트 스코어 ' + score + ' · 나의 득점 ' + M.pts + '점</span>';

  const noAdvance = !!M.noAdvance;
  M = null;
  UI.screen = 'hub';
  await showResultSheet({ title: title, sub: sub, rows: rows.join(''), btn: '계속' });
  UI.busy = false;
  if (noAdvance) { save(); render(); }
  else finishAction();
}

/* ------------------------------- pending events --------------------------- */
function renderPending() {
  const ev = G.pending[0];
  const app = $('#app');
  if (ev.type === 'season') { app.innerHTML = seasonHTML(ev.data); bindSeason(ev); return; }
  if (ev.type === 'route') { app.innerHTML = routeHTML(); bindRoute(); return; }
  if (ev.type === 'college') { app.innerHTML = collegeHTML(); bindCollege(); return; }
  if (ev.type === 'colchoice') { app.innerHTML = colchoiceHTML(); bindColchoice(); return; }
  if (ev.type === 'draft') { app.innerHTML = draftHTML(ev); bindDraft(ev); return; }
  if (ev.type === 'transfer') { app.innerHTML = transferHTML(ev.data); bindTransfer(ev); return; }
  if (ev.type === 'callup') { app.innerHTML = callupHTML(ev.data); bindCallup(ev); return; }
  if (ev.type === 'national') { app.innerHTML = nationalHTML(); bindNational(ev); return; }
  if (ev.type === 'retire') { app.innerHTML = retireHTML(); bindRetire(); return; }
  G.pending.shift(); save(); render();
}

function seasonHTML(d) {
  const yr = d.year;
  const title = d.isPro ? ('프로 ' + d.proYear + '년차')
    : d.stage === 'college' ? ('대학 ' + (d.colYear || 1) + '년차')
      : ('고' + d.yearIndex);
  const rows =
    row('경기', d.m + '경기 ' + d.w + '승 ' + (d.m - d.w) + '패') +
    row('시즌 득점', d.pts + '점') +
    row('팬 인기도', '+' + d.popGain, 'up') +
    (d.awards.length ? row('수상', d.awards.join(' · '), 'gold') : '') +
    (d.isPro ? row('연봉 수령', wonText(d.earned), 'gold') : '') +
    (d.isPro && d.newSalary ? row('다음 시즌 연봉', salaryFmt(d.newSalary), 'up') : '');

  const headline = d.awards.indexOf('MVP') >= 0 ? 'MVP' : d.awards.length ? d.awards[0] : d.perf >= 70 ? '최고의 시즌' : '시즌 종료';
  return '<div class="evscreen">' +
    '<div class="evhead"><div class="evkick">' + yr + ' 시즌</div>' +
    '<h2>' + title + ' <em>' + headline + '</em></h2>' +
    '<p>' + yr + ' 시즌이 끝났습니다. 기록을 돌아봅니다.</p></div>' +
    '<div class="stats" style="margin-top:6px">' + rows + '</div>' +
    '</div>';
}
function salaryFmt(v) { return G.cur === 'KRW' ? wonText(v) : (leagueOf() ? leagueOf().sym + (v >= 1e6 ? (v / 1e6).toFixed(1).replace(/\.0$/, '') + 'M' : Math.round(v / 1e3) + 'K') : wonText(v)); }

function bindSeason(ev) {
  const el = document.createElement('div');
  el.style.marginTop = '18px';
  el.innerHTML = '<button class="btn" id="next">계속</button>';
  $('#app').appendChild(el);
  $('#next').onclick = () => { G.pending.shift(); save(); render(); };
}

/* ----- 고교 졸업 진로 선택 ----- */
function routeHTML() {
  const ov = Math.round(overall());
  const ready = ov >= 68;
  return '<div class="evscreen">' +
    '<div class="evhead"><div class="evkick">고교 졸업 · 진로 선택</div>' +
    '<h2>대학 진학? <em>프로 도전?</em></h2>' +
    '<p>고3 시즌이 끝났습니다. 대학 무대에서 더 키우거나,<br>지금 바로 프로 무대에 도전할 수 있습니다.</p></div>' +
    '<div class="kv">' +
    '<div class="k"><div class="kk">종합 능력</div><div class="vv">' + ov + '</div></div>' +
    '<div class="k"><div class="kk">고교 통산</div><div class="vv" style="font-size:16px">' + G.career.m + '경기 ' + G.career.w + '승</div></div>' +
    '<div class="k"><div class="kk">수상</div><div class="vv">' + (G.career.awards.length ? G.career.awards.length + '회' : '—') + '</div></div>' +
    '<div class="k"><div class="kk">팬 인기도</div><div class="vv">' + Math.round(G.popularity) + '</div></div>' +
    '</div>' +
    '<div class="hint" style="margin-top:14px">' + (ready
      ? '<b>지금 실력이면 얼리 드래프트에서도 통합니다.</b> 그래도 대학 3년을 보내면 드래프트 순위와 첫 연봉이 더 올라갑니다.'
      : '대학에서 3년 더 뛰며 스탯과 수상 실적을 쌓으면 드래프트 순위가 크게 올라갑니다.') + '</div>' +
    '<div style="margin-top:18px">' +
    '<button class="btn" id="tocollege">대학 진학 · U-리그</button>' +
    '<button class="btn ghost" id="early">프로 얼리 드래프트 도전</button>' +
    '</div></div>';
}
function bindRoute() {
  $('#tocollege').onclick = () => { G.pending.shift(); pushPending({ type: 'college' }); save(); render(); };
  $('#early').onclick = () => { const yr = seasonYear() + 1; G.pending.shift(); pushPending({ type: 'draft', data: { year: yr } }); save(); render(); };
}

/* ----- 대학 선택 ----- */
function collegeHTML() {
  const rows = COLLEGE_TEAMS.map((t, i) =>
    '<button class="teamrow" data-c="' + i + '">' +
    '<span class="tname">' + t.short + '</span>' +
    '<span class="tag">' + t.tag + '</span>' +
    '<b class="tr">' + t.rating + '</b>' +
    '</button>').join('');
  return '<div class="evscreen">' +
    '<div class="evhead"><div class="evkick">대학 진학 · U-리그</div>' +
    '<h2>대학 배구팀 <em>선택</em></h2>' +
    '<p>U-리그에서 뛸 대학을 고르세요. 팀 레이팅이 높을수록<br>강한 상대와 붙지만, 그만큼 평가도 올라갑니다.</p></div>' +
    '<div class="teamlist">' + rows + '</div>' +
    '<div class="foot"><span class="fnote">대학 3년 과정입니다. 두 시즌을 마치면<br>프로 조기 지명에 도전할 수 있습니다.</span></div>' +
    '</div>';
}
function bindCollege() {
  $$('[data-c]').forEach(b => b.onclick = () => {
    const t = COLLEGE_TEAMS[+b.dataset.c];
    G.team = { name: t.name, short: t.short, rating: t.rating, country: 'KR', leagueKey: 'COL', league: COLLEGE_LEAGUE };
    G.stage = 'college';
    G.colYear = 1;
    G.collegeName = t.name;
    G.age = Math.max(G.age, 19);
    G.turn = 0;
    G.pending.shift(); save(); render();
  });
}

/* ----- 대학 조기 지명 선택 ----- */
function colchoiceHTML() {
  const ov = Math.round(overall());
  return '<div class="evscreen">' +
    '<div class="evhead"><div class="evkick">대학 3년차 진입</div>' +
    '<h2>프로 <em>조기 지명</em> 도전?</h2>' +
    '<p>U-리그 두 시즌을 마쳤습니다. 지금 드래프트에 나가면<br>프로 커리어가 한 시즌 빨라집니다.</p></div>' +
    '<div class="kv">' +
    '<div class="k"><div class="kk">종합 능력</div><div class="vv">' + ov + '</div></div>' +
    '<div class="k"><div class="kk">통산 경기</div><div class="vv" style="font-size:16px">' + G.career.m + '경기 ' + G.career.w + '승</div></div>' +
    '<div class="k"><div class="kk">수상</div><div class="vv">' + (G.career.awards.length ? G.career.awards.length + '회' : '—') + '</div></div>' +
    '<div class="k"><div class="kk">팬 인기도</div><div class="vv">' + Math.round(G.popularity) + '</div></div>' +
    '</div>' +
    '<div class="hint" style="margin-top:14px"><b>한 시즌 더 뛰면</b> 드래프트 평가와 첫 연봉이 올라갑니다. 대학 3년차를 마치면 자동으로 드래프트에 나갑니다.</div>' +
    '<div style="margin-top:18px">' +
    '<button class="btn" id="godraft">프로 드래프트 도전</button>' +
    '<button class="btn ghost" id="stay">대학에 남기</button>' +
    '</div></div>';
}
function bindColchoice() {
  $('#godraft').onclick = () => { const yr = seasonYear(); G.pending.shift(); pushPending({ type: 'draft', data: { year: yr } }); save(); render(); };
  $('#stay').onclick = () => { G.pending.shift(); save(); render(); };
}

/* ----- draft ----- */
function draftTier() {
  const ov = overall();
  const awards = G.career.awards.length;
  const score = ov * 0.82 + awards * 3 + G.career.w * 0.45 + G.popularity * 0.18 + (G.colYear ? 6 + Math.min(G.colYear, 4) * 2 : 0);
  if (score >= 88) return { n: 1, txt: '1라운드 1순위', salary: 50000000, rank: 1 };
  if (score >= 81) return { n: 2, txt: '1라운드 2순위', salary: 42000000, rank: 2 };
  if (score >= 74) return { n: 3, txt: '1라운드 4순위', salary: 36000000, rank: 4 };
  if (score >= 66) return { n: 4, txt: '2라운드', salary: 30000000, rank: 8 };
  if (score >= 58) return { n: 5, txt: '3라운드', salary: 26000000, rank: 13 };
  if (score >= 50) return { n: 6, txt: '수련선수 계약', salary: 24000000, rank: 20 };
  return { n: 7, txt: '낙방', salary: 22000000, rank: 0 };
}

function draftHTML(ev) {
  const draftYear = (ev && ev.data && ev.data.year) || seasonYear() + 1;
  const tier = draftTier();
  const board = [];
  const teams = PRO_TEAMS.slice().sort((a, b) => a.rating - b.rating);
  const names = [];
  for (let i = 0; i < 5; i++) names.push(pick(SURNAME) + pick(GIVEN));
  for (let i = 0; i < 5; i++) {
    const pickNo = i + 1;
    const isMe = tier.rank === pickNo;
    board.push('<div class="dpick' + (isMe ? ' me' : '') + '">' +
      '<span class="dn">' + pickNo + '</span>' +
      '<span class="dwho">' + (isMe ? esc(G.name) : names[i]) + '</span>' +
      '<span class="dteam">' + (isMe ? teams[i].short : teams[i].short) + '</span>' +
      '</div>');
  }
  if (tier.rank > 5) {
    board.push('<div class="dpick me"><span class="dn">' + tier.rank + '</span><span class="dwho">' + esc(G.name) + '</span><span class="dteam">' + (tier.rank ? teams[0].short : '미지명') + '</span></div>');
  }

  const ov = Math.round(overall());
  const scout = ov >= 75 ? '즉시 전력감. 프로 무대에서도 통할 재목으로 평가됩니다.'
    : ov >= 66 ? '가능성이 큰 선수. 구단 육성 시스템에 따라 빠르게 성장할 수 있습니다.'
      : ov >= 58 ? '기본기는 갖췄지만 결정력이 과제입니다. 시간이 필요합니다.'
        : '평가가 갈리는 선수입니다. 보여줄 시간이 부족했습니다.';

  const semiOff = semiTeamFor(G.name);
  const canCollege = G.stage === 'hs';
  const missTxt = '아쉽게 지명받지 못했습니다.<br>' + (canCollege
    ? '대학 무대에서 다시 도전하거나, <b>' + esc(semiOff.name) + '</b>에서 기회를 노릴 수 있습니다.'
    : esc(semiOff.name) + '에서 다시 기회를 노립니다.');

  return '<div class="evscreen">' +
    '<div class="evhead"><div class="evkick">' + draftYear + ' V-리그 신인 드래프트</div>' +
    '<h2>프로 <em>신인 드래프트</em></h2>' +
    '<p>' + (G.colYear ? 'U-리그 ' + Math.max(1, G.colYear - 1) + '시즌 · 대학 기록까지 평가에 반영됩니다.' : '고교 3년의 기록이 지명 순위를 결정합니다.') + '</p></div>' +
    '<div class="draftboard">' + board.join('') + '</div>' +
    '<div class="kv" style="margin-top:12px">' +
    '<div class="k"><div class="kk">종합 능력</div><div class="vv">' + ov + '</div></div>' +
    '<div class="k"><div class="kk">' + (G.colYear ? '대학까지 성적' : '고교 성적') + '</div><div class="vv" style="font-size:16px">' + G.career.w + '승 ' + G.career.l + '패</div></div>' +
    '<div class="k"><div class="kk">수상</div><div class="vv">' + (G.career.awards.length ? G.career.awards.length + '회' : '—') + '</div></div>' +
    '<div class="k"><div class="kk">출신</div><div class="vv" style="font-size:16px">' + (G.colYear ? esc(G.team.short) : esc(G.hsSchool || '고교')) + '</div></div>' +
    '</div>' +
    '<div style="text-align:center;margin-top:16px">' +
    '<div class="lbl">지명 결과</div>' +
    '<div style="font-family:\'Black Han Sans\',sans-serif;font-size:30px;color:var(--accent);margin-top:6px">' + tier.txt + '</div>' +
    '<div class="sh-sub" style="margin-top:8px">' + (tier.rank ? scout : missTxt) + '</div>' +
    '</div>' +
    '<div id="draftbtn" style="margin-top:18px"></div>' +
    '</div>';
}

function bindDraft(ev) {
  const tier = draftTier();
  const holder = $('#draftbtn');
  const draftYear = (ev && ev.data && ev.data.year) || seasonYear() + 1;

  const signPro = () => {
    const teams = PRO_TEAMS.slice().sort((a, b) => a.rating - b.rating);
    const idx = tier.rank >= 8 ? 0 : Math.max(0, tier.rank - 1);
    const team = teams[idx];
    G.team = { name: team.name, short: team.short, rating: team.rating, country: 'KR', leagueKey: 'KR', league: 'V-리그' };
    G.cur = 'KRW';
    G.salary = tier.salary;
    G.stage = 'pro';
    G.proYear = 1;
    G.age = Math.max(G.age, 19);
    G.proStartYear = draftYear;
    G.yearIndex = 0;
    G.turn = 0;
    G.draft = tier.txt;
    G.adapt = 100;
    G.pending.shift();
    save();
    UI.screen = 'hub';
    render();
  };

  const signSemi = () => {
    G.team = semiTeamObj(semiTeamFor(G.name));
    G.cur = 'KRW';
    G.salary = tier.salary;
    G.stage = 'pro';
    G.proYear = 1;
    G.age = Math.max(G.age, 19);
    G.proStartYear = draftYear;
    G.yearIndex = 0;
    G.turn = 0;
    G.draft = tier.txt;
    G.adapt = 100;
    G.pending.shift();
    save();
    UI.screen = 'hub';
    render();
  };

  const goCollege = () => {
    G.pending.shift();
    pushPending({ type: 'college' });
    save();
    render();
  };

  if (tier.rank > 0) {
    holder.innerHTML = '<button class="btn" id="sign">계약서에 서명</button>';
    $('#sign').onclick = signPro;
    return;
  }
  // 미지명: 고졸자는 대학 진학(U-리그)과 실업팀 입단 중 선택, 대학 출신은 실업팀으로
  if (G.stage === 'hs') {
    holder.innerHTML = '<button class="btn" id="tocol">대학 진학 (U-리그)</button>' +
      '<button class="btn ghost" id="gosemi">실업팀 입단</button>';
    $('#tocol').onclick = goCollege;
    $('#gosemi').onclick = signSemi;
  } else {
    holder.innerHTML = '<button class="btn" id="gosemi">실업팀 입단</button>';
    $('#gosemi').onclick = signSemi;
  }
}

/* ----- callup (실업 → V-리그) ----- */
function callupHTML(off) {
  return '<div class="evscreen">' +
    '<div class="evhead"><div class="evkick">V-리그 콜업</div>' +
    '<h2>V-리그 <em>콜업</em></h2>' +
    '<p>실업 무대에서의 활약을 지켜본 구단이 부름을 보냈습니다.</p></div>' +
    '<div class="offer">' +
    '<div class="oh"><div class="ol"><span class="lg">V-리그</span>대한민국 · V-리그</div>' +
    '<div class="ot">' + esc(off.team.name) + '</div></div>' +
    '<div class="ob">' +
    '<div class="orow"><span>연봉</span><b style="color:var(--amber)">' + wonText(off.salary) + '</b></div>' +
    '<div class="orow"><span>리그 수준</span><b>팀 레이팅 ' + off.team.rating + '</b></div>' +
    '<div class="orow"><span>현재 소속</span><b>' + esc(G.team.name) + '</b></div>' +
    '</div></div>' +
    '<div class="hint" style="margin-top:14px">정식 계약으로 V-리그 무대를 밟을 기회입니다. 잡으면 커리어가 달라집니다.</div>' +
    '<div id="cbtn" style="margin-top:18px"></div>' +
    '</div>';
}

function bindCallup(ev) {
  const off = ev.data;
  const holder = $('#cbtn');
  holder.innerHTML = '<button class="btn" id="accept">콜업 수락</button><button class="btn ghost" id="decline">잔류</button>';
  $('#accept').onclick = () => {
    G.team = { name: off.team.name, short: off.team.short, rating: off.team.rating, country: 'KR', leagueKey: 'KR', league: 'V-리그' };
    G.salary = off.salary;
    G.cur = 'KRW';
    G.popularity = clamp(G.popularity + 5, 0, 100);
    G.pending.shift();
    save(); UI.screen = 'hub'; render();
  };
  $('#decline').onclick = () => {
    G.pending.shift();
    save(); UI.screen = 'hub'; render();
  };
}

/* ----- transfer ----- */
function transferHTML(off) {
  const L = LEAGUES[off.leagueKey];
  const krw = Math.round(off.salary * L.rate);
  const cur = L.sym + (off.salary >= 1e6 ? (off.salary / 1e6).toFixed(1).replace(/\.0$/, '') + 'M' : Math.round(off.salary / 1e3) + 'K');
  const diff = krw - salaryKRW();
  return '<div class="evscreen">' +
    '<div class="evhead"><div class="evkick">해외 이적 오퍼</div>' +
    '<h2>해외 리그 <em>오퍼</em></h2>' +
    '<p>당신의 활약을 지켜본 구단이 접근했습니다.</p></div>' +
    '<div class="offer">' +
    '<div class="oh"><div class="ol"><span class="lg">' + L.key + '</span>' + L.country + ' · ' + L.name + '</div>' +
    '<div class="ot">' + esc(off.team.name) + '</div></div>' +
    '<div class="ob">' +
    '<div class="orow"><span>연봉</span><b style="color:var(--amber)">' + cur + '</b></div>' +
    '<div class="orow"><span>원화 환산</span><b>' + wonText(krw) + ' <span style="color:' + (diff >= 0 ? 'var(--mint)' : 'var(--danger)') + ';font-size:12px">(' + (diff >= 0 ? '+' : '') + wonText(Math.abs(diff)).replace('원', '') + ')</span></b></div>' +
    '<div class="orow"><span>리그 수준</span><b>팀 레이팅 ' + off.team.rating + '</b></div>' +
    '<div class="orow"><span>국제대회</span><b>' + L.cup + '</b></div>' +
    '</div></div>' +
    '<div class="kv" style="margin-top:12px">' +
    '<div class="k"><div class="kk">현재 소속</div><div class="vv" style="font-size:15px">' + esc(G.team.name) + '</div></div>' +
    '<div class="k"><div class="kk">새 소속</div><div class="vv" style="font-size:15px;color:var(--amber)">' + esc(off.team.name) + '</div></div>' +
    '<div class="k"><div class="kk">현재 연봉</div><div class="vv" style="font-size:15px">' + salaryText() + '</div></div>' +
    '<div class="k"><div class="kk">제안 연봉</div><div class="vv" style="font-size:15px;color:var(--amber)">' + cur + '</div></div>' +
    '</div>' +
    '<div class="hint" style="margin-top:14px"><b>현지 적응</b>이 필요합니다. 낯선 언어와 생활 속에서 멘탈 관리가 중요해집니다.</div>' +
    '<div id="tbtn" style="margin-top:18px"></div>' +
    '</div>';
}

function bindTransfer(ev) {
  const off = ev.data;
  const L = LEAGUES[off.leagueKey];
  const holder = $('#tbtn');
  holder.innerHTML = '<button class="btn" id="accept">이적 수락</button><button class="btn ghost" id="decline">잔류</button>';
  $('#accept').onclick = () => {
    G.team = {
      name: off.team.name, short: off.team.short, rating: off.team.rating,
      country: L.country, leagueKey: L.key, league: L.name
    };
    G.salary = off.salary;
    G.cur = L.cur;
    G.adapt = 30;
    G.popularity = clamp(G.popularity + 4, 0, 100);
    G.pending.shift();
    save();
    UI.screen = 'hub';
    render();
  };
  $('#decline').onclick = () => {
    G.popularity = clamp(G.popularity + 1, 0, 100);
    G.pending.shift();
    save();
    UI.screen = 'hub';
    render();
  };
}

/* ----- national team ----- */
function nationalHTML() {
  return '<div class="evscreen">' +
    '<div class="evhead"><div class="evkick">국가대표 발탁</div>' +
    '<h2>국가대표 <em>발탁</em></h2>' +
    '<p>태극마크를 달 기회가 찾아왔습니다.<br>국제대회 무대에서 실력을 증명하세요.</p></div>' +
    '<div class="kv">' +
    '<div class="k"><div class="kk">종합 능력</div><div class="vv">' + Math.round(overall()) + '</div></div>' +
    '<div class="k"><div class="kk">팬 인기도</div><div class="vv">' + Math.round(G.popularity) + '</div></div>' +
    '<div class="k"><div class="kk">프로 경력</div><div class="vv">' + G.proYear + '년차</div></div>' +
    '<div class="k"><div class="kk">보유 트로피</div><div class="vv">' + (G.trophy.league + G.trophy.cup + G.trophy.intl) + '회</div></div>' +
    '</div>' +
    '<div class="hint" style="margin-top:14px">대표팀 합류 시 국제대회 경기가 즉시 시작됩니다. 승리하면 큰 인기와 트로피를 얻습니다.</div>' +
    '<div id="nbtn" style="margin-top:18px"></div>' +
    '</div>';
}

function bindNational(ev) {
  const holder = $('#nbtn');
  holder.innerHTML = '<button class="btn" id="join">대표팀 합류</button><button class="btn ghost" id="pass">이번엔 사양</button>';
  $('#join').onclick = () => {
    G.national = true;
    G.pending.shift();
    save();
    UI.screen = 'hub';
    render();
    setTimeout(() => {
      const o = pick(INTL_OPP);
      startMatch('intl', {
        opp: { name: o.name, short: o.short, rating: o.rating, players: oppPlayers(6, true) },
        title: '국가대표 국제대회', noAdvance: true
      });
    }, 260);
  };
  $('#pass').onclick = () => {
    G.pending.shift();
    save();
    UI.screen = 'hub';
    render();
  };
}

/* ----- retire / career card ----- */
function careerGrade() {
  const c = G.career;
  const mvp = c.awards.filter(a => a.name === 'MVP').length;
  const b7 = c.awards.filter(a => a.name === '베스트7').length;
  const titles = G.trophy.cup + G.trophy.league + G.trophy.intl;
  const score =
    titles * 9 + mvp * 8 + b7 * 3 +
    c.pts / 55 + winRate() * 46 +
    (G.national ? 10 : 0) + (c.peak - 50) * 0.55 + G.popularity * 0.22;
  let g = 'C';
  if (score >= 112) g = 'S';
  else if (score >= 92) g = 'A';
  else if (score >= 72) g = 'B';
  else g = 'C';
  return { g: g, score: Math.round(score) };
}

function teamFlow() {
  const arr = [G.hsSchool || '고교'];
  if (G.collegeName) arr.push(G.collegeName);
  if (G.stage === 'retired' && G.team && G.team.name) arr.push(G.team.name);
  else if (G.draft && G.team && G.team.name) arr.push(G.team.name);
  const out = [];
  arr.forEach(x => { if (out[out.length - 1] !== x) out.push(x); });
  return out.join(' → ');
}

function retireHTML() {
  const c = G.career;
  const grade = careerGrade();
  const mvp = c.awards.filter(a => a.name === 'MVP').length;
  const b7 = c.awards.filter(a => a.name === '베스트7').length;
  const titles = G.trophy.cup + G.trophy.league + G.trophy.intl;
  const awards = c.awards.slice(-8).map(a => '<span class="chip gold">' + a.name + '</span>').join('');
  return '<div class="evscreen">' +
    '<div class="evhead"><div class="evkick">커리어 총결산</div>' +
    '<h2>은퇴 · <em>커리어 총결산</em></h2></div>' +
    '<div class="bigresult"><div class="grade">' + grade.g + '</div><div class="gl2">커리어 등급</div></div>' +
    '<div class="tcard">' +
    '<div class="th"><div class="tname">' + esc(G.name) + '</div>' +
    '<div class="tsub">' + POS[G.pos].code + ' · ' + POS[G.pos].name + ' · ' + (G.hand === 'L' ? '왼손' : '오른손') + '</div>' +
    '<div class="teamflow" style="margin-top:10px">' + esc(teamFlow()) + '</div></div>' +
    '<div class="tb">' +
    row('통산 경기', c.m + '경기 ' + c.w + '승 ' + c.l + '패') +
    row('승률', (winRate() * 100).toFixed(1) + '%', 'up') +
    row('통산 득점', c.pts.toLocaleString('ko-KR') + '점') +
    row('우승', titles + '회', 'gold') +
    row('MVP / 베스트7', mvp + '회 / ' + b7 + '회', 'gold') +
    row('최고 연봉', wonText(G.maxSalary), 'gold') +
    row('통산 자산', wonText(G.assets)) +
    row('국가대표', (G.national ? '발탁' : '—') + (G.nationalGames ? ' · ' + G.nationalGames + '경기' : '')) +
    row('최고 종합 능력', Math.round(c.peak)) +
    '</div></div>' +
    (awards ? '<div class="shelf" style="margin-top:12px">' + awards + '</div>' : '') +
    '<div style="margin-top:20px"><button class="btn" id="newcareer">새 커리어 시작</button></div>' +
    '</div>';
}

function bindRetire() {
  const b = $('#newcareer');
  if (b) b.onclick = () => resetGame();
}

/* --------------------------------- boot ----------------------------------- */
(function boot() {
  G = load();
  if (G && G.stage === 'retired') UI.screen = 'hub';
  if (!G) UI.screen = 'create';
  render();
})();
