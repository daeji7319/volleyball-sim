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

/* ============================================================================
   🌐 언어 전환 (한국어 / English)
   화면에 그려진 텍스트 노드와 속성만 바꾼다 — 세이브 데이터·게임 로직·
   한국어 화면은 손대지 않는다. 그래서 KO 로 되돌리면 원문이 그대로 돌아온다.
   ========================================================================== */
const LANG_KEY = 'vb:lang';
const I18N_HANGUL = /[가-힣]/;
const I18N_ATTRS = ['placeholder', 'aria-label', 'title', 'alt'];
const DOC_TITLE_KO = '배구선수 키우기 - V-리그·대학 U-리그 커리어 시뮬레이션';
const DOC_TITLE_EN = 'Volleyball Career Simulator — V-League & College Career';

/* @I18N-DATA-START */
/* 한국어 문장 → 영어 문장. 화면에 한 덩어리로 찍히는 문장 단위로 적는다.
   숫자 자리는 # — 어떤 숫자든 같은 문장으로 본다. */
const I18N_EN = {
  '운영자에게 후원하기 · 케이뱅크 888004552254 (탭하면 계좌번호 복사)': 'Support the developer · KBank 888004552254 (tap to copy the account number)',
  '후원': 'Support',
  '케이뱅크': 'KBank',
  '언어 / Language': 'Language',
  '한국어': 'Korean',
  '로그인 · 클라우드 선수 저장': 'Sign in · cloud save',
  '로그인 · 저장': 'Sign in · save',
  '방문자 수': 'Visitors',
  '이 게임을 하려면 자바스크립트를 켜 주세요.': 'Please turn on JavaScript to play this game.',
  '계정 · 내 선수': 'Account · my players',
  '계정 · 클라우드 선수 저장': 'Account · cloud saves',
  '계정 · 클라우드에 저장한 선수': 'Account · players saved to the cloud',
  '배구선수': 'Volleyball',
  '키우기': 'Career',
  '고교·유스 무대에서 시작해 드래프트, 프로, 해외 리그까지.': 'Start in high school or a youth team, then go through the draft, the pros and overseas leagues.',
  '당신의 커리어를 직접 만들어 보세요.': 'Build your own career.',
  '커리어 시뮬레이션': 'career simulation',
  '선수 정보': 'Player info',
  '고교 선택': 'Choose a high school',
  '유스팀 선택': 'Choose a youth team',
  '선수 이름': 'Player name',
  '예: 이현우': 'e.g. Liam Park',
  '국적': 'Nationality',
  '대표팀 · 커리어 시작 무대': 'National team · where your career starts',
  '성별': 'Gender',
  '남자 V-리그 · 남자 고교/대학/실업': 'Men\'s V-League · men\'s HS / college / semi-pro',
  '여자 V-리그 · 여고/여대부/실업': 'Women\'s V-League · girls\' HS / college / semi-pro',
  '포지션': 'Position',
  '주포 · 리시브 겸업': 'Main attacker · reception',
  '라이트 공격수': 'Right-side attacker',
  '속공 · 블로킹': 'Quick attack · blocking',
  '경기 조율': 'Runs the offense',
  '수비 전문': 'Defense specialist',
  '등번호': 'Jersey number',
  '1 ~ 99 · 유니폼 번호': '1–99 · shirt number',
  '등번호 1에서 99': 'Jersey number from 1 to 99',
  '🎲 랜덤': '🎲 Random',
  '허브 선수 카드와 은퇴 총결산에': 'Shown on your player card and career summary as',
  '로 표시됩니다. 자주 쓰는 번호를 탭하거나 직접 입력하세요.': '. Tap a common number or type your own.',
  '주 사용 손': 'Dominant hand',
  '안정적인 각도 · 스파이크 +1': 'Steady angle · Spike +1',
  '변칙 각도 · 아포짓 보너스': 'Unusual angle · opposite bonus',
  '오른손잡이': 'Right-handed',
  '왼손잡이': 'Left-handed',
  '안정적인 타점과 멘탈 +1. 모든 포지션에서 무난하게 강합니다.': 'Steady contact point and Mental +1. Solid in every position.',
  '오른쪽(아포짓) 공격과 서브에서 변칙 각도 보너스. 경기 승부처에서': 'Bonus angles on right-side attacks and serves. In clutch moments you get',
  ', 전용 중계 로그가 나옵니다.': ', plus dedicated commentary lines.',
  '진행 상황은 자동 저장됩니다.': 'Your progress saves automatically.',
  '언제 닫아도 이어서 할 수 있어요.': 'Close any time and pick up where you left off.',
  '선택': 'Choose',
  '커리어를 시작할 팀을 고르세요.': 'Pick the team where your career begins.',
  '커리어 시작': 'Start career',
  '← 이전 단계': '← Back',
  '다음: 고교 선택': 'Next: high school',
  '다음: 유스팀 선택': 'Next: youth team',
  '팀 레이팅이 높을수록 강한 상대와 붙지만,': 'A higher team rating means tougher opponents,',
  '그만큼 평가도 올라갑니다.': 'but your own rating rises too.',
  '팀 레이팅이 높을수록 강한 상대와 붙지만,<br>그만큼 평가도 올라갑니다.': 'A higher team rating means tougher opponents, but your own rating rises too.',
  '8팀 중에서 선택합니다': 'Choose from 8 teams',
  '팀 레이팅이 높을수록 강한 상대와 붙지만, 그만큼 평가도 올라갑니다.': 'A higher team rating means tougher opponents, but your own rating rises too.',
  '한국 고교 → KOVO 드래프트·대학·실업 → V-리그 → 해외 진출. 남자부는 병역·병역특례가 적용됩니다.': 'Korean high school → KOVO draft, college or semi-pro → V-League → overseas. Men also serve military duty or get an exemption.',
  '일본 고교 → 일본 대학 또는': 'Japanese high school → Japanese college or the',
  '드래프트 → 유럽·V-리그(아시아쿼터) 이적. 한국 병역 대상이 아닙니다.': 'draft → moves to Europe or the V-League (Asian quota). No Korean military service.',
  '무대 → SV.리그·유럽 빅리그·V-리그(외국인 선수) 오퍼. 한국 병역 대상이 아닙니다.': 'stage → offers from the SV.League, top European leagues and the V-League (import player). No Korean military service.',
  '→ 자국 프로 리그 → SV.리그·유럽·V-리그(외국인 선수) 이적. 한국 병역 대상이 아닙니다.': '→ your home pro league → moves to the SV.League, Europe or the V-League (import player). No Korean military service.',
  '커리어를 시작할 팀을 고르세요.<br>팀 레이팅이 높을수록 강한 상대와 붙지만,<br>그만큼 평가도 올라갑니다.': 'Pick where your career begins. A higher team rating means tougher opponents, but your rating rises too.',
  '생중계': 'LIVE',
  '컨디션': 'Condition',
  '부상 위험': 'Injury risk',
  '현지 적응': 'Adaptation',
  '소속 리그': 'League',
  '연봉': 'Salary',
  '자산': 'Savings',
  '팬 인기도': 'Popularity',
  '능력치': 'Attributes',
  '종합': 'OVR',
  '수상 기록': 'Honours',
  '경기': 'Matches',
  '현역 은퇴': 'Retire now',
  '단계 · 지금까지 기록으로 총결산': 'stage · summarize your career so far',
  '새 커리어 시작': 'Start a new career',
  '정규리그 최종 순위': 'Final regular-season table',
  '내 시즌 기록': 'My season stats',
  '포스트시즌': 'Postseason',
  '순위표 · 기록': 'Standings · stats',
  '개인 훈련': 'Solo training',
  '휴식 / 재활': 'Rest / Rehab',
  '미디어 · 협상': 'Media · Negotiation',
  '미디어': 'Media',
  '프로 데뷔 후 해금': 'Unlocks after your pro debut',
  '시즌 결산': 'Season review',
  '리그전 자동 진행': 'Simulate the league',
  '정규리그 자동 진행': 'Simulate the regular season',
  '트레이드 요청': 'Trade request',
  '자산 상점': 'Asset Shop',
  '보유 중': 'Owned',
  '구매 완료': 'Purchased',
  '자산이 부족합니다': 'Not enough funds',
  '카본 배구화': 'Carbon Court Shoes',
  '프로 보호대 세트': 'Pro Knee & Elbow Pads',
  '개인 피지컬 코치': 'Personal Physical Coach',
  '전담 전력분석 코치': 'Dedicated Video Analyst',
  '스포츠 세단': 'Sports Sedan',
  '한강뷰 아파트': 'Han River Apartment',
  '펜트하우스': 'Penthouse',
  '모교 배구부 발전기금': 'Alma Mater Donation',
  '단독 팬미팅 개최': 'Solo Fan Meeting',
  '유소년 배구 캠프': 'Youth Volleyball Camp',
  '타 구단과 이적 협상 · 1회': 'Negotiate with another club · once',
  '이번 시즌 요청 완료': 'Already requested this season',
  '이번 시즌 훈련 완료': 'Training done this season',
  '이번 시즌 휴식 완료': 'Rest done this season',
  '이번 시즌 일정 종료': 'No media left this season',
  '부상 결장': 'Injured',
  '결장': 'OUT',
  '치료 · 재활': 'Treatment · Rehab',
  '⏩ 포스트시즌 스킵': '⏩ Skip the postseason',
  '⏩ 대회 자동 스킵': '⏩ Skip international matches',
  '⏩ 남은 대회 스킵': '⏩ Skip remaining matches',
  '부상 결장 중 · 팀이 대신 치릅니다': 'Injured · the team plays without you',
  '부상 결장 · 이번 경기 출전 불가': 'Injured · cannot play this match',
  '포스트시즌 스킵': 'Skip the postseason',
  '선수 카드': 'Player card',
  '주요 경기 하이라이트': 'Season highlights',
  '내 시즌 개인 기록': 'My season stats',
  '최종 순위표': 'Final standings',
  '최종 순위': 'Final rank',
  '정규리그 전적': 'Regular-season record',
  '시즌 득점': 'Season points',
  '승점': 'Pts',
  '승률': 'Win rate',
  '최고 연봉': 'Top salary',
  '통산 자산': 'Career earnings',
  '국가대표': 'National team',
  '트로피': 'Trophy',
  '아직 트로피가 없습니다': 'No trophies yet',
  '수상': 'Awards',
  '연봉 · FA 임박': 'Salary · free agency soon',
  '득점': 'Points',
  '경기당 득점': 'Points per match',
  '공격성공률': 'Attack success',
  '디그': 'Digs',
  '서브에이스': 'Aces',
  '블로킹': 'Blocks',
  '세트 성공률': 'Set success',
  '세트 성공': 'Successful sets',
  '리시브 효율': 'Reception efficiency',
  '리시브 정확': 'Perfect receptions',
  '디그 성공': 'Digs',
  '디그/수비 성공률': 'Dig success',
  '통산 리시브 효율': 'Career reception efficiency',
  '통산 리시브 정확': 'Career perfect receptions',
  '통산 디그': 'Career digs',
  '통산 디그/수비 성공률': 'Career dig success',
  '통산 득점': 'Career points',
  '통산 경기': 'Career matches',
  '은퇴 나이': 'Retirement age',
  '최고 종합 능력': 'Peak overall',
  '커리어 등급': 'Career grade',
  '커리어 총결산': 'Career summary',
  '은퇴 ·': 'Retired ·',
  'MVP / 베스트7': 'MVP / Best 7',
  '발탁': 'Capped',
  '아웃사이드 히터 맞춤 훈련': 'Outside hitter training',
  '아포짓 맞춤 훈련': 'Opposite training',
  '미들블로커 맞춤 훈련': 'Middle blocker training',
  '세터 맞춤 훈련': 'Setter training',
  '리베로 맞춤 훈련': 'Libero training',
  'OH 전용 훈련 세트입니다. 이번 시즌 집중할 훈련을 고르세요.': 'Training set for outside hitters. Choose what to focus on this season.',
  'OP 전용 훈련 세트입니다. 이번 시즌 집중할 훈련을 고르세요.': 'Training set for opposites. Choose what to focus on this season.',
  'MB 전용 훈련 세트입니다. 이번 시즌 집중할 훈련을 고르세요.': 'Training set for middle blockers. Choose what to focus on this season.',
  'S 전용 훈련 세트입니다. 이번 시즌 집중할 훈련을 고르세요.': 'Training set for setters. Choose what to focus on this season.',
  'L 전용 훈련 세트입니다. 이번 시즌 집중할 훈련을 고르세요.': 'Training set for liberos. Choose what to focus on this season.',
  '스파이크 결정력': 'Spike power',
  '오픈 · 후위 공격 마무리': 'Finishing open and back-row attacks',
  '리시브 · 수비': 'Reception · defense',
  '강서브 받아내기 · 코트 커버': 'Taking hard serves · covering the court',
  '서브 · 백어택': 'Serve · back attack',
  '서브 압박 · 후위 공격 가담': 'Serving pressure · back-row attack',
  '체력 · 멘탈': 'Stamina · mental',
  '풀세트를 버티는 힘': 'The strength to last five sets',
  '아포짓 강타': 'Opposite power spike',
  '오른쪽에서 내려찍는 결정타': 'The kill shot from the right side',
  '블로킹 · 높이': 'Block · height',
  '상대 오픈 공격 차단': 'Shutting down open attacks',
  '서브 · 파이프': 'Serve · pipe',
  '강서브 · 후위 공격': 'Hard serving · back-row attack',
  '속공 타이밍': 'Quick-attack timing',
  '세터와 호흡 · 빠른 공격': 'Timing with the setter · fast attacks',
  '블로킹 벽': 'The blocking wall',
  '리드 · 이동 블로킹': 'Read block · moving block',
  '서브 · 위치선정': 'Serve · positioning',
  '짧은 서브 · 네트 플레이': 'Short serves · play at the net',
  '점프 · 체력': 'Jump · stamina',
  '높이를 지키는 점프 근력': 'Jump power that holds the height',
  '토스 정밀도': 'Setting accuracy',
  '공격수 손끝에 맞는 토스': 'Sets that meet the hitter’s hands',
  '경기 운영 · 전술': 'Game management · tactics',
  '상대 블로킹 읽기 · 조율': 'Reading the block · coordination',
  '블로킹 · 서브': 'Block · serve',
  '네트 앞 가담 · 서브 압박': 'Play at the net · serving pressure',
  '민첩성 · 체력': 'Agility · stamina',
  '빠른 발과 풀세트 지구력': 'Quick feet and five-set endurance',
  '서브 리시브': 'Serve reception',
  '강서브를 정면으로 받아내기': 'Taking hard serves head-on',
  '디그 · 수비 커버': 'Dig · defensive cover',
  '몸을 날리는 수비 · 커버': 'Diving defense and cover',
  '리딩 · 민첩성': 'Leadership · agility',
  '수비 대형 지휘 · 순발력': 'Directing the defense · quickness',
  '체력 · 스텝': 'Stamina · footwork',
  '끝까지 따라가는 발놀림': 'Footwork that never quits',
  '취소': 'Cancel',
  '코트 밖에서도 커리어가 만들어집니다.': 'Careers are built off the court too.',
  '인터뷰 · 방송 출연': 'Interview · TV appearance',
  '팬 인기도 크게 상승': 'A big popularity boost',
  'SNS 라이브': 'Live on social media',
  '가볍게 인기 관리': 'Light popularity upkeep',
  '에이전트와 연봉 협상': 'Salary talks with your agent',
  '성적이 좋으면 연봉 상승': 'Good numbers mean a raise',
  '현지 적응 훈련': 'Adaptation training',
  '생활 · 언어 적응': 'Life and language',
  '오늘의 일정을 마쳤습니다.': 'Today’s schedule is done.',
  '피로도': 'Fatigue',
  '성장': 'Growth',
  '계속': 'Continue',
  '저장 중…': 'Saving…',
  '로그인 중…': 'Signing in…',
  '가입 중…': 'Signing up…',
  '빨리감기 »': 'Fast forward »',
  '빨리감기': 'Fast forward',
  '진행': 'Live',
  '우리 팀 세트가 흔들리며 범실이 나옵니다': 'Our set breaks down and we give away a point',
  '상대 서브가 리시브를 흔듭니다': 'Their serve rattles our reception',
  '상대 블로킹이': 'Their block stops',
  '의 공격을 막아냅니다': '’s attack',
  '상대 매치포인트 · 막아라': 'Opponent match point · hold them off',
  '매치포인트! 마지막 한 점을 잡아라': 'Match point! Win the last point',
  '상대에게 매치포인트. 한 점을 막아내야 경기가 계속됩니다.': 'The opponent has match point. Win this point to stay alive.',
  '이 한 점을 잡으면 경기가 끝납니다. 어떤 작전으로 마무리할까요?': 'Win this point and the match is over. How do you finish it?',
  '승부처': 'Clutch',
  '성공 확률': 'Success chance',
  '성공': 'SUCCESS',
  '실패': 'MISS',
  '결정적인 한 점! 분위기를 가져옵니다': 'A crucial point! The momentum is ours',
  '상대가 한 점을 가져갑니다': 'The opponent takes the point',
  '듀스 승부': 'DEUCE',
  '승부수': 'All-in',
  '안정': 'Safe',
  '도박': 'Risky',
  '변칙': 'Tricky',
  '강스파이크': 'Power spike',
  '페인트 연타': 'Tip shot',
  '서브 에이스 노리기': 'Go for an ace',
  '블로킹 가담': 'Join the block',
  '백어택 강타': 'Back-attack blast',
  '오른쪽 강타': 'Right-side hit',
  '시간차 페인트': 'Delayed tip',
  '속공 강타': 'Quick-attack hit',
  '2단 블로킹': 'Double block',
  '이동 공격': 'Slide attack',
  '서브 노리기': 'Go for the serve',
  '세트 플레이': 'Set play',
  '덤프 공격': 'Dump attack',
  '정면 리시브 · 세터 머리 위로': 'Head-on reception · above the setter',
  '크로스 강타 몸 날려 디그': 'Diving dig on a cross-court hit',
  '연타 페인트 예측 · 2단 커버': 'Read the tip · second cover',
  '후위 라인 수비 · 어택 커버': 'Back-row defense · attack cover',
  '정면 승부로 분위기를 가져옵니다': 'Take the momentum head-on',
  '블로커 손끝을 노려 각을 만듭니다': 'Use the blocker’s hands for an angle',
  '강서브로 리시브를 무너뜨립니다': 'Break their reception with a hard serve',
  '상대 공격을 네트에서 막아냅니다': 'Stop their attack at the net',
  '후위에서 뛰어올라 결정타': 'Jump from the back row for the kill',
  '익숙한 각도에서 안정적으로': 'Steady from a familiar angle',
  '강서브로 상대 리시브를 흔듭니다': 'Rattle their reception with a hard serve',
  '블로커 타이밍을 빼앗습니다': 'Steal the blocker’s timing',
  '세터와 호흡해 빠르게 내려찍습니다': 'Snap it down in rhythm with the setter',
  '벽을 세워 상대 공격을 막습니다': 'Build the wall and stuff their attack',
  '블로커를 끌고 다니며 각을 만듭니다': 'Drag the blocker and find the angle',
  '강한 서브로 흐름을 끊습니다': 'Break their rhythm with a hard serve',
  '블로커를 속이는 세트로 결정타를 만듭니다': 'Fool the blocker and create the kill',
  '세터가 직접 노려 2차 공격': 'The setter attacks on the second touch',
  '앞으로 나가 블로킹에 가담': 'Step up and join the block',
  '흔들림 없이 리시브를 세터 머리 위로 올립니다': 'Float the reception right above the setter',
  '코트를 가로질러 몸을 던져 받아냅니다': 'Dive across the court to keep it alive',
  '상대 페인트를 읽고 2단 커버로 받아냅니다': 'Read the tip and cover it',
  '후위 라인을 지키며 어택 커버까지 소화합니다': 'Hold the back line and cover the attack',
  '— 강스파이크가 블로커를 뚫고 코트를 갈랐습니다!': '— The power spike splits the block and hits the floor!',
  '강스파이크가 블로커를 뚫고 코트를 갈랐습니다!': 'The power spike splits the block and hits the floor!',
  '강타가 블로킹에 막히고 말았습니다.': 'The hit is stuffed by the block.',
  '페인트가 블로커 손끝을 스치고 아웃!': 'The tip grazes the block and goes out!',
  '페인트가 코트를 벗어났습니다.': 'The tip sails wide.',
  '서브가 코트 구석에 꽂히며 에이스!': 'The serve lands in the corner — ace!',
  '강서브가 네트에 걸렸습니다.': 'The hard serve finds the net.',
  '2단 블로킹이 상대 강타를 그대로 막아냅니다!': 'The double block stuffs the hit!',
  '블로킹 손끝을 맞고 공이 밖으로 나갔습니다.': 'The ball glances off the block and out.',
  '백어택이 블로커 머리 위를 넘어 꽂혔습니다!': 'The back attack flies over the block and lands!',
  '백어택 타이밍이 어긋났습니다.': 'The back-attack timing is off.',
  '오른쪽 강타가 라인을 정확히 찔렀습니다!': 'The right-side hit finds the line!',
  '강타가 수비에 걸렸습니다.': 'The hit is picked up by the defense.',
  '서브 에이스! 상대 리시브가 완전히 무너졌습니다.': 'Ace! Their reception collapses.',
  '서브가 아웃되었습니다.': 'The serve goes out.',
  '시간차에 블로커가 먼저 내려앉았습니다!': 'The delayed hit freezes the blocker!',
  '상대 블로커가 그대로 버텼습니다.': 'Their blocker holds firm.',
  '속공이 블로킹 사이를 갈랐습니다!': 'The quick attack splits the block!',
  '속공이 블로킹에 걸렸습니다.': 'The quick attack is blocked.',
  '2단 블로킹이 완벽하게 막아냈습니다!': 'The double block shuts it down!',
  '블로킹 사이로 공이 빠져나갔습니다.': 'The ball slips through the block.',
  '이동 공격에 상대 블로킹이 무너졌습니다!': 'The slide attack breaks their block!',
  '이동 공격이 상대 리시브에 걸렸습니다.': 'The slide attack is dug by their defense.',
  '서브가 상대 리시브를 완전히 흔들었습니다!': 'The serve completely rattles their reception!',
  '서브가 네트를 맞고 떨어졌습니다.': 'The serve clips the net and drops.',
  '세트 플레이에 상대 블로킹이 엉켰습니다!': 'The set play tangles their block!',
  '세트가 상대에게 읽혔습니다.': 'They read the set.',
  '덤프가 빈자리에 떨어지며 통했습니다!': 'The dump lands in open space!',
  '덤프가 상대 리베로에게 걸렸습니다.': 'Their libero picks up the dump.',
  '서브가 코트 깊숙이 꽂혔습니다!': 'The serve buries deep in the court!',
  '서브가 살짝 아웃되었습니다.': 'The serve drifts just out.',
  '세터의 블로킹이 상대 공격을 막았습니다!': 'The setter’s block stops their attack!',
  '블로킹이 늦었습니다.': 'The block is late.',
  '정면 리시브가 세터 머리 위로 정확히 올라갔습니다!': 'The reception floats perfectly above the setter!',
  '리시브가 네트 쪽으로 흔들려 공격이 무너졌습니다.': 'The reception drifts to the net and the attack breaks down.',
  '몸을 던진 디그가 살아나며 역습으로 이어집니다!': 'The diving dig stays up and turns into a counterattack!',
  '디그가 손끝을 벗어나 코트에 떨어졌습니다.': 'The dig slips past and hits the floor.',
  '예측한 자리로 2단 커버가 붙어 랠리를 살렸습니다!': 'The second cover is right there — the rally lives!',
  '상대가 각도를 바꿔 커버가 비었습니다.': 'They change the angle and the cover is exposed.',
  '후위 라인 수비가 완벽했습니다. 어택 커버까지 이어집니다!': 'Perfect back-row defense, and the attack cover follows!',
  '후위 라인이 뚫리며 상대 공격이 꽂혔습니다.': 'The back line is broken and their attack lands.',
  '— 오픈 공격을 강하게 때려냅니다': '— Rips an open attack',
  '— 후위에서 터지는 강타': '— A blast from the back row',
  '— 블로커를 등지고 각을 만드는 페인트': '— Turns the block and tips it in',
  '— 라인을 꿰뚫는 크로스': '— A cross that threads the line',
  '— 백어택을 통렬하게 꽂습니다': '— Slams a back attack',
  '— 오른쪽에서 내려찍는 강타': '— A hammer from the right',
  '— 오포짓 특유의 각도를 만듭니다': '— Finds the opposite’s angle',
  '— 블로커 위로 넘기는 터치아웃': '— Touch-out over the block',
  '— 속공을 빠르게 내려찍습니다': '— Snaps a quick attack down',
  '— 퀵오픈이 그대로 통합니다': '— The quick open hits clean',
  '— 이동 공격으로 블로커를 흔듭니다': '— The slide shakes the blocker',
  '— 원블로킹으로 상대 공격을 막아냅니다': '— A solo block stuffs the attack',
  '— 세트 플레이로 상대 블로킹을 흔듭니다': '— The set play moves their block',
  '— 절묘한 덤프로 빈자리를 찌릅니다': '— A clever dump finds the gap',
  '— 2차 공격으로 흐름을 바꿉니다': '— A second-touch attack swings the flow',
  '— 블로킹에 가담해 길을 막습니다': '— Joins the block and closes the line',
  '— 몸을 날려 디그를 성공시킵니다': '— Dives and digs it up',
  '— 정확한 리시브로 공격의 발판을 만듭니다': '— A clean reception sets up the attack',
  '— 상대 강타를 온몸으로 받아냅니다': '— Takes the hit with the whole body',
  '— 코트를 가로지르는 수비로 랠리를 살립니다': '— A cross-court save keeps the rally alive',
  '— 2단 커버로 흔들린 공을 세터에게 연결합니다': '— The second cover feeds the shaken ball to the setter',
  '— 후위 라인에서 어택 커버를 완벽하게 소화합니다': '— Perfect attack cover from the back line',
  '— 완벽한 리시브 → 세터 머리 위로, 팀 공격이 터집니다': '— Perfect reception → setter sets it, the attack lands',
  '— 몸을 날린 디그! 2단 커버로 연결해 랠리를 살립니다': '— A diving dig! The second cover keeps the rally alive',
  '— 상대 강타를 정면으로 받아내며 역습의 발판을 만듭니다': '— Takes their hit head-on and sets up the counter',
  '— 코트를 가로지르는 수비 → 세터가 정확히 연결합니다': '— A cross-court save → the setter connects',
  '— 연타 페인트를 미리 읽고 2단 커버로 받아냅니다': '— Reads the tip early and covers it',
  '— 후위 라인을 지키고 어택 커버까지 소화합니다': '— Holds the back line and covers the attack',
  '— 상대 강타가': '— Their hit',
  '왼손잡이 특유의 날카로운 크로스! 블로커가 손을 대지 못합니다': 'A sharp cross only a left-hander can hit! The block never touches it',
  '왼손 각도에서 떨어지는 페인트! 수비가 미처 반응하지 못합니다': 'A tip from the left-hander’s angle! The defense is late',
  '블로커가 예상하지 못한 왼손 강타가 코트에 꽂힙니다': 'A left-handed hit the blocker never saw lands in the court',
  '왼손에서 나오는 까다로운 궤적! 리시버가 흔들립니다': 'A nasty left-handed trajectory! The passer is shaken',
  '의 공격이 통했습니다': '’s attack lands',
  '의 강타가 코트에 떨어집니다': '’s hit drops in',
  '시즌이 끝났습니다. 기록을 돌아봅니다.': 'season is over. Here is how it went.',
  '나이': 'Age',
  '에이징 커브': 'Aging curve',
  '성장 기준': 'Growth basis',
  '연봉 수령': 'Salary earned',
  '다음 시즌 연봉': 'Next season’s salary',
  '계약': 'Contract',
  '만료 · FA 자격 획득': 'Expired · free agency earned',
  '기본 성장 흐름': 'Standard growth',
  '진출 실패': 'Missed the postseason',
  '탈락': 'Eliminated',
  '진행 중': 'In progress',
  '우승': 'Champions',
  '시즌 종료': 'Season review',
  '최고의 시즌': 'Best season',
  '급격한 노쇠화': 'Sharp decline',
  '신체 능력은 빠르게, 리시브·멘탈은 완만하게 떨어집니다.': 'Physical traits drop fast, reception and mental slowly.',
  '고교 졸업 · 진로 선택': 'High school graduation · choose your path',
  '대학 진학?': 'College?',
  '프로 도전?': 'Go pro?',
  '고3 시즌이 끝났습니다. 대학 무대에서 더 키우거나,': 'Your final high school season is over. Grow more in college,',
  '지금 바로 프로 무대에 도전할 수 있습니다.': 'or challenge the pros right now.',
  '지금 바로': 'right now',
  '무대에 도전할 수 있습니다.': 'you can challenge the pro stage.',
  '고교 통산': 'High school totals',
  '유스 통산': 'Youth totals',
  '대학에서 3년 더 뛰며 스탯과 수상 실적을 쌓으면 드래프트 순위가 크게 올라갑니다.': 'Three more years in college with strong stats and awards will lift your draft stock a lot.',
  '대학 진학 · U-리그': 'Go to college · U-League',
  '대학 진학 · 대학 배구 U-리그': 'Go to college · College U-League',
  '일본 대학': 'Japanese college',
  'SV.리그 드래프트 도전': 'Enter the SV.League draft',
  '프로 얼리 드래프트 도전': 'Enter the pro early draft',
  '지금 실력이면': 'With your current ability',
  '에서도 통합니다.': 'you can hold your own there.',
  '그래도 대학 3년을 보내면 드래프트 순위와 첫 연봉이 더 올라갑니다.': 'Still, three years of college would raise your draft spot and first salary.',
  'SV.리그 드래프트': 'SV.League draft',
  '얼리 드래프트': 'early draft',
  '유스 졸업': 'Youth graduation',
  '첫 프로': 'First pro',
  '무대를 마쳤습니다. 이제 프로 무대에서': 'stage is behind you. Now it is time to prove',
  '실력을 증명할 차례입니다.': 'yourself as a pro.',
  '연봉은 현지 통화 기준입니다. 계약하면 2시즌을 뛰고 이후 이적·재계약을 협상합니다.': 'Salaries are in the local currency. You sign for two seasons, then negotiate a move or an extension.',
  '연봉 ': 'Salary ',
  '대학 진학 ·': 'College ·',
  '대학 배구팀': 'College team',
  '에서 뛸 대학을 고르세요. 팀 레이팅이 높을수록': 'Pick the college you will play for. A higher team rating',
  '강한 상대와 붙지만, 그만큼 평가도 올라갑니다.': 'means tougher opponents, but your rating rises too.',
  '대학 3년 과정입니다. 두 시즌을 마치면': 'A three-year college path. After two seasons',
  '프로 조기 지명에 도전할 수 있습니다.': 'you can enter the pro early draft.',
  '대학 배구부': 'College team',
  'U-리그 최강': 'U-League champions',
  '전통의 명문': 'Traditional powerhouse',
  '조직력 강점': 'Great teamwork',
  '높이의 팀': 'The tall team',
  '배구 명가': 'Volleyball dynasty',
  '수비 중심': 'Defense first',
  '기복 없는 팀': 'Consistent team',
  '반란의 후보': 'Dark horse',
  '여대부 최강': 'Best in women’s college',
  '간토 리그 최강': 'Kanto League champions',
  '간사이 강호': 'Kansai powerhouse',
  '대학 3년차 진입': 'Entering college year 3',
  '조기 지명': 'Early draft',
  '도전?': 'Try it?',
  '대학 배구 U-리그 두 시즌을 마쳤습니다. 지금 드래프트에 나가면': 'Two college seasons are done. Enter the draft now and',
  '프로 커리어가 한 시즌 빨라집니다.': 'your pro career starts a season earlier.',
  '한 시즌 더 뛰면': 'Stay one more season',
  '드래프트 평가와 첫 연봉이 올라갑니다. 대학 3년차를 마치면 자동으로 드래프트에 나갑니다.': 'and your draft stock and first salary rise. After year 3 you enter the draft automatically.',
  '프로 드래프트 도전': 'Enter the pro draft',
  '대학에 남기': 'Stay in college',
  '신인 드래프트': 'Draft',
  'V-리그 신인 드래프트': 'V-League rookie draft',
  'SV.리그 신인 드래프트': 'SV.League rookie draft',
  '고교 3년의 기록이 지명 순위를 결정합니다.': 'Three years of high school decide where you are picked.',
  '고교 성적': 'High school record',
  '대학까지 성적': 'College record',
  '출신': 'From',
  '지명 결과': 'Draft result',
  '미지명': 'Undrafted',
  '아쉽게 지명받지 못했습니다.': 'You were not picked.',
  '아쉽게 KOVO 트라이아웃에서 미지명되었습니다.': 'You went undrafted at the KOVO tryout.',
  '구단들의 평가 기준에 미치지 못해 이번 드래프트에서 이름이 불리지 않았습니다.': 'Clubs judged you below their bar, so your name was not called at the draft.',
  '자국 리그와 해외 하부리그에서 다시 기회를 노릴 수 있습니다.': 'You can chase another chance at home or in a lower league abroad.',
  '자국·해외 하부리그 오퍼 보기': 'See home & lower-league offers',
  'V-리그 무대 없이 · 자국·해외 하부리그': 'No V-League · home & lower leagues',
  '대신 자국 리그와 해외 하부리그 구단들이 접근했습니다.': 'Instead, clubs from your home league and lower leagues abroad have come in.',
  '지명받지 못했습니다.': 'You were not drafted.',
  '대학 무대에서 다시 도전하거나,': 'Try again in college, ',
  '에서 기회를 노릴 수 있습니다.': ' or chase your chance there.',
  '에서 다시 기회를 노립니다.': 'is where you chase your next chance.',
  '지명': 'pick',
  '· 수련선수 계약': '· training-player contract',
  '즉시 전력감. 프로 무대에서도 통할 재목으로 평가됩니다.': 'Ready now. Scouts think you can play at the pro level.',
  '가능성이 큰 선수. 구단 육성 시스템에 따라 빠르게 성장할 수 있습니다.': 'High upside. A good development system could bring you along fast.',
  '기본기는 갖췄지만 결정력이 과제입니다. 시간이 필요합니다.': 'Fundamentals are there, but finishing is the question. You need time.',
  '평가가 갈리는 선수입니다. 보여줄 시간이 부족했습니다.': 'Opinions are split. You did not have enough time to show more.',
  '명 더 지명': ' more picks',
  '계약서에 서명': 'Sign the contract',
  '수련선수로 입단': 'Join as a training player',
  '대학 진학 (U-리그)': 'Go to college (U-League)',
  '실업팀 입단': 'Join a semi-pro team',
  '에서 기회를 노릴 수 있습니다': 'you can chase a chance',
  '해외 리그': 'Overseas league',
  '당신의 활약을 지켜본 구단이 접근했습니다.': 'A club that watched you has come knocking.',
  '원화 환산': 'In KRW',
  '리그 수준': 'League level',
  '팀 레이팅': 'Team rating',
  '국제대회': 'Continental cup',
  '새 소속': 'New club',
  '현재 소속': 'Current club',
  '현재 연봉': 'Current salary',
  '제안 연봉': 'Offered salary',
  '이적 수락': 'Accept the move',
  '잔류': 'Stay',
  '홈 리그 복귀': 'Back to your home league',
  '익숙한 무대에서 바로 전력으로 뛸 수 있습니다.': 'You can play at full strength on familiar ground.',
  '이 필요합니다. 낯선 언어와 생활 속에서 멘탈 관리가 중요해집니다.': 'is needed. Managing your mentality in a new language and culture matters.',
  '콜업 수락': 'Accept the call-up',
  '콜업': 'Call-up',
  '실업 무대에서의 활약을 지켜본 구단이 부름을 보냈습니다.': 'A club that watched your semi-pro form has called you up.',
  '정식 계약으로': 'A full contract in the',
  '무대를 밟을 기회입니다. 잡으면 커리어가 달라집니다.': 'is your chance. Grab it and your career changes.',
  '자유계약': 'Free',
  '계약이 만료되었습니다. 이적할 구단을 고르거나': 'Your contract has expired. Pick a new club',
  '친정팀과 다시 계약할 수 있습니다.': 'or re-sign with your own.',
  '직전 시즌': 'Last season',
  '계약 기간': 'Contract length',
  '잔류 계약': 'Re-sign',
  '이적 계약': 'Sign',
  '원하는 구단을 고르면 즉시 계약이 성립합니다.': 'Pick a club and the deal is done immediately.',
  '어느 구단도 오퍼를 보내지 않았습니다.': 'No club made an offer.',
  '실업팀에서 다시 기회를 노리거나': 'You can chase another chance in the semi-pro league',
  '현역에서 물러날 수 있습니다.': 'or retire from playing.',
  '제안을 모두 거절하면': 'Decline every offer and',
  '현역에서 물러납니다.': 'you retire from playing.',
  '모두 거절하고 은퇴': 'Decline all and retire',
  '제안 이유': 'Why you',
  '미래 자원 확보를 위한 리빌딩 카드로 평가했습니다.': 'They see you as a rebuilding piece for the future.',
  '상위권 경쟁력을 위해 즉시 전력감을 원합니다.': 'They want you now to compete at the top.',
  '구단의 간판 선수 영입 계획의 핵심 후보입니다.': 'You are the centerpiece of their star-signing plan.',
  '주전 공백을 매울 자원으로 지목했습니다.': 'They see you filling a hole in the starting six.',
  '트레이드': 'Trade',
  '트레이드 제안': 'Trade offer',
  '트레이드 수락': 'Accept the trade',
  '거절': 'Decline',
  '다른 구단이 당신을 지목했습니다.': 'Another club has named you.',
  '수락하면 즉시 새 구단 소속이 되고,': 'Accept and you move clubs right away;',
  '거절하면 현 소속을 유지합니다.': 'decline and you stay put.',
  '트레이드 성사': 'Trade completed',
  '트레이드 불발': 'No trade',
  '구단 간 협상이 마무리되었습니다.': 'The clubs finished their talks.',
  '상대 구단이 반대 급부를 원했습니다.': 'The other club wanted something back.',
  '협상 결렬': 'Talks broke down',
  '이적할 상대 구단이 없습니다.': 'There is no club to move to.',
  '새 연봉': 'New salary',
  '소속': 'Club',
  '으로 트레이드되었습니다': 'trade complete',
  '과 계약했습니다': 'signed',
  '년 계약했습니다': '-year deal agreed',
  '병역': 'Military',
  '지원': 'Apply',
  '상무 지원': 'Apply to Sangmu',
  '상무 합격': 'Sangmu accepted',
  '상무 불합격': 'Sangmu rejected',
  '상무': 'Sangmu',
  '상무 합격률': 'Sangmu acceptance',
  '미필': 'Not served',
  '군필': 'Served',
  '병역특례': 'Exempt',
  '상무 복무': 'Sangmu service',
  '현역 복무': 'Active duty',
  '국군체육부대는 실업 리그에서 뛰며 병역을 마치는 무대입니다.': 'The Armed Forces Sports Corps completes your service while you play in the semi-pro league.',
  '강제 현역 입대': 'forced active duty',
  '입니다.': '.',
  '아시안게임 금메달·올림픽 메달을 따면': 'An Asian Games gold or an Olympic medal gives you',
  '로 바로 면제됩니다.': 'an exemption right away.',
  '병역 · 강제 입대': 'Military · forced enlistment',
  '현역': 'Active',
  '입대': 'Enlistment',
  '더는 연기할 수 없어 현역으로 입대합니다.': 'You can delay no longer and enlist for active duty.',
  '국군체육부대 선발에서 떨어졌습니다.': 'You were cut from the Armed Forces Sports Corps tryout.',
  '현역으로 입대하거나, 한 시즌 더 뛰고 다시 노려볼 수 있습니다.': 'Enlist for active duty, or play one more season and try again.',
  '계속 선수생활 (입대 연기)': 'Keep playing (delay enlistment)',
  '현역 입대': 'Enlist for active duty',
  '병역 · 전역': 'Military · Discharge',
  '전역 ·': 'Discharged ·',
  '복귀': 'Return',
  '군필로 친정팀에 복귀합니다.': 'You return to your club having completed your service.',
  '전역 · 복귀': 'Discharged · back to your club',
  '감각 저하': 'Lost sharpness',
  '전역했습니다': 'Discharged',
  '입대를 미뤘습니다 · 계속 뜁니다': 'Enlistment delayed · still playing',
  '시즌 · 국가대표 발탁': 'season · national team call-up',
  '유니폼을 입을 기회가 찾아왔습니다.': 'jersey is within reach.',
  '올해 국제대회 일정은 아래와 같습니다.': 'This year’s international calendar is below.',
  '대표팀 전력': 'Team strength',
  '국제대회 메달': 'International medals',
  '올해 국제대회': 'This year’s competitions',
  '매년': 'Every year',
  '4년 주기': 'Every 4 years',
  '2년 주기': 'Every 2 years',
  '합류하면 대회마다': 'Join and each competition runs',
  '아시안게임 금메달 · 올림픽 메달이면': 'Asian Games gold or an Olympic medal brings',
  '가 주어집니다.': 'a military exemption.',
  '을 치릅니다. 국제대회 메달은 커리어 기록에 남습니다.': '. International medals go on your career record.',
  '대표팀 합류': 'Join the national team',
  '이번엔 사양': 'Pass this time',
  '국가대표 · 진행 중': 'National team · in progress',
  '진행 중인 국가대표 일정이 있습니다. 이어서 경기를 치릅니다.': 'You have a national-team schedule in progress. Continue the matches.',
  '이어서 경기': 'Play on',
  '다음 국제대회': 'Next competition',
  '경기 결과': 'Match results',
  '대회 결과': 'Result',
  '조별리그': 'Group stage',
  '예선': 'Qualifying',
  '준결승': 'Semifinal',
  '결승': 'Final',
  '파이널 4강': 'Finals · semifinal',
  '파이널 결승': 'Finals · final',
  '3·4위전': 'Bronze match',
  '동메달 결정전': 'Bronze medal match',
  '결승 진출': 'Reached the final',
  '패배 · 동메달 결정전': 'Lost · bronze match',
  '금메달': 'Gold',
  '은메달': 'Silver',
  '동메달': 'Bronze',
  '4위': '4th place',
  '조별리그 탈락': 'Group-stage exit',
  '예선 탈락': 'Failed to qualify',
  '본선 진출': 'Qualified',
  '🥇 금메달': '🥇 Gold',
  '🥈 은메달': '🥈 Silver',
  '🥉 동메달': '🥉 Bronze',
  '일정을 마쳤습니다.': 'schedule is complete.',
  '최종': 'final result',
  '· 최종': '· final',
  '승리 · 결승 진출': 'Win · through to the final',
  '우승을 확정했습니다!': 'You are the champion!',
  '대회': 'Competition',
  '대회 종료': 'Competition over',
  '포스트시즌 우승!': 'Postseason champions!',
  '포스트시즌 종료': 'Postseason over',
  '포스트시즌 진행 완료': 'Postseason complete',
  '남은 포스트시즌을 자동으로 치렀습니다.': 'The rest of the postseason was simulated.',
  '시즌 우승을 확정했습니다.': 'You sealed the title.',
  '다음 시즌을 준비합니다.': 'Time to prepare for next season.',
  '포스트시즌을 스킵할까요?': 'Skip the postseason?',
  '스킵 진행': 'Skip ahead',
  '직접 플레이': 'Play it myself',
  '경기 결과·개인 기록·성장·우승 여부가 모두 반영되고 시즌 결산으로 이어집니다.': 'Results, personal stats, growth and the title are all applied, then the season review follows.',
  '부상 결장 중': 'You are injured',
  '결장 경기는 팀이 대신 칩니다.': 'the team plays those matches without you.',
  '은퇴': 'Retirement',
  '은퇴 권유': 'Retirement talk',
  '방출 통보': 'Released by Club',
  '현역 은퇴': 'Retire',
  '권유': 'talk',
  '구단이 현역 은퇴를 권유했습니다.': 'The club has asked you to retire.',
  '전성기 기량에서 크게 벗어났습니다.': 'You are far from your peak.',
  '종합 능력이 리그 경쟁력 아래로 내려왔습니다.': 'Your overall is below league standard.',
  '고령으로 인한 기량 저하가 뚜렷합니다.': 'Age has clearly caught up with you.',
  '지난 시즌 활약이 기대에 미치지 못했습니다.': 'Last season fell short of expectations.',
  '구단이 세대교체를 준비하고 있습니다.': 'The club is rebuilding.',
  '전성기 대비': 'Vs. peak',
  '지난 시즌 평가': 'Last season grade',
  '현역 연장': 'Play on',
  '을 택하면 다른 구단의 영입 제안을 찾습니다.': 'and the club looks for offers from elsewhere.',
  'V-리그 타 구단·실업팀, 해외 리그 구단이 부르면 계속 뛰고,': 'If a V-League club, a semi-pro team or an overseas side calls, you keep playing;',
  '아무 팀도 제안하지 않으면 현역에서 물러납니다.': 'if nobody calls, you retire.',
  '은퇴 수락': 'Accept retirement',
  '현역 연장 · 타팀 제안 찾기': 'Play on · look for offers',
  '타 구단': 'Another club',
  '영입 제안': 'Offer',
  '현역 연장을 선택했습니다. 제안을 보낸 구단입니다.': 'You chose to play on. These clubs made offers.',
  '한 곳을 고르면 다음 시즌도 코트에 섭니다.': 'Pick one and you are back on court next season.',
  '구단의 은퇴 권유를 받아들여 현역에서 물러납니다.': 'You accepted the club’s advice and retired.',
  '영입을 원하는 구단이 없어 현역에서 물러납니다.': 'No club wanted you, so you retired.',
  '새 구단의 제안을 모두 거절하고 현역에서 물러납니다.': 'You declined every offer and retired.',
  'FA 시장에서 새 계약을 얻지 못하고 현역에서 물러났습니다.': 'You could not land a new deal in free agency and retired.',
  '무대에서 스스로 현역 은퇴를 선택했습니다.': 'stage, you chose to retire.',
  '정말 현역에서 은퇴할까요?': 'Retire from playing?',
  '지금까지 기록으로 총결산이 진행됩니다.': 'Your career so far will be summarized.',
  '은퇴 확정': 'Retire',
  '계속 뛰기': 'Keep playing',
  '새 커리어를 시작할까요?': 'Start a new career?',
  '지금까지의 커리어 기록이 모두 사라집니다. 되돌릴 수 없어요.': 'All of your career so far will be gone. This cannot be undone.',
  '계정 · 클라우드 저장': 'Account · cloud saves',
  '닫기': 'Close',
  '로그인하면': 'Sign in to',
  '선수를 클라우드에 저장': 'save your player to the cloud ',
  '하고 다른 기기에서도 이어서 플레이할 수 있어요.': 'and continue on another device.',
  '로그인하지 않아도 게임은 그대로 즐길 수 있습니다.': 'You can play everything without signing in.',
  '이메일': 'Email',
  '비밀번호': 'Password',
  '6자 이상': '6+ characters',
  '로그인': 'Sign in',
  '회원가입': 'Sign up',
  '회원가입하면 입력한 주소로 확인 메일이 갑니다. 메일함의 인증 링크를 누른 뒤 [로그인]해 주세요.': 'Signing up sends a confirmation mail. Open the link in it, then sign in.',
  '공부 앱과 같은 계정으로도 로그인할 수 있어요.': 'You can use the same account as the study app.',
  '로그아웃': 'Sign out',
  '이 기기의 선수': 'On this device',
  '내 선수': 'My players',
  '탭하면 불러옵니다': 'Tap to load',
  '이 기기': 'This device',
  '☁️ 최신 상태로 다시 저장': '☁️ Save latest state',
  '☁️ 이 선수 클라우드에 저장': '☁️ Save this player to the cloud',
  '삭제': 'Delete',
  '저장한 선수는 이 메일 계정에 보관됩니다. 로그인하지 않은 기기에서는 보이지 않아요.': 'Saved players live in this email account and are hidden on devices where you are not signed in.',
  '지금은 이 기기에 선수가 없어요.': 'No player on this device right now.',
  '새 커리어를 시작하면 이 계정에 저장할 수 있습니다.': 'Start a new career to save it to this account.',
  '불러오는 중…': 'Loading…',
  '아직 클라우드에 저장한 선수가 없어요.': 'No players saved to the cloud yet.',
  '이름 없음': 'No name',
  '로그아웃했습니다. 저장한 선수는 계정에 그대로 있어요.': 'Signed out. Your saved players stay in the account.',
  '클라우드에 저장했어요': 'Saved to the cloud',
  '저장할 선수가 없어요': 'There is no player to save',
  '저장하지 못했어요': 'Could not save',
  '삭제하지 못했어요': 'Could not delete',
  '클라우드에서 삭제할까요?': 'Delete from the cloud?',
  '저장본이 계정에서 사라집니다. 이 기기에 있는 커리어는 그대로예요.': ' save will disappear from your account. The career on this device stays.',
  '선수를 불러올까요?': 'Load this player?',
  '지금 이 기기에 있던 커리어는 이 선수로 바뀝니다. 클라우드 저장본은 그대로 남아 있어요.': 'The career on this device will be replaced by this player. The cloud save stays.',
  '불러오기': 'Load',
  '선수': 'player',
  '경기 중에는 불러올 수 없어요 · 경기가 끝난 뒤 다시 시도해 주세요': 'You cannot load during a match · try again after it ends',
  '이 저장본을 읽지 못했어요': 'Could not read this save',
  '저장 공간이 부족해 불러오지 못했어요': 'Not enough storage to load this save',
  '이미 삭제된 저장본이에요': 'That save is already deleted',
  '클라우드에서 삭제했어요': 'Deleted from the cloud',
  '선수를 불러왔어요': 'loaded',
  '계좌번호가 복사되었어요': 'Account number copied',
  '계좌번호를 길게 눌러 복사하세요': 'Press and hold the account number to copy it',
  '포스트시즌을 스킵했습니다': 'Postseason skipped',
  '시즌 성적 반영 성장': 'Growth from this season',
  '경기 진행 중…': 'Simulating matches…',
  '부상 결장 중입니다 · 다음 경기부터 출전할 수 있어요': 'You are injured · back from the next match',
  '개막': 'begins',
  '시즌 우승!': 'Champions!',
  '시즌 종료 · 결산으로 이동': 'Season over · to the review',
  '다음 상대 ·': 'Next up ·',
  '다음 ·': 'Next ·',
  '체력 관리도 실력입니다.': 'Managing your body is a skill too.',
  '한계에 가깝습니다': 'Close to your ceiling',
  '훈련 결과': 'Training result',
  '한계를 뚫었습니다! 폭발적인 성장입니다.': 'You broke through! Explosive growth.',
  '오늘은 손끝이 살아 있었습니다. 성장이 크게 튀었습니다!': 'Your hands were on today. A big jump in growth!',
  '구슬땀을 흘렸습니다. 다음 경기에 반영됩니다.': 'You put in the work. It shows in your next match.',
  '완료': 'complete',
  '휴식 & 재활': 'Rest & Rehab',
  '몸을 회복했습니다.': 'You have recovered.',
  '이번 경기': 'This match',
  '결장 (출전 불가)': 'Out (cannot play)',
  '팀 경기 결과': 'Team result',
  '회복': 'Recovery',
  '회복 완료': 'Fully recovered',
  '결장을 모두 소화한 뒤': 'After serving the matches out',
  '다음 경기부터 출전': 'Back from the next match',
  '이번 경기는 결장입니다. 팀이 대신 치렀고, 다음 경기부터 출전할 수 있습니다.': 'You miss this match. The team played it and you are back next time.',
  '시리즈': 'Series',
  '(단판)': ' (single match)',
  '단판': 'single match',
  '결정적인 한 점!': 'A crucial point!',
  '승리': 'Win',
  '패배': 'Loss',
  '부상': 'Injury',
  '승리 수당': 'Win bonus',
  '경기 성장': 'Match growth',
  '멘탈': 'Mental',
  '세트 기록': 'Setting stats',
  '수비 기록': 'Defense stats',
  '세트 스코어': 'Set scores',
  '화제성': 'Buzz',
  '영상이 터졌습니다!': 'The clip blew up!',
  '구단이 난색을 보였습니다': 'The club pushed back',
  '현지 적응도': 'Adaptation',
  '어 인터뷰 가능': ' · interviews possible',
  '협상': 'Talks',
  '팀 성적 없음': 'No team result',
  '최정상급 활약': 'Elite season',
  '준수한 활약': 'Solid season',
  '무난한 활약': 'Decent season',
  '아쉬운 활약': 'Below par',
  '부진한 시즌': 'Poor season',
  '최정상급': 'Elite',
  '준수': 'Solid',
  '무난': 'Decent',
  '아쉬움': 'Below par',
  '부진': 'Poor',
  '한계 돌파': 'Breakthrough',
  '대성공': 'Great',
  '바로 면제됩니다': 'an immediate exemption',
  '리그 우승': 'League title',
  '국제 클럽대회 우승': 'Continental club title',
  '실업 챔피언': 'Semi-pro champion',
  'V-리그 챔피언': 'V-League champion',
  '대학 MVP': 'College MVP',
  '대학 베스트7': 'College Best 7',
  '베스트7': 'Best 7',
  '신인상': 'Rookie of the Year',
  'MVP': 'MVP',
  '팀': 'Team',
  '승': 'W',
  '패': 'L',
  '오른손': 'Right hand',
  '왼손': 'Left hand',
  '종합 능력': 'Overall',
  '오퍼': 'Offers',
  '제안': 'Offer',
  '아쉽게 포스트시즌 진출에 실패했습니다.': 'You narrowly missed the postseason.',
  '시즌 최장 연승 기록': 'Longest win streak of the season',
  '상대를 압도한 경기': 'Matches you dominated',
  '마지막 한 점까지 간 접전': 'Decided by a single point',
  '— 안정적인 타점과 멘탈 +1. 모든 포지션에서 무난하게 강합니다.': '— Steady contact point and Mental +1. Solid in every position.',
  '— 오른쪽(아포짓) 공격과 서브에서 변칙 각도 보너스. 경기 승부처에서': '— Bonus angles on right-side attacks and serves. In clutch moments',
  '포스트시즌 탈락 · 다음 시즌 준비': 'Missed the postseason · prepare for next season',
  '을 치릅니다. 아시안게임 금메달 · 올림픽 메달이면': '. An Asian Games gold or an Olympic medal brings you',
  '을 택하면 다른 구단의 영입 제안을 찾습니다. V-리그 타 구단·실업팀, 해외 리그 구단이 부르면 계속 뛰고,': ' means the club looks for offers. If a V-League club, a semi-pro team or an overseas side calls, you keep playing, and',
  '을 택하면 다른 구단의 영입 제안을 찾습니다. V-리그(외국인 선수)·SV.리그·유럽 리그 구단이 부르면 계속 뛰고,': ' means the club looks for offers. If a V-League (import), SV.League or European club calls, you keep playing, and',
  '후원 계좌': 'Support',
  '시즌 우승': 'Season champions',
  '— 한국 고교 → KOVO 드래프트·대학·실업 → V-리그 → 해외 진출. 남자부는 병역·병역특례가 적용됩니다.': '— Korean high school → KOVO draft, college or semi-pro → V-League → overseas. Men also serve military duty or get an exemption.',
  '— 일본 고교 → 일본 대학 또는': '— Japanese high school → Japanese college or the',
  '— 미국 대학 배구 (NCAA) 무대 → SV.리그·유럽 빅리그·V-리그(외국인 선수) 오퍼. 한국 병역 대상이 아닙니다.': '— NCAA volleyball → offers from the SV.League, top European leagues and the V-League (import player). No Korean military service.',
  '— 이탈리아 유스 리그 → 자국 프로 리그 → SV.리그·유럽·V-리그(외국인 선수) 이적. 한국 병역 대상이 아닙니다.': '— Italy youth league → home pro league → moves to the SV.League, Europe or the V-League (import player). No Korean military service.',
  '— 폴란드 유스 리그 → 자국 프로 리그 → SV.리그·유럽·V-리그(외국인 선수) 이적. 한국 병역 대상이 아닙니다.': '— Poland youth league → home pro league → moves to the SV.League, Europe or the V-League (import player). No Korean military service.',
  '— 튀르키예 유스 리그 → 자국 프로 리그 → SV.리그·유럽·V-리그(외국인 선수) 이적. 한국 병역 대상이 아닙니다.': '— Turkiye youth league → home pro league → moves to the SV.League, Europe or the V-League (import player). No Korean military service.',
  '— 브라질 유스 리그 → 자국 프로 리그 → SV.리그·유럽·V-리그(외국인 선수) 이적. 한국 병역 대상이 아닙니다.': '— Brazil youth league → home pro league → moves to the SV.League, Europe or the V-League (import player). No Korean military service.',
  '— 대한민국': '— South Korea',
  '— 일본': '— Japan',
  '— 이탈리아': '— Italy',
  '— 폴란드': '— Poland',
  '— 튀르키예': '— Turkiye',
  '— 미국': '— United States',
  '— 브라질': '— Brazil',
  '정규리그': 'Regular season',
  '준플레이오프': 'First-round playoff',
  '플레이오프': 'Playoff',
  '챔피언결정전': 'Championship series',
  '1위 결정전': 'First-place decider',
  '리그 준결승': 'League semifinal',
  '리그 결승': 'League final',
  '진출 · 상대': ' · vs ',
  '하계 올림픽': 'Olympic Games',
  '준플레이오프 진행': 'Play the first-round playoff',
  '플레이오프 진행': 'Play the playoff',
  '챔피언결정전 진행': 'Play the championship series',
  '1위 결정전 진행': 'Play the first-place decider',
  '결승 진행': 'Play the final',
  '로그인이 만료됐어요. 다시 로그인해 주세요.': 'Your session expired. Please sign in again.',
  '고교 리그전': 'HS league',
  'U-리그 정규리그': 'U-League',
  'U-리그 챔피언전': 'U-League final',
  'V-리그 정규리그': 'V-League',
  'V-리그 포스트시즌': 'V-League playoffs',
  '국제 클럽대회': 'Continental cup',
  '국가대표 국제대회': 'International',
  '유스 리그전': 'Youth league',
};
const I18N_EN_NUM = {
  '누적 #': 'Total #',
  '#순위 지명': 'pick #',
  '계정 · 내 선수 #': 'Account · my players #',
  '계정 · 클라우드에 저장한 선수 #명': 'Account · # players saved to the cloud',
  '#경기 · 상위 #팀 포스트시즌 진출': '# matches · top # reach the postseason',
  '#경기 · 상위 #팀 포스트시즌 진출 · 부상 결장 #경기': '# matches · top # reach the postseason · # missed to injury',
  '정규리그 #위 · 개인 기록': 'Regular season: #th · stats',
  '#위 · #승 #패': 'th · #W #L',
  '#경기 #승 #패': '# matches · #W #L',
  '#경기 · #승점': '# games · # pts',
  '커리어 #경기 #승 #패 · #점': 'Career # matches · #W #L · # pts',
  '커리어 #경기 #승 #패 · 리시브 정확 #개 · 디그 #개': 'Career # matches · #W #L · perfect receptions # · digs #',
  '만 #세': 'Age #',
  '· #년차': '· Year #',
  '· #년 남음': '· # years left',
  '연봉 · #년 남음': 'Salary · # years left',
  '연봉 · 약 # · #년 남음': 'Salary · about # · # years left',
  '연봉 · 약 # · FA 임박': 'Salary · about # · free agency soon',
  '#위': '#',
  '최종 순위 #위': '#th place',
  '#곳': '# club(s)',
  '#개 대회': '# competitions',
  '#개 팀 · #경기': '# teams · # matches',
  '#라운드 남음': '# rounds left',
  '🏆 리그 우승 #회': '🏆 League titles ×#',
  '🌍 국제대회 #회': '🌍 International titles ×#',
  '🏆 전국체전 #회': '🏆 National Sports Festival ×#',
  '🏆 고교 선수권 #회': '🏆 High School Championship ×#',
  '국가대표 #경기': 'National team · # caps',
  '#경기 #승': '# matches · #W',
  '#경기 · #점': '# matches · # pts',
  '#시즌 · #년차': '# seasons · year #',
  '#점': '# pts',
  '#회': '×#',
  '#승': '#W',
  '#패': '#L',
  '#배': '×#',
  '→ 성장 #배': '→ growth ×#',
  '지난 시즌 # · 팀 #위 · 우승': 'Last season: # · #th place · champions',
  '지난 시즌 # · 팀 #위': 'Last season: # · #th place',
  '✨ 대성공 #% · 🔥 한계 돌파 #%': '✨ Great #% · 🔥 Breakthrough #%',
  '현재 성장 효율 #%': 'Current growth efficiency #%',
  '차근차근 성장 · ✨대성공/🔥돌파 · #회 남음': 'Steady growth · ✨Great/🔥Breakthrough · # left',
  '팬 인기 · 연봉 · #회 남음': 'Popularity · salary · # left',
  '현지 적응 · 인기 · #회 남음': 'Adaptation · popularity · # left',
  '피로 −# · #회 남음': 'Fatigue −# · # left',
  '치료는 되지만 결장 #경기는 그대로': 'Treatment only — you still miss # match(es)',
  '리그전 자동 진행 · #': 'Simulate the league · #',
  '#경기 자동 시뮬 · 순위표 + 개인 기록': '# matches simulated · standings + personal stats',
  '#경기 정규리그를 모두 치렀습니다.': 'All # regular-season matches are done.',
  '#위 / #팀 · #승 #패 · #승점': '#th / # teams · #W #L · # pts',
  '상위 #팀 포스트시즌 진출': 'Top # teams reach the postseason',
  '#세트 진행 중 · # : #': 'Set # · # : #',
  '경기 종료 · 세트 # : #': 'Match over · # : #',
  '#점제 · #세트 경기': '#-pt · best of 5',
  '#점제': '#-pt',
  '#세트 진행 중': 'Set #',
  '#세트 시작 · #점제': 'Set # begins · #-point sets',
  '세트 종료 · # : #  우리 팀이 가져갑니다': 'Set over · # : #  we take it',
  '세트 종료 · # : #  상대가 가져갑니다': 'Set over · # : #  they take it',
  '승부처 · #세트': 'Clutch · Set #',
  '#연승 질주': '#-match win streak',
  '#-# 완승 #경기': '#-# sweeps: # matches',
  '풀세트 승부 #승': 'Five-set wins: #',
  '최다 득점 #점': 'Season-high # points',
  '리시브 정확 #개': 'Perfect receptions: #',
  '한 경기 최다 디그 #개': 'Most digs in a match: #',
  '세트 #-#': 'sets #-#',
  '#득점': '# pts',
  '#회 / #회': '# / #',
  '발탁 · #경기 · 금 # 은 # 동 #': 'Capped · # games · Gold # Silver # Bronze #',
  '발탁 · #경기': 'Capped · # games',
  '금 # 은 # 동 #': 'Gold # Silver # Bronze #',
  '금 # · 은 # · 동 #': 'Gold # · Silver # · Bronze #',
  '상대 #의 강타가 코트에 떨어집니다': 'Their # hammers it to the floor',
  '상대 #의 페인트에 #가 손을 대지 못했습니다': 'Their # tips it past #',
  '상대 서브가 #의 리시브를 흔들어 공격이 무너졌습니다': 'Their serve rattles #’s reception and the attack collapses',
  '상대 #의 시간차에 우리 블로킹이 늦었습니다': 'We are late on their #’s delayed hit',
  '상대 #의 강타가 디그 손끝을 스치고 아웃됩니다': 'Their #’s hit glances off the dig and goes out',
  '상대 #의 강타가 #의 리시브를 뚫고 코트에 떨어집니다': 'Their # blasts through #’s reception and lands',
  '상대 #가 페인트로 빈자리를 찔러냅니다': 'Their # tips into the gap',
  '상대 #의 시간차 공격이 통합니다': 'Their #’s delayed attack lands',
  '의 토스 → # 공격 성공': '’s set → # puts it away',
  '상대 블로킹이 #의 공격을 막아냅니다': 'Their block stops #’s attack',
  '시즌 · 만 #세': 'season · age #',
  '에이징 커브</b> — 만 #세 시즌을 마치며 기량이 하락했습니다.': 'Aging curve</b> — at age # your ability declined.',
  '종합 # → #': 'Overall # → #',
  '# 경기 #승 #패': '# matches · #W #L',
  '#승 #패': '#W #L',
  '#승점': '# pts',
  '#팀': '# teams',
  '#위 / #팀': '#th / # teams',
  '프로 #년차': 'Pro year #',
  '대학 #년차': 'College year #',
  '유스 #년차': 'Youth year #',
  '실업 #년차': 'Semi-pro year #',
  '고#': 'HS year #',
  '#년차': 'Year #',
  '라운드 #순위': 'Round #, pick #',
  '#라운드 #순위': 'Round #, pick #',
  '#시즌 · 대학 기록까지 평가에 반영됩니다.': '# seasons · college numbers count in the evaluation.',
  '# 라운드': 'Round #',
  '해외 이적 오퍼 · No. #': 'Overseas offer · No. #',
  '팀 레이팅 #': 'Team rating #',
  'FA 시장 · No. #': 'Free agency · No. #',
  '#년': '# years',
  '병역 · #': 'Military service · #',
  '#시즌을 보내면 군필로 친정팀에 복귀합니다.': 'After # seasons you return to your club having completed your service.',
  '미루다 만 #세가 되면': 'Delay until age # and you face',
  '만 #세까지 병역을 미뤘습니다.': 'You have delayed your service to age #.',
  '국군체육부대에서 #시즌을 보냈습니다.': 'You spent # seasons with the Armed Forces Sports Corps.',
  '약 #시즌을 군에서 보내고 돌아왔습니다.': 'You spent about # seasons in the service.',
  '조별리그(예선) #경기 → 준결승(#강) → 결승·동메달전': '# group matches → semifinal → final / bronze match',
  '조별리그(예선) #경기 → 준결승(4강) → 결승·동메달전</b>을 치릅니다.': '# group matches → semifinal → final / bronze match</b>.',
  '부상 결장 #경기는 팀이 대신 치렀습니다.': '# matches were played without you.',
  '남은 #라운드를 자동으로 진행합니다.': 'The remaining # rounds will be simulated.',
  '남은 #라운드 자동 진행 · 시즌 결산까지': 'simulate the remaining # rounds · through the season review',
  '현역 연장 · 만 #세 · No. #': 'Playing on · age # · No. #',
  '만 #세 · 선수 등록 상한에 도달해 현역에서 물러납니다.': 'At age # you reached the registration limit and retired.',
  '이번 포스트시즌 중 #회': '# times this postseason',
  '마지막 저장 · #': 'Last saved · #',
  '# 삭제': 'Delete #',
  '몸은 회복됐지만 결장은 경기로 소화합니다. 부상 결장 #경기는 출전하지 못하고, 그 경기들은 팀이 대신 치릅니다.': 'Your body is better, but you still miss # match(es); the team plays them without you.',
  '결장 #경기 남음': '# match(es) still out',
  '이번 경기는 결장입니다. 팀이 대신 치렀고, #경기를 더 결장한 뒤 복귀합니다.': 'You miss this match. The team played it, and you return after # more.',
  '(#선승제)': ' (best of #)',
  '#선승제': 'best of #',
  '# 우승': '# title',
  '우승 #회': '# titles',
  '시즌 종료 · 구단 면담 · 만 #세 · No. #': 'Season over · club meeting · age # · No. #',
  '# 시즌 · 만 #세': '# season · age #',
  '# 시즌이 끝났습니다. 기록을 돌아봅니다.': '# season is over. Here is how it went.',
  '# FA 시장 · No. #': 'Free agency # · No. #',
  '# 시즌 · 국가대표 발탁': '# season · national team call-up',
  '# 트레이드': 'Trade · #',
  '위 · #승 #패': 'th · #W #L',
  '# · 리시브 효율 #%': '# · reception efficiency #%',
  'No. # · OH · 아웃사이드 히터 · 오른손 ·': 'No. # · OH · Outside Hitter · right hand ·',
  'No. # · OH · 아웃사이드 히터 · 왼손 ·': 'No. # · OH · Outside Hitter · left hand ·',
  'No. # · OP · 아포짓 · 오른손 ·': 'No. # · OP · Opposite · right hand ·',
  'No. # · OP · 아포짓 · 왼손 ·': 'No. # · OP · Opposite · left hand ·',
  'No. # · MB · 미들블로커 · 오른손 ·': 'No. # · MB · Middle Blocker · right hand ·',
  'No. # · MB · 미들블로커 · 왼손 ·': 'No. # · MB · Middle Blocker · left hand ·',
  'No. # · S · 세터 · 오른손 ·': 'No. # · S · Setter · right hand ·',
  'No. # · S · 세터 · 왼손 ·': 'No. # · S · Setter · left hand ·',
  'No. # · L · 리베로 · 오른손 ·': 'No. # · L · Libero · right hand ·',
  'No. # · L · 리베로 · 왼손 ·': 'No. # · L · Libero · left hand ·',
};
/* 고유명사(구단·국가·리그·학교·지역·포지션) — 문장 안에 섞여 있어도 바꾼다 */
const I18N_TOKENS = {
  '무대를 밟을 기회입니다. 잡으면 커리어가 달라집니다.': 'is your chance. Take it and your career changes.',
  '에서 뛸 대학을 고르세요. 팀 레이팅이 높을수록': 'to play for. A higher team rating',
  '대표팀 유니폼을 입을 기회가 찾아왔습니다.': ' jersey is within reach.',
  '무대를 마쳤습니다. 이제 프로 무대에서': 'is behind you. Now it is time to prove',
  '미국 대학 배구 (NCAA 여자부)': 'NCAA Volleyball (Women)',
  '미국 대학 배구 (NCAA)': 'NCAA Volleyball',
  '시모키타자와세이토쿠고 배구부': 'Setoku HS',
  '대학 배구 U-리그 여대부': 'College U-League (Women)',
  '이탈리아 유스 리그 여자부': 'Italy Youth League (Girls)',
  '튀르키예 유스 리그 여자부': 'Turkiye Youth League (Girls)',
  'AVC 챔피언스리그 여자부': 'AVC Champions League (Women)',
  '이치리쓰아마가사키고 배구부': 'Amagasaki HS',
  '펜스테이트 니타니 라이언스': 'Penn State Nittany Lions',
  '일본제철 사카이 블레이저스': 'Nippon Steel Sakai Blazers',
  'SAGA 히사미츠 스프링스': 'SAGA Hisamitsu Springs',
  'NEC 레드로켓츠 가와사키': 'NEC Red Rockets Kawasaki',
  'KUROBE 아쿠아페어리스': 'KUROBE Aqua Fairies',
  '☁️ 클라우드에 저장했어요': 'Saved to the cloud',
  '폴란드 유스 리그 여자부': 'Poland Youth League (Girls)',
  '브라질 유스 리그 여자부': 'Brazil Youth League (Girls)',
  'GS칼텍스 서울 KIXX': 'GS Caltex Seoul KIXX',
  '오사카가쿠인대부고 배구부': 'Osaka Gakuin Univ. HS',
  '히가시큐슈류코쿠고 배구부': 'Higashi Kyushu Ryukoku HS',
  '도레이 애로우즈 시즈오카': 'Toray Arrows Shizuoka',
  'PFU 블루캐츠 이시카와': 'PFU BlueCats Ishikawa',
  '아스테모 리바레 이바라키': 'Astemo Rivale Ibaraki',
  '일본 고교 배구 여자부': 'Japan High School Volleyball (Girls)',
  '일본 대학 배구 여자부': 'Japan College Volleyball (Women)',
  '현대캐피탈 스카이워커스': 'Hyundai Capital Skywalkers',
  '흥국생명 핑크스파이더스': 'Heungkuk Life Pink Spiders',
  '히가시후쿠오카고 배구부': 'Higashi Fukuoka HS',
  '다카가와가쿠엔고 배구부': 'Takagawa Gakuen HS',
  '후루카와가쿠엔고 배구부': 'Furukawa Gakuen HS',
  '가스카베쿄에이고 배구부': 'Kasukabe Kyoei HS',
  '아오야마가쿠인대 배구부': 'Aoyama Gakuin Univ.',
  '미나스 테니스클럽 유스': 'Minas Tenis Club Youth',
  '제이텍트 스팅스 아이치': 'JTEKT Stings Aichi',
  'VC 나가노 트라이던트': 'VC Nagano Tridents',
  '사이타마 아게오 메딕스': 'Saitama Ageo Medics',
  '에네르가 MKS 포즈난': 'Energetyk MKS Poznan',
  'E.Leclerc 라돔': 'E.Leclerc Radom',
  '☁️ 선수를 불러왔어요': 'loaded',
  '발리볼 네이션스 리그': 'Volleyball Nations League',
  '아프리카 배구 선수권': 'African Volleyball Championship',
  'IBK기업은행 알토스': 'IBK Industrial Bank Altos',
  '한국도로공사 하이패스': 'Korea Expressway Hi-Pass',
  '순다이가쿠엔고 배구부': 'Sundai Gakuen HS',
  '하치오지지센고 배구부': 'Hachioji Jissen HS',
  '네브래스카 코너스톤스': 'Nebraska Cornhuskers',
  '사다 크루제이루 유스': 'Sada Cruzeiro Youth',
  '프라이아 클루베 유스': 'Praia Clube Youth',
  '산토리 선버즈 오사카': 'Suntory Sunbirds Osaka',
  '도쿄 그레이트 베어스': 'Tokyo Great Bears',
  '도레이 애로우즈 시가': 'Toray Arrows Shiga',
  'BKS 비엘스코비아와': 'BKS Bielsko-Biala',
  '팀 중에서 선택합니다': 'teams to choose from',
  '시즌 성적 반영 성장': 'Season growth',
  '대학 배구 U-리그': 'College U-League',
  '이탈리아 유스 리그': 'Italy Youth League',
  '튀르키예 유스 리그': 'Turkiye Youth League',
  'AVC 챔피언스리그': 'AVC Champions League',
  'CEV 챔피언스리그': 'CEV Champions League',
  '아시아 배구 선수권': 'Asian Volleyball Championship',
  '북중미 배구 선수권': 'NORCECA Volleyball Championship',
  'FIVB 세계선수권': 'FIVB World Championship',
  '우리카드 우리WON': 'Woori Card WooriWON',
  'KB손해보험 스타즈': 'KB Insurance Stars',
  '현대건설 힐스테이트': 'Hyundai E&C Hillstate',
  '정관장 레드스파크스': 'Jung Kwan Jang Red Sparks',
  '국군체육부대(상무)': 'Armed Forces Sports Corps (Sangmu)',
  '부산시체육회 배구단': 'Busan Sports Council',
  '영천시체육회 배구단': 'Yeongcheon Sports Council',
  '포항시체육회 배구단': 'Pohang Sports Council',
  '인하사대부고 배구부': 'Inha Univ. HS',
  '전주근영여고 배구부': 'Jeonju Keunyoung Girls HS',
  '오사카국제고 배구부': 'Osaka Kokusai HS',
  '오사카체육대 배구부': 'Osaka Sport Sciences Univ.',
  '리쓰메이칸대 배구부': 'Ritsumeikan Univ.',
  '세시 상파울루 유스': 'Sesi Sao Paulo Youth',
  '이스탄불 아나톨리아': 'Istanbul Anatolia',
  '튀르크 하바 욜라리': 'Turk Hava Yollari',
  '디벨로프레스 리소프': 'Developres Rzeszow',
  '일정을 마쳤습니다.': ' schedule is complete.',
  '생활 · 언어 적응': 'life · language',
  'SV.리그 여자부': 'SV.League Women',
  '고교 배구 여자부': 'High School Volleyball (Girls)',
  '폴란드 유스 리그': 'Poland Youth League',
  '브라질 유스 리그': 'Brazil Youth League',
  'U-리그 챔피언전': 'U-League Championship',
  'U-리그 베스트7': 'U-League Best 7',
  '일본 대학 선수권': 'Japan College Championship',
  'NCAA 챔피언십': 'NCAA Championship',
  '유럽 배구 선수권': 'European Volleyball Championship',
  '남미 배구 선수권': 'South American Volleyball Championship',
  'OK저축은행 읏맨': 'OK Savings Bank Rush&Cash',
  '삼성화재 블루팡스': 'Samsung Fire Bluefangs',
  '제천산업고 배구부': 'Jecheon Industrial HS',
  '진주동명고 배구부': 'Jinju Dongmyeong HS',
  '목포과학대 배구부': 'Mokpo Science College',
  '긴란카이고 배구부': 'Kinrankai HS',
  '니혼체육대 배구부': 'Nippon Sport Science Univ.',
  '간토학원대 배구부': 'Kanto Gakuin Univ.',
  '도쿄학예대 배구부': 'Tokyo Gakugei Univ.',
  'UCLA 브루인스': 'UCLA Bruins',
  '플로리다 게이터스': 'Florida Gators',
  '켄터키 와일드캐츠': 'Kentucky Wildcats',
  '보레아스 홋카이도': 'Voreas Hokkaido',
  '아란마레 야마가타': 'Aranmare Yamagata',
  '코넬리아노 볼레이': 'Conegliano Volley',
  '부스토 아르시치오': 'Busto Arsizio',
  '에자즈바시 비트라': 'Eczacibasi Vitra',
  '커리어 시뮬레이션': 'career simulation',
  'V-리그 여자부': 'V-League Women',
  '세리에 A1 W': 'Serie A1 Women',
  '일본 고교 배구': 'Japan High School Volleyball',
  '일본 대학 배구': 'Japan College Volleyball',
  'U-리그 준결승': 'U-League Semifinal',
  'U-리그 챔피언': 'U-League Champion',
  'U-리그 MVP': 'U-League MVP',
  '대한항공 점보스': 'Korean Air Jumbos',
  '한국전력 빅스톰': 'KEPCO Vixtorm',
  'SOOP 수퍼스': 'SOOP Supers',
  '화성시청 배구단': 'Hwaseong City Hall',
  '현대제철 배구단': 'Hyundai Steel',
  '수원시청 배구단': 'Suwon City Hall',
  '대구시청 배구단': 'Daegu City Hall',
  '양산시청 배구단': 'Yangsan City Hall',
  '선명여고 배구부': 'Seonmyeong Girls HS',
  '세화여고 배구부': 'Sehwa Girls HS',
  '일신여상 배구부': 'Ilshin Girls Commercial HS',
  '중앙여고 배구부': 'Jungang Girls HS',
  '목포여상 배구부': 'Mokpo Girls Commercial HS',
  '강릉여고 배구부': 'Gangneung Girls HS',
  '성균관대 배구부': 'Sungkyunkwan Univ.',
  '광주여대 배구부': 'Gwangju Women\'s Univ.',
  '진자이고 배구부': 'Jinzai HS',
  '오사카가쿠인대부': 'Osaka Gakuin Univ. HS',
  '슈지쓰고 배구부': 'Shujitsu HS',
  '쓰쿠바대 배구부': 'Univ. of Tsukuba',
  '준텐도대 배구부': 'Juntendo Univ.',
  '아오야마가쿠인대': 'Aoyama Gakuin Univ.',
  '간사이대 배구부': 'Kansai Univ.',
  'USC 트로전스': 'USC Trojans',
  '스탠퍼드 카디널': 'Stanford Cardinal',
  '플루미넨시 유스': 'Fluminense Youth',
  '핀할리엔스 유스': 'Pinheiros Youth',
  '오사카 블루테온': 'Osaka Bluteon',
  '울프독스 나고야': 'Wolfdogs Nagoya',
  '히로시마 선더스': 'Hiroshima Thunders',
  '오사카 마블러스': 'Osaka Marvelous',
  '빅토리나 히메지': 'Victorina Himeji',
  '덴소 에어리비즈': 'Denso Airybees',
  '쿠인시즈 카리야': 'Queenseis Kariya',
  '오카야마 시걸스': 'Okayama Seagulls',
  '치비타노바 발리': 'Civitanova Volley',
  '스칸디치 볼레이': 'Scandicci Volley',
  '이즈미르 스포르': 'Izmir Spor',
  '트라브존 스포르': 'Trabzon Spor',
  '안탈리아 스포르': 'Antalya Spor',
  '바르샤바 레기아': 'Warszawa Legia',
  '볼리 브로츠와프': 'Volley Wroclaw',
  '톈진 보하이은행': 'Tianjin Bohai Bank',
  '대한민국 대표팀': 'South Korea national team',
  '아웃사이드 히터': 'Outside Hitter',
  '경기 자동 시뮬': 'matches simulated',
  '포스트시즌 탈락': 'missed the postseason',
  '경기 진행 중…': 'matches in progress…',
  '도미니카공화국': 'Dominican Republic',
  '에펠레르 리기': 'Efeler Ligi',
  '유스 챔피언십': 'Youth Championship',
  'IBK기업은행': 'IBK Bank',
  '수성고 배구부': 'Suseong HS',
  '남성고 배구부': 'Namseong HS',
  '송산고 배구부': 'Songsan HS',
  '영생고 배구부': 'Yeongsaeng HS',
  '옥천고 배구부': 'Okcheon HS',
  '한봄고 배구부': 'Hanbom HS',
  '인하대 배구부': 'Inha Univ.',
  '경기대 배구부': 'Kyonggi Univ.',
  '한양대 배구부': 'Hanyang Univ.',
  '경희대 배구부': 'Kyung Hee Univ.',
  '중부대 배구부': 'Joongbu Univ.',
  '홍익대 배구부': 'Hongik Univ.',
  '조선대 배구부': 'Chosun Univ.',
  '단국대 배구부': 'Dankook Univ.',
  '경일대 배구부': 'Kyungil Univ.',
  '우석대 배구부': 'Woosuk Univ.',
  '호남대 배구부': 'Honam Univ.',
  '히가시후쿠오카': 'Higashi Fukuoka HS',
  '도요고 배구부': 'Toyo HS',
  '쇼요고 배구부': 'Shoyo HS',
  '주오대 배구부': 'Chuo Univ.',
  '덴리대 배구부': 'Tenri Univ.',
  '텍사스 롱혼스': 'Texas Longhorns',
  '오자스쿠 유스': 'Osasco Youth',
  '군마 그린윙스': 'Gunma Green Wings',
  '트렌티노 발리': 'Trentino Volley',
  '밀라노 볼레이': 'Milano Volley',
  '피아첸차 발리': 'Piacenza Volley',
  '임페로 볼레이': 'Impero Volley',
  '노바라 볼레이': 'Novara Volley',
  '피렌체 볼레이': 'Firenze Volley',
  '앙카라 스포르': 'Ankara Spor',
  '부르사 스포르': 'Bursa Spor',
  '아다나 스포르': 'Adana Spor',
  '그단스크 발리': 'Gdansk Volley',
  '크라쿠프 발리': 'Krakow Volley',
  '벨하토프 발리': 'Belchatow Volley',
  '켕지에진 발리': 'Kedzierzyn Volley',
  '케미크 폴리체': 'Chemik Police',
  '스탈 미엘레츠': 'Stal Mielec',
  '풀라드 시르잔': 'Foolad Sirjan',
  '미나스제라이스': 'Minas Gerais',
  '리우데자네이루': 'Rio de Janeiro',
  '최정상급 활약': 'elite',
  '팀 성적 없음': 'no team result',
  '신인 드래프트': 'rookie draft',
  '정식 계약으로': 'A full contract in the',
  '조별리그 탈락': 'group-stage exit',
  'V-리그 콜업': 'V-League call-up',
  '진출 · 상대': ' · vs ',
  '푸에르토리코': 'Puerto Rico',
  '세리에 A1': 'Serie A1',
  '술탄스 리그': 'Sultanlar Ligi',
  '타우론 리가': 'Tauron Liga',
  '고교 선수권': 'High School Championship',
  '하계 올림픽': 'Olympic Games',
  'OK저축은행': 'OK Savings Bank',
  '한국도로공사': 'Expressway',
  '국군체육부대': 'Armed Forces Sports Corps',
  '부산시체육회': 'Busan Sports Council',
  '영천시체육회': 'Yeongcheon',
  '포항시체육회': 'Pohang',
  '충무 실업단': 'Chungmu Semi-Pro',
  '인하사대부고': 'Inha Univ. HS',
  '전주근영여고': 'Jeonju Keunyoung Girls HS',
  '순다이가쿠엔': 'Sundai Gakuen HS',
  '리쓰메이칸대': 'Ritsumeikan Univ.',
  '바우루 유스': 'Bauru Youth',
  '페루자 발리': 'Perugia Volley',
  '모데나 볼리': 'Modena Volley',
  '밀라노 발리': 'Milano Volley',
  '베로나 발리': 'Verona Volley',
  '코냐 스포르': 'Konya Spor',
  '갈라타사라이': 'Galatasaray',
  '제렌 스포르': 'Zeren Spor',
  '하바 욜라리': 'Turk Hava Yollari',
  '제슈프 발리': 'Rzeszow Volley',
  '올슈틴 발리': 'Olsztyn Volley',
  'ŁKS 우치': 'LKS Lodz',
  '펜실베이니아': 'Pennsylvania',
  '네브래스카주': 'Nebraska',
  '준수한 활약': 'solid',
  '무난한 활약': 'decent',
  '아쉬운 활약': 'below par',
  '부진한 시즌': 'poor',
  '리시브 효율': 'reception efficiency',
  '마지막 저장': 'Last saved',
  '준플레이오프': 'First-round playoff',
  '챔피언결정전': 'Championship series',
  '1위 결정전': 'First-place decider',
  '리그 준결승': 'League semifinal',
  '카자흐스탄': 'Kazakhstan',
  '슬로베니아': 'Slovenia',
  '우크라이나': 'Ukraine',
  '아르헨티나': 'Argentina',
  '베네수엘라': 'Venezuela',
  'SV.리그': 'SV.League',
  '플루스리가': 'PlusLiga',
  '고교 배구': 'High School Volleyball',
  '실업 배구': 'Semi-Pro League',
  '아시안게임': 'Asian Games',
  '현대캐피탈': 'Hyundai Capital',
  'GS칼텍스': 'GS Caltex',
  '제천산업고': 'Jecheon Industrial HS',
  '진주동명고': 'Jinju Dongmyeong HS',
  '목포과학대': 'Mokpo Science College',
  '아마가사키': 'Amagasaki HS',
  '오사카국제': 'Osaka Kokusai HS',
  '간토학원대': 'Kanto Gakuin Univ.',
  '도쿄학예대': 'Tokyo Gakugei Univ.',
  '오사카체대': 'Osaka Sport Sciences Univ.',
  '펜스테이트': 'Penn State',
  '네브래스카': 'Nebraska',
  '크루제이루': 'Cruzeiro Youth',
  '플루미넨시': 'Fluminense Youth',
  '핀할리엔스': 'Pinheiros Youth',
  '도레이시가': 'Toray Shiga',
  '치비타노바': 'Civitanova',
  '몬차 발리': 'Monza Volley',
  '코넬리아노': 'Conegliano',
  '베로 발리': 'Bero Volley',
  '바키프방크': 'VakifBank',
  '에자즈바시': 'Eczacibasi',
  '페네르바체': 'Fenerbahce',
  '쿠제이보루': 'Kuzeyboru',
  '루빈 발리': 'Lublin Volley',
  '브로츠와프': 'Wroclaw',
  '캘리포니아': 'California',
  '미들블로커': 'Middle Blocker',
  '포스트시즌': 'postseason',
  '자동 시뮬': 'simulated',
  '개인 기록': 'personal stats',
  '지난 시즌': 'Last season:',
  '유스 졸업': 'Youth graduation',
  '예선 탈락': 'failed to qualify',
  '플레이오프': 'Playoff',
  '리그 결승': 'League final',
  '부상 결장': 'Out injured',
  '다음 상대': 'Next up',
  '진행 중…': 'in progress…',
  '단판 승부': 'single match',
  '대한민국': 'South Korea',
  '이탈리아': 'Italy',
  '튀르키예': 'Turkiye',
  '세르비아': 'Serbia',
  '네덜란드': 'Netherlands',
  '불가리아': 'Bulgaria',
  '콜롬비아': 'Colombia',
  'V-리그': 'V-League',
  '전국체전': 'National Sports Festival',
  '대한항공': 'Korean Air',
  '우리카드': 'Woori Card',
  'KB손보': 'KB Insurance',
  '삼성화재': 'Samsung Fire',
  '한국전력': 'KEPCO',
  '흥국생명': 'Heungkuk Life',
  '현대건설': 'Hyundai E&C',
  '화성시청': 'Hwaseong City',
  '현대제철': 'Hyundai Steel',
  '수원시청': 'Suwon City',
  '대구시청': 'Daegu City',
  '양산시청': 'Yangsan City',
  '선명여고': 'Seonmyeong Girls HS',
  '세화여고': 'Sehwa Girls HS',
  '일신여상': 'Ilshin Girls Commercial HS',
  '중앙여고': 'Jungang Girls HS',
  '목포여상': 'Mokpo Girls Commercial HS',
  '강릉여고': 'Gangneung Girls HS',
  '성균관대': 'Sungkyunkwan Univ.',
  '광주여대': 'Gwangju Women\'s Univ.',
  '다카가와': 'Takagawa Gakuen HS',
  '긴란카이': 'Kinrankai HS',
  '하치오지': 'Hachioji HS',
  '후루카와': 'Furukawa HS',
  '가스카베': 'Kasukabe HS',
  '세이토쿠': 'Setoku HS',
  '쓰쿠바대': 'Univ. of Tsukuba',
  '니혼체대': 'Nippon Sport Science Univ.',
  '준텐도대': 'Juntendo Univ.',
  '간사이대': 'Kansai Univ.',
  '스탠퍼드': 'Stanford',
  '플로리다': 'Florida',
  '프라이아': 'Praia Youth',
  '오자스쿠': 'Osasco Youth',
  '블루테온': 'Bluteon',
  '울프독스': 'Wolfdogs',
  '제이텍트': 'JTEKT',
  '도쿄GB': 'Tokyo GB',
  '히로시마': 'Hiroshima',
  '홋카이도': 'Hokkaido',
  '히사미츠': 'Hisamitsu',
  '마블러스': 'Marvelous',
  '아스테모': 'Astemo',
  '오카야마': 'Okayama',
  '야마가타': 'Yamagata',
  '트렌티노': 'Trentino',
  '피아첸차': 'Piacenza',
  '스칸디치': 'Scandicci',
  '이스탄불': 'Istanbul',
  '이즈미르': 'Izmir',
  '트라브존': 'Trabzon',
  '안탈리아': 'Antalya',
  '사리예르': 'Sariyer',
  '바르샤바': 'Warszawa',
  '그단스크': 'Gdansk',
  '크라쿠프': 'Krakow',
  '벨하토프': 'Belchatow',
  '켕지에진': 'Kedzierzyn',
  '비엘스코': 'Bielsko-Biala',
  '미엘레츠': 'Mielec',
  '후쿠오카': 'Fukuoka',
  '구마모토': 'Kumamoto',
  '사이타마': 'Saitama',
  '상파울루': 'Sao Paulo',
  '스파이크': 'Spike',
  '정규리그': 'regular season',
  '→ 성장': '→ growth',
  '챔피언전': 'championship',
  '· 최종': '· final:',
  '2선승제': 'best of 2',
  '3선승제': 'best of 3',
  '폴란드': 'Poland',
  '브라질': 'Brazil',
  '카타르': 'Qatar',
  '프랑스': 'France',
  '벨기에': 'Belgium',
  '캐나다': 'Canada',
  '멕시코': 'Mexico',
  '이집트': 'Egypt',
  '튀니지': 'Tunisia',
  '카메룬': 'Cameroon',
  '정관장': 'Jung Kwan Jang',
  '수성고': 'Suseong HS',
  '남성고': 'Namseong HS',
  '송산고': 'Songsan HS',
  '영생고': 'Yeongsaeng HS',
  '옥천고': 'Okcheon HS',
  '한봄고': 'Hanbom HS',
  '인하대': 'Inha Univ.',
  '경기대': 'Kyonggi Univ.',
  '한양대': 'Hanyang Univ.',
  '경희대': 'Kyung Hee Univ.',
  '중부대': 'Joongbu Univ.',
  '홍익대': 'Hongik Univ.',
  '조선대': 'Chosun Univ.',
  '단국대': 'Dankook Univ.',
  '경일대': 'Kyungil Univ.',
  '우석대': 'Woosuk Univ.',
  '호남대': 'Honam Univ.',
  '진자이': 'Jinzai HS',
  '슈지쓰': 'Shujitsu HS',
  '류코쿠': 'Ryukoku HS',
  '주오대': 'Chuo Univ.',
  '덴리대': 'Tenri Univ.',
  '텍사스': 'Texas',
  '켄터키': 'Kentucky',
  '미나스': 'Minas Youth',
  '바우루': 'Bauru Youth',
  '산토리': 'Suntory',
  '도레이': 'Toray',
  '사카이': 'Sakai',
  '나가노': 'Nagano',
  'PFU': 'PFU',
  '히메지': 'Himeji',
  '아게오': 'Ageo',
  '카리야': 'Kariya',
  '페루자': 'Perugia',
  '모데나': 'Modena',
  '밀라노': 'Milano',
  '베로나': 'Verona',
  '임페로': 'Impero',
  '노바라': 'Novara',
  '부스토': 'Busto',
  '피렌체': 'Firenze',
  '앙카라': 'Ankara',
  '부르사': 'Bursa',
  '아다나': 'Adana',
  '제슈프': 'Rzeszow',
  '올슈틴': 'Olsztyn',
  '리소프': 'Rzeszow',
  '폴리체': 'Police',
  '포즈난': 'Poznan',
  '풀라드': 'Foolad',
  '아이치': 'Aichi',
  '오사카': 'Osaka',
  '오이타': 'Oita',
  '미야기': 'Miyagi',
  '대표팀': 'national team',
  '아포짓': 'Opposite',
  '리베로': 'Libero',
  '리시브': 'Receive',
  '블로킹': 'Block',
  '남자부': 'Men\'s',
  '여자부': 'Women\'s',
  '실업팀': 'semi-pro team',
  '오른손': 'right hand',
  '순위표': 'standings',
  '배구부': 'Volleyball',
  '리그전': 'league play',
  '금메달': 'Gold',
  '은메달': 'Silver',
  '동메달': 'Bronze',
  '시리즈': 'series',
  '일본': 'Japan',
  '미국': 'United States',
  '중국': 'China',
  '이란': 'Iran',
  '호주': 'Australia',
  '태국': 'Thailand',
  '대만': 'Taiwan',
  '인도': 'India',
  '독일': 'Germany',
  '체코': 'Czechia',
  '칠레': 'Chile',
  '페루': 'Peru',
  '쿠바': 'Cuba',
  '케냐': 'Kenya',
  '한국': 'Korea',
  '실업': 'Semi-Pro',
  '상무': 'Sangmu',
  '도요': 'Toyo HS',
  '쇼요': 'Shoyo HS',
  '세시': 'Sesi Youth',
  '덴소': 'Denso',
  '군마': 'Gunma',
  '몬차': 'Monza',
  '베로': 'Bero',
  '코냐': 'Konya',
  '제렌': 'Zeren',
  '루빈': 'Lublin',
  '우치': 'Lodz',
  '라돔': 'Radom',
  '톈진': 'Tianjin',
  '대구': 'Daegu',
  '충북': 'Chungbuk',
  '인천': 'Incheon',
  '경기': 'Gyeonggi',
  '경남': 'Gyeongnam',
  '서울': 'Seoul',
  '전북': 'Jeonbuk',
  '전남': 'Jeonnam',
  '강원': 'Gangwon',
  '도쿄': 'Tokyo',
  '효고': 'Hyogo',
  '고치': 'Kochi',
  '문경': 'Mungyeong',
  '화성': 'Hwaseong',
  '부산': 'Busan',
  '영천': 'Yeongcheon',
  '수원': 'Suwon',
  '양산': 'Yangsan',
  '포항': 'Pohang',
  '세터': 'Setter',
  '체력': 'Stamina',
  '멘탈': 'Mental',
  '피로': 'Fatigue',
  '디그': 'Digs',
  '시즌': 'season',
  '프로': 'Pro',
  '대학': 'College',
  '고교': 'High school',
  '유스': 'Youth',
  '왼손': 'left hand',
  '연봉': 'Salary',
  '종합': 'OVR',
  '최종': 'final',
  '서브': 'Serve',
  '득점': ' pts',
  '우승': 'champions',
  '예선': 'Qualifying',
  '4강': 'semifinal',
  '고1': 'HS year 1',
  '고2': 'HS year 2',
  '고3': 'HS year 3',
  '약 ': 'about ',
  '개막': 'begins',
  '결승': 'final',
  '활약': 'form',
  '팀': 'team',
};
const I18N_TOKEN_KEYS = [
  '무대를 밟을 기회입니다. 잡으면 커리어가 달라집니다.', '에서 뛸 대학을 고르세요. 팀 레이팅이 높을수록', '대표팀 유니폼을 입을 기회가 찾아왔습니다.', '무대를 마쳤습니다. 이제 프로 무대에서', '미국 대학 배구 (NCAA 여자부)', '미국 대학 배구 (NCAA)', '시모키타자와세이토쿠고 배구부', '대학 배구 U-리그 여대부', '이탈리아 유스 리그 여자부', '튀르키예 유스 리그 여자부', 'AVC 챔피언스리그 여자부', '이치리쓰아마가사키고 배구부', '펜스테이트 니타니 라이언스', '일본제철 사카이 블레이저스', 'SAGA 히사미츠 스프링스', 'NEC 레드로켓츠 가와사키', 'KUROBE 아쿠아페어리스', '☁️ 클라우드에 저장했어요', '폴란드 유스 리그 여자부', '브라질 유스 리그 여자부', 'GS칼텍스 서울 KIXX', '오사카가쿠인대부고 배구부', '히가시큐슈류코쿠고 배구부', '도레이 애로우즈 시즈오카', 'PFU 블루캐츠 이시카와', '아스테모 리바레 이바라키', '일본 고교 배구 여자부', '일본 대학 배구 여자부', '현대캐피탈 스카이워커스', '흥국생명 핑크스파이더스', '히가시후쿠오카고 배구부', '다카가와가쿠엔고 배구부', '후루카와가쿠엔고 배구부', '가스카베쿄에이고 배구부', '아오야마가쿠인대 배구부', '미나스 테니스클럽 유스', '제이텍트 스팅스 아이치', 'VC 나가노 트라이던트', '사이타마 아게오 메딕스', '에네르가 MKS 포즈난', 'E.Leclerc 라돔', '☁️ 선수를 불러왔어요', '발리볼 네이션스 리그', '아프리카 배구 선수권', 'IBK기업은행 알토스', '한국도로공사 하이패스', '순다이가쿠엔고 배구부', '하치오지지센고 배구부', '네브래스카 코너스톤스', '사다 크루제이루 유스', '프라이아 클루베 유스', '산토리 선버즈 오사카', '도쿄 그레이트 베어스', '도레이 애로우즈 시가', 'BKS 비엘스코비아와', '팀 중에서 선택합니다', '시즌 성적 반영 성장', '대학 배구 U-리그', '이탈리아 유스 리그', '튀르키예 유스 리그', 'AVC 챔피언스리그', 'CEV 챔피언스리그', '아시아 배구 선수권', '북중미 배구 선수권', 'FIVB 세계선수권', '우리카드 우리WON', 'KB손해보험 스타즈', '현대건설 힐스테이트', '정관장 레드스파크스', '국군체육부대(상무)', '부산시체육회 배구단', '영천시체육회 배구단', '포항시체육회 배구단', '인하사대부고 배구부', '전주근영여고 배구부', '오사카국제고 배구부', '오사카체육대 배구부', '리쓰메이칸대 배구부', '세시 상파울루 유스', '이스탄불 아나톨리아', '튀르크 하바 욜라리', '디벨로프레스 리소프', '일정을 마쳤습니다.', '생활 · 언어 적응', 'SV.리그 여자부', '고교 배구 여자부', '폴란드 유스 리그', '브라질 유스 리그', 'U-리그 챔피언전', 'U-리그 베스트7', '일본 대학 선수권', 'NCAA 챔피언십', '유럽 배구 선수권', '남미 배구 선수권', 'OK저축은행 읏맨', '삼성화재 블루팡스', '제천산업고 배구부', '진주동명고 배구부', '목포과학대 배구부', '긴란카이고 배구부', '니혼체육대 배구부', '간토학원대 배구부', '도쿄학예대 배구부', 'UCLA 브루인스', '플로리다 게이터스', '켄터키 와일드캐츠', '보레아스 홋카이도', '아란마레 야마가타', '코넬리아노 볼레이', '부스토 아르시치오', '에자즈바시 비트라', '커리어 시뮬레이션', 'V-리그 여자부', '세리에 A1 W', '일본 고교 배구', '일본 대학 배구', 'U-리그 준결승', 'U-리그 챔피언', 'U-리그 MVP', '대한항공 점보스', '한국전력 빅스톰', 'SOOP 수퍼스', '화성시청 배구단', '현대제철 배구단', '수원시청 배구단', '대구시청 배구단', '양산시청 배구단', '선명여고 배구부', '세화여고 배구부', '일신여상 배구부', '중앙여고 배구부', '목포여상 배구부', '강릉여고 배구부', '성균관대 배구부', '광주여대 배구부', '진자이고 배구부', '오사카가쿠인대부', '슈지쓰고 배구부', '쓰쿠바대 배구부', '준텐도대 배구부', '아오야마가쿠인대', '간사이대 배구부', 'USC 트로전스', '스탠퍼드 카디널', '플루미넨시 유스', '핀할리엔스 유스', '오사카 블루테온', '울프독스 나고야', '히로시마 선더스', '오사카 마블러스', '빅토리나 히메지', '덴소 에어리비즈', '쿠인시즈 카리야', '오카야마 시걸스', '치비타노바 발리', '스칸디치 볼레이', '이즈미르 스포르', '트라브존 스포르', '안탈리아 스포르', '바르샤바 레기아', '볼리 브로츠와프', '톈진 보하이은행', '대한민국 대표팀', '아웃사이드 히터', '경기 자동 시뮬', '포스트시즌 탈락', '경기 진행 중…', '도미니카공화국', '에펠레르 리기', '유스 챔피언십', 'IBK기업은행', '수성고 배구부', '남성고 배구부', '송산고 배구부', '영생고 배구부', '옥천고 배구부', '한봄고 배구부', '인하대 배구부', '경기대 배구부', '한양대 배구부', '경희대 배구부', '중부대 배구부', '홍익대 배구부', '조선대 배구부', '단국대 배구부', '경일대 배구부', '우석대 배구부', '호남대 배구부', '히가시후쿠오카', '도요고 배구부', '쇼요고 배구부', '주오대 배구부', '덴리대 배구부', '텍사스 롱혼스', '오자스쿠 유스', '군마 그린윙스', '트렌티노 발리', '밀라노 볼레이', '피아첸차 발리', '임페로 볼레이', '노바라 볼레이', '피렌체 볼레이', '앙카라 스포르', '부르사 스포르', '아다나 스포르', '그단스크 발리', '크라쿠프 발리', '벨하토프 발리', '켕지에진 발리', '케미크 폴리체', '스탈 미엘레츠', '풀라드 시르잔', '미나스제라이스', '리우데자네이루', '최정상급 활약', '팀 성적 없음', '신인 드래프트', '정식 계약으로', '조별리그 탈락', 'V-리그 콜업', '진출 · 상대', '푸에르토리코', '세리에 A1', '술탄스 리그', '타우론 리가', '고교 선수권', '하계 올림픽', 'OK저축은행', '한국도로공사', '국군체육부대', '부산시체육회', '영천시체육회', '포항시체육회', '충무 실업단', '인하사대부고', '전주근영여고', '순다이가쿠엔', '리쓰메이칸대', '바우루 유스', '페루자 발리', '모데나 볼리', '밀라노 발리', '베로나 발리', '코냐 스포르', '갈라타사라이', '제렌 스포르', '하바 욜라리', '제슈프 발리', '올슈틴 발리', 'ŁKS 우치', '펜실베이니아', '네브래스카주', '준수한 활약', '무난한 활약', '아쉬운 활약', '부진한 시즌', '리시브 효율', '마지막 저장', '준플레이오프', '챔피언결정전', '1위 결정전', '리그 준결승', '카자흐스탄', '슬로베니아', '우크라이나', '아르헨티나', '베네수엘라', 'SV.리그', '플루스리가', '고교 배구', '실업 배구', '아시안게임', '현대캐피탈', 'GS칼텍스', '제천산업고', '진주동명고', '목포과학대', '아마가사키', '오사카국제', '간토학원대', '도쿄학예대', '오사카체대', '펜스테이트', '네브래스카', '크루제이루', '플루미넨시', '핀할리엔스', '도레이시가', '치비타노바', '몬차 발리', '코넬리아노', '베로 발리', '바키프방크', '에자즈바시', '페네르바체', '쿠제이보루', '루빈 발리', '브로츠와프', '캘리포니아', '미들블로커', '포스트시즌', '자동 시뮬', '개인 기록', '지난 시즌', '유스 졸업', '예선 탈락', '플레이오프', '리그 결승', '부상 결장', '다음 상대', '진행 중…', '단판 승부', '대한민국', '이탈리아', '튀르키예', '세르비아', '네덜란드', '불가리아', '콜롬비아', 'V-리그', '전국체전', '대한항공', '우리카드', 'KB손보', '삼성화재', '한국전력', '흥국생명', '현대건설', '화성시청', '현대제철', '수원시청', '대구시청', '양산시청', '선명여고', '세화여고', '일신여상', '중앙여고', '목포여상', '강릉여고', '성균관대', '광주여대', '다카가와', '긴란카이', '하치오지', '후루카와', '가스카베', '세이토쿠', '쓰쿠바대', '니혼체대', '준텐도대', '간사이대', '스탠퍼드', '플로리다', '프라이아', '오자스쿠', '블루테온', '울프독스', '제이텍트', '도쿄GB', '히로시마', '홋카이도', '히사미츠', '마블러스', '아스테모', '오카야마', '야마가타', '트렌티노', '피아첸차', '스칸디치', '이스탄불', '이즈미르', '트라브존', '안탈리아', '사리예르', '바르샤바', '그단스크', '크라쿠프', '벨하토프', '켕지에진', '비엘스코', '미엘레츠', '후쿠오카', '구마모토', '사이타마', '상파울루', '스파이크', '정규리그', '→ 성장', '챔피언전', '· 최종', '2선승제', '3선승제', '폴란드', '브라질', '카타르', '프랑스', '벨기에', '캐나다', '멕시코', '이집트', '튀니지', '카메룬', '정관장', '수성고', '남성고', '송산고', '영생고', '옥천고', '한봄고', '인하대', '경기대', '한양대', '경희대', '중부대', '홍익대', '조선대', '단국대', '경일대', '우석대', '호남대', '진자이', '슈지쓰', '류코쿠', '주오대', '덴리대', '텍사스', '켄터키', '미나스', '바우루', '산토리', '도레이', '사카이', '나가노', 'PFU', '히메지', '아게오', '카리야', '페루자', '모데나', '밀라노', '베로나', '임페로', '노바라', '부스토', '피렌체', '앙카라', '부르사', '아다나', '제슈프', '올슈틴', '리소프', '폴리체', '포즈난', '풀라드', '아이치', '오사카', '오이타', '미야기', '대표팀', '아포짓', '리베로', '리시브', '블로킹', '남자부', '여자부', '실업팀', '오른손', '순위표', '배구부', '리그전', '금메달', '은메달', '동메달', '시리즈', '일본', '미국', '중국', '이란', '호주', '태국', '대만', '인도', '독일', '체코', '칠레', '페루', '쿠바', '케냐', '한국', '실업', '상무', '도요', '쇼요', '세시', '덴소', '군마', '몬차', '베로', '코냐', '제렌', '루빈', '우치', '라돔', '톈진', '대구', '충북', '인천', '경기', '경남', '서울', '전북', '전남', '강원', '도쿄', '효고', '고치', '문경', '화성', '부산', '영천', '수원', '양산', '포항', '세터', '체력', '멘탈', '피로', '디그', '시즌', '프로', '대학', '고교', '유스', '왼손', '연봉', '종합', '최종', '서브', '득점', '우승', '예선', '4강', '고1', '고2', '고3', '약 ', '개막', '결승', '활약', '팀'
];
/* 숫자·단위 뒤에 붙는 조각 — 문장 끝에 남는 경우를 줄인다 */
const I18N_RULES = [
  [/([\d.,]+)\s*억원/g, function (m, n) { return i18nMoney(parseFloat(n.replace(/,/g, '')) * 1e8); }],
  [/([\d.,]+)\s*만원/g, function (m, n) { return i18nMoney(parseFloat(n.replace(/,/g, '')) * 1e4); }],
  [/([\d.,]+)\s*원/g, function (m, n) { return i18nMoney(parseFloat(n.replace(/,/g, ''))); }],
  [/\(([+\-]?)([\d.,]+)\s*억\)/g, function (m, sg, n) { return '(' + sg + i18nMoney(parseFloat(n.replace(/,/g, '')) * 1e8) + ')'; }],
  [/(\d+)\s*월\s*(\d+)\s*일/g, function (m, mo, da) { return I18N_MONTHS[(Number(mo) || 1) - 1] + ' ' + da; }],
  [/([\d.]+)\s*배/g, '×$1'],
  [/(\d+)\s*년\s*남음/g, '$1 years left'],
  [/(\d+)\s*년차/g, 'Year $1'],
  [/(\d+)\s*회/g, '×$1'],
  [/(\d+)\s*경기/g, '$1 matches'],
  [/(\d+)\s*개/g, '$1'],
  [/(\d+)\s*점/g, '$1 pts'],
  [/(\d+)\s*위/g, function (m, n) { return i18nOrd(n); }],
  [/(\d+)\s*승/g, '$1W'],
  [/(\d+)\s*패/g, '$1L'],
  [/(\d+)\s*명/g, '$1'],
  [/(\d+)\s*곳/g, '$1 offers'],
  [/(\d+)\s*차전/g, 'game $1'],
  [/^승\s/, 'W '],
  [/^패\s/, 'L ']
];
/* @I18N-DATA-END */

let LANG = 'ko';
try { if (localStorage.getItem(LANG_KEY) === 'en') LANG = 'en'; } catch (e) { /* 저장 공간 없음 */ }
function isEN() { return LANG === 'en'; }
/* 한국어 금액 표기(억원·만원·원) → 영문 축약 (₩180M) */
function i18nMoney(n) {
  const v = Number(n) || 0;
  const a = Math.abs(v);
  const sign = v < 0 ? '-' : '';
  if (a >= 1e6) {
    const m = a / 1e6;
    return sign + '₩' + (m >= 100 ? Math.round(m) : (Math.round(m * 10) / 10).toFixed(1).replace(/\.0$/, '')) + 'M';
  }
  if (a >= 1e3) return sign + '₩' + Math.round(a / 1e3) + 'K';
  return sign + '₩' + Math.round(a);
}
const I18N_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/* 1 → 1st, 2 → 2nd … (순위 표기) */
function i18nOrd(n) {
  const v = Number(n);
  if (!isFinite(v)) return String(n);
  const k = v % 100;
  const s = ['th', 'st', 'nd', 'rd'];
  return String(v) + (s[(k - 20) % 10] || s[k] || s[0]);
}

const I18N_KO_TEXT = new WeakMap();   // 텍스트 노드 → 원래 한국어
const I18N_KO_ATTR = new WeakMap();   // 요소 → { 속성: 원래 한국어 }
let I18N_MO = null;

/* 번역문 찾기 — 완전 일치 → 숫자 자리(#) 일치 → 단위 규칙 → 고유명사 순서.
   어느 단계든 한국어가 남으면 바꾸지 않고 그대로 둔다(화면이 반쯤 섞이지 않게). */
function i18nLookup(raw) {
  const t = String(raw).trim();
  if (!t) return null;
  if (Object.prototype.hasOwnProperty.call(I18N_EN, t)) return I18N_EN[t];
  if (!I18N_HANGUL.test(t)) return null;
  /* 숫자·금액 자리를 # 으로 */
  const nums = [];
  const pat = t.replace(/[₩¥€]\s?[\d.,]+[MK]?|\d+(?:[.,]\d+)?/g, m => { nums.push(m); return '#'; });
  if (Object.prototype.hasOwnProperty.call(I18N_EN_NUM, pat)) {
    let i = 0;
    return I18N_EN_NUM[pat].replace(/#/g, () => (nums[i] != null ? nums[i++] : '#'));
  }
  /* 단위 규칙 + 고유명사 — 한국어가 하나도 남지 않을 때만 쓴다 */
  let s = t;
  for (let i = 0; i < I18N_RULES.length; i++) s = s.replace(I18N_RULES[i][0], I18N_RULES[i][1]);
  for (let i = 0; i < I18N_TOKEN_KEYS.length; i++) {
    const k = I18N_TOKEN_KEYS[i];
    if (s.indexOf(k) >= 0) s = s.split(k).join(I18N_TOKENS[k]);
  }
  if (s !== t && !I18N_HANGUL.test(s)) return s;
  return null;
}
function i18nWrap(raw, en) {
  const lead = /^\s*/.exec(raw)[0];
  const tail = /\s*$/.exec(raw)[0];
  return lead + en + tail;
}
function i18nTextNode(node) {
  const raw = node.nodeValue;
  if (!raw || !I18N_HANGUL.test(raw)) return;
  const p = node.parentNode;
  if (p && p.nodeType === 1 && /^(SCRIPT|STYLE)$/i.test(p.nodeName)) return;
  const en = i18nLookup(raw);
  if (en == null) return;
  if (!I18N_KO_TEXT.has(node)) I18N_KO_TEXT.set(node, raw);
  node.nodeValue = i18nWrap(raw, en);
}
function i18nElAttrs(el) {
  if (!el || el.nodeType !== 1 || !el.attributes) return;
  for (let i = 0; i < I18N_ATTRS.length; i++) {
    const a = I18N_ATTRS[i];
    if (!el.hasAttribute(a)) continue;
    const raw = el.getAttribute(a);
    if (!raw || !I18N_HANGUL.test(raw)) continue;
    const en = i18nLookup(raw);
    if (en == null) continue;
    let m = I18N_KO_ATTR.get(el);
    if (!m) { m = {}; I18N_KO_ATTR.set(el, m); }
    if (m[a] == null) m[a] = raw;
    el.setAttribute(a, en);
  }
}
/* 이미 그려진 화면 한 덩어리(+새로 붙는 요소)를 영어로 */
function i18nTree(root) {
  if (!root) return;
  if (root.nodeType === 3) { i18nTextNode(root); return; }
  if (root.nodeType !== 1 && root.nodeType !== 9 && root.nodeType !== 11) return;
  if (root.nodeType === 1) {
    if (/^(SCRIPT|STYLE)$/i.test(root.nodeName)) return;
    i18nElAttrs(root);
  }
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, null);
  let n;
  while ((n = walk.nextNode())) {
    if (n.nodeType === 3) i18nTextNode(n);
    else i18nElAttrs(n);
  }
}
/* 한국어로 되돌리기 — 번역할 때 남겨 둔 원문을 그대로 복원한다 */
function i18nRestoreAttrs(el) {
  const m = I18N_KO_ATTR.get(el);
  if (!m) return;
  Object.keys(m).forEach(a => el.setAttribute(a, m[a]));
  I18N_KO_ATTR.delete(el);
}
function i18nRestore(root) {
  if (!root) return;
  if (root.nodeType === 3) {
    if (I18N_KO_TEXT.has(root)) { root.nodeValue = I18N_KO_TEXT.get(root); I18N_KO_TEXT.delete(root); }
    return;
  }
  if (root.nodeType !== 1 && root.nodeType !== 9 && root.nodeType !== 11) return;
  if (root.nodeType === 1) i18nRestoreAttrs(root);
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, null);
  let n;
  while ((n = walk.nextNode())) {
    if (n.nodeType === 3) {
      if (I18N_KO_TEXT.has(n)) { n.nodeValue = I18N_KO_TEXT.get(n); I18N_KO_TEXT.delete(n); }
    } else i18nRestoreAttrs(n);
  }
}
function i18nStart() {
  if (I18N_MO) return;
  I18N_MO = new MutationObserver(function (muts) {
    if (!isEN()) return;
    for (let i = 0; i < muts.length; i++) {
      const m = muts[i];
      if (m.type === 'characterData') i18nTextNode(m.target);
      else if (m.type === 'attributes') i18nElAttrs(m.target);
      else {
        for (let j = 0; j < m.addedNodes.length; j++) {
          const n = m.addedNodes[j];
          if (n.nodeType === 1) i18nTree(n);
          else if (n.nodeType === 3) i18nTextNode(n);
        }
      }
    }
  });
  I18N_MO.observe(document.body, {
    childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: I18N_ATTRS
  });
}
function i18nStop() {
  if (I18N_MO) { I18N_MO.disconnect(); I18N_MO = null; }
}
/* 현재 언어를 화면 전체에 적용 — 화면을 다시 그리지 않고 DOM 만 바꾼다 */
function paintLang() {
  $$('.tb-lang [data-lang]').forEach(b => {
    const on = b.dataset.lang === (isEN() ? 'en' : 'ko');
    b.classList.toggle('on', on);
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
}
function applyLang() {
  document.documentElement.lang = isEN() ? 'en' : 'ko';
  if (isEN()) {
    document.title = DOC_TITLE_EN;
    i18nStart();
    i18nTree(document.body);
  } else {
    i18nStop();
    i18nRestore(document.body);
    document.title = DOC_TITLE_KO;
  }
  paintLang();
}
/* 언어를 바꾼 뒤 지금 화면을 새 언어로 다시 그린다 —
   이미 그려진 선수 이름·중계 문장까지 새 언어로 맞추기 위해서다.
   경기 중이면 스코어보드만 다시 그리고 중계 창은 새 언어 안내로 비운다. */
function rerenderForLang() {
  if (typeof UI === 'undefined' || !UI) return;
  document.querySelectorAll('.sheet-wrap,.toast,.clutch,.clutch-result').forEach(e => e.remove());
  const app = $('#app');
  if (!app) return;
  if (UI.screen === 'match' && typeof M !== 'undefined' && M) {
    renderMatchScreen();
    const f = feedEl();
    if (f) f.innerHTML = '';
    sysLine(isEN() ? 'Commentary language: English' : '중계 언어를 한국어로 바꿨습니다');
    return;
  }
  render();
  const accBody = $('#acct-body');
  if (accBody && typeof accRender === 'function') accRender();
  if (isEN()) i18nTree(document.body);
}
function setLang(l) {
  const next = l === 'en' ? 'en' : 'ko';
  if (next === LANG) { paintLang(); return; }
  LANG = next;
  try { localStorage.setItem(LANG_KEY, LANG); } catch (e) { /* 저장 공간 없음 */ }
  applyLang();
  rerenderForLang();
}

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
    w: { spike: 0, serve: .22, receive: .16, block: .10, stamina: .14, mental: .38 },
    keys: ['mental', 'serve']
  },
  L: {
    code: 'L', name: '리베로', tag: '수비 전문', note: '바닥을 지키는 마지막 방패',
    base: { spike: 18, serve: 27, receive: 52, block: 16, stamina: 47, mental: 43 },
    w: { spike: 0, serve: 0, receive: .58, block: 0, stamina: .22, mental: .20 },
    keys: ['receive', 'stamina']
  }
};
const POS_ORDER = ['OH', 'OP', 'MB', 'S', 'L'];

/* 스탯·오버롤 상한 — 개별 능력치도 종합 능력도 100이 맨땅 */
const GROW_CAP = 100;

/* 확률형 성장 밴드 — 훈련·경기·시즌 성장에 공통으로 적용된다.
   기본 성장 위에 확률로 대성공·한계 돌파가 터져 체감 성장이 빨라진다. */
const GROW_TIERS = [
  { id: 'awaken', label: '한계 돌파', emoji: '🔥', p: 0.025, mult: 1.7, minAdd: 3, cls: 'awaken' },
  { id: 'great', label: '대성공', emoji: '✨', p: 0.11, mult: 1.35, minAdd: 2, cls: 'gold' },
  { id: 'normal', label: '', emoji: '', p: 0, mult: 1, minAdd: 0, cls: '' }
];

/* 컨디션이 좋을수록 확률이 조금 올라간다 (−20% ~ +40%) */
function condLuck() { return clamp((cond() - 55) / 150, -0.2, 0.4); }
/* 직전 시즌 성적까지 얹은 성장 확률 — 좋은 시즌을 보낸 선수는 대성공·한계 돌파가 더 자주 터진다 */
function growLuck() {
  const f = G ? seasonForm(G.lastSeason) : null;
  return clamp(condLuck() + (f ? f.luck : 0), -0.35, 0.6);
}
function growRoll(luck) {
  const l = 1 + (luck != null ? luck : growLuck());
  const aw = GROW_TIERS[0].p * l;
  if (Math.random() < aw) return GROW_TIERS[0];
  if (Math.random() < GROW_TIERS[1].p * l) return GROW_TIERS[1];
  return GROW_TIERS[2];
}
/* 성장 한계(재능) — 선수마다 타고난 재능에 따라 커리어에서 닿는 종합 능력의 천장이 다르다.
   화면에 숫자로 드러내지 않고, 천장에 가까워질수록 성장이 자연스럽게 둔해지는 것으로만 느껴진다.
   · 대다수 프로 주전급 77~85 · 유망주 18% 86~90 · 레전드 재능 91~97 */
function rollPotential(prodigy) {
  let pot;
  if (prodigy) pot = rnd(91, 97);
  else if (Math.random() < 0.18) pot = rnd(86, 90);
  else pot = rnd(77, 85);
  return clamp(Math.round(pot), 60, 99);
}
function potentialOf(g) {
  const self = g || G;
  if (!self) return GROW_CAP;
  if (!Number.isFinite(self.pot)) {
    /* 예전 세이브 — 이미 쌓은 기록보다 낮은 천장이 생겨 성장이 멈추지 않도록 지금 능력·최고 기록 기준으로 정한다 */
    const w = (POS[self.pos] && POS[self.pos].w) || {};
    let cur = 0;
    for (const k in w) cur += ((self.stats && self.stats[k]) || 0) * w[k];
    const peak = (self.career && self.career.peak) || 0;
    self.pot = clamp(Math.round(Math.max(cur, peak) + rnd(4, 9)), 45, 99);
  }
  return self.pot;
}
/* 능력치 포화도 — 능력치가 높을수록 한 번에 오르는 폭이 줄어든다 (65 근처 1 → 100 근처 0.12) */
function growDim(v) { return clamp(1 - (v - 65) / 40, 0.12, 1); }
/* 기본 성장량에 밴드 배수를 곱한다 — 하한(minAdd)으로 '터졌다'는 느낌을 준다 */
function growAdd(baseLo, baseHi, tier, eff, dim) {
  const age = G ? (G.age || 18) : 18;
  if (age >= 38) return 0;
  const ageMult = age >= 36 ? 0.15 : age >= 33 ? 0.32 : age >= 30 ? 0.6 : 1;
  const ov = G ? overall() : 50;
  /* 종합 능력 구간 감속 — 76·82·87·91 구간에서 한 단씩 더뎌진다 */
  const ovMult = ov >= 91 ? 0.45 : ov >= 87 ? 0.6 : ov >= 82 ? 0.75 : ov >= 76 ? 0.9 : 1;
  /* 재능의 천장에 가까워질수록 성장이 서서히 멈춘다 — 남은 여유가 12 이상이면 평소대로,
     천장 12 안쪽부터는 여유에 비례해 폭이 줄어 마지막 몇 점은 몇 시즌에 걸쳐 오른다 */
  const room = G ? clamp((potentialOf() - ov) / 12, 0, 1) : 1;
  let raw = rnd(baseLo, baseHi) * (tier ? tier.mult : 1);
  if (tier && tier.minAdd) raw = Math.max(raw, tier.minAdd);
  const add = Math.round(raw * (eff == null ? 1 : eff) * (dim == null ? 1 : dim) * ageMult * ovMult * room);
  return Math.max(0, add);
}
/* 성장 풀 — OVR 가중치가 붙은 모든 능력치를 후보로 둔다.
   예전에는 keys(주요 2개) + 체력·멘탈만 굴려서, 훈련 메뉴에 없는 능력치(예: 아웃사이드 히터의
   블로킹·서브, 아포짓의 리시브)는 경기·시즌 성장에서 영원히 제외됐다. 그 결과 포지션마다
   닿을 수 있는 OVR 상한이 갈렸고, 가중치가 3개 스탯에 몰린 리베로만 100에 가깝게 올라갔다. */
function growthPool() {
  const w = (POS[G.pos] && POS[G.pos].w) || {};
  const pool = [];
  for (const k in w) if (w[k] > 0) pool.push(k);
  if (!pool.length) pool.push('stamina');
  return pool;
}

function growOddsText() {
  const l = 1 + growLuck();
  return '✨ 대성공 ' + Math.round(GROW_TIERS[1].p * l * 100) + '% · 🔥 한계 돌파 ' + Math.round(GROW_TIERS[0].p * l * 100) + '%';
}

/* 직전 시즌 성적 → 성장 계수.
   개인 활약도(perf)가 성장 폭을 정하고, 팀 순위·포스트시즌 결과는 보조로만 얹는다.
   시즌 기록이 없는 데뷔 시즌(null)은 기존 기본 성장 흐름을 그대로 쓴다. */
function seasonForm(x) {
  if (!x || x.perf == null) return null;
  const perf = clamp(x.perf, 0, 1);
  const personal = 0.5 + perf * 1.15;               // 0.50 ~ 1.65 — 개인 성적이 1순위, 폭도 크다
  let team = 1;
  if (x.teams > 1 && x.rank > 0) {
    const rel = 1 - (x.rank - 1) / (x.teams - 1);   // 1위 1 … 최하위 0
    team = 0.92 + rel * 0.12;                       // 0.92 ~ 1.04 — 보조 계수
  }
  if (x.poTxt === '우승') team += 0.05;
  else if (x.poTxt === '탈락') team -= 0.02;
  const mult = clamp(personal * team, 0.35, 1.85);
  return {
    perf: perf, rank: x.rank || 0, teams: x.teams || 0, poTxt: x.poTxt || '',
    personal: personal, team: team, mult: mult,
    luck: clamp((mult - 1) * 0.5, -0.25, 0.3),
    grade: perf >= 0.7 ? '최정상급 활약' : perf >= 0.55 ? '준수한 활약' : perf >= 0.4 ? '무난한 활약' : perf >= 0.25 ? '아쉬운 활약' : '부진한 시즌',
    up: mult >= 1.12 ? 'up' : mult < 0.9 ? 'down' : ''
  };
}
function formTeamText(f) {
  if (!f) return '';
  const rankTxt = f.rank && f.teams ? '팀 ' + f.rank + '위' : '';
  const poTxt = f.poTxt === '우승' ? '우승' : f.poTxt === '탈락' ? '포스트시즌 탈락' : '';
  return [rankTxt, poTxt].filter(Boolean).join(' · ') || '팀 성적 없음';
}
function formMultText(f) {
  const v = (f ? Math.round(f.mult * 100) / 100 : 1).toFixed(2);
  return isEN() ? '×' + v : v + '배';
}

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
const HS_LEAGUE_F = '고교 배구 여자부';

/* 고교 배구 명문 (여자부) */
const HS_TEAMS_F = [
  { name: '선명여고 배구부', short: '선명여고', rating: 58, region: '대구' },
  { name: '한봄고 배구부', short: '한봄고', rating: 57, region: '경기' },
  { name: '세화여고 배구부', short: '세화여고', rating: 56, region: '서울' },
  { name: '일신여상 배구부', short: '일신여상', rating: 54, region: '서울' },
  { name: '중앙여고 배구부', short: '중앙여고', rating: 53, region: '서울' },
  { name: '전주근영여고 배구부', short: '전주근영여고', rating: 52, region: '전북' },
  { name: '목포여상 배구부', short: '목포여상', rating: 51, region: '전남' },
  { name: '강릉여고 배구부', short: '강릉여고', rating: 50, region: '강원' }
];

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

/* 대학 배구 U-리그 여대부 */
const COLLEGE_TEAMS_F = [
  { name: '단국대 배구부', short: '단국대', rating: 68, tag: '여대부 최강' },
  { name: '경일대 배구부', short: '경일대', rating: 66, tag: '조직력 강점' },
  { name: '우석대 배구부', short: '우석대', rating: 65, tag: '전통의 명문' },
  { name: '목포과학대 배구부', short: '목포과학대', rating: 63, tag: '수비 중심' },
  { name: '호남대 배구부', short: '호남대', rating: 62, tag: '높이의 팀' },
  { name: '광주여대 배구부', short: '광주여대', rating: 60, tag: '반란의 후보' }
];
const COLLEGE_LEAGUE_F = '대학 배구 U-리그 여대부';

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

/* V-리그 여자부 7개 구단 */
const PRO_TEAMS_F = [
  { name: '흥국생명 핑크스파이더스', short: '흥국생명', rating: 78 },
  { name: '현대건설 힐스테이트', short: '현대건설', rating: 77 },
  { name: '정관장 레드스파크스', short: '정관장', rating: 74 },
  { name: 'GS칼텍스 서울 KIXX', short: 'GS칼텍스', rating: 73 },
  { name: 'IBK기업은행 알토스', short: 'IBK기업은행', rating: 72 },
  { name: '한국도로공사 하이패스', short: '한국도로공사', rating: 71 },
  { name: 'SOOP 수퍼스', short: 'SOOP', rating: 70 }
];

/* 한국 실업배구 남자부 1부 5개 팀 (한국실업배구연맹) — V-리그와 완전히 별개 무대 */
const SEMI_TEAMS = [
  { name: '국군체육부대(상무)', short: '상무', rating: 66, region: '문경' },
  { name: '화성시청 배구단', short: '화성시청', rating: 65, region: '화성' },
  { name: '부산시체육회 배구단', short: '부산시체육회', rating: 62, region: '부산' },
  { name: '영천시체육회 배구단', short: '영천시체육회', rating: 61, region: '영천' },
  { name: '현대제철 배구단', short: '현대제철', rating: 60, region: '인천' }
];
/* 실업배구 여자부 (한국실업배구연맹) */
const SEMI_TEAMS_F = [
  { name: '수원시청 배구단', short: '수원시청', rating: 66, region: '수원' },
  { name: '대구시청 배구단', short: '대구시청', rating: 65, region: '대구' },
  { name: '양산시청 배구단', short: '양산시청', rating: 62, region: '양산' },
  { name: '포항시체육회 배구단', short: '포항시체육회', rating: 60, region: '포항' }
];
const SEMI_LEAGUE = '실업 배구';
const OLD_SEMI_TEAM = '충무 실업단';

function semiTeamObj(t) {
  return { name: t.name, short: t.short, rating: t.rating, country: 'KR', leagueKey: 'KR', league: SEMI_LEAGUE };
}
function semiTeamFor(seed, gender) {
  // 미지명 선수가 입단할 실업팀 — 이름이 같으면 항상 같은 팀이 나오도록
  const s = String(seed || '') + '|semi';
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 100000;
  const pool = poolOf('semi', gender).filter(t => t.rating <= 62);
  const arr = pool.length ? pool : poolOf('semi', gender);
  return arr[h % arr.length];
}

function hsTeamByShort(short, gender, nat) {
  const g = (gender != null ? gender : curGender()) === 'F' ? 'F' : 'M';
  const n = natInfo(nat != null ? nat : (G ? G.nationality : (DRAFT_CHAR && DRAFT_CHAR.nationality))).code;
  const pool = hsPool(g, n);
  const t = pool.find(x => x.short === short) || pool[0];
  return { name: t.name, short: t.short, rating: t.rating, country: n, leagueKey: 'HS', league: hsLeagueName(g, n) };
}

const LEAGUES = {
  JPN: {
    key: 'JPN', name: 'SV.리그', nameF: 'SV.리그 여자부', country: '일본', cur: 'JPY', sym: '¥', rate: 9.2, flag: '🇯🇵',
    cup: 'AVC 챔피언스리그', cupF: 'AVC 챔피언스리그 여자부', sal: [80000000, 160000000],
    cupOpp: { name: '풀라드 시르잔', short: '풀라드', rating: 84, code: 'IR' },
    cupOppF: { name: '톈진 보하이은행', short: '톈진', rating: 85, code: 'CN' },
    /* 2025-26 SV.리그 남자부 10개 구단 */
    teams: [
      { name: '산토리 선버즈 오사카', short: '산토리', rating: 84 },
      { name: '오사카 블루테온', short: '블루테온', rating: 83 },
      { name: '울프독스 나고야', short: '울프독스', rating: 82 },
      { name: '제이텍트 스팅스 아이치', short: '제이텍트', rating: 80 },
      { name: '도쿄 그레이트 베어스', short: '도쿄GB', rating: 79 },
      { name: '도레이 애로우즈 시즈오카', short: '도레이', rating: 78 },
      { name: '일본제철 사카이 블레이저스', short: '사카이', rating: 77 },
      { name: '히로시마 선더스', short: '히로시마', rating: 75 },
      { name: 'VC 나가노 트라이던트', short: '나가노', rating: 74 },
      { name: '보레아스 홋카이도', short: '홋카이도', rating: 73 }
    ],
    /* 2025-26 SV.리그 여자부 14개 구단 */
    teamsF: [
      { name: 'SAGA 히사미츠 스프링스', short: '히사미츠', rating: 84 },
      { name: 'NEC 레드로켓츠 가와사키', short: 'NEC', rating: 83 },
      { name: '오사카 마블러스', short: '마블러스', rating: 82 },
      { name: 'PFU 블루캐츠 이시카와', short: 'PFU', rating: 80 },
      { name: '빅토리나 히메지', short: '히메지', rating: 79 },
      { name: '사이타마 아게오 메딕스', short: '아게오', rating: 78 },
      { name: '덴소 에어리비즈', short: '덴소', rating: 77 },
      { name: '군마 그린윙스', short: '군마', rating: 76 },
      { name: '아스테모 리바레 이바라키', short: '아스테모', rating: 75 },
      { name: '쿠인시즈 카리야', short: '카리야', rating: 74 },
      { name: 'KUROBE 아쿠아페어리스', short: 'KUROBE', rating: 73 },
      { name: '도레이 애로우즈 시가', short: '도레이시가', rating: 72 },
      { name: '오카야마 시걸스', short: '오카야마', rating: 71 },
      { name: '아란마레 야마가타', short: '야마가타', rating: 70 }
    ]
  },
  ITA: {
    key: 'ITA', name: '세리에 A1', nameF: '세리에 A1 W', country: '이탈리아', cur: 'EUR', sym: '€', rate: 1450, flag: '🇮🇹',
    cup: 'CEV 챔피언스리그', sal: [400000, 1100000],
    teams: [
      { name: '페루자 발리', short: '페루자', rating: 88 },
      { name: '트렌티노 발리', short: '트렌티노', rating: 85 },
      { name: '모데나 볼리', short: '모데나', rating: 82 },
      { name: '밀라노 발리', short: '밀라노', rating: 81 },
      { name: '치비타노바 발리', short: '치비타노바', rating: 80 },
      { name: '피아첸차 발리', short: '피아첸차', rating: 79 },
      { name: '베로나 발리', short: '베로나', rating: 78 },
      { name: '몬차 발리', short: '몬차', rating: 77 }
    ],
    teamsF: [
      { name: '코넬리아노 볼레이', short: '코넬리아노', rating: 88 },
      { name: '임페로 볼레이', short: '임페로', rating: 85 },
      { name: '밀라노 볼레이', short: '밀라노', rating: 82 },
      { name: '노바라 볼레이', short: '노바라', rating: 81 },
      { name: '스칸디치 볼레이', short: '스칸디치', rating: 80 },
      { name: '베로 발리', short: '베로', rating: 79 },
      { name: '부스토 아르시치오', short: '부스토', rating: 78 },
      { name: '피렌체 볼레이', short: '피렌체', rating: 77 }
    ]
  },
  TUR: {
    key: 'TUR', name: '에펠레르 리기', nameF: '술탄스 리그', country: '튀르키예', cur: 'EUR', sym: '€', rate: 1450, flag: '🇹🇷',
    cup: 'CEV 챔피언스리그', sal: [350000, 950000],
    teams: [
      { name: '이스탄불 아나톨리아', short: '이스탄불', rating: 84 },
      { name: '앙카라 스포르', short: '앙카라', rating: 81 },
      { name: '이즈미르 스포르', short: '이즈미르', rating: 80 },
      { name: '부르사 스포르', short: '부르사', rating: 79 },
      { name: '트라브존 스포르', short: '트라브존', rating: 78 },
      { name: '아다나 스포르', short: '아다나', rating: 77 },
      { name: '코냐 스포르', short: '코냐', rating: 76 },
      { name: '안탈리아 스포르', short: '안탈리아', rating: 75 }
    ],
    teamsF: [
      { name: '바키프방크', short: '바키프방크', rating: 89 },
      { name: '에자즈바시 비트라', short: '에자즈바시', rating: 86 },
      { name: '페네르바체', short: '페네르바체', rating: 84 },
      { name: '갈라타사라이', short: '갈라타사라이', rating: 81 },
      { name: '제렌 스포르', short: '제렌', rating: 79 },
      { name: '튀르크 하바 욜라리', short: '하바 욜라리', rating: 78 },
      { name: '쿠제이보루', short: '쿠제이보루', rating: 76 },
      { name: '사리예르', short: '사리예르', rating: 75 }
    ]
  },
  POL: {
    key: 'POL', name: '플루스리가', nameF: '타우론 리가', country: '폴란드', cur: 'EUR', sym: '€', rate: 1450, flag: '🇵🇱',
    cup: 'CEV 챔피언스리그', sal: [300000, 850000],
    teams: [
      { name: '바르샤바 레기아', short: '바르샤바', rating: 83 },
      { name: '그단스크 발리', short: '그단스크', rating: 80 },
      { name: '크라쿠프 발리', short: '크라쿠프', rating: 79 },
      { name: '제슈프 발리', short: '제슈프', rating: 78 },
      { name: '벨하토프 발리', short: '벨하토프', rating: 77 },
      { name: '켕지에진 발리', short: '켕지에진', rating: 76 },
      { name: '루빈 발리', short: '루빈', rating: 75 },
      { name: '올슈틴 발리', short: '올슈틴', rating: 74 }
    ],
    teamsF: [
      { name: '디벨로프레스 리소프', short: '리소프', rating: 83 },
      { name: '케미크 폴리체', short: '폴리체', rating: 81 },
      { name: 'ŁKS 우치', short: '우치', rating: 80 },
      { name: 'BKS 비엘스코비아와', short: '비엘스코', rating: 78 },
      { name: '에네르가 MKS 포즈난', short: '포즈난', rating: 77 },
      { name: '볼리 브로츠와프', short: '브로츠와프', rating: 76 },
      { name: '스탈 미엘레츠', short: '미엘레츠', rating: 74 },
      { name: 'E.Leclerc 라돔', short: '라돔', rating: 73 }
    ]
  },

  /* ---------------- 하부 리그 (2부·세미프로) ----------------
     V-리그 외국인 선수 기준에 못 미치는 선수가 뛰는 무대. 컵대회는 없다. */
  JPN2: {
    key: 'JPN2', name: 'V.LEAGUE 2', nameF: 'V.LEAGUE 2 여자부', country: '일본', cur: 'JPY', sym: '¥', rate: 9.2, flag: '🇯🇵',
    sal: [6000000, 16000000],
    teams: [
      { name: '후지쓰 가와사키 레드스피릿츠', short: '가와사키', rating: 68 },
      { name: '쓰쿠바 유나이티드 선가이아', short: '쓰쿠바2', rating: 66 },
      { name: '사이타마 아자레아', short: '아자레아', rating: 64 },
      { name: '나가노 GaRons', short: '나가노2', rating: 62 },
      { name: '긴덴 트리니티 브리츠', short: '긴덴', rating: 60 },
      { name: '도요타 자동차 선호크스', short: '도요타2', rating: 59 }
    ],
    teamsF: [
      { name: '브레스 하마마츠', short: '하마마츠', rating: 68 },
      { name: 'JA기후 리오레나', short: '기후', rating: 66 },
      { name: '리가레 센다이', short: '센다이', rating: 64 },
      { name: '포레스트리브스 구마모토', short: '구마모토2', rating: 62 },
      { name: '아이치 도요타 자동차', short: '아이치2', rating: 60 },
      { name: '하타 시티 클럽', short: '하타', rating: 58 }
    ]
  },
  ITA2: {
    key: 'ITA2', name: '세리에 A2', nameF: '세리에 A2 W', country: '이탈리아', cur: 'EUR', sym: '€', rate: 1450, flag: '🇮🇹',
    sal: [30000, 90000],
    teams: [
      { name: '엠마 빌라스 시에나', short: '시에나', rating: 69 },
      { name: '콘사르 라벤나', short: '라벤나', rating: 67 },
      { name: '풀 리베르타스 칸투', short: '칸투', rating: 65 },
      { name: '비덱스 그로타촐리나', short: '그로타', rating: 63 },
      { name: 'BCC 카스텔라나', short: '카스텔라나', rating: 61 },
      { name: '코나드 레조 에밀리아', short: '레조', rating: 60 }
    ],
    teamsF: [
      { name: '로마 발리 클럽', short: '로마2', rating: 69 },
      { name: 'CBF 발두치 마체라타', short: '마체라타', rating: 67 },
      { name: '오마그 MT 산조반니', short: '산조반니', rating: 65 },
      { name: '푸투라 조바니 부스토', short: '부스토2', rating: 63 },
      { name: '발리 아르시치오', short: '아르시치오', rating: 61 },
      { name: '테오도라 라벤나', short: '라벤나2', rating: 59 }
    ]
  },
  TUR2: {
    key: 'TUR2', name: '1. 리그', nameF: '1. 리그 여자부', country: '튀르키예', cur: 'EUR', sym: '€', rate: 1450, flag: '🇹🇷',
    sal: [25000, 70000],
    teams: [
      { name: '아크사라이 벨레디예', short: '아크사라이', rating: 67 },
      { name: '카이세리 에르지예스', short: '카이세리', rating: 65 },
      { name: '토카트 벨레디예', short: '토카트', rating: 63 },
      { name: '발리케시르 벨레디예', short: '발리케시르', rating: 61 },
      { name: '삼순 벨레디예', short: '삼순', rating: 59 },
      { name: '하타이 스포르', short: '하타이', rating: 58 }
    ],
    teamsF: [
      { name: '사카르야 벨레디예', short: '사카르야', rating: 67 },
      { name: '아드야만 벨레디예', short: '아드야만', rating: 65 },
      { name: '니산타시 벨레디예', short: '니산타시', rating: 63 },
      { name: '볼루 벨레디예', short: '볼루', rating: 61 },
      { name: '메르신 벨레디예', short: '메르신', rating: 59 },
      { name: '이스탄불 안다이돌루', short: '안다이돌루', rating: 58 }
    ]
  },
  POL2: {
    key: 'POL2', name: '1. 리가', nameF: '1. 리가 여자부', country: '폴란드', cur: 'EUR', sym: '€', rate: 1450, flag: '🇵🇱',
    sal: [20000, 60000],
    teams: [
      { name: 'GKS 카토비체', short: '카토비체', rating: 66 },
      { name: 'MKS 베드진', short: '베드진', rating: 64 },
      { name: 'AZS 니사', short: '니사', rating: 62 },
      { name: '아비아 시비드니크', short: '시비드니크', rating: 60 },
      { name: 'KKS 코잘리니에', short: '코잘리니에', rating: 59 },
      { name: '레기아 자모시치', short: '자모시치', rating: 58 }
    ],
    teamsF: [
      { name: 'MKS 사노크', short: '사노크', rating: 66 },
      { name: '비스와 바르샤바', short: '비스와', rating: 64 },
      { name: '요르다누프 발리', short: '요르다누프', rating: 62 },
      { name: 'SMS 비엘라니', short: '비엘라니', rating: 60 },
      { name: 'KS 미엘레츠', short: '미엘레츠2', rating: 59 },
      { name: '해트 토룬', short: '토룬', rating: 58 }
    ]
  },
  BRA: {
    key: 'BRA', name: '슈퍼리가 B', nameF: '슈퍼리가 B 여자부', country: '브라질', cur: 'BRL', sym: 'R$', rate: 270, flag: '🇧🇷',
    sal: [60000, 180000],
    teams: [
      { name: '아메리카 미네이루', short: '아메리카', rating: 68 },
      { name: '파라나 배구', short: '파라나', rating: 66 },
      { name: '주벤투스 배구', short: '주벤투스', rating: 64 },
      { name: '산타 카타리나', short: '산타카타리나', rating: 62 },
      { name: '브라질레이아 볼리', short: '브라질레이아', rating: 60 },
      { name: '세르지페 배구', short: '세르지페', rating: 58 }
    ],
    teamsF: [
      { name: '레크레이오 바루에리', short: '바루에리', rating: 68 },
      { name: '피녜이루스 유스', short: '피녜이루스', rating: 66 },
      { name: '아벨 브라가', short: '아벨', rating: 64 },
      { name: '세시 리우 B', short: '세시B', rating: 62 },
      { name: '마링가 볼리', short: '마링가', rating: 60 },
      { name: '폴리스 포르투', short: '포르투', rating: 58 }
    ]
  },
  USA: {
    key: 'USA', name: 'US 프로·세미프로', nameF: 'US 프로·세미프로 여자부', country: '미국', cur: 'USD', sym: '$', rate: 1460, flag: '🇺🇸',
    sal: [30000, 90000],
    teams: [
      { name: '오렌지 카운티 볼리', short: '오렌지', rating: 68 },
      { name: '애틀랜타 스파이크', short: '애틀랜타', rating: 66 },
      { name: '시카고 블레이즈', short: '시카고', rating: 64 },
      { name: '뉴욕 임팩트', short: '뉴욕', rating: 62 },
      { name: '텍사스 배구 아카데미', short: '텍사스A', rating: 60 },
      { name: '하와이 레인보우', short: '하와이', rating: 58 }
    ],
    teamsF: [
      { name: '오렌지 카운티 볼리 W', short: '오렌지W', rating: 68 },
      { name: '해밀턴 스파이크스', short: '해밀턴', rating: 66 },
      { name: '시카고 블레이즈 W', short: '시카고W', rating: 64 },
      { name: '그랜드 래피즈 라이즈', short: '래피즈', rating: 62 },
      { name: '샌디에이고 스팅', short: '샌디에이고', rating: 60 },
      { name: '콜럼버스 플라이어스', short: '콜럼버스', rating: 58 }
    ]
  }
};

/* 해외 리그를 성별에 맞게 고른다 — 여자부는 별도 구단 풀과 리그명을 쓴다 */
function leagueTeamsOf(L, gender) {
  if (!L) return [];
  const g = (gender != null ? gender : curGender());
  return (g === 'F' && L.teamsF) ? L.teamsF : L.teams;
}
function leagueNameOf(L, gender) {
  if (!L) return '';
  const g = (gender != null ? gender : curGender());
  return (g === 'F' && L.nameF) ? L.nameF : L.name;
}

/* ------------------------------- 국적 ------------------------------------- */
/* 선수 생성 때 고르는 국적. home 은 그 국적 선수가 처음 프로에 뛰어드는 리그 키다.
   미국·브라질은 게임 안에 자국 프로 리그를 두지 않고, 유스 무대를 거쳐 해외 오퍼로 데뷔한다. */
const NATIONS = {
  KR: { code: 'KR', name: '대한민국', flag: '🇰🇷', home: 'KR', conf: 'ASIA' },
  JP: { code: 'JP', name: '일본', flag: '🇯🇵', home: 'JPN', conf: 'ASIA' },
  IT: { code: 'IT', name: '이탈리아', flag: '🇮🇹', home: 'ITA', conf: 'EU' },
  PL: { code: 'PL', name: '폴란드', flag: '🇵🇱', home: 'POL', conf: 'EU' },
  TR: { code: 'TR', name: '튀르키예', flag: '🇹🇷', home: 'TUR', conf: 'EU' },
  US: { code: 'US', name: '미국', flag: '🇺🇸', home: null, conf: 'NA' },
  BR: { code: 'BR', name: '브라질', flag: '🇧🇷', home: null, conf: 'SA' }
};
const NAT_ORDER = ['KR', 'JP', 'IT', 'PL', 'TR', 'US', 'BR'];
function natInfo(code) { return NATIONS[code] || NATIONS.KR; }
function curNat() {
  if (G) return natInfo(G.nationality);
  return natInfo(DRAFT_CHAR && DRAFT_CHAR.nationality);
}
function natBadge(code) { const n = natInfo(code); return n.flag + ' ' + n.name; }
/* 국기만 — letter-spacing이 큰 제목·칩에서도 깃발 모양이 유지되도록 별도 span으로 감싼다 */
function flagHTML(code) { return '<span class="flag">' + natInfo(code).flag + '</span>'; }
function isHomeLeague(key) {
  const n = curNat();
  if (n.home && n.home === key) return true;
  const lo = natLowerKey(n.code);
  return !!lo && lo === key;
}
/* 자국 하부 리그(2부·세미프로) — 자국 1부 리그가 없는 미국·브라질도 여기가 자국 무대다 */
const NAT_LOWER = { KR: null, JP: 'JPN2', IT: 'ITA2', PL: 'POL2', TR: 'TUR2', US: 'USA', BR: 'BRA' };
function natLowerKey(code) { return NAT_LOWER[(code || curNat().code)] || null; }
/* V-리그에서 외국 국적 선수가 부르는 신분 — 일본 남자부는 아시아쿼터 */
function krForeignLabel(gender) {
  const g = (gender != null ? gender : curGender());
  return proLeagueName(g) + ((curNat().code === 'JP' && g !== 'F') ? ' · 아시아쿼터' : ' · 외국인 선수');
}

/* 일본 고교 배구 명문 (남자부 · 여자부) */
const HS_TEAMS_JP = [
  { name: '순다이가쿠엔고 배구부', short: '순다이가쿠엔', rating: 59, region: '도쿄' },
  { name: '히가시후쿠오카고 배구부', short: '히가시후쿠오카', rating: 58, region: '후쿠오카' },
  { name: '진자이고 배구부', short: '진자이', rating: 57, region: '구마모토' },
  { name: '도요고 배구부', short: '도요', rating: 56, region: '아이치' },
  { name: '오사카가쿠인대부고 배구부', short: '오사카가쿠인대부', rating: 54, region: '오사카' },
  { name: '이치리쓰아마가사키고 배구부', short: '아마가사키', rating: 53, region: '효고' },
  { name: '쇼요고 배구부', short: '쇼요', rating: 52, region: '오카야마' },
  { name: '다카가와가쿠엔고 배구부', short: '다카가와', rating: 51, region: '고치' }
];
const HS_TEAMS_JP_F = [
  { name: '슈지쓰고 배구부', short: '슈지쓰', rating: 59, region: '오카야마' },
  { name: '긴란카이고 배구부', short: '긴란카이', rating: 58, region: '오사카' },
  { name: '히가시큐슈류코쿠고 배구부', short: '류코쿠', rating: 57, region: '오이타' },
  { name: '오사카국제고 배구부', short: '오사카국제', rating: 56, region: '오사카' },
  { name: '하치오지지센고 배구부', short: '하치오지', rating: 54, region: '도쿄' },
  { name: '후루카와가쿠엔고 배구부', short: '후루카와', rating: 53, region: '미야기' },
  { name: '가스카베쿄에이고 배구부', short: '가스카베', rating: 52, region: '사이타마' },
  { name: '시모키타자와세이토쿠고 배구부', short: '세이토쿠', rating: 51, region: '도쿄' }
];
/* 일본 대학 배구 (남자부 · 여자부) */
const COLLEGE_TEAMS_JP = [
  { name: '쓰쿠바대 배구부', short: '쓰쿠바대', rating: 70, tag: '간토 리그 최강' },
  { name: '니혼체육대 배구부', short: '니혼체대', rating: 69, tag: '전통의 명문' },
  { name: '주오대 배구부', short: '주오대', rating: 67, tag: '조직력 강점' },
  { name: '준텐도대 배구부', short: '준텐도대', rating: 66, tag: '높이의 팀' },
  { name: '간토학원대 배구부', short: '간토학원대', rating: 64, tag: '배구 명가' },
  { name: '도쿄학예대 배구부', short: '도쿄학예대', rating: 63, tag: '수비 중심' },
  { name: '오사카체육대 배구부', short: '오사카체대', rating: 62, tag: '간사이 강호' },
  { name: '덴리대 배구부', short: '덴리대', rating: 61, tag: '반란의 후보' }
];
const COLLEGE_TEAMS_JP_F = [
  { name: '니혼체육대 배구부', short: '니혼체대', rating: 70, tag: '여대부 최강' },
  { name: '쓰쿠바대 배구부', short: '쓰쿠바대', rating: 68, tag: '전통의 명문' },
  { name: '아오야마가쿠인대 배구부', short: '아오야마가쿠인대', rating: 67, tag: '조직력 강점' },
  { name: '리쓰메이칸대 배구부', short: '리쓰메이칸대', rating: 65, tag: '간사이 강호' },
  { name: '간사이대 배구부', short: '간사이대', rating: 64, tag: '높이의 팀' },
  { name: '도쿄학예대 배구부', short: '도쿄학예대', rating: 62, tag: '수비 중심' },
  { name: '주오대 배구부', short: '주오대', rating: 61, tag: '기복 없는 팀' },
  { name: '덴리대 배구부', short: '덴리대', rating: 60, tag: '반란의 후보' }
];
/* 미국 NCAA 대학 배구 — 미국 국적 선수의 유스 무대 */
const NCAA_TEAMS = [
  { name: 'UCLA 브루인스', short: 'UCLA', rating: 59, region: '캘리포니아' },
  { name: 'USC 트로전스', short: 'USC', rating: 58, region: '캘리포니아' },
  { name: '스탠퍼드 카디널', short: '스탠퍼드', rating: 57, region: '캘리포니아' },
  { name: '펜스테이트 니타니 라이언스', short: '펜스테이트', rating: 56, region: '펜실베이니아' },
  { name: '네브래스카 코너스톤스', short: '네브래스카', rating: 55, region: '네브래스카' },
  { name: '텍사스 롱혼스', short: '텍사스', rating: 54, region: '텍사스' },
  { name: '플로리다 게이터스', short: '플로리다', rating: 53, region: '플로리다' },
  { name: '켄터키 와일드캐츠', short: '켄터키', rating: 52, region: '켄터키' }
];
/* 브라질 유스 클럽 */
const YOUTH_TEAMS_BR = [
  { name: '사다 크루제이루 유스', short: '크루제이루', rating: 59, region: '미나스제라이스' },
  { name: '미나스 테니스클럽 유스', short: '미나스', rating: 58, region: '미나스제라이스' },
  { name: '프라이아 클루베 유스', short: '프라이아', rating: 57, region: '미나스제라이스' },
  { name: '오자스쿠 유스', short: '오자스쿠', rating: 56, region: '상파울루' },
  { name: '세시 상파울루 유스', short: '세시', rating: 54, region: '상파울루' },
  { name: '바우루 유스', short: '바우루', rating: 53, region: '상파울루' },
  { name: '플루미넨시 유스', short: '플루미넨시', rating: 52, region: '리우데자네이루' },
  { name: '핀할리엔스 유스', short: '핀할리엔스', rating: 51, region: '상파울루' }
];

/* 국적별 유스·리그 이름 */
const NAT_LEAGUE = {
  KR: { hs: HS_LEAGUE, hsF: HS_LEAGUE_F, hsCup: '전국체전', college: COLLEGE_LEAGUE, collegeF: COLLEGE_LEAGUE_F, colCup: 'U-리그 챔피언전' },
  JP: { hs: '일본 고교 배구', hsF: '일본 고교 배구 여자부', hsCup: '고교 선수권', college: '일본 대학 배구', collegeF: '일본 대학 배구 여자부', colCup: '일본 대학 선수권' },
  IT: { hs: '이탈리아 유스 리그', hsF: '이탈리아 유스 리그 여자부', hsCup: '유스 챔피언십' },
  PL: { hs: '폴란드 유스 리그', hsF: '폴란드 유스 리그 여자부', hsCup: '유스 챔피언십' },
  TR: { hs: '튀르키예 유스 리그', hsF: '튀르키예 유스 리그 여자부', hsCup: '유스 챔피언십' },
  US: { hs: '미국 대학 배구 (NCAA)', hsF: '미국 대학 배구 (NCAA 여자부)', hsCup: 'NCAA 챔피언십' },
  BR: { hs: '브라질 유스 리그', hsF: '브라질 유스 리그 여자부', hsCup: '유스 챔피언십' }
};

/* ------------------------- 국가대항전 상대 국가 ---------------------------- */
/* 실제 배구 강국 — 대륙(conf)별로 묶어 대륙 선수권·아시안게임·올림픽 상대를 고른다.
   nt = 남자 대표팀 전력, ntF = 여자 대표팀 전력 (없으면 nt 사용) */
const INTL_NATIONS = [
  { code: 'KR', name: '대한민국', flag: '🇰🇷', conf: 'ASIA', nt: 78, ntF: 75 },
  { code: 'JP', name: '일본', flag: '🇯🇵', conf: 'ASIA', nt: 84, ntF: 82 },
  { code: 'CN', name: '중국', flag: '🇨🇳', conf: 'ASIA', nt: 82, ntF: 85 },
  { code: 'IR', name: '이란', flag: '🇮🇷', conf: 'ASIA', nt: 86, ntF: 68 },
  { code: 'QA', name: '카타르', flag: '🇶🇦', conf: 'ASIA', nt: 75, ntF: 64 },
  { code: 'AU', name: '호주', flag: '🇦🇺', conf: 'ASIA', nt: 72, ntF: 70 },
  { code: 'TH', name: '태국', flag: '🇹🇭', conf: 'ASIA', nt: 67, ntF: 72 },
  { code: 'TW', name: '대만', flag: '🇹🇼', conf: 'ASIA', nt: 66, ntF: 65 },
  { code: 'IN', name: '인도', flag: '🇮🇳', conf: 'ASIA', nt: 62, ntF: 60 },
  { code: 'KZ', name: '카자흐스탄', flag: '🇰🇿', conf: 'ASIA', nt: 63, ntF: 61 },
  { code: 'PL', name: '폴란드', flag: '🇵🇱', conf: 'EU', nt: 90, ntF: 84 },
  { code: 'IT', name: '이탈리아', flag: '🇮🇹', conf: 'EU', nt: 89, ntF: 88 },
  { code: 'FR', name: '프랑스', flag: '🇫🇷', conf: 'EU', nt: 88, ntF: 82 },
  { code: 'RS', name: '세르비아', flag: '🇷🇸', conf: 'EU', nt: 86, ntF: 87 },
  { code: 'SI', name: '슬로베니아', flag: '🇸🇮', conf: 'EU', nt: 85, ntF: 76 },
  { code: 'TR', name: '튀르키예', flag: '🇹🇷', conf: 'EU', nt: 82, ntF: 88 },
  { code: 'DE', name: '독일', flag: '🇩🇪', conf: 'EU', nt: 82, ntF: 80 },
  { code: 'NL', name: '네덜란드', flag: '🇳🇱', conf: 'EU', nt: 80, ntF: 78 },
  { code: 'BE', name: '벨기에', flag: '🇧🇪', conf: 'EU', nt: 79, ntF: 72 },
  { code: 'BG', name: '불가리아', flag: '🇧🇬', conf: 'EU', nt: 78, ntF: 74 },
  { code: 'CZ', name: '체코', flag: '🇨🇿', conf: 'EU', nt: 76, ntF: 70 },
  { code: 'UA', name: '우크라이나', flag: '🇺🇦', conf: 'EU', nt: 74, ntF: 68 },
  { code: 'BR', name: '브라질', flag: '🇧🇷', conf: 'SA', nt: 90, ntF: 89 },
  { code: 'AR', name: '아르헨티나', flag: '🇦🇷', conf: 'SA', nt: 86, ntF: 78 },
  { code: 'CL', name: '칠레', flag: '🇨🇱', conf: 'SA', nt: 73, ntF: 70 },
  { code: 'CO', name: '콜롬비아', flag: '🇨🇴', conf: 'SA', nt: 71, ntF: 72 },
  { code: 'PE', name: '페루', flag: '🇵🇪', conf: 'SA', nt: 66, ntF: 68 },
  { code: 'VE', name: '베네수엘라', flag: '🇻🇪', conf: 'SA', nt: 64, ntF: 63 },
  { code: 'US', name: '미국', flag: '🇺🇸', conf: 'NA', nt: 89, ntF: 89 },
  { code: 'CA', name: '캐나다', flag: '🇨🇦', conf: 'NA', nt: 84, ntF: 76 },
  { code: 'CU', name: '쿠바', flag: '🇨🇺', conf: 'NA', nt: 80, ntF: 74 },
  { code: 'MX', name: '멕시코', flag: '🇲🇽', conf: 'NA', nt: 72, ntF: 68 },
  { code: 'DO', name: '도미니카공화국', flag: '🇩🇴', conf: 'NA', nt: 71, ntF: 82 },
  { code: 'PR', name: '푸에르토리코', flag: '🇵🇷', conf: 'NA', nt: 70, ntF: 72 },
  { code: 'EG', name: '이집트', flag: '🇪🇬', conf: 'AF', nt: 75, ntF: 68 },
  { code: 'TN', name: '튀니지', flag: '🇹🇳', conf: 'AF', nt: 73, ntF: 64 },
  { code: 'CM', name: '카메룬', flag: '🇨🇲', conf: 'AF', nt: 66, ntF: 64 },
  { code: 'KE', name: '케냐', flag: '🇰🇪', conf: 'AF', nt: 62, ntF: 70 }
];
function intlNation(code) {
  for (let i = 0; i < INTL_NATIONS.length; i++) if (INTL_NATIONS[i].code === code) return INTL_NATIONS[i];
  return INTL_NATIONS[0];
}
/* 대표팀 전력 — 성별에 맞는 값을 돌려준다 */
function nationalRating(code, gender) {
  const n = intlNation(code);
  return ((gender === 'F' && n.ntF) ? n.ntF : n.nt) || 74;
}
/* 상대 대표팀 풀 — scope 는 'WORLD' 또는 대륙 코드, 내 국적은 뺀다 */
function intlPool(scope, excludeCode) {
  const own = excludeCode != null ? excludeCode : (function () { try { return curNat().code; } catch (e) { return 'KR'; } })();
  return INTL_NATIONS
    .filter(n => n.code !== own && (!scope || scope === 'WORLD' || n.conf === scope))
    .map(n => ({ name: n.name, short: n.name, code: n.code, flag: n.flag, conf: n.conf, rating: n.nt, ratingF: n.ntF }));
}

/* --------------------------- 현실 국제대회 --------------------------------- */
/* VNL(매년) · 세계선수권(홀수 해 2년 주기) · 대륙 선수권(2년 주기) ·
   아시안게임(4년 주기, 아시아) · 하계 올림픽(4년 주기, 전 국적) */
const INTL_COMPS = {
  VNL: {
    key: 'VNL', name: '발리볼 네이션스 리그', short: 'VNL', scope: 'WORLD', cycle: 'year',
    stageNames: { group: '예선', sf: '파이널 4강', final: '파이널 결승', bronze: '3·4위전' }
  },
  OG: {
    key: 'OG', name: '하계 올림픽', short: '올림픽', scope: 'WORLD', cycle: '4-0',
    stageNames: { group: '조별리그', sf: '준결승', final: '결승', bronze: '동메달 결정전' }
  },
  AG: {
    key: 'AG', name: '아시안게임', short: '아시안게임', scope: 'ASIA', cycle: '4-2',
    stageNames: { group: '조별리그', sf: '준결승', final: '결승', bronze: '동메달 결정전' }
  },
  ACH: {
    key: 'ACH', name: '아시아 배구 선수권', short: '아시아선수권', scope: 'ASIA', cycle: 'odd',
    stageNames: { group: '조별리그', sf: '준결승', final: '결승', bronze: '3·4위전' }
  },
  ECH: {
    key: 'ECH', name: '유럽 배구 선수권', short: '유럽선수권', scope: 'EU', cycle: 'even',
    stageNames: { group: '조별리그', sf: '준결승', final: '결승', bronze: '3·4위전' }
  },
  SACH: {
    key: 'SACH', name: '남미 배구 선수권', short: '남미선수권', scope: 'SA', cycle: 'even',
    stageNames: { group: '조별리그', sf: '준결승', final: '결승', bronze: '3·4위전' }
  },
  NORCECA: {
    key: 'NORCECA', name: '북중미 배구 선수권', short: '북중미선수권', scope: 'NA', cycle: 'even',
    stageNames: { group: '조별리그', sf: '준결승', final: '결승', bronze: '3·4위전' }
  },
  AFC: {
    key: 'AFC', name: '아프리카 배구 선수권', short: '아프리카선수권', scope: 'AF', cycle: 'even',
    stageNames: { group: '조별리그', sf: '준결승', final: '결승', bronze: '3·4위전' }
  },
  WCH: {
    key: 'WCH', name: 'FIVB 세계선수권', short: '세계선수권', scope: 'WORLD', cycle: 'odd',
    stageNames: { group: '조별리그', sf: '준결승', final: '결승', bronze: '3·4위전' }
  }
};
/* 대회가 열리는 해인지 — 현실 주기 그대로 */
function intlCompIsOn(comp, year) {
  if (comp.cycle === 'year') return true;
  if (comp.cycle === 'odd') return year % 2 === 1;
  if (comp.cycle === 'even') return year % 2 === 0;
  if (comp.cycle === '4-0') return year % 4 === 0;
  if (comp.cycle === '4-2') return year % 4 === 2;
  return false;
}
/* 그 해에 내 국적 대표팀이 나가는 국제대회 목록 (연중 순서대로) */
function intlCompsForYear(year, code) {
  const conf = natInfo(code || curNat().code).conf || 'ASIA';
  const order = ['VNL', 'OG', 'AG', 'ACH', 'ECH', 'SACH', 'NORCECA', 'AFC', 'WCH'];
  const out = [];
  order.forEach(k => {
    const c = INTL_COMPS[k];
    if (!c) return;
    if (c.scope !== 'WORLD' && c.scope !== conf) return;
    if (!intlCompIsOn(c, year)) return;
    out.push(k);
  });
  return out;
}
function intlCompCycleText(comp) {
  if (comp.cycle === 'year') return '매년';
  if (comp.cycle === 'odd' || comp.cycle === 'even') return '2년 주기';
  if (comp.cycle === '4-0' || comp.cycle === '4-2') return '4년 주기';
  return '';
}

/* 국적별 유스·대학 팀 풀 — 유럽·튀르키예는 자국 리그 구단의 유스 아카데미를 쓴다 */
function academyPool(teams, tag, country) {
  return teams.map(t => ({
    name: t.name + ' ' + tag, short: t.short + ' ' + tag,
    rating: Math.max(45, t.rating - 9), region: country
  }));
}
const NAT_YOUTH = {
  KR: { hs: HS_TEAMS, hsF: HS_TEAMS_F, college: COLLEGE_TEAMS, collegeF: COLLEGE_TEAMS_F },
  JP: { hs: HS_TEAMS_JP, hsF: HS_TEAMS_JP_F, college: COLLEGE_TEAMS_JP, collegeF: COLLEGE_TEAMS_JP_F },
  IT: { hs: academyPool(LEAGUES.ITA.teams, '프리마베라', '이탈리아'), hsF: academyPool(LEAGUES.ITA.teamsF, '프리마베라', '이탈리아') },
  PL: { hs: academyPool(LEAGUES.POL.teams, '유스', '폴란드'), hsF: academyPool(LEAGUES.POL.teamsF, '유스', '폴란드') },
  TR: { hs: academyPool(LEAGUES.TUR.teams, '유스', '튀르키예'), hsF: academyPool(LEAGUES.TUR.teamsF, '유스', '튀르키예') },
  US: { hs: NCAA_TEAMS, hsF: NCAA_TEAMS },
  BR: { hs: YOUTH_TEAMS_BR, hsF: YOUTH_TEAMS_BR }
};

/* 국적에 맞는 유스(고교) 팀 풀 */
function hsPool(gender, nat) {
  const g = (gender != null ? gender : curGender()) === 'F' ? 'F' : 'M';
  const n = natInfo(nat != null ? nat : (G ? G.nationality : (DRAFT_CHAR && DRAFT_CHAR.nationality))).code;
  const Y = NAT_YOUTH[n] || NAT_YOUTH.KR;
  return (g === 'F' && Y.hsF) ? Y.hsF : Y.hs;
}
function collegePool(gender, nat) {
  const g = (gender != null ? gender : curGender()) === 'F' ? 'F' : 'M';
  const n = natInfo(nat != null ? nat : (G ? G.nationality : (DRAFT_CHAR && DRAFT_CHAR.nationality))).code;
  const Y = NAT_YOUTH[n] || NAT_YOUTH.KR;
  return (g === 'F' && Y.collegeF) ? Y.collegeF : (Y.college || COLLEGE_TEAMS);
}
function natLeague(nat) {
  const n = natInfo(nat != null ? nat : (G ? G.nationality : (DRAFT_CHAR && DRAFT_CHAR.nationality))).code;
  return NAT_LEAGUE[n] || NAT_LEAGUE.KR;
}

/* 성별 팀 풀 — 기존 남자부 배열은 그대로 두고 여자부 풀을 따로 둔다 */
const POOLS = {
  M: { hs: HS_TEAMS, college: COLLEGE_TEAMS, pro: PRO_TEAMS, semi: SEMI_TEAMS, intl: intlPool('WORLD', 'KR') },
  F: { hs: HS_TEAMS_F, college: COLLEGE_TEAMS_F, pro: PRO_TEAMS_F, semi: SEMI_TEAMS_F, intl: intlPool('WORLD', 'KR') }
};
/* 진행 중인 커리어(없으면 생성 화면에서 고른 성별)의 성별 코드 */
function curGender() {
  if (G) return G.gender === 'F' ? 'F' : 'M';
  try { if (DRAFT_CHAR && DRAFT_CHAR.gender === 'F') return 'F'; } catch (e) { /* 초기화 전 */ }
  return 'M';
}
function poolOf(kind, gender) {
  const g = (gender != null ? gender : curGender()) === 'F' ? 'F' : 'M';
  return POOLS[g][kind];
}
function proLeagueName(gender) { return (gender != null ? gender : curGender()) === 'F' ? 'V-리그 여자부' : 'V-리그'; }
function collegeLeagueName(gender, nat) {
  const L = natLeague(nat);
  return (gender != null ? gender : curGender()) === 'F' ? (L.collegeF || L.college) : L.college;
}
function hsLeagueName(gender, nat) {
  const L = natLeague(nat);
  return (gender != null ? gender : curGender()) === 'F' ? L.hsF : L.hs;
}
function hsCupName(nat) { return natLeague(nat).hsCup; }
function colCupName(nat) { const L = natLeague(nat); return L.colCup || 'U-리그 챔피언전'; }

/* ----------------------------- league engine ------------------------------ */
/* 실제 리그 경기 수: V-리그 36경기(7개 구단·6라운드) / U-리그 12경기 / 고교·실업 8경기 / 해외 14경기 */
const LEAGUE_GAMES = { HS: 8, COL: 12, KR: 36, SEMI: 8, JPN: 14, ITA: 14, TUR: 14, POL: 14 };
const LEAGUE_PO_CUT = { HS: 4, COL: 4, KR: 4, SEMI: 2, JPN: 4, ITA: 4, TUR: 4, POL: 4 };

function stageLeague() {
  const F = curGender() === 'F';
  if (G.stage === 'hs') return { key: 'HS', name: hsLeagueName(), teams: hsPool(), games: LEAGUE_GAMES.HS, label: (curNat().code === 'KR' || curNat().code === 'JP') ? '고교 리그' : '유스 리그' };
  if (G.stage === 'college') return { key: 'COL', name: collegeLeagueName(), teams: collegePool(), games: LEAGUE_GAMES.COL, label: curNat().code === 'KR' ? 'U-리그 정규리그' : '대학 리그' };
  if (isOverseas()) {
    const L = leagueOf();
    return { key: L.key, name: leagueNameOf(L), teams: leagueTeamsOf(L), games: LEAGUE_GAMES[L.key] || 14, label: '정규리그' };
  }
  if (isSemi()) return { key: 'SEMI', name: '실업 배구', teams: poolOf('semi'), games: LEAGUE_GAMES.SEMI, label: '실업 리그전' };
  return { key: 'KR', name: proLeagueName(), teams: poolOf('pro'), games: LEAGUE_GAMES.KR, label: 'V-리그 정규리그' };
}

/* 각 팀이 정확히 games 경기씩 치르는 대진표 (상대와의 맞대결 횟수를 고르게 분배) */
function buildSchedule(n, games) {
  const total = (n * games) / 2;
  const times = [];
  const played = [];
  for (let i = 0; i < n; i++) {
    const row = [];
    for (let j = 0; j < n; j++) row.push(0);
    times.push(row); played.push(0);
  }
  const out = [];
  let guard = 0;
  while (out.length < total && guard++ < 80000) {
    let a = -1;
    for (let i = 0; i < n; i++) if (played[i] < games && (a < 0 || played[i] < played[a])) a = i;
    if (a < 0) break;
    let best = -1, bc = 1e9, bs = 1e9;
    for (let j = 0; j < n; j++) {
      if (j === a || played[j] >= games) continue;
      if (times[a][j] < bc || (times[a][j] === bc && played[j] < bs)) { best = j; bc = times[a][j]; bs = played[j]; }
    }
    if (best < 0) { played[a] = games; continue; }
    times[a][best]++; times[best][a]++;
    played[a]++; played[best]++;
    out.push(a < best ? [a, best] : [best, a]);
  }
  return out;
}

function matchProb(ra, rb) {
  return clamp(0.5 + (ra - rb) / 62, 0.10, 0.90);
}

/* 한 세트 점수 [이긴 팀, 진 팀] — 실제 배구처럼 대부분 25:18~23, 일부 25:15~17, 일부 듀스.
   25:6 같은 큰 점수차는 거의 나오지 않게 한다. five=true면 15점제 5세트. */
function simSetLine(five) {
  const r = Math.random();
  if (five) {
    if (r < 0.62) return [15, 10 + Math.floor(Math.random() * 4)];      // 15:10~13
    if (r < 0.80) return [15, 8 + Math.floor(Math.random() * 2)];       // 15:8~9
    if (r < 0.96) { const d = 14 + Math.floor(Math.random() * 3); return [d + 2, d]; } // 듀스
    return [15, 5 + Math.floor(Math.random() * 3)];
  }
  if (r < 0.60) return [25, 18 + Math.floor(Math.random() * 6)];        // 25:18~23
  if (r < 0.78) return [25, 15 + Math.floor(Math.random() * 3)];        // 25:15~17
  if (r < 0.94) { const d = 24 + Math.floor(Math.random() * 3); return [d + 2, d]; } // 26:24~28:26
  return [25, 10 + Math.floor(Math.random() * 6)];                      // 드물게 큰 점수차
}

/* 경기 결과(세트 승수) + 세트별 점수 */
function simMatchSets(pA) {
  const aWins = Math.random() < pA;
  const r = Math.random();
  const lose = r < 0.30 ? 0 : r < 0.70 ? 1 : 2;
  const aw = aWins ? 3 : lose;
  const bw = aWins ? lose : 3;
  const out = [aw, bw];
  const seq = [];
  for (let i = 0; i < aw; i++) seq.push(true);
  for (let i = 0; i < bw; i++) seq.push(false);
  for (let i = seq.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = seq[i]; seq[i] = seq[j]; seq[j] = t;
  }
  seq[seq.length - 1] = aWins;   // 마지막 세트는 승자가 가져간다
  out.lines = seq.map((aWin, idx) => {
    const line = simSetLine(idx === 4);
    return aWin ? line : [line[1], line[0]];
  });
  return out;
}

/* 상대 팀끼리의 시리즈를 빠르게 시뮬레이션 (내 경기가 아닌 포스트시즌 대진) */
function simSeries(a, b, need) {
  let aw = 0, bw = 0;
  const pa = matchProb(a.rating, b.rating);
  let guard = 0;
  while (aw < need && bw < need && guard++ < 9) {
    const sc = simMatchSets(pa);
    if (sc[0] > sc[1]) aw++; else bw++;
  }
  return { winner: aw >= need ? a : b, aw: aw, bw: bw };
}

/* 내 경기 한 경기의 개인 기록 */
function myGameLine(win, oppRating) {
  const p = G.pos;
  const ov = overall();
  /* 리베로: 공격·서브·블로킹·득점 없음 → 리시브 효율/정확 · 디그/수비 성공률만 */
  if (p === 'L') {
    const rcv = Math.max(4, Math.round((20 + Math.random() * 10 + (ov - 55) * 0.12) * (win ? 1.03 : 0.97)));
    const rcvOk = Math.round(rcv * clamp(0.44 + (ov - 55) * 0.0048 + (win ? 0.03 : -0.02), 0.22, 0.78));
    const rcvErr = Math.round(rcv * clamp(0.10 - (ov - 55) * 0.0016, 0.02, 0.16) * (win ? 0.85 : 1.2));
    const digTry = Math.max(3, Math.round((11 + Math.random() * 6 + (ov - 55) * 0.08) * (win ? 1.04 : 0.96)));
    const dig = Math.round(digTry * clamp(0.55 + (ov - 55) * 0.005 + (win ? 0.04 : -0.04) - (oppRating - 70) * 0.0015, 0.28, 0.88));
    return {
      att: 0, atkW: 0, blk: 0, ace: 0, pts: 0, setTry: 0, setOk: 0, setPct: 0,
      dig: dig, digTry: digTry, rcv: rcv, rcvOk: rcvOk, rcvErr: rcvErr,
      recvEff: Math.round(((rcvOk - rcvErr) / rcv) * 1000) / 10
    };
  }
  const attBase = { OH: 30, OP: 34, MB: 15, S: 4 }[p] || 0;
  const att = Math.max(0, Math.round(attBase * (0.82 + ov / 170) * (0.88 + Math.random() * 0.24)));
  const rate = clamp(0.33 + (ov - 55) * 0.0045 + (win ? 0.03 : -0.02) - (oppRating - 70) * 0.0012, 0.18, 0.66);
  const atkW = Math.round(att * rate);
  let blk = 0;
  if (p === 'MB') blk = Math.round(clamp(0.8 + (ov - 55) * 0.03, 0.2, 3.4) + (Math.random() - 0.5) * 1.6);
  else if (p !== 'L') blk = Math.random() < clamp(0.15 + (ov - 55) * 0.006, 0.05, 0.5) ? 1 : 0;
  blk = Math.max(0, blk);
  let digBase = { L: 10, OH: 7, OP: 5, S: 6, MB: 2 }[p] || 4;
  const dig = Math.max(0, Math.round(digBase * (0.8 + Math.random() * 0.45) + (ov - 55) * 0.05));
  let ace = 0;
  if (p !== 'L') ace = Math.random() < clamp(0.22 + (G.stats.serve - 50) * 0.006, 0.05, 0.5) ? (Math.random() < 0.25 ? 2 : 1) : 0;
  /* 세터: 토스로 공격수를 살린 횟수(세트 성공)와 성공률 */
  let setTry = 0, setOk = 0, setPct = 0;
  if (p === 'S') {
    setTry = Math.max(10, Math.round((58 + Math.random() * 22 + (ov - 55) * 0.3) * (win ? 1.02 : 0.96)));
    setOk = Math.round(setTry * clamp(0.44 + (ov - 55) * 0.004 + (win ? 0.03 : -0.03), 0.26, 0.7));
    setPct = Math.round((setOk / setTry) * 1000) / 10;
  }
  return { att: att, atkW: atkW, dig: dig, blk: blk, ace: ace, pts: atkW + blk + ace, setTry: setTry, setOk: setOk, setPct: setPct };
}

/* 정규리그 전체 시뮬레이션 → 최종 순위표 + 개인 기록 + 하이라이트 */
function simRegularSeason() {
  const cfg = stageLeague();
  const teams = cfg.teams.map(t => ({ name: t.name, short: t.short || t.name, rating: t.rating }));
  let myIdx = -1;
  for (let i = 0; i < teams.length; i++) if (teams[i].short === G.team.short || teams[i].name === G.team.name) myIdx = i;
  if (myIdx < 0) { teams.push({ name: G.team.name, short: G.team.short, rating: G.team.rating }); myIdx = teams.length - 1; }

  const power = teams.map((t, i) => t.rating + (i === myIdx ? (overall() - 64) * 0.45 : 0));
  const rows = teams.map((t, i) => ({
    name: t.short, full: t.name, rating: t.rating, me: i === myIdx,
    m: 0, w: 0, l: 0, sw: 0, sl: 0, pw: 0, pl: 0, pts: 0
  }));
  const sched = buildSchedule(teams.length, cfg.games);
  const gamesLog = [];
  const rec = { pts: 0, att: 0, atkW: 0, dig: 0, blk: 0, ace: 0, rcv: 0, rcvOk: 0, rcvErr: 0, digTry: 0, setTry: 0, setOk: 0 };
  /* 부상 결장 — 시즌 시작 시점에 결장 경기가 남아 있으면 그 경기 수만큼 먼저 빠진다 */
  let absent = Math.max(0, G.injuryOut || 0);
  let missed = 0, missedW = 0, missedL = 0;
  const missedOpp = [];

  for (let s = 0; s < sched.length; s++) {
    const a = sched[s][0], b = sched[s][1];
    const sc = simMatchSets(matchProb(power[a], power[b]));
    const A = rows[a], B = rows[b];
    A.m++; B.m++;
    A.sw += sc[0]; A.sl += sc[1]; B.sw += sc[1]; B.sl += sc[0];
    A.pw += sc[0] * 25; A.pl += sc[1] * 25; B.pw += sc[1] * 25; B.pl += sc[0] * 25;
    if (sc[0] > sc[1]) {
      A.w++; B.l++;
      A.pts += sc[1] === 2 ? 2 : 3;
      if (sc[1] === 2) B.pts += 1;
    } else {
      B.w++; A.l++;
      B.pts += sc[0] === 2 ? 2 : 3;
      if (sc[0] === 2) A.pts += 1;
    }
    if (a === myIdx || b === myIdx) {
      const mine = a === myIdx;
      const oppIdx = mine ? b : a;
      const mySets = mine ? sc[0] : sc[1];
      const oppSets = mine ? sc[1] : sc[0];
      if (absent > 0) {
        /* 결장 — 팀 경기는 치르지만 개인 기록은 남지 않는다 */
        absent--; missed++;
        if (mySets > oppSets) missedW++; else missedL++;
        missedOpp.push(rows[oppIdx].name);
        continue;
      }
      const line = myGameLine(mySets > oppSets, rows[oppIdx].rating);
      gamesLog.push({
        o: rows[oppIdx].name, my: mySets, opp: oppSets, w: mySets > oppSets, pts: line.pts,
        dig: line.dig || 0, rcvOk: line.rcvOk || 0, rcv: line.rcv || 0, recvEff: line.recvEff || 0,
        setOk: line.setOk || 0, setTry: line.setTry || 0, setPct: line.setPct || 0,
        scoreTxt: sc.lines ? sc.lines.map(l => l[0] + ':' + l[1]).join(' ') : ''
      });
      rec.pts += line.pts; rec.att += line.att; rec.atkW += line.atkW;
      rec.dig += line.dig; rec.blk += line.blk; rec.ace += line.ace;
      rec.rcv += line.rcv || 0; rec.rcvOk += line.rcvOk || 0; rec.rcvErr += line.rcvErr || 0; rec.digTry += line.digTry || 0;
      rec.setTry += line.setTry || 0; rec.setOk += line.setOk || 0;
    }
  }

  rows.sort((x, y) => (y.pts - x.pts) || (y.w - x.w) ||
    (y.sw / Math.max(1, y.sl) - x.sw / Math.max(1, x.sl)) ||
    (y.pw / Math.max(1, y.pl) - x.pw / Math.max(1, x.pl)));

  let rank = 1;
  for (let i = 0; i < rows.length; i++) if (rows[i].me) rank = i + 1;
  const me = rows.filter(r => r.me)[0] || rows[rank - 1];

  const result = {
    key: cfg.key, name: cfg.name, label: cfg.label, games: cfg.games, year: seasonYear(),
    rows: rows.map(r => ({ name: r.name, full: r.full, rating: r.rating, m: r.m, w: r.w, l: r.l, sw: r.sw, sl: r.sl, pts: r.pts, me: !!r.me })),
    rank: rank, my: { m: me.m - missed, w: me.w - missedW, l: me.l - missedL, pts: me.pts },
    rec: rec, log: gamesLog, absent: missed, absentOpp: missedOpp.length ? missedOpp[0] : '',
    highlights: seasonHighlights(gamesLog, rank)
  };
  result.avg = result.my.m ? Math.round(rec.pts / result.my.m * 10) / 10 : 0;
  result.atkPct = rec.att ? Math.round(rec.atkW / rec.att * 1000) / 10 : 0;
  // 리베로용 집계 — 리시브 효율(%) · 리시브 정확(개) · 디그 성공(개) · 디그/수비 성공률(%)
  result.recvEff = rec.rcv ? Math.round(((rec.rcvOk - rec.rcvErr) / rec.rcv) * 1000) / 10 : 0;
  result.digPct = rec.digTry ? Math.round(rec.dig / rec.digTry * 1000) / 10 : 0;
  result.setPct = rec.setTry ? Math.round(rec.setOk / rec.setTry * 1000) / 10 : 0;
  // 득점이 없는 리베로는 리시브·디그로 기여도를 환산한다
  result.recScore = G.pos === 'L' ? Math.round(rec.dig * 0.5 + rec.rcvOk * 0.35) : rec.pts;
  return result;
}

function seasonHighlights(games, rank) {
  const hl = [];
  if (!games.length) return hl;
  if (G.pos === 'L') {
    const byDig = games.slice().sort((a, b) => (b.dig || 0) - (a.dig || 0));
    const bd = byDig[0];
    if (bd && bd.dig) hl.push({ ic: '🧤', t: '한 경기 최다 디그 ' + bd.dig + '개', d: 'vs ' + bd.o + ' · 디그 ' + bd.dig + '개 · ' + (bd.scoreTxt || ('세트 ' + bd.my + '-' + bd.opp)) });
    const byRcv = games.slice().sort((a, b) => (b.rcvOk || 0) - (a.rcvOk || 0));
    const br = byRcv[0];
    if (br && br.rcvOk) hl.push({ ic: '🎯', t: '리시브 정확 ' + br.rcvOk + '개', d: 'vs ' + br.o + ' · 리시브 효율 ' + br.recvEff + '%' });
  } else {
    const byPts = games.slice().sort((a, b) => b.pts - a.pts);
    const best = byPts[0];
    hl.push({ ic: '🔥', t: '최다 득점 ' + best.pts + '점', d: 'vs ' + best.o + ' · ' + best.pts + '득점 · ' + (best.scoreTxt || ('세트 ' + best.my + '-' + best.opp)) });
  }
  let cur = 0, max = 0;
  games.forEach(g => { if (g.w) { cur++; if (cur > max) max = cur; } else cur = 0; });
  if (max >= 3) hl.push({ ic: '📈', t: max + '연승 질주', d: '시즌 최장 연승 기록' });
  const sweep = games.filter(g => g.w && g.opp === 0).length;
  if (sweep) hl.push({ ic: '🧱', t: '3-0 완승 ' + sweep + '경기', d: '상대를 압도한 경기' });
  const five = games.filter(g => g.my === 3 && g.opp === 2 && g.w).length;
  if (five) hl.push({ ic: '🎯', t: '풀세트 승부 ' + five + '승', d: '마지막 한 점까지 간 접전' });
  return hl.slice(0, 4);
}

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
/* 국적별 청소년 무대 이름 — 경기 헤더에 쓴다 */
function kindLabel(kind) {
  const n = curNat().code;
  if (kind === 'hs-cup') return hsCupName();
  if (kind === 'hs-league') return (n === 'KR' || n === 'JP') ? '고교 리그전' : '유스 리그전';
  if (kind === 'col-cup') return colCupName();
  if (kind === 'col-league') return n === 'KR' ? 'U-리그 정규리그' : '대학 리그';
  if (kind === 'os-cup') { const L = leagueOf(); if (L) return (curGender() === 'F' && L.cupF) ? L.cupF : L.cup; }
  return (KIND_META[kind] || { label: '경기' }).label;
}

/* 시즌 정규리그 결과를 커리어에 반영하고, 순위에 따라 포스트시즌 대진을 만든다 */
function applySeasonResult(res) {
  G.season.lg = res;
  G.season.m += res.my.m;
  G.season.w += res.my.w;
  G.career.m += res.my.m;
  G.career.w += res.my.w;
  G.career.l += res.my.l;
  G.season.pts += res.rec.pts;
  G.career.pts += res.rec.pts;
  // 리베로 기록 누적 (리베로가 아니어도 수비 집계는 쌓아 둔다)
  ['rcv', 'rcvOk', 'rcvErr', 'dig', 'digTry'].forEach(k => {
    const v = res.rec[k] || 0;
    G.season[k] = (G.season[k] || 0) + v;
    G.career[k] = (G.career[k] || 0) + v;
  });
  ['setTry', 'setOk'].forEach(k => {
    const v = res.rec[k] || 0;
    G.season[k] = (G.season[k] || 0) + v;
    G.career[k] = (G.career[k] || 0) + v;
  });

  // 시즌을 치를수록 쌓이는 피로와 부상 위험
  G.fatigue = clamp(G.fatigue + res.my.m * 0.55 + rnd(-2, 2), 0, 100);
  G.injuryRisk = clamp(G.injuryRisk + res.my.m * 0.5, 0, 100);

  // 시즌을 뛰며 핵심 능력치가 성장 — 방금 마친 시즌의 성적이 성장 폭을 정한다.
  // 개인 활약도가 1순위, 팀 순위·포스트시즌이 2순위. 데뷔 시즌(직전 기록 없음)은 기본 성장 그대로.
  const seasonPerfNow = perfScore();
  const form = G.lastSeason
    ? seasonForm({ perf: seasonPerfNow, rank: res.rank, teams: res.rows.length, poTxt: '' })
    : null;
  const pool = growthPool();
  const tier = growRoll(clamp(condLuck() + (form ? form.luck : 0), -0.35, 0.6));
  // 성장하는 능력치 개수도 성적을 따라간다 — 잘한 시즌은 더 많이, 부진한 시즌은 더 적게
  const picks = form ? (form.mult >= 1.35 ? 6 : form.mult >= 1.08 ? 5 : form.mult < 0.8 ? 2 : 4) : 4;
  const growLog = [];
  for (let i = 0; i < picks; i++) {
    const k = pick(pool);
    const dim = growDim(G.stats[k]);
    if (G.stats[k] >= GROW_CAP) continue;
    const add = growAdd(1, 3, tier, form ? form.mult : 1, dim);
    if (!add) continue;
    G.stats[k] = clamp(G.stats[k] + add, 1, GROW_CAP);
    const hit = growLog.filter(x => x.k === k)[0];
    if (hit) hit.add += add; else growLog.push({ k: k, add: add });
  }
  G.season.growLog = growLog;
  G.season.growForm = form;

  const gain = Math.round(clamp((res.my.w / Math.max(1, res.my.m)) * 7 + (res.recScore || res.rec.pts) / 130, 0, 12));
  if (gain) G.popularity = clamp(G.popularity + gain, 0, 100);

  G.season.po = buildPostseason(res);
  if (overall() > G.career.peak) G.career.peak = overall();
  save();
}

function buildPostseason(res) {
  const rows = res.rows;
  const rank = res.rank;
  const key = res.key;
  const R = i => rows[i];
  const mk = (name, t, need) => ({
    name: name, oppName: t.full || t.name, oppShort: t.name, oppRating: Number(t.rating) || 70,
    need: need, myW: 0, oppW: 0, done: false, games: []
  });
  const po = { rounds: [], idx: 0, cut: LEAGUE_PO_CUT[key] || 4, seeded: rank, eliminated: false, done: false }; 

  if (key === 'KR') {
    if (rank >= 5) { po.eliminated = true; po.done = true; return po; }
    if (rank === 1) {
      const jw = simSeries(R(2), R(3), 1).winner;
      const pw = simSeries(R(1), jw, 2).winner;
      po.rounds.push(mk('챔피언결정전', pw, 3));
    } else if (rank === 2) {
      const jw = simSeries(R(2), R(3), 1).winner;
      po.rounds.push(mk('플레이오프', jw, 2));
      po.rounds.push(mk('챔피언결정전', R(0), 3));
    } else {
      po.rounds.push(mk('준플레이오프', rank === 3 ? R(3) : R(2), 1));
      po.rounds.push(mk('플레이오프', R(1), 2));
      po.rounds.push(mk('챔피언결정전', R(0), 3));
    }
  } else if (key === 'SEMI') {
    if (rank > 2) { po.eliminated = true; po.done = true; return po; }
    po.rounds.push(mk('1위 결정전', rank === 1 ? R(1) : R(0), 1));
  } else {
    if (rank > 4) { po.eliminated = true; po.done = true; return po; }
    const semiName = key === 'HS' ? hsCupName() + ' 4강' : key === 'COL' ? (curNat().code === 'KR' ? 'U-리그 준결승' : '대학 선수권 4강') : '리그 준결승';
    const finalName = key === 'HS' ? hsCupName() + ' 결승' : key === 'COL' ? colCupName() : '리그 결승';
    const oppIdx = rank === 1 ? 3 : rank === 2 ? 2 : rank === 3 ? 1 : 0;
    po.rounds.push(mk(semiName, R(oppIdx), 1));
    const otherA = rank === 1 || rank === 4 ? R(1) : R(0);
    const otherB = rank === 1 || rank === 4 ? R(2) : R(3);
    po.rounds.push(mk(finalName, simSeries(otherA, otherB, 1).winner, 1));
  }
  return po;
}

function poRound() {
  const po = G && G.season && G.season.po;
  if (!po || !po.rounds || po.idx >= po.rounds.length) return null;
  return po.rounds[po.idx];
}

function awardSeries(r) {
  const n = r.name;
  if (n === '챔피언결정전') { G.trophy.league++; G.season.titles++; if (G.stage === 'pro') addClubTitle(); addAward(isSemi() ? '실업 챔피언' : 'V-리그 챔피언'); return isSemi() ? '실업 챔피언' : 'V-리그 챔피언'; }
  if (n === '1위 결정전') { G.trophy.league++; G.season.titles++; if (G.stage === 'pro') addClubTitle(); addAward('실업 챔피언'); return '실업 챔피언'; }
  if (n === '전국체전 결승' || n === hsCupName() + ' 결승') { G.trophy.cup++; G.season.titles++; addAward(hsCupName() + ' 우승'); return hsCupName() + ' 우승'; }
  if (n === 'U-리그 챔피언전' || n === colCupName()) { G.season.titles++; addAward(curNat().code === 'KR' ? 'U-리그 챔피언' : colCupName().replace(' 챔피언전', '') + ' 우승'); return curNat().code === 'KR' ? 'U-리그 챔피언' : colCupName() + ' 우승'; }
  if (n === '리그 결승') { G.trophy.league++; G.season.titles++; if (G.stage === 'pro') addClubTitle(); addAward('리그 우승'); return '리그 우승'; }
  if (n.indexOf('챔피언스리그') >= 0 || n.indexOf('아시아') >= 0) {
    G.trophy.intl++; G.season.titles++; addAward('국제 클럽대회 우승'); return '국제 클럽대회 우승';
  }
  return '';
}

/* 포스트시즌 한 경기 결과를 시리즈에 반영 */
function recordPostGame(win, mySets, oppSets) {
  const po = G.season.po;
  const r = poRound();
  if (!po || !r) return null;
  r.games.push({ my: mySets, opp: oppSets, w: win });
  if (win) r.myW++; else r.oppW++;
  const out = {
    roundName: r.name, oppShort: r.oppShort, myW: r.myW, oppW: r.oppW, need: r.need,
    seriesDone: false, seriesWon: false, seriesLost: false, next: null, title: '',
    seasonOver: false, champion: false, eliminated: false
  };
  if (r.myW >= r.need) {
    out.seriesDone = true; out.seriesWon = true; r.done = true;
    out.title = awardSeries(r);
    po.idx++;
    if (G.stage === 'pro' && isOverseas() && r.name === '리그 결승' && !po.cupAdded && leagueOf() && leagueOf().cup) {
      po.cupAdded = true;
      const L = leagueOf();
      const co = (curGender() === 'F' ? L.cupOppF : L.cupOpp) || { name: '트렌티노 발리', short: '트렌티노', rating: 87 };
      const cup = {
        name: (curGender() === 'F' && L.cupF ? L.cupF : L.cup) + ' 결승', oppName: co.name, oppShort: co.short, oppRating: co.rating, oppCode: co.code || 'IT',
        need: 1, myW: 0, oppW: 0, done: false, games: []
      };
      po.rounds.push(cup);
      po.idx = po.rounds.length - 1;
      out.next = cup;
      return out;
    }
    if (po.idx >= po.rounds.length) {
      po.done = true; po.champion = true; out.seasonOver = true; out.champion = true;
    } else {
      out.next = po.rounds[po.idx];
    }
    return out;
  }
  if (r.oppW >= r.need) {
    out.seriesDone = true; out.seriesLost = true; r.done = true;
    po.done = true; po.eliminated = true; out.seasonOver = true; out.eliminated = true;
    return out;
  }
  return out;
}

function endSeasonNow() {
  G.turn = 1;
  advanceCalendar();
  UI.screen = 'hub';
  save();
  render();
}

/* ------------------------------ commentary -------------------------------- */
const PLAYS = {
  OH: ['오픈 공격을 강하게 때려냅니다', '후위에서 터지는 강타', '블로커를 등지고 각을 만드는 페인트', '라인을 꿰뚫는 크로스'],
  OP: ['백어택을 통렬하게 꽂습니다', '오른쪽에서 내려찍는 강타', '오포짓 특유의 각도를 만듭니다', '블로커 위로 넘기는 터치아웃'],
  MB: ['속공을 빠르게 내려찍습니다', '퀵오픈이 그대로 통합니다', '이동 공격으로 블로커를 흔듭니다', '원블로킹으로 상대 공격을 막아냅니다'],
  S: ['세트 플레이로 상대 블로킹을 흔듭니다', '절묘한 덤프로 빈자리를 찌릅니다', '2차 공격으로 흐름을 바꿉니다', '블로킹에 가담해 길을 막습니다'],
  L: ['몸을 날려 디그를 성공시킵니다', '정확한 리시브로 공격의 발판을 만듭니다', '상대 강타를 온몸으로 받아냅니다', '코트를 가로지르는 수비로 랠리를 살립니다',
    '2단 커버로 흔들린 공을 세터에게 연결합니다', '후위 라인에서 어택 커버를 완벽하게 소화합니다']
};
/* 리베로는 서브·스파이크·블로킹으로 점수를 낼 수 없다 — 수비로 랠리를 살린 팀 득점으로만 중계한다 */
const LIBERO_RALLY_LINES = [
  '완벽한 리시브 → 세터 머리 위로, 팀 공격이 터집니다',
  '몸을 날린 디그! 2단 커버로 연결해 랠리를 살립니다',
  '상대 강타를 정면으로 받아내며 역습의 발판을 만듭니다',
  '코트를 가로지르는 수비 → 세터가 정확히 연결합니다',
  '연타 페인트를 미리 읽고 2단 커버로 받아냅니다',
  '후위 라인을 지키고 어택 커버까지 소화합니다'
];
const OPP_PLAYS_L = [
  '상대 ${n}의 강타가 ${me}의 리시브를 뚫고 코트에 떨어집니다',
  '상대 ${n}의 페인트에 ${me}가 손을 대지 못했습니다',
  '상대 서브가 ${me}의 리시브를 흔들어 공격이 무너졌습니다',
  '상대 ${n}의 시간차에 우리 블로킹이 늦었습니다',
  '우리 팀 세트가 흔들리며 범실이 나옵니다',
  '상대 ${n}의 강타가 디그 손끝을 스치고 아웃됩니다'
];
const LEFT_LINES = [
  '왼손잡이 특유의 날카로운 크로스! 블로커가 손을 대지 못합니다',
  '왼손 각도에서 떨어지는 페인트! 수비가 미처 반응하지 못합니다',
  '블로커가 예상하지 못한 왼손 강타가 코트에 꽂힙니다',
  '왼손에서 나오는 까다로운 궤적! 리시버가 흔들립니다'
];
const OPP_PLAYS_EN = [
  'Their ${n} hammers it to the floor',
  'Their block stuffs ${me}’s attack',
  'Their ${n} tips into the gap',
  'Their serve rattles our reception',
  'Their ${n}’s delayed attack lands',
  'Our set breaks down and we give away a point'
];
const OPP_PLAYS_L_EN = [
  'Their ${n}’s hit blasts through ${me}’s reception',
  'Their ${n}’s tip falls before ${me} can reach it',
  'Their serve rattles ${me}’s reception and the attack collapses',
  'We are late on their ${n}’s delayed hit',
  'Our set breaks down and we give away a point',
  'Their ${n}’s hit glances off the dig and goes out'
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
const GIVEN_F = ['하늘', '서연', '지원', '민지', '채원', '수아', '다인', '유나', '예린', '소희', '도연', '가은', '하윤', '지아', '은서', '나연'];
const FOREIGN = ['마르코', '루카', '안드레', '파비오', '다비드', '요나스', '미겔', '토마스', '세르히오', '니콜라', '알렉스', '레안드로', '나가이', '사토', '다나카', '하야시'];
const FOREIGN_F = ['카밀라', '이사벨라', '모니카', '소피아', '율리아', '안나', '파울라', '비토리아', '레이첼', '하루카', '미나코', '사키', '에마', '라우라', '마르타', '제니'];
/* 일본 무대 선수 이름 — 일본 국적 선수의 경기·드래프트에 쓴다 */
const JP_SURNAME = ['사토', '스즈키', '다카하시', '다나카', '이토', '와타나베', '야마모토', '나카무라', '고바야시', '가토'];
const JP_GIVEN = ['렌', '하루토', '유키', '소타', '카이토', '리쿠', '미나토', '아사히', '다이치', '쇼타'];
const JP_GIVEN_F = ['유이', '아오이', '히나타', '미오', '사쿠라', '리코', '하루카', '유나', '아카리', '모모'];
/* ------------------------- 국가별 선수 이름 풀 ---------------------------- */
/* 해외 리그·국가대표 경기에서 그 나라 사람처럼 보이는 이름을 쓴다.
   sur = 성, m = 남자 이름, f = 여자 이름. 서양권은 '이름 성', 동아시아는 '성 이름'. */
const NAME_POOLS = {
  KR: { order: 'sur-first', sur: SURNAME, m: GIVEN, f: GIVEN_F },
  JP: { order: 'sur-first', sur: JP_SURNAME, m: JP_GIVEN, f: JP_GIVEN_F },
  CN: {
    order: 'sur-first',
    sur: ['왕', '리', '장', '류', '천', '자오', '우', '쉬'],
    m: ['레이', '하오', '준', '타오', '펑', '위챈'], f: ['위한', '메이', '신이', '찌아', '루', '팅']
  },
  IT: {
    order: 'given-first',
    sur: ['잔넬리', '미키엘레토', '로마노', '리가보니', '갈라시', '발리니', '코르테세', '아니치니'],
    m: ['루카', '마르코', '알레산드로', '다비데', '마테오', '시모네', '로렌초', '필리포'],
    f: ['사라', '줄리아', '키아라', '마르티나', '엘레오노라', '발레리아', '프란체스카']
  },
  PL: {
    order: 'given-first',
    sur: ['코발스키', '노바크', '레반도프스키', '지엘린스키', '바르토시', '마주르', '비에슈치크', '쿠비아크'],
    m: ['야쿠프', '마테우시', '카밀', '피오트르', '토마시', '파베우', '그제고시'],
    f: ['아냐', '카타지나', '마르타', '조안나', '아가타', '율리아']
  },
  TR: {
    order: 'given-first',
    sur: ['이을마즈', '데미르', '카야', '샤힌', '아이든', '외즈투르크', '아르슬란', '코츠'],
    m: ['엠레', '무랏', '부라크', '하칸', '케말', '오잔', '이브라힘'],
    f: ['엘리프', '제이넵', '메르베', '아이셰', '셀린', '데니즈']
  },
  US: {
    order: 'given-first',
    sur: ['스미스', '존슨', '윌리엄스', '브라운', '데이비스', '밀러', '무어', '테일러'],
    m: ['제이크', '타일러', '코너', '브랜든', '에릭', '조던', '카일'],
    f: ['에밀리', '케이트', '매디슨', '올리비아', '소피', '해나']
  },
  BR: {
    order: 'given-first',
    sur: ['실바', '산투스', '올리베이라', '소자', '코스타', '페레이라', '리마', '알베스'],
    m: ['루카스', '마테우스', '티아구', '브루누', '가브리에우', '레오나르두', '라파엘'],
    f: ['아나', '카밀라', '브루나', '가브리에우라', '라리사', '줄리아나']
  },
  RS: {
    order: 'given-first',
    sur: ['요바노비치', '페트로비치', '니콜리치', '마르코비치', '스토야노비치', '라도바노비치'],
    m: ['니콜라', '마르코', '루카', '스테판', '밀로시', '두산'], f: ['예레나', '밀리차', '아나', '티야나', '보야나']
  },
  FR: {
    order: 'given-first',
    sur: ['뒤퐁', '르클레르', '모랑', '가르니에', '루셀', '포르니에', '드브레'],
    m: ['뤼카', '토마', '마티스', '앙투안', '클레망', '장'], f: ['카미유', '레아', '마농', '클레어', '에바']
  },
  DE: {
    order: 'given-first',
    sur: ['뮐러', '슈미트', '베버', '바그너', '피셔', '호프만', '클라인'],
    m: ['요나스', '레온', '루카스', '플로리안', '막시밀리안', '펠릭스'], f: ['레나', '율리아', '한나', '소피아', '미아']
  },
  NL: {
    order: 'given-first',
    sur: ['데프리스', '얀선', '바커르', '비스허르', '메이어', '스미트'],
    m: ['딜란', '루카스', '야프', '바우터', '닐스', '톰'], f: ['산네', '플레르', '율리에', '안네', '리스']
  },
  BE: {
    order: 'given-first',
    sur: ['페르민', '얀선', '클레이스', '베르하위', '드비스헤르'],
    m: ['바우터', '요른', '톰', '닐스', '루벤'], f: ['브릿', '엘린', '샤를로트', '라우라']
  },
  BG: {
    order: 'sur-first',
    sur: ['이바노프', '페트로프', '디미트로프', '게오르기에프', '스토이코프'],
    m: ['게오르기', '이반', '니콜라이', '디미터르', '크리스토'], f: ['마리야', '엘레나', '데시슬라바']
  },
  CZ: {
    order: 'given-first',
    sur: ['노바크', '스보보다', '드보르자크', '프로하스카', '체르마크'],
    m: ['야쿠프', '토마시', '마르틴', '보이테흐', '루카시'], f: ['테레자', '카테르지나', '바르보라']
  },
  UA: {
    order: 'sur-first',
    sur: ['셰브첸코', '코발렌코', '보이텐코', '멜니크', '본다렌코'],
    m: ['올렉산드르', '안드리', '타라스', '드미트로', '이반'], f: ['올레나', '카테리나', '마리야']
  },
  SI: {
    order: 'given-first',
    sur: ['노바크', '호르바트', '코바치치', '자프르니치', '빈친치치'],
    m: ['루카', '마티치', '얀', '티멘', '클레멘'], f: ['티나', '아냐', '니나']
  },
  IR: {
    order: 'given-first',
    sur: ['모타헤드', '카제미', '아흐마디', '호세이니', '가세미', '라흐미'],
    m: ['메흐디', '알리', '사레흐', '모하마드', '아미르', '레자'], f: ['자흐라', '파테메', '니루']
  },
  QA: {
    order: 'given-first',
    sur: ['알카테르', '알모할라', '알리', '하산', '알사디'],
    m: ['압둘라', '하산', '칼리드', '유수프', '사이드'], f: ['파티마', '마리암', '누르']
  },
  AR: {
    order: 'given-first',
    sur: ['곤살레스', '로드리게스', '페레스', '마르티네스', '로메로', '실바'],
    m: ['마티아스', '루카스', '산티아고', '파쿤도', '니콜라스'], f: ['카밀라', '발렌티나', '아구스티나']
  },
  CL: {
    order: 'given-first',
    sur: ['곤살레스', '무뇨스', '로하스', '베라', '카스트로'],
    m: ['세바스티안', '마티아스', '크리스토발', '니콜라스'], f: ['카탈리나', '프란시스카', '안토니아']
  },
  CO: {
    order: 'given-first',
    sur: ['고메스', '로드리게스', '바르가스', '오르테가', '카스트로'],
    m: ['산티아고', '안드레스', '카밀로', '후안'], f: ['발렌티나', '이사벨라', '라우라']
  },
  PE: {
    order: 'given-first',
    sur: ['키스페', '로하스', '가르시아', '플로레스', '바르가스'],
    m: ['디에고', '세바스티안', '루이스', '호르헤'], f: ['안드레아', '카밀라', '소피아']
  },
  VE: {
    order: 'given-first',
    sur: ['페레스', '호세', '로드리게스', '곤살레스'],
    m: ['루이스', '호세', '카를로스', '미겔'], f: ['가브리엘라', '다니엘라', '오리안나']
  },
  CA: {
    order: 'given-first',
    sur: ['스미스', '트렘블레이', '마틴', '르클레르', '윌슨'],
    m: ['라이언', '에탄', '노아', '리암'], f: ['에밀리', '사라', '메건']
  },
  MX: {
    order: 'given-first',
    sur: ['에르난데스', '가르시아', '마르티네스', '로페스', '산체스'],
    m: ['디에고', '루이스', '카를로스', '안드레스'], f: ['아나', '파울라', '마리안나']
  },
  DO: {
    order: 'given-first',
    sur: ['페냐', '마르티네스', '로드리게스', '히메네스', '산토스'],
    m: ['호세', '루이스', '엔리케', '프란시스코'], f: ['브렌다', '카롤리나', '요카리']
  },
  PR: {
    order: 'given-first',
    sur: ['리베라', '몰리나', '오르티스', '산티아고', '델가도'],
    m: ['호르헤', '루이스', '카를로스', '에두아르도'], f: ['나탈리아', '다이아나', '카롤리나']
  },
  CU: {
    order: 'given-first',
    sur: ['페레스', '마르티네스', '로드리게스', '곤살레스', '에르난데스'],
    m: ['요안디', '오스니엘', '리반', '마를론'], f: ['레글라', '수산나', '다이마라']
  },
  EG: {
    order: 'given-first',
    sur: ['하산', '이브라힘', '마흐무드', '무스타파', '압델라'],
    m: ['아흐메드', '모하메드', '오마르', '카림'], f: ['파티마', '마리암', '살마']
  },
  TN: {
    order: 'given-first',
    sur: ['벤 살렘', '트라벨시', '알리', '부아지지'],
    m: ['야신', '아미네', '메디', '사미'], f: ['마리암', '니르', '살마']
  },
  CM: {
    order: 'given-first',
    sur: ['아비', '온두아', '포토', '은조크'],
    m: ['사뮈엘', '에릭', '조엘', '파트리스'], f: ['브렌다', '나딘', '오렐리']
  },
  KE: {
    order: 'given-first',
    sur: ['오티엔노', '와냐마', '키마니', '무토아'],
    m: ['브라이언', '데니스', '조셉', '이매뉴얼'], f: ['그레이스', '메리', '아그네스']
  },
  AU: {
    order: 'given-first',
    sur: ['스미스', '존스', '테일러', '윌리엄스', '브라운'],
    m: ['잭', '리암', '노아', '루크'], f: ['에밀리', '클로이', '제시카']
  },
  TH: {
    order: 'given-first',
    sur: ['싸엥수완', '차이춤', '프롬짠', '숙솜분'],
    m: ['나콘', '피쳇', '타나콘', '위랏'], f: ['피야다', '나파', '쭐라']
  },
  TW: {
    order: 'sur-first',
    sur: ['천', '린', '황', '리', '우'],
    m: ['웨이충', '자하오', '밍한', '준제'], f: ['야팅', '신이', '치엔후이']
  },
  IN: {
    order: 'given-first',
    sur: ['쿠마르', '샤르마', '싱', '파텔'],
    m: ['라훌', '아르준', '비크람', '산자이'], f: ['프리야', '안잘리', '니샤']
  },
  KZ: {
    order: 'given-first',
    sur: ['아흐메토프', '자나예프', '오스파노프', '바디예프'],
    m: ['알렉세이', '다니야르', '예르лан', '누르수탄'], f: ['아이나', '딜나라', '사우레']
  }
};
/* 영문 모드에서 쓰는 선수 이름 풀 — 한국어 표기를 로마자 표기로 옮긴 것.
   order 는 한국어 풀과 같다(서양권 '이름 성', 동아시아 '성 이름'). */
const NAME_POOLS_EN = {
  KR: { order: 'sur-first',
    sur: ['Kim', 'Lee', 'Park', 'Choi', 'Jung', 'Kang', 'Cho', 'Yoon', 'Jang', 'Lim', 'Han', 'Oh', 'Seo', 'Shin', 'Kwon', 'Hwang', 'Ahn', 'Song', 'Ryu', 'Hong'],
    m: ['Dohyun', 'Jaewon', 'Minjae', 'Sunghoon', 'Junyoung', 'Hyunwoo', 'Taeyang', 'Jihoo', 'Gyumin', 'Seungwoo', 'Donghyuk', 'Jungwoo', 'Siwoo', 'Haram', 'Yoonseong', 'Gunwoo'],
    f: ['Haneul', 'Seoyeon', 'Jiwon', 'Minji', 'Chaewon', 'Sua', 'Dain', 'Yuna', 'Yerin', 'Sohee', 'Doyeon', 'Gaeun', 'Hayoon', 'Jia', 'Eunseo', 'Nayeon'] },
  JP: { order: 'sur-first',
    sur: ['Sato', 'Suzuki', 'Takahashi', 'Tanaka', 'Ito', 'Watanabe', 'Yamamoto', 'Nakamura', 'Kobayashi', 'Kato'],
    m: ['Ren', 'Haruto', 'Yuki', 'Sota', 'Kaito', 'Riku', 'Minato', 'Asahi', 'Daichi', 'Shota'],
    f: ['Yui', 'Aoi', 'Hinata', 'Mio', 'Sakura', 'Riko', 'Haruka', 'Yuna', 'Akari', 'Momo'] },
  CN: { order: 'sur-first',
    sur: ['Wang', 'Li', 'Zhang', 'Liu', 'Chen', 'Zhao', 'Wu', 'Xu'],
    m: ['Lei', 'Hao', 'Jun', 'Tao', 'Peng', 'Yuchen'],
    f: ['Weihan', 'Mei', 'Xinyi', 'Jia', 'Lu', 'Ting'] },
  IT: { order: 'given-first',
    sur: ['Giannelli', 'Michieletto', 'Romano', 'Rigoni', 'Galassi', 'Balini', 'Cortese', 'Anzani'],
    m: ['Luca', 'Marco', 'Alessandro', 'Davide', 'Matteo', 'Simone', 'Lorenzo', 'Filippo'],
    f: ['Sara', 'Giulia', 'Chiara', 'Martina', 'Eleonora', 'Valeria', 'Francesca'] },
  PL: { order: 'given-first',
    sur: ['Kowalski', 'Nowak', 'Lewandowski', 'Zielinski', 'Bartosz', 'Mazur', 'Biesczuk', 'Kubiak'],
    m: ['Jakub', 'Mateusz', 'Kamil', 'Piotr', 'Tomasz', 'Pawel', 'Grzegorz'],
    f: ['Anja', 'Katarzyna', 'Marta', 'Joanna', 'Agata', 'Julia'] },
  TR: { order: 'given-first',
    sur: ['Yilmaz', 'Demir', 'Kaya', 'Sahin', 'Aydin', 'Ozturk', 'Arslan', 'Koc'],
    m: ['Emre', 'Murat', 'Burak', 'Hakan', 'Kemal', 'Ozan', 'Ibrahim'],
    f: ['Elif', 'Zeynep', 'Merve', 'Ayse', 'Selin', 'Deniz'] },
  US: { order: 'given-first',
    sur: ['Smith', 'Johnson', 'Williams', 'Brown', 'Davis', 'Miller', 'Moore', 'Taylor'],
    m: ['Jake', 'Tyler', 'Connor', 'Brandon', 'Eric', 'Jordan', 'Kyle'],
    f: ['Emily', 'Kate', 'Madison', 'Olivia', 'Sophie', 'Hannah'] },
  BR: { order: 'given-first',
    sur: ['Silva', 'Santos', 'Oliveira', 'Sousa', 'Costa', 'Pereira', 'Lima', 'Alves'],
    m: ['Lucas', 'Matheus', 'Thiago', 'Bruno', 'Gabriel', 'Leonardo', 'Rafael'],
    f: ['Ana', 'Camila', 'Bruna', 'Gabriela', 'Larissa', 'Juliana'] },
  RS: { order: 'given-first',
    sur: ['Jovanovic', 'Petrovic', 'Nikolic', 'Markovic', 'Stojanovic', 'Radovanovic'],
    m: ['Nikola', 'Marko', 'Luka', 'Stefan', 'Milos', 'Dusan'],
    f: ['Jelena', 'Milica', 'Ana', 'Tijana', 'Bojana'] },
  FR: { order: 'given-first',
    sur: ['Dupont', 'Leclerc', 'Morin', 'Garnier', 'Roussel', 'Fournier', 'Desvres'],
    m: ['Lucas', 'Thomas', 'Mathis', 'Antoine', 'Clement', 'Jean'],
    f: ['Camille', 'Lea', 'Manon', 'Claire', 'Eva'] },
  DE: { order: 'given-first',
    sur: ['Mueller', 'Schmidt', 'Weber', 'Wagner', 'Fischer', 'Hoffmann', 'Klein'],
    m: ['Jonas', 'Leon', 'Lukas', 'Florian', 'Maximilian', 'Felix'],
    f: ['Lena', 'Julia', 'Hannah', 'Sophia', 'Mia'] },
  NL: { order: 'given-first',
    sur: ['de Vries', 'Jansen', 'Bakker', 'Wijsher', 'Meyer', 'Smit'],
    m: ['Dylan', 'Lukas', 'Jaap', 'Wouter', 'Niels', 'Tom'],
    f: ['Sanne', 'Fleur', 'Julie', 'Anne', 'Lise'] },
  BE: { order: 'given-first',
    sur: ['Vermeulen', 'Janssens', 'Claeys', 'Verhaege', 'de Wijs'],
    m: ['Wouter', 'Jorn', 'Tom', 'Niels', 'Ruben'],
    f: ['Brit', 'Elin', 'Charlotte', 'Laura'] },
  BG: { order: 'sur-first',
    sur: ['Ivanov', 'Petrov', 'Dimitrov', 'Georgiev', 'Stoykov'],
    m: ['Georgi', 'Ivan', 'Nikolay', 'Dimitar', 'Hristo'],
    f: ['Maria', 'Elena', 'Desislava'] },
  CZ: { order: 'given-first',
    sur: ['Novak', 'Svoboda', 'Dvorak', 'Prochazka', 'Cermak'],
    m: ['Jakub', 'Tomas', 'Martin', 'Vojtech', 'Lukas'],
    f: ['Tereza', 'Katerina', 'Barbora'] },
  UA: { order: 'sur-first',
    sur: ['Shevchenko', 'Kovalenko', 'Boytenko', 'Melnyk', 'Bondarenko'],
    m: ['Oleksandr', 'Andriy', 'Taras', 'Dmytro', 'Ivan'],
    f: ['Olena', 'Kateryna', 'Maria'] },
  SI: { order: 'given-first',
    sur: ['Novak', 'Hrovat', 'Kovacic', 'Zaprnic', 'Vincic'],
    m: ['Luka', 'Matic', 'Jan', 'Timen', 'Klemen'],
    f: ['Tina', 'Anja', 'Nina'] },
  IR: { order: 'given-first',
    sur: ['Motahed', 'Kazemi', 'Ahmadi', 'Hosseini', 'Ghasemi', 'Rahimi'],
    m: ['Mehdi', 'Ali', 'Saleh', 'Mohammad', 'Amir', 'Reza'],
    f: ['Zahra', 'Fatemeh', 'Niru'] },
  QA: { order: 'given-first',
    sur: ['Al-Kater', 'Al-Mohalla', 'Ali', 'Hassan', 'Al-Sadi'],
    m: ['Abdullah', 'Hassan', 'Khalid', 'Yousuf', 'Saeed'],
    f: ['Fatima', 'Mariam', 'Noor'] },
  AR: { order: 'given-first',
    sur: ['Gonzalez', 'Rodriguez', 'Perez', 'Martinez', 'Romero', 'Silva'],
    m: ['Matias', 'Lucas', 'Santiago', 'Facundo', 'Nicolas'],
    f: ['Camila', 'Valentina', 'Agustina'] },
  CL: { order: 'given-first',
    sur: ['Gonzalez', 'Munoz', 'Rojas', 'Vera', 'Castro'],
    m: ['Sebastian', 'Matias', 'Cristobal', 'Nicolas'],
    f: ['Catalina', 'Francisca', 'Antonia'] },
  CO: { order: 'given-first',
    sur: ['Gomez', 'Rodriguez', 'Vargas', 'Ortega', 'Castro'],
    m: ['Santiago', 'Andres', 'Camilo', 'Juan'],
    f: ['Valentina', 'Isabella', 'Laura'] },
  PE: { order: 'given-first',
    sur: ['Quispe', 'Rojas', 'Garcia', 'Flores', 'Vargas'],
    m: ['Diego', 'Sebastian', 'Luis', 'Jorge'],
    f: ['Andrea', 'Camila', 'Sofia'] },
  VE: { order: 'given-first',
    sur: ['Perez', 'Jose', 'Rodriguez', 'Gonzalez'],
    m: ['Luis', 'Jose', 'Carlos', 'Miguel'],
    f: ['Gabriela', 'Daniela', 'Oriana'] },
  CA: { order: 'given-first',
    sur: ['Smith', 'Tremblay', 'Martin', 'Leclerc', 'Wilson'],
    m: ['Ryan', 'Ethan', 'Noah', 'Liam'],
    f: ['Emily', 'Sarah', 'Megan'] },
  MX: { order: 'given-first',
    sur: ['Hernandez', 'Garcia', 'Martinez', 'Lopez', 'Sanchez'],
    m: ['Diego', 'Luis', 'Carlos', 'Andres'],
    f: ['Ana', 'Paula', 'Mariana'] },
  DO: { order: 'given-first',
    sur: ['Pena', 'Martinez', 'Rodriguez', 'Jimenez', 'Santos'],
    m: ['Jose', 'Luis', 'Enrique', 'Francisco'],
    f: ['Brenda', 'Carolina', 'Yokari'] },
  PR: { order: 'given-first',
    sur: ['Rivera', 'Molina', 'Ortiz', 'Santiago', 'Delgado'],
    m: ['Jorge', 'Luis', 'Carlos', 'Eduardo'],
    f: ['Natalia', 'Diana', 'Carolina'] },
  CU: { order: 'given-first',
    sur: ['Perez', 'Martinez', 'Rodriguez', 'Gonzalez', 'Hernandez'],
    m: ['Yoandy', 'Osniel', 'Rivan', 'Marlon'],
    f: ['Regla', 'Susana', 'Daymara'] },
  EG: { order: 'given-first',
    sur: ['Hassan', 'Ibrahim', 'Mahmoud', 'Moustafa', 'Abdella'],
    m: ['Ahmed', 'Mohamed', 'Omar', 'Karim'],
    f: ['Fatima', 'Mariam', 'Salma'] },
  TN: { order: 'given-first',
    sur: ['Ben Salem', 'Trabelsi', 'Ali', 'Bouazizi'],
    m: ['Yassine', 'Amine', 'Mehdi', 'Sami'],
    f: ['Mariam', 'Nir', 'Salma'] },
  CM: { order: 'given-first',
    sur: ['Abi', 'Ondoua', 'Fotto', 'Njock'],
    m: ['Samuel', 'Eric', 'Joel', 'Patrice'],
    f: ['Brenda', 'Nadine', 'Aurelie'] },
  KE: { order: 'given-first',
    sur: ['Otieno', 'Wanyama', 'Kimani', 'Mutua'],
    m: ['Brian', 'Dennis', 'Joseph', 'Emmanuel'],
    f: ['Grace', 'Mary', 'Agnes'] },
  AU: { order: 'given-first',
    sur: ['Smith', 'Jones', 'Taylor', 'Williams', 'Brown'],
    m: ['Jack', 'Liam', 'Noah', 'Luke'],
    f: ['Emily', 'Chloe', 'Jessica'] },
  TH: { order: 'given-first',
    sur: ['Saengsuwan', 'Chaichum', 'Promchan', 'Suksombun'],
    m: ['Nakhon', 'Pichet', 'Thanakhon', 'Wirat'],
    f: ['Piyada', 'Napa', 'Chula'] },
  TW: { order: 'sur-first',
    sur: ['Chen', 'Lin', 'Huang', 'Li', 'Wu'],
    m: ['Weichung', 'Zihao', 'Minghan', 'Junjie'],
    f: ['Yating', 'Xinyi', 'Chienhui'] },
  IN: { order: 'given-first',
    sur: ['Kumar', 'Sharma', 'Singh', 'Patel'],
    m: ['Rahul', 'Arjun', 'Vikram', 'Sanjay'],
    f: ['Priya', 'Anjali', 'Nisha'] },
  KZ: { order: 'given-first',
    sur: ['Akhmetov', 'Zhanayev', 'Ospanov', 'Badiyev'],
    m: ['Alexey', 'Daniyar', 'Yerlan', 'Nursultan'],
    f: ['Aina', 'Dilnara', 'Saure'] }
};

/* 이름 풀이 없는 나라는 권역별 기본 풀을 쓴다 */
const NAME_FALLBACK = { ASIA: 'JP', EU: 'IT', SA: 'BR', NA: 'US', AF: 'EG' };
function namePoolFor(code) {
  if (NAME_POOLS[code]) return NAME_POOLS[code];
  const conf = (INTL_NATIONS.find(n => n.code === code) || {}).conf || 'EU';
  return NAME_POOLS[NAME_FALLBACK[conf] || 'US'];
}
/* 영문 모드에서 쓰는 이름 풀 — 없으면 권역 기본 풀의 영문판 */
function namePoolEnFor(code) {
  if (NAME_POOLS_EN[code]) return NAME_POOLS_EN[code];
  const conf = (INTL_NATIONS.find(n => n.code === code) || {}).conf || 'EU';
  return NAME_POOLS_EN[NAME_FALLBACK[conf] || 'EU'] || NAME_POOLS_EN.US;
}
/* 국가 코드에 맞는 선수 이름 — code 가 없으면 내 국적을 쓴다 */
function playerNameFor(code, gender) {
  const p = isEN() ? namePoolEnFor(code || curNat().code) : namePoolFor(code || curNat().code);
  const first = pick((gender === 'F' && p.f) ? p.f : p.m);
  const last = pick(p.sur);
  return p.order === 'sur-first' ? last + ' ' + first : first + ' ' + last;
}
/* 지금 뛰는 팀의 국가 코드 — 해외 리그면 리그 국가, 국가대표전이면 내 국적 */
function teamCountryCode() {
  if (M && M.kind === 'intl') return (G && G.nationality) || 'KR';
  if (G && isOverseas()) {
    const L = leagueOf();
    if (L) {
      const map = { JPN: 'JP', ITA: 'IT', POL: 'PL', TUR: 'TR', USA: 'US', BRA: 'BR' };
      return map[L.key] || L.key;
    }
  }
  return 'KR';
}
/* 우리 팀 동료 이름 */
function mateName() { return playerNameFor(teamCountryCode(), curGender()); }
/* 성별에 맞는 이름을 고른다 */
function givenName() { return pick(curGender() === 'F' ? GIVEN_F : GIVEN); }
function foreignName() { return pick(curGender() === 'F' ? FOREIGN_F : FOREIGN); }
function jpName() { return pick(JP_SURNAME) + ' ' + pick(curGender() === 'F' ? JP_GIVEN_F : JP_GIVEN); }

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
  /* 리베로 전용 — 서브·블로킹·스파이크 선택지 없음. 수비·리시브·커버 4종만 */
  L: [
    { id: 'front', name: '정면 리시브 · 세터 머리 위로', stat: 'receive', base: .60, slope: .0055, risk: 'safe', riskTxt: '안정', pop: .7,
      desc: '흔들림 없이 리시브를 세터 머리 위로 올립니다', win: '정면 리시브가 세터 머리 위로 정확히 올라갔습니다!', fail: '리시브가 네트 쪽으로 흔들려 공격이 무너졌습니다.' },
    { id: 'dig', name: '크로스 강타 몸 날려 디그', stat: 'receive', base: .50, slope: .0064, risk: 'mid', riskTxt: '승부수', pop: 1.2,
      desc: '코트를 가로질러 몸을 던져 받아냅니다', win: '몸을 던진 디그가 살아나며 역습으로 이어집니다!', fail: '디그가 손끝을 벗어나 코트에 떨어졌습니다.' },
    { id: 'cover', name: '연타 페인트 예측 · 2단 커버', stat: 'mental', base: .46, slope: .0068, risk: 'mid', riskTxt: '변칙', pop: 1.0,
      desc: '상대 페인트를 읽고 2단 커버로 받아냅니다', win: '예측한 자리로 2단 커버가 붙어 랠리를 살렸습니다!', fail: '상대가 각도를 바꿔 커버가 비었습니다.' },
    { id: 'backline', name: '후위 라인 수비 · 어택 커버', stat: 'receive', base: .56, slope: .0058, risk: 'safe', riskTxt: '안정', pop: .8,
      desc: '후위 라인을 지키며 어택 커버까지 소화합니다', win: '후위 라인 수비가 완벽했습니다. 어택 커버까지 이어집니다!', fail: '후위 라인이 뚫리며 상대 공격이 꽂혔습니다.' }
  ]
};

/* --------------------------------- state ---------------------------------- */
const SAVE_KEY = 'vb:save:1';
let G = null;
let M = null;
let UI = { screen: 'hub', busy: false, createStep: 1 };
let DRAFT_CHAR = { name: '', pos: 'OH', hand: 'R', gender: 'M', nationality: 'KR', school: HS_TEAMS[0].short, number: 7 };
const RALLY_MS = 84;

/* ---------------------- 등번호(유니폼 번호) · 1~99 ----------------------- */
const NUM_MIN = 1, NUM_MAX = 99;
/* 모바일에서 자주 쓰는 번호 프리셋 — 탭 한 번으로 고를 수 있게 */
const NUM_PRESETS = [1, 3, 4, 5, 7, 8, 9, 10, 11, 12, 17, 23];
/* 예전 세이브에 번호가 없으면 포지션별 기본 등번호를 채운다 */
const POS_DEFAULT_NO = { OH: 7, OP: 11, MB: 4, S: 3, L: 8 };

function normNumber(v) {
  if (v == null || v === '') return null;
  const n = Math.round(Number(v));
  if (!isFinite(n) || n < NUM_MIN || n > NUM_MAX) return null;
  return n;
}
function posDefaultNo(pos) { return POS_DEFAULT_NO[pos] || 10; }
/* 화면에 쓸 등번호 — 저장값 → 예전 필드(jersey) → 포지션 기본값 순으로 채운다 */
/* 라벨 옆에 쓰는 나이 — 영문은 숫자만 */
function ageText(n) { return isEN() ? String(n) : '만 ' + n + '세'; }
function jerseyNo() {
  if (!G) return 10;
  const n = normNumber(G.number);
  if (n != null) return n;
  const old = normNumber(G.jersey);
  return old != null ? old : posDefaultNo(G.pos);
}

/* ---------------------- 영구 결번 (retired jersey) ------------------------------
   한 구단에서 오래 뛰며 우승·수상을 쌓은 선수가 은퇴하면, 그 구단은 등번호를 영구 결번으로
   지정한다. 결번 기록은 이 기기의 localStorage(vball_retired_numbers)에 구단별로 남겨서,
   다음 커리어에서 그 구단에 입단하면 같은 번호를 피해 배정한다. */
const RETNO_KEY = 'vball_retired_numbers';

function retnoAll() {
  try {
    const v = JSON.parse(localStorage.getItem(RETNO_KEY) || '{}');
    return v && typeof v === 'object' ? v : {};
  } catch (e) { return {}; }
}
function retnoSetAll(v) {
  try { localStorage.setItem(RETNO_KEY, JSON.stringify(v || {})); } catch (e) {}
}
function clubKey(name) { return normTeamLabel(name || ''); }

/* 한 구단의 영구 결번 목록 — 기기 저장분 + 지금 세이브의 결번 기록 */
function retiredNumbersOf(club) {
  const k = clubKey(club);
  if (!k) return [];
  const all = retnoAll();
  const out = Array.isArray(all[k]) ? all[k].slice() : [];
  const mine = (G && Array.isArray(G.retiredJerseys) ? G.retiredJerseys : []).filter(r => clubKey(r.club) === k);
  mine.forEach(r => { if (!out.some(x => Number(x.no) === Number(r.no))) out.push(r); });
  return out;
}
function retiredNoRegister(club, entry) {
  const k = clubKey(club);
  if (!k || !entry || !entry.no) return;
  const all = retnoAll();
  const arr = Array.isArray(all[k]) ? all[k] : [];
  if (!arr.some(x => Number(x.no) === Number(entry.no))) {
    arr.push({ no: Number(entry.no), name: entry.name || '', year: entry.year || (G ? seasonYear() : ''), key: entry.key || '' });
  }
  all[k] = arr.slice(-30);
  retnoSetAll(all);
}

/* 결번을 피한 번호 — 포지션 기본 번호에서 시작해 1~99를 돌며 빈 번호를 찾는다 */
function freeJerseyNumber(club, pos) {
  const used = retiredNumbersOf(club).map(r => Number(r.no));
  const start = posDefaultNo(pos);
  for (let i = 0; i < 99; i++) {
    const cand = ((start - 1 + i) % 99) + 1;
    if (used.indexOf(cand) < 0) return cand;
  }
  return posDefaultNo(pos);
}

/* 그 구단에서 받은 MVP·베스트7 수상 횟수 */
function clubHonorCount(club, p) {
  const self = p || G;
  const k = clubKey(club);
  if (!k) return 0;
  return ((self && self.career && self.career.awards) || []).filter(a =>
    a && a.team && clubKey(a.team) === k && (a.name === 'MVP' || a.name === '베스트7')).length;
}

/* 은퇴 판정 — 구단 프랜차이즈 레전드급만 영구 결번을 받는다.
   ① 한 구단 8시즌 이상 + 그 구단 리그 우승 3회 이상 + 그 구단 MVP·베스트7 3회 이상
   ② 한 구단 10시즌 이상 + 커리어 최고 OVR 90 이상 + (리그 우승 2회 이상 또는 그 구단 MVP·베스트7 4회 이상)
   여러 구단이 조건을 넘기면 기여도(시즌 수·우승) 순으로 최대 2곳.
   p 를 넘기면 그 세이브 객체로 판정한다(불러오기 마이그레이션용). */
function legacyClubs(p) {
  const self = p || G;
  if (!self) return [];
  const peak = Math.round(Math.max(((self.career && self.career.peak) || 0), p ? 0 : overall()));
  const seasonsMap = self.clubSeasons || {};
  const titlesMap = self.clubTitles || {};
  const names = self.clubNames || {};
  const no = normNumber(self.number) || normNumber(self.jersey) || posDefaultNo(self.pos);
  const year = (self.stage === 'pro' || self.stage === 'retired') ? ((self.proStartYear || 2030) + Math.max(0, (self.proYear || 1) - 1)) : 0;
  const out = [];
  Object.keys(seasonsMap).forEach(k => {
    const seasons = seasonsMap[k] || 0;
    if (!seasons) return;
    const titles = titlesMap[k] || 0;
    const club = names[k] || k;
    const honors = clubHonorCount(club, self);
    const legend = (seasons >= 8 && titles >= 3 && honors >= 3) ||
      (seasons >= 10 && peak >= 90 && (titles >= 2 || honors >= 4));
    if (!legend) return;
    out.push({ club: club, key: k, no: no, seasons: seasons, titles: titles, honors: honors, peak: peak, year: year, name: (self.name) || '' });
  });
  out.sort((a, b) => (b.seasons - a.seasons) || (b.titles - a.titles) || (b.honors - a.honors));
  return out.slice(0, 2);
}

function grantRetiredJerseys() {
  if (!G) return [];
  const list = legacyClubs();
  if (!list.length) return [];
  G.retiredJerseys = list;
  list.forEach(r => retiredNoRegister(r.club, r));
  return list;
}

/* 구단이 바뀌었을 때 등번호가 그 구단의 영구 결번과 겹치면 자동으로 다른 번호를 준다 */
function guardRetiredNumber() {
  if (!G || G.stage !== 'pro' || !G.team || !G.team.name) return;
  const club = G.team.name;
  const list = retiredNumbersOf(club);
  if (!list.length) return;
  const cur = jerseyNo();
  const hit = list.filter(r => Number(r.no) === cur)[0];
  if (!hit) return;
  const next = freeJerseyNumber(club, G.pos);
  if (!next || next === cur) return;
  G.number = next; G.jersey = next;
  save();
  setTimeout(() => toast('🎖️ ' + club + ' No.' + cur + '은 ' + (hit.name || '레전드') + '의 영구 결번입니다 · No.' + next + '(으)로 배정했습니다'), 80);
}

/* 등번호 변경 시트 — 그 구단의 영구 결번 번호는 선택할 수 없다 */
function openJerseySheet() {
  if (!G || UI.busy) return;
  const club = (G.stage === 'pro' && G.team) ? G.team.name : '';
  const retired = club ? retiredNumbersOf(club) : [];
  const cur = jerseyNo();
  const el = document.createElement('div');
  el.className = 'sheet-wrap';
  el.innerHTML = '<div class="sheet"><div class="grab"></div>' +
    '<div class="sh-title">등번호 변경</div>' +
    '<div class="sh-sub">' + (club ? esc(club) + ' 유니폼 번호 · 1~99' : '유니폼 번호 · 1~99') + '</div>' +
    '<div class="sh-body">' +
    '<div class="numrow"><div class="numbox"><span class="nhash">#</span>' +
    '<input class="numinput" id="jno" type="text" inputmode="numeric" autocomplete="off" maxlength="2" value="' + cur + '" aria-label="등번호 1에서 99"></div>' +
    '<button class="numrand" id="jnorand" type="button">🎲 랜덤</button></div>' +
    '<div class="numchips">' + NUM_PRESETS.map(n => {
      const rj = retired.filter(r => Number(r.no) === n)[0];
      return '<button class="numchip' + (cur === n ? ' on' : '') + '" data-jnum="' + n + '" type="button"' +
        (rj ? ' disabled title="영구 결번"' : '') + ' style="' + (rj ? 'opacity:.45;text-decoration:line-through;' : '') + '">' + n + '</button>';
    }).join('') + '</div>' +
    (retired.length
      ? '<div class="hint" style="margin-top:12px;line-height:1.7">🎖️ <b>영구 결번</b> — 선택할 수 없습니다<br>' +
        retired.map(r => '<b>No.' + r.no + '</b> ' + esc(r.name || '레전드') + ' <span style="opacity:.7">(' + esc(r.club || club) + ')</span>').join('<br>') + '</div>'
      : '<div class="hint" style="margin-top:12px">' + (club ? '이 구단에 등록된 영구 결번은 아직 없습니다.' : '프로 구단에 입단하면 영구 결번 번호가 표시됩니다.') + '</div>') +
    '</div>' +
    '<button class="btn primary" id="jnosave" type="button">이 번호로 변경</button>' +
    '<button class="btn ghost" id="jnocancel" type="button">취소</button></div>';
  document.body.appendChild(el);
  requestAnimationFrame(() => el.classList.add('in'));
  const close = () => { el.classList.remove('in'); setTimeout(() => el.remove(), 180); };
  const input = el.querySelector('#jno');
  el.querySelector('#jnocancel').onclick = close;
  el.querySelector('#jnorand').onclick = () => { input.value = String(freeJerseyNumber(club, G.pos)); };
  el.querySelectorAll('[data-jnum]').forEach(b => {
    if (b.disabled) return;
    b.onclick = () => { input.value = b.dataset.jnum; };
  });
  const commit = () => {
    const n = normNumber(input.value);
    if (n == null) { toast('등번호를 1~99 사이로 입력해 주세요'); input.focus(); return; }
    const rj = retired.filter(r => Number(r.no) === n)[0];
    if (rj) { toast('🎖️ No.' + n + '은 ' + (rj.name || '레전드') + '의 영구 결번입니다 · 다른 번호를 선택하세요'); return; }
    const prev = jerseyNo();
    G.number = n; G.jersey = n;
    save();
    close();
    render();
    toast(prev === n ? '등번호 No.' + n + ' 유지' : '등번호를 No.' + n + '(으)로 변경했습니다');
  };
  el.querySelector('#jnosave').onclick = commit;
  if (input) input.addEventListener('keydown', e => { if (e.key === 'Enter') commit(); });
}

/* 부상 결장 — 이번 경기는 이미 결장으로 묶여 있는가.
   회복·휴식으로 컨디션이 올라가도 이번 경기에는 뛸 수 없고, 다음 경기부터 출전한다. */
function sitOutNow() {
  return !!(G && ((G.injuryOut || 0) > 0 || G.sitGame));
}

function normTeamLabel(n) {
  if (!n) return '';
  return String(n).replace(/\s*배구부$/, '').trim();
}

function collectTeamHistory(g) {
  const out = [];
  const pushTeam = n => {
    if (!n) return;
    const s = String(n).trim();
    if (!s) return;
    const prev = out.length ? out[out.length - 1] : '';
    if (prev && normTeamLabel(prev) === normTeamLabel(s)) {
      if (s.length > prev.length) out[out.length - 1] = s;
      return;
    }
    out.push(s);
  };
  if (g && Array.isArray(g.teamHistory) && g.teamHistory.length) {
    g.teamHistory.forEach(pushTeam);
  } else if (g) {
    pushTeam(g.hsSchool);
    pushTeam(g.collegeName);
    if (g.draft && g.draft.team) pushTeam(typeof g.draft.team === 'string' ? g.draft.team : (g.draft.team.name || g.draft.team.short));
    if (g.sangmuPrev && g.sangmuPrev.name) pushTeam(g.sangmuPrev.name);
    if (g.military === 'served' || g.military === 'sangmu') pushTeam('국군체육부대(상무)');
  }
  if (g && g.team && g.team.name) pushTeam(g.team.name);
  return out;
}

function save() {
  if (G && G.team && G.team.name) {
    if (!Array.isArray(G.teamHistory) || !G.teamHistory.length) {
      G.teamHistory = collectTeamHistory(G);
    } else {
      const prev = G.teamHistory[G.teamHistory.length - 1];
      if (normTeamLabel(prev) !== normTeamLabel(G.team.name)) {
        G.teamHistory.push(G.team.name);
      }
    }
  }
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(G)); } catch (e) { /* ignore */ }
}
function load() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const g = JSON.parse(raw);
    if (!g || !g.v || !g.pos) return null;
    // 성별 없는 예전 세이브는 남자부로 이어진다
    if (g.gender !== 'F' && g.gender !== 'M') g.gender = 'M';
    // 국적 필드가 없는 예전 세이브는 대한민국으로 이어진다
    if (!g.nationality || !NATIONS[g.nationality]) g.nationality = 'KR';
    // 등번호가 없는 예전 세이브 — 기존 무작위 번호(jersey) → 포지션 기본값 순으로 채운다
    const savedNo = normNumber(g.number) || normNumber(g.jersey) || posDefaultNo(g.pos);
    if (g.number !== savedNo || g.jersey !== savedNo) { g.number = savedNo; g.jersey = savedNo; }
    // 부상 결장으로 묶여 있으면 이번 경기도 결장으로 본다
    if (g.sitGame == null) g.sitGame = (g.injuryOut || 0) > 0;
    if (!Array.isArray(g.owned)) g.owned = [];
    // older saves: replace the old fictional school with a real one, fill new fields
    if (g.colYear == null) g.colYear = 0;
    if (g.proStartYear == null) g.proStartYear = 0;
    if (g.stage === 'hs' && g.team && (g.team.name === '청람고 배구부' || !hsPool(g.gender, g.nationality).some(t => t.short === g.team.short))) {
      const t = pick(hsPool(g.gender, g.nationality));
      g.team = hsTeamByShort(t.short, g.gender, g.nationality);
      g.hsSchool = t.short;
    }
    if (!g.hsSchool) g.hsSchool = (g.team && g.team.short) || hsPool(g.gender, g.nationality)[0].short;
    // 시즌 구조(정규리그 자동 진행 + 포스트시즌) 마이그레이션
    if (!g.season || typeof g.season !== 'object') g.season = { m: 0, w: 0, pts: 0, titles: 0 };
    const S = g.season;
    if (S.m == null) S.m = 0;
    if (S.w == null) S.w = 0;
    if (S.pts == null) S.pts = 0;
    if (S.titles == null) S.titles = 0;
    if (!S.prep) S.prep = { train: 0, rest: 0, media: 0 };
    if (S.prep.train == null) S.prep.train = 0;
    if (S.prep.rest == null) S.prep.rest = 0;
    if (S.prep.media == null) S.prep.media = 0;
    if (S.lg === undefined) S.lg = null;
    if (S.po === undefined) S.po = null;
    if (g.turn == null || g.turn < 0) g.turn = 0;
    if (g.turn > 1) g.turn = 0;
    // 정규리그를 치르지 않은 예전 세이브는 포스트시즌 단계로 들어갈 수 없으므로 정규리그부터
    if (g.turn === 1 && !S.lg) g.turn = 0;
    if (!g.clutchStat) g.clutchStat = { n: 0, w: 0 };
    if (!g.career) g.career = { m: 0, w: 0, l: 0, pts: 0, awards: [], peak: 0 };
    if (!g.career.awards) g.career.awards = [];
    // 리베로 기록(리시브·디그) 누적 필드
    ['rcv', 'rcvOk', 'rcvErr', 'dig', 'digTry'].forEach(k => { if (g.career[k] == null) g.career[k] = 0; });
    ['rcv', 'rcvOk', 'rcvErr', 'dig', 'digTry'].forEach(k => { if (g.season[k] == null) g.season[k] = 0; });
    ['setTry', 'setOk'].forEach(k => { if (g.career[k] == null) g.career[k] = 0; });
    ['setTry', 'setOk'].forEach(k => { if (g.season[k] == null) g.season[k] = 0; });
    let migrated = false;
    // v1 세이브: 34세/10년 고정 은퇴가 걸려 있던 진행을 새 규칙(만 45세 상한)으로 이어서 뛴다
    if ((g.v || 1) < 2) {
      if (g.pending) g.pending = g.pending.filter(p => p.type !== 'retire');
      g.v = 2;
      migrated = true;
    }
    if (g.retireNote == null) g.retireNote = '';
    // 구단별 시즌·우승 집계와 영구 결번 기록 (예전 세이브는 빈 값으로 시작)
    if (!g.clubSeasons || typeof g.clubSeasons !== 'object') g.clubSeasons = {};
    if (!g.clubTitles || typeof g.clubTitles !== 'object') g.clubTitles = {};
    if (!g.clubNames || typeof g.clubNames !== 'object') g.clubNames = {};
    if (!Array.isArray(g.retiredJerseys)) g.retiredJerseys = [];
    // 계약 기간 필드가 없는 예전 세이브: 프로면 남은 계약을 새로 잡아 준다
    if (g.contractYears == null) g.contractYears = g.stage === 'pro' ? rnd(1, 3) : 0;
    // 병역 상태가 없는 예전 세이브: 여자부·외국 국적은 해당 없음, 29세 이상 남자는 군필로 본다
    if (g.military == null) g.military = (g.gender === 'F' || g.nationality !== 'KR') ? 'na' : (g.age >= 29 ? 'served' : 'unserved');
    if (g.nationality !== 'KR' && g.military !== 'na') g.military = 'na';
    if (g.militaryLeft == null) g.militaryLeft = 0;
    if (g.sangmuPrev === undefined) g.sangmuPrev = null;
    if (g.nextFA == null) g.nextFA = g.stage === 'pro' ? Math.max(g.colYear ? 6 : 7, (g.proYear || 1) + 1) : 0;
    if (g.lastPerf == null) g.lastPerf = 0;
    // 국가대표 국제대회 기록·진행 상태
    if (!Array.isArray(g.pending)) g.pending = [];
    if (!g.intlCareer || typeof g.intlCareer !== 'object') g.intlCareer = { games: g.nationalGames || 0, medals: {}, comps: [] };
    if (!g.intlCareer.medals) g.intlCareer.medals = {};
    if (!g.intlCareer.comps) g.intlCareer.comps = [];
    if (g.intlCareer.games == null) g.intlCareer.games = g.nationalGames || 0;
    if (g.intlTour === undefined) g.intlTour = null;
    if (!g.intlQueue) g.intlQueue = [];
    if (g.intlYear == null) g.intlYear = 0;
    // 대회 도중 앱을 닫은 세이브 — 이어서 치를 수 있게 안내 이벤트를 맨 앞에 둔다
    if (g.intlTour && g.stage === 'pro' && !g.pending.some(p => p.type === 'intlResume' || p.type === 'intlResult')) {
      g.pending.unshift({ type: 'intlResume' });
    }
    if (g.lastSeason === undefined) g.lastSeason = null;   // 직전 시즌 성적 → 다음 시즌 성장 계수
    if (g.aging === undefined) g.aging = null;
    if (g.kovoYears == null) g.kovoYears = 0;              // V-리그 외국인 연차(연봉 1년차/2년차)
    // older saves: 실업 무대인데 가상 구단이나 V-리그 프로 구단이 들어간 경우 -> 실제 실업팀
    if (g.stage === 'semi') { g.stage = 'pro'; migrated = true; }
    const semiSave = g.stage === 'pro' && g.team &&
      (g.team.league === SEMI_LEAGUE || g.team.name === OLD_SEMI_TEAM || g.team.short === '충무');
    if (semiSave) {
      const real = poolOf('semi', g.gender).find(t => t.name === g.team.name || t.short === g.team.short);
      g.team = semiTeamObj(real || semiTeamFor(g.name, g.gender));
      if (!g.proYear) g.proYear = 1;
      migrated = true;
    }
    // older saves: fictional pro clubs -> real V-리그 clubs
    const OLD_PRO = ['서울 크림슨', '수원 스톰', '인천 하버', '부산 타이드', '대전 볼텍스', '광주 피닉스', '안양 세이버스'];
    if (g.stage === 'pro' && g.team && OLD_PRO.indexOf(g.team.name) >= 0) {
      const t = poolOf('pro', g.gender)[Math.min(OLD_PRO.indexOf(g.team.name), poolOf('pro', g.gender).length - 1)];
      g.team = { name: t.name, short: t.short, rating: t.rating, country: 'KR', leagueKey: 'KR', league: proLeagueName(g.gender) };
      migrated = true;
    }
    // 해외 리그 구단명이 바뀐 세이브(예: 가상 일본 구단 → 실제 SV.리그 구단)는 같은 급의 실제 구단으로 옮긴다
    if (g.team && g.team.leagueKey && LEAGUES[g.team.leagueKey]) {
      const L = LEAGUES[g.team.leagueKey];
      const lp = leagueTeamsOf(L, g.gender);
      if (lp.length && !lp.some(t => t.name === g.team.name)) {
        const oldRating = Number(g.team.rating) || 70;
        const t = lp.slice().sort((a, b) => Math.abs(a.rating - oldRating) - Math.abs(b.rating - oldRating))[0];
        g.team = { name: t.name, short: t.short, rating: t.rating, country: L.country, leagueKey: L.key, league: leagueNameOf(L, g.gender) };
        migrated = true;
      }
    }
    // 구단명 변경: 페퍼저축은행 AI페퍼스 → SOOP 수퍼스
    if (g.team && String(g.team.name || '').indexOf('페퍼') >= 0) {
      const t = poolOf('pro', g.gender).find(x => x.name === 'SOOP 수퍼스') || { name: 'SOOP 수퍼스', short: 'SOOP', rating: 70 };
      g.team = { name: t.name, short: t.short, rating: t.rating, country: 'KR', leagueKey: 'KR', league: proLeagueName(g.gender) };
      migrated = true;
    }
    // 마이그레이션 결과를 바로 저장해 두어 다시 열어도 같은 상태가 유지된다
    /* 구단별 시즌 집계가 없던 예전 세이브 — 지금 구단에서 보낸 프로 시즌 전체로 채워
       이미 오래 뛴 선수도 은퇴할 때 영구 결번 판정을 받을 수 있게 한다 */
    if (g.stage !== 'hs' && g.stage !== 'college' && (g.proYear || 0) > 0 && g.team && g.team.name) {
      if (!Object.keys(g.clubSeasons || {}).length) {
        const k = normTeamLabel(g.team.name);
        if (k) {
          g.clubSeasons[k] = g.proYear;
          g.clubNames[k] = g.team.name;
          if (g.trophy && g.trophy.league && !g.clubTitles[k]) g.clubTitles[k] = g.trophy.league;
          migrated = true;
        }
      }
    }
    /* 이미 은퇴한 세이브 — 영구 결번 기록이 없으면 조건을 따져 한 번 채워 준다 */
    if (g.stage === 'retired' && (!Array.isArray(g.retiredJerseys) || !g.retiredJerseys.length)) {
      const list = legacyClubs(g);
      if (list.length) { g.retiredJerseys = list; list.forEach(r => retiredNoRegister(r.club, r)); migrated = true; }
    }
    if (migrated) { try { localStorage.setItem(SAVE_KEY, JSON.stringify(g)); } catch (e2) { } }
    return g;
  } catch (e) { return null; }
}
function resetGame() {
  try { localStorage.removeItem(SAVE_KEY); } catch (e) { }
  G = null; M = null;
  DRAFT_CHAR = { name: '', pos: 'OH', hand: 'R', gender: (DRAFT_CHAR && DRAFT_CHAR.gender) || 'M', nationality: (DRAFT_CHAR && DRAFT_CHAR.nationality) || 'KR', school: '', number: pick(NUM_PRESETS) };
  DRAFT_CHAR.school = pick(hsPool(DRAFT_CHAR.gender, DRAFT_CHAR.nationality)).short;
  UI.screen = 'create';
  UI.createStep = 1;
  render();
  window.scrollTo(0, 0);
}

const PHYS_RANGES = {
  M: {
    OH: { avg: 191, bmi: [21.5, 23.5] },
    OP: { avg: 195, bmi: [21.8, 24.0] },
    MB: { avg: 199, bmi: [21.0, 23.2] },
    S:  { avg: 186, bmi: [21.0, 23.0] },
    L:  { avg: 176, bmi: [21.0, 23.0] }
  },
  F: {
    OH: { avg: 180, bmi: [20.0, 22.0] },
    OP: { avg: 183, bmi: [20.3, 22.5] },
    MB: { avg: 187, bmi: [19.8, 21.8] },
    S:  { avg: 175, bmi: [19.8, 21.8] },
    L:  { avg: 166, bmi: [19.8, 21.8] }
  }
};
const NAT_H_OFFSET = { KR: 0, JP: -2, BR: 3, TR: 4, IT: 4, US: 4, PL: 5 };

/* 사용자 지정 특별 선수 — '김도연'은 생성될 때만 능력치가 최고치(99)로 시작하고,
   그 뒤로는 다른 선수와 똑같이 성장·노쇠화한다(에이징 커브 적용).
   명예의 전당에서는 최고 오버롤 99·커리어 점수 1위만 보장한다. */
const SPECIAL_MAX_NAME = '김도연';
function isSpecialMaxName(name) { return String(name || '').trim() === SPECIAL_MAX_NAME; }

function rollPhysique(posKey, gender, natCode, isProdigy) {
  const g = gender === 'F' ? 'F' : 'M';
  const cfg = (PHYS_RANGES[g] && PHYS_RANGES[g][posKey]) || PHYS_RANGES[g].OH;
  const off = NAT_H_OFFSET[(natCode || 'KR').toUpperCase()] ?? 2;
  const midH = cfg.avg + off;
  const delta = isProdigy
    ? (posKey === 'L' ? rnd(-3, 2) : rnd(7, 11))
    : Math.round((rnd(-3, 3) + rnd(-2, 2)) / 2);
  const h = midH + delta;
  const bmi = (cfg.bmi[0] + cfg.bmi[1]) / 2 + ((Math.random() + Math.random()) / 2 - 0.5) * (cfg.bmi[1] - cfg.bmi[0]);
  const w = Math.round(bmi * (h / 100) * (h / 100));
  return { height: h, weight: w, midH: midH, midBmi: (cfg.bmi[0] + cfg.bmi[1]) / 2 };
}

function ensurePhysique(g) {
  if (!g) return null;
  if (!g.height || !g.weight) {
    const ph = rollPhysique(g.pos || 'OH', g.gender || 'M', g.nationality || 'KR', false);
    g.height = g.height || ph.height;
    g.weight = g.weight || ph.weight;
  }
  return { height: g.height, weight: g.weight };
}

function physText(g) {
  const obj = g || G;
  if (!obj) return '';
  const ph = ensurePhysique(obj);
  return ph.height + 'cm · ' + ph.weight + 'kg';
}

function newGame(name, posKey, hand, school, gender, number, nationality) {
  const p = POS[posKey];
  const g = gender === 'F' ? 'F' : 'M';
  const nat = natInfo(nationality || 'KR').code;
  const nom = normNumber(number) || posDefaultNo(posKey);
  const isProdigy = Math.random() < 0.05;
  const stats = {};
  for (const k in p.base) {
    const boost = isProdigy ? rnd(5, 9) + (p.keys.indexOf(k) >= 0 ? 2 : 0) : rnd(-3, 3);
    stats[k] = clamp(p.base[k] + boost, 1, GROW_CAP);
  }
  if (hand === 'L') {
    stats.spike = clamp(stats.spike + 2, 1, GROW_CAP);
    stats.serve = clamp(stats.serve + 2, 1, GROW_CAP);
    if (posKey === 'OP') stats.spike = clamp(stats.spike + 2, 1, GROW_CAP);
  } else {
    stats.spike = clamp(stats.spike + 1, 1, GROW_CAP);
    stats.mental = clamp(stats.mental + 1, 1, GROW_CAP);
  }
  const phys = rollPhysique(posKey, g, nat, isProdigy);
  const dh = phys.height - phys.midH;
  if (dh >= 2) {
    const b = dh >= 7 ? 4 : dh >= 4 ? 2 : 1;
    stats.block = clamp(stats.block + b, 1, GROW_CAP);
    stats.spike = clamp(stats.spike + (dh >= 5 ? 2 : 1), 1, GROW_CAP);
    if (!isProdigy) stats.receive = clamp(stats.receive - (dh >= 5 ? 2 : 1), 1, GROW_CAP);
  } else if (dh <= -2) {
    const b = dh <= -4 ? 2 : 1;
    stats.receive = clamp(stats.receive + b, 1, GROW_CAP);
    stats.stamina = clamp(stats.stamina + 1, 1, GROW_CAP);
    if (!isProdigy) stats.block = clamp(stats.block - 1, 1, GROW_CAP);
  }
  const bmi = phys.weight / ((phys.height / 100) * (phys.height / 100));
  const db = bmi - phys.midBmi;
  if (db >= 0.8) {
    stats.spike = clamp(stats.spike + 1, 1, GROW_CAP);
    stats.serve = clamp(stats.serve + 1, 1, GROW_CAP);
    if (!isProdigy) stats.stamina = clamp(stats.stamina - 1, 1, GROW_CAP);
  } else if (db <= -0.8) {
    stats.stamina = clamp(stats.stamina + 1, 1, GROW_CAP);
    stats.receive = clamp(stats.receive + 1, 1, GROW_CAP);
  }
  /* '김도연' — 키·몸무게·손잡이 보정까지 모두 끝난 뒤 능력치를 99로 고정한다 */
  const specialMax = isSpecialMaxName(name);
  if (specialMax) Object.keys(stats).forEach(k => { stats[k] = 99; });
  /* 이 선수가 평생 닿을 수 있는 종합 능력의 천장 — 재능에 따라 다르고 화면에는 드러나지 않는다 */
  const pot = specialMax ? 99 : rollPotential(isProdigy);
  return {
    v: 4, created: Date.now(),
    name: name, pos: posKey, hand: hand, gender: g, nationality: nat, number: nom, jersey: nom, sitGame: false,
    height: phys.height, weight: phys.weight, prodigy: isProdigy || specialMax, pot: pot,
    age: 16, stage: 'hs', yearIndex: 1, colYear: 0, proYear: 0, turn: 0,
    hsSchool: hsTeamByShort(school, g, nat).short, proStartYear: 0,
    stats: stats,
    fatigue: 10, injuryRisk: 3, injuryOut: 0,
    team: hsTeamByShort(school, g, nat),
    teamHistory: [hsTeamByShort(school, g, nat).name],
    salary: 0, assets: 0, maxSalary: 0, popularity: 6, adapt: 100, contractYears: 0,
    kovoYears: 0,
    nextFA: 0, military: (nat === 'KR' && g !== 'F') ? 'unserved' : 'na', militaryLeft: 0, sangmuPrev: null,
    season: { m: 0, w: 0, pts: 0, titles: 0, rcv: 0, rcvOk: 0, rcvErr: 0, dig: 0, digTry: 0, setTry: 0, setOk: 0, prep: { train: 0, rest: 0, media: 0 }, lg: null, po: null },
    career: { m: 0, w: 0, l: 0, pts: 0, rcv: 0, rcvOk: 0, rcvErr: 0, dig: 0, digTry: 0, setTry: 0, setOk: 0, awards: [], peak: 0 },
    trophy: { cup: 0, league: 0, intl: 0 },
    clubSeasons: {}, clubTitles: {}, clubNames: {}, retiredJerseys: [],
    national: false, nationalGames: 0,
    intlCareer: { games: 0, medals: {}, comps: [] }, intlTour: null, intlQueue: [], intlYear: 0,
    draft: null, pending: [], transferYear: 0,
    clutchStat: { n: 0, w: 0 },
    bestSeason: 0,
    retireNote: '', lastPerf: 0, lastSeason: null, aging: null, owned: []
  };
}

/* -------------------------------- derived --------------------------------- */
function overall() {
  const w = POS[G.pos].w;
  let s = 0;
  for (const k in w) s += G.stats[k] * w[k];
  return Math.min(GROW_CAP, s);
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
  if (isEN()) {
    const v = Number(n) || 0;
    const a = Math.abs(v);
    const sign = v < 0 ? '-' : '';
    if (a >= 1e6) {
      const m = a / 1e6;
      return sign + '₩' + (m >= 100 ? Math.round(m) : (Math.round(m * 10) / 10).toFixed(1).replace(/\.0$/, '')) + 'M';
    }
    if (a >= 1e3) return sign + '₩' + Math.round(a / 1e3) + 'K';
    return sign + '₩' + Math.round(a);
  }
  if (n >= 1e8) {
    const v = n / 1e8;
    return (v >= 10 ? v.toFixed(0) : v.toFixed(1).replace(/\.0$/, '')) + '억원';
  }
  if (n >= 1e4) return Math.round(n / 1e4).toLocaleString('ko-KR') + '만원';
  return Math.round(n).toLocaleString('ko-KR') + '원';
}
function stageLabel() {
  const inPost = !!(G.season && G.season.lg);
  if (isEN()) {
    const post = inPost ? 'postseason' : 'regular season';
    if (G.stage === 'hs') return youthName() + ' · ' + (inPost ? hsCupName() : post);
    if (G.stage === 'college') return 'College year ' + G.colYear + ' · ' + post;
    if (G.stage === 'retired') return 'Retired';
    if (isSemi()) return 'Semi-pro year ' + G.proYear + ' · ' + (inPost ? 'championship' : 'league play');
    return 'Pro year ' + G.proYear + ' · ' + post;
  }
  if (G.stage === 'hs') return youthName() + ' · ' + (inPost ? hsCupName() : '정규리그');
  if (G.stage === 'college') return '대학 ' + G.colYear + '년차 · ' + (inPost ? '챔피언전' : '정규리그');
  if (G.stage === 'retired') return '은퇴';
  if (isSemi()) return '실업 ' + G.proYear + '년차 · ' + (inPost ? '챔피언전' : '리그전');
  return '프로 ' + G.proYear + '년차 · ' + (inPost ? '포스트시즌' : '정규리그');
}
/* 방송 바용 짧은 단계 표기 (영문은 폭을 아낀다) */
function stageLabelShort() {
  if (!isEN()) return stageLabel();
  const inPost = !!(G.season && G.season.lg);
  if (G.stage === 'hs') return youthName() + (inPost ? ' · cup' : ' · league');
  if (G.stage === 'college') return 'College ' + G.colYear + (inPost ? ' · cup' : ' · league');
  if (G.stage === 'retired') return 'Retired';
  if (isSemi()) return 'Semi-pro ' + G.proYear + (inPost ? ' · cup' : ' · league');
  return 'Pro ' + G.proYear + (inPost ? ' · postseason' : ' · league');
}
function seasonYear() {
  if (G.stage === 'hs') return 2027 + (G.yearIndex - 1);
  if (G.stage === 'college') return 2029 + G.colYear;
  return (G.proStartYear || 2030) + (G.proYear - 1);
}
function stageName() {
  if (isEN()) {
    if (G.stage === 'hs') return youthName();
    if (G.stage === 'college') return 'College year ' + G.colYear;
    return 'Year ' + G.proYear;
  }
  if (G.stage === 'hs') return youthName();
  if (G.stage === 'college') return '대학 ' + G.colYear + '년차';
  return G.proYear + '년차';
}
/* 고교(한국·일본) 또는 유스(그 외 국적) 무대의 학년 표기 */
function youthName() {
  const n = curNat().code;
  if (isEN()) return (n === 'KR' || n === 'JP') ? 'HS year ' + G.yearIndex : 'Youth year ' + G.yearIndex;
  return (n === 'KR' || n === 'JP') ? '고' + G.yearIndex : '유스 ' + G.yearIndex + '년차';
}
function perfScore() {
  const s = G.season;
  if (!s || !s.m) return 0;
  const wr = s.w / s.m;
  const ov = clamp((overall() - 45) / 45, 0, 1);
  let pt;
  if (G.pos === 'L') {
    /* 리베로: 득점이 없으므로 리시브 효율·디그 성공률로 경기 기여도를 잡는다 */
    const sl = seasonLibero();
    pt = clamp(0.34 + (sl.eff - 40) / 90 + (sl.digPct - 55) / 220, 0, 1);
  } else if (G.pos === 'S') {
    /* 세터: 토스 성공률과 득점을 함께 본다 */
    const ss = seasonSetter();
    pt = clamp(0.30 + (ss.setPct - 42) / 90 + s.pts / (s.m * 120), 0, 1);
  } else {
    pt = clamp(s.pts / (s.m * 11), 0, 1);
  }
  return clamp(wr * 0.44 + ov * 0.44 + pt * 0.12, 0, 1);
}
function perfGrade(p) {
  const v = clamp(p == null ? 0 : p, 0, 1);
  return v >= 0.7 ? '최정상급' : v >= 0.55 ? '준수' : v >= 0.4 ? '무난' : v >= 0.25 ? '아쉬움' : '부진';
}
function winRate() {
  const c = G.career;
  if (!c.m) return 0;
  return c.w / c.m;
}
/* 리시브 효율 = (정확 − 범실) / 시도 */
function effPct(ok, err, att) { return att ? Math.round(((ok - err) / att) * 1000) / 10 : 0; }
function pctOf(a, b) { return b ? Math.round((a / b) * 1000) / 10 : 0; }
function seasonLibero() {
  const s = G.season || {};
  return {
    rcv: s.rcv || 0, rcvOk: s.rcvOk || 0,
    eff: effPct(s.rcvOk || 0, s.rcvErr || 0, s.rcv || 0),
    dig: s.dig || 0, digPct: pctOf(s.dig || 0, s.digTry || 0)
  };
}
function seasonSetter() {
  const s = G.season || {};
  return { setTry: s.setTry || 0, setOk: s.setOk || 0, setPct: pctOf(s.setOk || 0, s.setTry || 0) };
}
function careerLibero() {
  const c = G.career || {};
  return {
    rcv: c.rcv || 0, rcvOk: c.rcvOk || 0,
    eff: effPct(c.rcvOk || 0, c.rcvErr || 0, c.rcv || 0),
    dig: c.dig || 0, digPct: pctOf(c.dig || 0, c.digTry || 0)
  };
}
/* 득점 대신 리시브·디그로 환산한 커리어 공헌도 (수상·인기·등급 계산용) */
function careerEquivPts() {
  if (G.pos !== 'L') return G.career.pts || 0;
  return Math.round((G.career.dig || 0) * 0.5 + (G.career.rcvOk || 0) * 0.35);
}

/* ------------------------------ save helpers ------------------------------ */
function pushPending(ev) { G.pending.push(ev); }

function advanceCalendar() {
  G.turn++;
  const maxTurn = 2;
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
  /* 턴이 넘어가면 이번 턴 경기는 이미 지나갔다 — 결장 표시를 결장 턴 수에 맞춘다 */
  G.sitGame = (G.injuryOut || 0) > 0;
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
    /* V-리그에서 한 시즌을 마치면 외국인 선수 연차가 쌓인다 — 다음 계약은 2년차 연봉 상한 */
    if (G.team && G.team.leagueKey === 'KR' && curNat().code !== 'KR') G.kovoYears = (G.kovoYears || 0) + 1;
  }

  const awards = [];
  const isCollege = G.stage === 'college';
  if ((isPro || isCollege) && s.m > 0) {
    const mvpName = isCollege ? (curNat().code === 'KR' ? 'U-리그 MVP' : '대학 MVP') : 'MVP';
    const b7Name = isCollege ? (curNat().code === 'KR' ? 'U-리그 베스트7' : '대학 베스트7') : '베스트7';
    if (perf >= 0.72 && Math.random() < 0.62) awards.push(mvpName);
    if (perf >= 0.56 && Math.random() < 0.6 && awards.indexOf(mvpName) < 0) awards.push(b7Name);
    if (isPro && G.proYear === 1 && perf >= 0.44) awards.push('신인상');
    if (s.w >= 5 && G.season.titles > 0 && awards.indexOf(mvpName) < 0 && awards.indexOf(b7Name) < 0 && Math.random() < 0.5) awards.push(b7Name);
  }
  awards.forEach(a => addAward(a));
  if (isPro) setTimeout(() => hofSyncPlayer(true), 50);

  const popGain = Math.round(clamp(perf * 11 + s.w * 0.8, 0, 15));
  if (popGain > 0) G.popularity = clamp(G.popularity + popGain, 0, 100);

  const bestNow = perf;
  if (bestNow > (G.bestSeason || 0)) G.bestSeason = bestNow;
  const ovBefore = Math.round(overall());
  if (ovBefore > G.career.peak) G.career.peak = ovBefore;
  G.lastPerf = perf;
  // 33세 이후 에이징 커브 — 신체 능력은 빠르게, 수비·토스/멘탈은 완만하게
  const aging = isPro ? applyAging(G.age) : null;
  const ovAfter = Math.round(overall());

  const lg = G.season.lg, po = G.season.po;
  const poTxt = !po || !po.rounds || !po.rounds.length ? '진출 실패'
    : po.champion ? '우승'
      : po.eliminated ? '탈락'
        : '진행 중';
  // 다음 시즌 훈련·성장이 이번 시즌 성적을 그대로 이어받도록 남긴다
  G.lastSeason = {
    year: seasonYear(), perf: perf,
    rank: lg ? lg.rank : 0, teams: lg ? lg.rows.length : 0, poTxt: poTxt
  };
  const summary = {
    year: seasonYear(),
    age: G.age,
    aging: aging,
    agingText: aging ? agingText(aging) : '',
    ovBefore: ovBefore,
    ovAfter: ovAfter,
    stage: G.stage,
    yearIndex: G.yearIndex,
    colYear: G.colYear,
    proYear: G.proYear,
    m: s.m, w: s.w, pts: s.pts,
    isL: G.pos === 'L',
    isS: G.pos === 'S',
    setPct: lg ? (lg.setPct || 0) : 0,
    setOk: lg && lg.rec ? (lg.rec.setOk || 0) : 0,
    recvEff: lg ? (lg.recvEff || 0) : 0,
    rcvOk: lg && lg.rec ? (lg.rec.rcvOk || 0) : 0,
    digs: lg && lg.rec ? (lg.rec.dig || 0) : 0,
    digPct: lg ? (lg.digPct || 0) : 0,
    perf: Math.round(perf * 100),
    awards: awards,
    popGain: popGain,
    earned: earned,
    oldSalary: oldSalary,
    newSalary: 0,
    isPro: isPro,
    lgName: lg ? lg.name : '',
    lgRank: lg ? lg.rank : 0,
    lgTeams: lg ? lg.rows.length : 0,
    lgW: lg ? lg.my.w : 0,
    lgL: lg ? lg.my.l : 0,
    lgPts: lg ? lg.my.pts : 0,
    atkPct: lg ? lg.atkPct : 0,
    growth: G.season.growLog || [],
    growForm: G.season.growForm || null,
    poTxt: poTxt
  };

  G.season = { m: 0, w: 0, pts: 0, titles: 0, rcv: 0, rcvOk: 0, rcvErr: 0, dig: 0, digTry: 0, setTry: 0, setOk: 0, prep: { train: 0, rest: 0, media: 0 }, lg: null, po: null }; G.turn = 0;
  pushPending({ type: 'season', data: summary });

  if (G.stage === 'hs') {
    if (G.yearIndex >= 3) {
      if (curNat().code === 'KR' || curNat().code === 'JP') pushPending({ type: 'route' });
      else pushPending({ type: 'entry', data: { offers: entryOffers() } });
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
    countClubSeason();
    const rr = retireReason();
    const rel = !rr ? releaseReason(perf) : null;
    if (rr) {
      pushPending({ type: 'retireOffer', data: rr });
    } else if (rel) {
      G.proYear++;
      G.age++;
      G.contractYears = 0;
      pushPending({ type: 'release', data: rel });
    } else {
      G.proYear++;
      G.age++;
      contractUpdate(perf, summary);
      G.contractYears = Math.max(0, (G.contractYears || 0) - 1);

      // 병역 — 대한민국 남자 선수만 해당. 외국 국적은 병역 이벤트가 없다.
      if (curNat().code !== 'KR') {
        G.military = 'na';
      } else if (G.military === 'sangmu') {
        G.militaryLeft = Math.max(0, (G.militaryLeft || 0) - 1);
        if (G.militaryLeft <= 0) {
          G.military = 'served';
          G.nextFA = (G.nextFA || 0) + 2;          // 복무 2시즌은 FA 산입에서 제외
          if (G.sangmuPrev) { G.team = G.sangmuPrev; G.sangmuPrev = null; G.cur = 'KRW'; }
          pushPending({ type: 'discharge' });
        }
        return;
      }
      // 병역 — 미필 남자부: 상무 지원 기회, 만 28세는 강제 현역 입대
      if (curNat().code === 'KR' && G.gender !== 'F' && G.military === 'unserved') {
        if (G.age >= 29) pushPending({ type: 'military', data: { mode: 'forced' } });
        else if (!isOverseas() && !isSemi() && [23, 26, 28].indexOf(G.age) >= 0) pushPending({ type: 'military', data: { mode: 'choice' } });
      }
      const milPending = G.pending.some(p => p.type === 'military');

      // KOVO FA — 첫 FA는 고졸 6시즌 / 대졸 5시즌, 이후(또는 해외·외국인)는 계약 기간(contractYears)이 만료되면 즉시 FA 시장 진입
      const firstFADone = G.proYear >= (G.colYear ? 6 : 7) || isOverseas();
      if (!milPending && !isSemi() && (G.proYear >= (G.nextFA || 7) || (G.contractYears <= 0 && (firstFADone || (curNat().code !== 'KR' && G.team.leagueKey === 'KR'))))) {
        summary.fa = true;
        pushPending({ type: 'fa', data: faOffers() });
      } else if (!milPending) {
        maybeCallup(perf, summary);
        if (G.contractYears > 1) { maybeTransfer(perf); maybeTradeOffer(perf); }
      }
      // 국가대표 소집은 FA·트레이드와 별개로 매 시즌 열린다
      if (!milPending) maybeNational();
    }
  }
}

/* ------------------------------ aging & retirement ------------------------ */
const AGING_START = 33;
const AGE_CAP = 45;
const AGING_PHYS = ['spike', 'block', 'stamina', 'serve'];
const AGING_TECH = ['receive', 'mental'];

/* 나이에 따른 하락 계수: 33~35 완만, 36~37 뚜렷, 38~41 급격한 노쇠화, 42~45 더 급격 */
function agingFactor(age) {
  if (age < AGING_START) return 0;
  if (age <= 35) return 2.2;
  if (age <= 37) return 3.2;
  if (age <= 41) return 4.8;
  return 6.5;
}

/* 만 38세 시즌을 마치면(39세 진입부터) 매 시즌 종합 능력치가 5 내외로 떨어진다.
   주요 스탯이 한 시즌에 4~7씩 빠지므로 전성기 기량을 유지하기 어렵다. */
const DECLINE_AGE = 38;

/* 시즌 결산 시 호출 — 신체 스탯은 크게, 수비·토스/멘탈은 완만하게 하락 */
function applyAging(age) {
  const f = agingFactor(age);
  if (!f) return null;
  const decline = age >= DECLINE_AGE;                 // 급격한 노쇠화 구간
  const physLo = age >= 42 ? 5 : 4;
  const physHi = age >= 42 ? 8 : 7;
  const deltas = {};
  AGING_PHYS.forEach(k => {
    const w = k === 'serve' ? 0.75 : k === 'spike' ? 0.95 : 1;
    let d = Math.round(f * w * (0.7 + Math.random() * 0.65));
    if (d < 1) d = 1;
    if (decline) d = Math.max(d, Math.max(2, Math.round(rnd(physLo, physHi) * w)));
    deltas[k] = -d;
  });
  AGING_TECH.forEach(k => {
    let d = Math.round(f * 0.65 * (0.6 + Math.random() * 0.7));
    if (decline) d = Math.max(d, rnd(3, 6));
    else if (d < 1) d = 1;
    if (d > 0) deltas[k] = -d;
  });
  Object.keys(deltas).forEach(k => {
    G.stats[k] = clamp(G.stats[k] + deltas[k], 15, GROW_CAP);
  });
  G.aging = { age: age, deltas: deltas, factor: f, decline: decline, year: seasonYear() };
  return G.aging;
}

function agingText(a) {
  if (!a || !a.deltas) return '';
  const parts = [];
  AGING_PHYS.concat(AGING_TECH).forEach(k => {
    if (a.deltas[k]) parts.push(STATS.find(s => s.k === k).n + ' ' + a.deltas[k]);
  });
  return (a.decline ? '급격한 노쇠화 — ' : '') + parts.join(' · ');
}

/* 나이가 아니라 종합 능력(오버롤) 기준으로 은퇴 권유 여부를 정한다.
   V-리그·실업·해외 모두 stage==='pro'로 같은 흐름을 탄다. */
function retireReason() {
  if (G.stage !== 'pro' || G.proYear < 2 || (G.age || 0) <= 26) return null;
  const ov = overall();
  const peak = Math.max(G.career.peak || 0, ov);
  const drop = Math.round(peak - ov);
  const mk = reason => ({ reason: reason, drop: drop, ov: Math.round(ov), peak: Math.round(peak) });
  if (ov <= 65) return mk('low');
  if (drop >= 14 && ov <= 74) return mk('drop');
  if (ov <= 66 && (G.lastPerf || 0) < 0.32 && G.proYear >= 3) return mk('slump');
  return null;
}

/* 방출(전력 외 통보) — 구단 수준에 크게 못 미치거나 극심한 부진이면 방출된다 */
function releaseReason(perf) {
  if (G.stage !== 'pro' || isSemi() || G.proYear < 2) return null;
  const ov = overall();
  const teamLevel = (G.team && G.team.rating) || 70;
  if (ov + 7 < teamLevel && perf < 0.36) {
    return { reason: 'gap', team: G.team.name, ov: Math.round(ov), teamLevel: Math.round(teamLevel) };
  }
  if (perf < 0.20 && ov < 74) {
    return { reason: 'slump', team: G.team.name, ov: Math.round(ov), teamLevel: Math.round(teamLevel) };
  }
  return null;
}

function veteranSalary(ov, kind) {
  const base = G.salary || 30000000;
  if (kind === 'pro') {
    const s = Math.max(base * 0.72, ov * 1000000 * 0.75);
    return Math.min(120000000, Math.max(24000000, Math.round(s / 1000000) * 1000000));
  }
  if (kind === 'ovs') {
    // 해외 리그는 현지 통화 그대로 — 기존 연봉의 75% 수준
    const s = Math.max(base * 0.75, 250000);
    return Math.round(s / 1000) * 1000;
  }
  const s = Math.min(base * 0.4, 45000000);
  return Math.max(16000000, Math.round(s / 1000000) * 1000000);
}

/* ------------------------------ free agency ------------------------------- */
/* FA 시장 — 계약이 끝난 프로 선수에게 기량·직전 시즌·나이에 따라 여러 구단이 오퍼를 낸다.
   오퍼가 하나도 없으면 실업팀 입단이나 은퇴를 골라야 한다. */
function faSalary(ov, perf, teamRating) {
  const core = (ov - 45) * 1600000 + 20000000;
  const teamBias = 0.82 + (teamRating - 70) * 0.012;
  const perfBias = 0.80 + clamp(perf, 0, 1) * 0.5;
  const clubBias = 0.94 + Math.random() * 0.14;      // 구단별 협상 편차
  const v = Math.max(18000000, core * teamBias * perfBias * clubBias);
  return clamp(Math.round(v / 1000000) * 1000000, 16000000, 160000000);
}
function faYears(age, slot) {
  if (age >= 36) return 1;
  if (age >= 33) return rnd(1, 2);
  return clamp(rnd(2, 4) - (slot >= 3 ? 1 : 0), 1, 4);
}

/* -------------------- KOVO 외국인 선수 제도 (2025-26 기준) ---------------- */
/* V-리그 외국인 선수는 구단이 아무나 영입할 수 없다. KOVO 외국인 트라이아웃과
   드래프트를 거쳐 지명받아야 하고, 연봉 상한과 1년 계약이 정해져 있다.
   직전 시즌 V-리그에서 뛴 선수는 원소속 구단의 우선지명 재계약으로 트라이아웃을 면제받는다. */
const KR_IMPORT_GATE = 72;   // V-리그 외국인 선수 지명 기준
const KR_ASIA_GATE = 66;     // 아시아쿼터 지명 기준
/* [1년차, 2년차 이상] 연봉 상한(USD) */
const KOVO_USD = {
  M: { nonAsia: [400000, 550000], asia: [100000, 120000] },
  F: { nonAsia: [250000, 300000], asia: [120000, 150000] }
};
const KOVO_RATE = 1460;      // 1달러 ≈ 1,460원
function isAsiaQuota(gender) {
  const g = (gender != null ? gender : curGender());
  return curNat().code === 'JP' && g !== 'F';
}
function krImportGate() { return isAsiaQuota() ? KR_ASIA_GATE : KR_IMPORT_GATE; }
function kovoTier() {
  const g = curGender() === 'F' ? 'F' : 'M';
  const asia = isAsiaQuota();
  const tbl = KOVO_USD[g][asia ? 'asia' : 'nonAsia'];
  const year = (G.kovoYears || 0) >= 1 ? 1 : 0;
  const usd = tbl[year];
  return { usd: usd, year: year + 1, asia: asia, krw: Math.round(usd * KOVO_RATE / 1000000) * 1000000 };
}
function kovoTierText() {
  const t = kovoTier();
  return (t.asia ? '아시아쿼터' : '외국인 선수') + ' ' + t.year + '년차 · $' + t.usd.toLocaleString('en-US') + ' · 1년 계약';
}
function kovoTierShort() {
  const t = kovoTier();
  return '$' + t.usd.toLocaleString('en-US') + ' · 1년';
}
/* 원소속 구단이 재계약을 원하는가 — 지난 시즌 V-리그에서 뛴 선수에게 주는 우선지명권 */
function kovoResignWanted(ov, perf) {
  if (ov < krImportGate()) return false;
  if ((G.age || 0) > 37) return false;
  if (clamp(perf, 0, 1) < 0.30) return false;
  const tl = (G.team && G.team.rating) || 72;
  return ov + 3 >= tl;      // 구단 수준에 크게 못 미치면(기량 하락) 재계약하지 않는다
}
function kovoResignOffer() {
  const t = kovoTier();
  return {
    kind: 'koresign', team: G.team, leagueLabel: krForeignLabel() + ' · 원소속 우선지명',
    country: '대한민국', leagueKey: 'KR', cur: 'KRW', salary: t.krw, years: 1,
    tierText: '트라이아웃 면제 · ' + kovoTierText()
  };
}
/* 원소속팀 재계약 확률 — 팀 전력 대비 기량·직전 시즌 성적·나이·구단 사정을 함께 본다.
   팀 전력에 맞고 성적이 무난하면 대부분 재계약하지만, 기량 미달·부진·노장·리빌딩이면 오퍼가 오지 않을 수 있다.
   (KOVO 국내 구단·해외 리그 원소속팀 모두 같은 기준) */
function stayOfferChance(ov, perf, age, team) {
  const rating = (team && team.rating) || 70;
  const gap = ov - rating;          /* 팀 전력 대비 내 기량 */
  let p;
  if (gap >= 5) p = 0.965;
  else if (gap >= 3) p = 0.95;
  else if (gap >= 1) p = 0.93;
  else if (gap > -2) p = 0.90;
  else if (gap > -3) p = 0.87;
  else if (gap > -4) p = 0.83;
  else if (gap > -5) p = 0.72;
  else if (gap > -6) p = 0.60;
  else if (gap > -7) p = 0.47;
  else if (gap > -8) p = 0.36;
  else if (gap > -9) p = 0.26;
  else if (gap > -10) p = 0.18;
  else if (gap > -12) p = 0.10;
  else p = 0.04;
  /* 해외 상위 리그 구단은 기량 미달을 더 엄격하게 본다 */
  if (rating >= 82 && gap < -4) p -= Math.min(0.18, (-gap - 4) * 0.05);
  /* 직전 시즌 개인 성적 */
  const pf = clamp(perf || 0, 0, 1);
  if (pf >= 0.72) p += 0.06;
  else if (pf >= 0.62) p += 0.035;
  else if (pf >= 0.45) p += 0;
  else if (pf >= 0.38) p -= 0.08;
  else if (pf >= 0.30) p -= 0.22;
  else if (pf >= 0.22) p -= 0.45;
  else p -= 0.62;
  /* 나이 — 노장 정리 */
  const a = age || 0;
  if (a <= 27) p += 0.02;
  else if (a >= 39) p -= 0.42;
  else if (a >= 37) p -= 0.28;
  else if (a >= 35) p -= 0.16;
  else if (a >= 32) p -= 0.05;
  /* 유망주 — 어린 선수는 기량이 조금 모자라도 구단이 키워 보려 한다 */
  if (a <= 24 && gap < -1) p += 0.10;
  return clamp(p, 0.01, 0.97);
}
function stayOfferWanted(ov, perf, age, team, rnd) {
  const rand = typeof rnd === 'function' ? rnd : Math.random;
  const rating = (team && team.rating) || 70;
  if (rand() >= stayOfferChance(ov, perf, age, team)) return false;
  /* 구단 리빌딩·포지션 정리 — 무난한 시즌에도 가끔 재계약하지 않는다. 팀 에이스급 활약은 예외 */
  const ace = clamp(perf || 0, 0, 1) >= 0.68 && ov >= rating - 1;
  if (!ace && rand() < 0.07) return false;
  return true;
}
function kovoTryoutEntry() {
  const t = kovoTier();
  return {
    kind: 'tryout', team: { name: 'KOVO 외국인 트라이아웃', short: '트라이아웃', rating: 0 },
    leagueLabel: '대한민국 · ' + krForeignLabel(), country: '대한민국', leagueKey: 'KR', cur: 'KRW',
    salary: t.krw, years: 1, tierText: '지명 시 · ' + kovoTierText()
  };
}
/* V-리그 기준에 못 미치는 선수가 받는 자국·해외 하부리그 오퍼 */
function lowerTierOffers(ov, perf) {
  const first = natLowerKey();
  const order = [];
  if (first && LEAGUES[first]) order.push(first);
  ['ITA2', 'TUR2', 'JPN2', 'POL2', 'BRA', 'USA'].forEach(k => { if (order.indexOf(k) < 0) order.push(k); });
  const out = [];
  const n = ov >= 62 ? 2 : 1;
  order.slice(0, n).forEach(key => {
    const L = LEAGUES[key];
    if (!L) return;
    const teams = leagueTeamsOf(L).slice().sort((a, b) => Math.abs(a.rating - ov) - Math.abs(b.rating - ov));
    const team = teams[0];
    if (!team) return;
    const t = clamp((ov - 50) / 24, 0, 1);
    const raw = L.sal[0] + (L.sal[1] - L.sal[0]) * t;
    out.push({
      kind: 'ovs', team: team, leagueLabel: leagueNameOf(L) + ' · ' + L.country,
      teamObj: { name: team.name, short: team.short, rating: team.rating, country: L.country, leagueKey: L.key, league: leagueNameOf(L) },
      country: L.country, leagueKey: L.key, cur: L.cur,
      salary: Math.round(raw / 10000) * 10000, years: faYears(G.age, 0), adapt: isHomeLeague(L.key) ? 100 : 30, lower: true
    });
  });
  return out;
}

function faOffers() {
  const ov = overall();
  const perf = clamp(G.lastPerf || 0, 0, 1);
  const age = G.age;
  const female = curGender() === 'F';
  const nat = curNat();
  const foreign = nat.code !== 'KR';
  const out = [];

  if (!foreign) {
    /* 국내 V-리그: 기량이 높을수록 여러 구단이 동시에 러브콜 */
    let n = ov >= 88 ? 4 : ov >= 80 ? 3 : ov >= 71 ? 2 : ov >= 62 ? 1 : 0;
    if (perf >= 0.62) n += 1;
    if (perf < 0.32) n -= 1;
    if (age >= 34) n -= 1;
    if (age >= 37) n -= 1;
    const pool = poolOf('pro').filter(t => t.name !== G.team.name && t.short !== G.team.short);
    const ranked = pool.slice().sort((a, b) => Math.abs(a.rating - ov) - Math.abs(b.rating - ov));
    n = clamp(n, 0, Math.min(4, ranked.length));
    for (let i = 0; i < n; i++) {
      const t = ranked[i];
      out.push({
        kind: 'pro', team: t, leagueLabel: proLeagueName(), country: '대한민국', leagueKey: 'KR', cur: 'KRW',
        salary: faSalary(ov, perf, t.rating), years: faYears(age, i)
      });
    }
  } else {
    /* 외국 국적 선수 — V-리그는 KOVO 외국인 트라이아웃·드래프트를 거쳐야 입단한다.
       직전 시즌 V-리그에서 뛴 선수는 원소속 구단의 우선지명 재계약(트라이아웃 면제)이 가능하다. */
    const gate = krImportGate();
    const inKR = G.team.leagueKey === 'KR';
    const canTry = ov >= gate && age <= 36;
    if (inKR && kovoResignWanted(ov, perf)) out.push(kovoResignOffer());
    if (canTry) out.push(kovoTryoutEntry());
    /* V-리그 기준에 못 미치거나 나이·성적이 떨어지면 자국·해외 하부리그 오퍼만 온다 */
    if (!canTry || perf < 0.30 || age >= 34) lowerTierOffers(ov, perf).forEach(o => out.push(o));
  }

  /* 해외: 한·일 포함 소수의 최상위 에이스만 더 높은 리그 오퍼를 받는다 */
  const osLine = foreign ? 78 : (female ? 85 : 86);
  const perfLine = foreign ? 0.55 : 0.62;
  const ageLine = foreign ? 34 : 33;
  if (ov >= osLine && perf >= perfLine && age <= ageLine) {
    let order;
    if (!foreign) {
      /* SV.리그는 85~86+, 유럽 빅리그(이탈리아·튀르키예·폴란드)는 89+ 초특급만 */
      order = ['JPN'];
      if (ov >= 89 && perf >= 0.68) {
        const euro = (female ? ['ITA', 'TUR'] : ['ITA', 'TUR', 'POL']).slice();
        for (let i = euro.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          const tmp = euro[i]; euro[i] = euro[j]; euro[j] = tmp;
        }
        order = euro.concat(order);
      }
    } else {
      order = [];
      if (nat.home && ov >= 78) order.push(nat.home);
      if (ov >= 87 && perf >= 0.62) {
        (female ? ['ITA', 'TUR', 'JPN'] : ['ITA', 'TUR', 'POL', 'JPN']).forEach(k => { if (order.indexOf(k) < 0) order.push(k); });
      } else if (G.team.leagueKey !== 'JPN' && ov >= 80) {
        order.push('JPN');
      }
      order = order.filter(k => k !== G.team.leagueKey);   // 현재 리그는 잔류 카드로
    }
    const cnt = foreign ? (ov >= 89 && perf >= 0.68 ? 2 : 1) : ((ov >= 90 && perf >= 0.72) ? 2 : 1);
    for (let i = 0; i < cnt; i++) {
      const L = LEAGUES[order[i]];
      if (!L) break;
      const lteams = leagueTeamsOf(L);
      const lp = lteams.filter(t => t.name !== G.team.name)
        .sort((a, b) => Math.abs(a.rating - ov) - Math.abs(b.rating - ov));
      const team = lp[0] || lteams[0];
      const t = clamp((ov - 76) / 16, 0, 1);
      const raw = foreign
        ? L.sal[0] * (0.45 + 0.55 * t) + (L.sal[1] - L.sal[0]) * t * 0.9
        : L.sal[0] + (L.sal[1] - L.sal[0]) * t;
      out.push({
        kind: 'ovs', team: team, leagueLabel: leagueNameOf(L) + ' · ' + L.country,
        country: L.country, leagueKey: L.key, cur: L.cur,
        salary: Math.round(raw / 10000) * 10000, years: faYears(age, 0)
      });
    }
  }

  /* 잔류 — 아직 전력감이면 친정팀도 재계약을 제안한다.
     V-리그 외국인 선수는 우선지명 재계약으로만 잔류할 수 있어 별도로 다룬다. */
  const krForeignStay = foreign && G.team.leagueKey === 'KR';
  const stay = (!krForeignStay && stayOfferWanted(ov, perf, age, G.team))
    ? ({
      kind: 'stay', team: G.team, leagueLabel: '친정팀 잔류', country: G.team.country || '대한민국', leagueKey: G.team.leagueKey, cur: G.cur || 'KRW',
      salary: (G.cur && G.cur !== 'KRW')
        ? Math.max(100000, Math.round((G.salary || 300000) * (0.95 + perf * 0.3) / 1000) * 1000)
        : Math.max(16000000, Math.round((G.salary || 20000000) * (0.95 + perf * 0.3) / 1000000) * 1000000),
      years: (foreign && G.team.leagueKey === 'KR') ? 1 : faYears(age, 0)
    })
    : null;

  return { offers: out, stay: stay };
}

function faMoneyText(o) {
  if (o.cur && o.cur !== 'KRW') {
    const L = LEAGUES[o.leagueKey];
    const sym = L ? L.sym : '';
    return sym + (o.salary >= 1e6 ? (o.salary / 1e6).toFixed(1).replace(/\.0$/, '') + 'M' : Math.round(o.salary / 1e3) + 'K');
  }
  return wonText(o.salary);
}

function faHTML(ev) {
  const offers = (ev.data && ev.data.offers) || [];
  const stay = ev.data && ev.data.stay;
  const list = (stay ? [stay] : []).concat(offers);
  const ov = Math.round(overall());
  const foreign = curNat().code !== 'KR';
  /* V-리그 외국인 선수는 우선지명권 경로로 따로 안내하므로 제외 */
  const krForeignStay = foreign && G.team && G.team.leagueKey === 'KR';
  const noStayNote = (!stay && !krForeignStay)
    ? '<div class="agingbox" style="margin-top:14px">' +
      (isEN()
        ? '<b>' + esc(G.team.name) + '</b> did not offer you a new contract in this free agency.'
        : '<b>원소속팀(' + esc(G.team.name) + ')</b>이 이번 FA에서 재계약 오퍼를 제시하지 않았습니다.') +
      '</div>'
    : '';

  const cards = list.map((o, i) => {
    const isStay = o.kind === 'stay';
    const isTry = o.kind === 'tryout';
    const isRe = o.kind === 'koresign';
    const btn = isTry ? '트라이아웃 참가' : isRe ? '우선지명 재계약' : isStay ? '잔류 계약' : '이적 계약';
    return '<div class="offer" style="margin-bottom:12px">' +
      '<div class="oh"><div class="ol"><span class="lg">' + esc(o.leagueKey) + '</span>' + esc(o.leagueLabel) + '</div>' +
      '<div class="ot">' + esc(o.team.name) + '</div></div>' +
      '<div class="ob">' +
      '<div class="orow"><span>' + (isTry ? '계약 예정' : '연봉') + '</span><b style="color:var(--amber)">' + faMoneyText(o) + (o.cur !== 'KRW' && o.cur ? ' <span style="color:var(--muted);font-size:12px">약 ' + wonText(Math.round(o.salary * (LEAGUES[o.leagueKey] ? LEAGUES[o.leagueKey].rate : 1))) + '</span>' : '') + '</b></div>' +
      '<div class="orow"><span>계약 기간</span><b>' + o.years + '년</b></div>' +
      '<div class="orow"><span>' + (isTry ? '지명 방식' : '팀 레이팅') + '</span><b>' + (isTry ? 'KOVO 드래프트' : o.team.rating) + '</b></div>' +
      (o.tierText ? '<div class="rrow wrap"><span class="rk">KOVO 규정</span><span class="rv up">' + esc(o.tierText) + '</span></div>' : '') +
      '</div>' +
      '<div style="padding:0 15px 14px"><button class="btn" data-o="' + i + '">' + btn + '</button></div>' +
      '</div>';
  }).join('');
  const kovoAny = list.some(o => o.kind === 'tryout' || o.kind === 'koresign');

  return '<div class="evscreen">' +
    '<div class="evhead"><div class="evkick">' + seasonYear() + ' FA 시장 · No. ' + jerseyNo() + '</div>' +
    '<h2>' + (isEN() ? 'Free <em>agency</em>' : '자유계약 <em>FA</em>') + '</h2>' +
    '<p>계약이 만료되었습니다. 이적할 구단을 고르거나<br>친정팀과 다시 계약할 수 있습니다.</p></div>' +
    '<div class="kv">' +
    '<div class="k"><div class="kk">종합 능력</div><div class="vv">' + ov + '</div></div>' +
    '<div class="k"><div class="kk">직전 시즌</div><div class="vv" style="font-size:16px">' + perfGrade(G.lastPerf) + '</div></div>' +
    '<div class="k"><div class="kk">나이</div><div class="vv">' + ageText(G.age) + '</div></div>' +
    '<div class="k"><div class="kk">오퍼</div><div class="vv">' + offers.length + '곳</div></div>' +
    '</div>' +
    noStayNote +
    (list.length
      ? '<div style="margin-top:16px">' + cards + '</div>' +
        '<div class="hint" style="margin-top:6px">원하는 구단을 고르면 즉시 계약이 성립합니다.</div>' +
        (kovoAny
          ? '<div class="hint" style="margin-top:10px">V-리그 외국인 선수는 <b>연봉 상한과 1년 계약</b>이 정해져 있고, <b>KOVO 외국인 트라이아웃·드래프트</b>에서 지명받아야 합니다.<br>지난 시즌 V-리그에서 뛴 선수는 원소속 구단의 <b>우선지명 재계약</b>으로 트라이아웃을 면제받습니다. 지명을 받지 못하면 이번 시즌 V-리그 무대는 없습니다.</div>'
          : '') +
        (!stay && offers.length
          ? '<div class="hint" style="margin-top:8px">어느 곳도 고르지 않고 <b>현역에서 물러날 수도</b> 있습니다.</div>' +
            '<div style="margin-top:10px"><button class="btn ghost" id="fretire">현역 은퇴</button></div>'
          : '')
      : '<div class="agingbox" style="margin-top:16px">어느 구단도 오퍼를 보내지 않았습니다.<br>' +
        (curNat().code === 'KR'
          ? '<b>실업팀에서 다시 기회를 노리거나</b> 현역에서 물러날 수 있습니다.</div>' +
            '<div style="margin-top:16px"><button class="btn" id="fjsemi">실업팀 입단</button><button class="btn ghost" id="fretire">현역 은퇴</button></div>'
          : '자국·해외 하부리그에서 다시 기회를 노리거나 현역에서 물러날 수 있습니다.</div>' +
            '<div style="margin-top:16px"><button class="btn ghost" id="fretire">현역 은퇴</button></div>')) +
    '</div>';
}

function bindFA(ev) {
  const offers = (ev.data && ev.data.offers) || [];
  const stay = ev.data && ev.data.stay;
  const list = (stay ? [stay] : []).concat(offers);
  $$('[data-o]').forEach(b => b.onclick = () => {
    const o = list[+b.dataset.o];
    if (!o) return;
    if (o.kind === 'tryout') {
      G.pending.shift();
      pushPending({ type: 'kovoTryout', data: {} });
      save();
      render();
      return;
    }
    const L = LEAGUES[o.leagueKey];
    G.team = (o.kind === 'stay' || o.kind === 'koresign')
      ? G.team
      : (L
        ? { name: o.team.name, short: o.team.short, rating: o.team.rating, country: L.country, leagueKey: L.key, league: leagueNameOf(L) }
        : { name: o.team.name, short: o.team.short, rating: o.team.rating, country: 'KR', leagueKey: 'KR', league: proLeagueName() });
    G.salary = o.salary;
    G.cur = o.cur || 'KRW';
    G.contractYears = o.years;
    G.nextFA = (o.leagueKey === 'KR' && curNat().code !== 'KR') ? G.proYear + 1 : G.proYear + Math.max(1, o.years || 1);
    if (o.kind === 'ovs') G.adapt = isHomeLeague(o.leagueKey) ? 100 : 30;
    else G.adapt = Math.max(G.adapt || 0, 80);
    G.pending.shift();
    save();
    UI.screen = 'hub';
    render();
    toast(esc(o.team.short) + '과 ' + o.years + '년 계약했습니다');
  });
  const js = $('#fjsemi');
  if (js) js.onclick = () => {
    const t = semiTeamObj(semiTeamFor(G.name));
    G.team = t;
    G.cur = 'KRW';
    G.salary = Math.max(16000000, Math.round((G.salary || 20000000) * 0.35 / 1000000) * 1000000);
    G.contractYears = 1;
    G.popularity = clamp(G.popularity - 2, 0, 100);
    G.pending.shift();
    save();
    UI.screen = 'hub';
    render();
    toast(t.short + '에 입단했습니다 · 콜업 재도전');
  };
  const fr = $('#fretire');
  if (fr) fr.onclick = () => {
    G.pending.shift();
    retireNow('FA 시장에서 새 계약을 얻지 못하고 현역에서 물러났습니다.');
  };
}

/* ------------------------------ military (남자부) -------------------------- */
/* 병역 상태: unserved(미필) · sangmu(상무 복무) · active_duty(현역 복무) · served(군필) · exempt(병역특례) */
function sangmuTeamObj() { return semiTeamObj(SEMI_TEAMS.find(t => t.short === '상무') || SEMI_TEAMS[0]); }
function militaryLabel() {
  if (G.gender === 'F' || (curNat && curNat().code !== 'KR')) return '';
  if (G.military === 'sangmu') return '상무 복무';
  if (G.military === 'active_duty') return '현역 복무';
  if (G.military === 'served') return '군필';
  if (G.military === 'exempt') return '병역특례';
  return '미필';
}
function sangmuChance() {
  return clamp(0.30 + (overall() - 60) / 60 + clamp(G.lastPerf || 0, 0, 1) * 0.25, 0.08, 0.92);
}

function militaryHTML(ev) {
  const d = ev.data || {};
  const mode = d.mode || 'choice';
  const ov = Math.round(overall());
  let head, body, buttons;
  if (mode === 'forced') {
    head = '<div class="evhead"><div class="evkick">병역 · 강제 입대</div><h2>현역 <em>입대</em></h2>' +
      '<p>만 28세까지 병역을 미뤘습니다.<br>더는 연기할 수 없어 현역으로 입대합니다.</p></div>';
    body = '';
    buttons = '<button class="btn" id="menlist">현역 입대</button>';
  } else if (mode === 'fail') {
    head = '<div class="evhead"><div class="evkick">상무 불합격</div><h2>상무 <em>탈락</em></h2>' +
      '<p>국군체육부대 선발에서 떨어졌습니다.<br>현역으로 입대하거나, 한 시즌 더 뛰고 다시 노려볼 수 있습니다.</p></div>';
    body = '';
    buttons = '<button class="btn" id="menlist">현역 입대</button><button class="btn ghost" id="mdefer">계속 선수생활 (입대 연기)</button>';
  } else {
    head = '<div class="evhead"><div class="evkick">병역 · ' + seasonYear() + '</div><h2>상무 <em>지원</em></h2>' +
      '<p>국군체육부대는 실업 리그에서 뛰며 병역을 마치는 무대입니다.<br>2시즌을 보내면 군필로 친정팀에 복귀합니다.</p></div>';
    body = '<div class="kv" style="margin-top:6px">' +
      '<div class="k"><div class="kk">종합 능력</div><div class="vv">' + ov + '</div></div>' +
      '<div class="k"><div class="kk">나이</div><div class="vv">' + ageText(G.age) + '</div></div>' +
      '<div class="k"><div class="kk">상무 합격률</div><div class="vv" style="color:var(--amber)">' + Math.round(sangmuChance() * 100) + '%</div></div>' +
      '<div class="k"><div class="kk">현재 소속</div><div class="vv" style="font-size:15px">' + esc(G.team.short) + '</div></div>' +
      '</div>' +
      '<div class="hint" style="margin-top:14px">' + (isEN()
        ? 'Delay past age 28 and you are <b>enlisted for active duty</b>.<br>An Asian Games gold or an Olympic medal grants a <b>military exemption</b>.'
        : '미루다 만 28세가 되면 <b>강제 현역 입대</b>입니다.<br>아시안게임 금메달·올림픽 메달을 따면 <b>병역특례</b>로 바로 면제됩니다.') + '</div>';
    buttons = '<button class="btn" id="mapply">상무 지원</button><button class="btn ghost" id="mdefer">계속 선수생활 (입대 연기)</button>';
  }
  return '<div class="evscreen">' + head + body +
    '<div id="mbtn" style="margin-top:18px">' + buttons + '</div></div>';
}

function bindMilitary(ev) {
  const apply = $('#mapply');
  if (apply) apply.onclick = () => {
    if (Math.random() < sangmuChance()) {
      G.sangmuPrev = G.team;
      G.team = sangmuTeamObj();
      G.cur = 'KRW';
      G.military = 'sangmu';
      G.militaryLeft = 2;
      G.contractYears = 0;
      G.popularity = clamp(G.popularity + 3, 0, 100);
      G.pending.shift();
      save();
      UI.screen = 'hub';
      render();
      showResultSheet({
        title: '상무 합격',
        sub: '국군체육부대 입단이 확정되었습니다.',
        rows: row('소속', '국군체육부대(상무)') + row('복무', '2시즌') +
          row('복귀', esc(G.sangmuPrev.short) + ' · 군필 처리', 'gold')
      });
    } else {
      ev.data = { mode: 'fail' };
      render();
      toast('상무 선발에서 떨어졌습니다');
    }
  };
  const defer = $('#mdefer');
  if (defer) defer.onclick = () => {
    G.pending.shift();
    save();
    UI.screen = 'hub';
    render();
    toast('입대를 미뤘습니다 · 계속 뛱니다');
  };
  const enlist = $('#menlist');
  if (enlist) enlist.onclick = () => {
    G.military = 'active_duty';
    const ovBefore = Math.round(overall());
    const ageBefore = G.age;
    G.age += 2;
    G.proYear += 2;
    const dec = [];
    ['spike', 'serve', 'stamina', 'block'].forEach(k => {
      const d = rnd(1, 3) + (G.age > 30 ? 1 : 0);
      G.stats[k] = clamp(G.stats[k] - d, 15, GROW_CAP);
      dec.push(STATS.find(s => s.k === k).n + ' −' + d);
    });
    G.military = 'served';
    G.nextFA = (G.nextFA || 0) + 2;            // 복무 2시즌은 FA 산입에서 제외
    G.pending.shift();
    const ovAfter = Math.round(overall());
    save();
    UI.screen = 'hub';
    render();
    showResultSheet({
      title: '전역 · 복귀',
      sub: '약 2시즌을 군에서 보내고 돌아왔습니다.',
      rows: row('병역', '군필', 'gold') + row('나이', '만 ' + ageBefore + '세 → 만 ' + G.age + '세') +
        row('종합 능력', ovBefore + ' → ' + ovAfter, 'down') +
        row('감각 저하', dec.join(' · '), 'down')
    });
  };
}

function dischargeHTML(ev) {
  return '<div class="evscreen">' +
    '<div class="evhead"><div class="evkick">병역 · 전역</div><h2>전역 · <em>복귀</em></h2>' +
    '<p>국군체육부대에서 2시즌을 보냈습니다.<br>군필로 친정팀에 복귀합니다.</p></div>' +
    '<div class="kv"><div class="k"><div class="kk">병역</div><div class="vv" style="color:var(--mint)">군필</div></div>' +
    '<div class="k"><div class="kk">소속</div><div class="vv" style="font-size:15px">' + esc(G.team.name) + '</div></div></div>' +
    '<div style="margin-top:18px"><button class="btn" id="dok">복귀</button></div></div>';
}
function bindDischarge() {
  $('#dok').onclick = () => {
    G.pending.shift();
    save();
    UI.screen = 'hub';
    render();
    toast('전역했습니다 · ' + esc(G.team.short));
  };
}

/* -------------------------------- trade ----------------------------------- */
/* 트레이드 뒤 연봉 — 리그 통화 단위에 맞춰 반올림하고 하한을 둔다.
   원화(V-리그)는 100만원 단위·최소 1,600만원, 해외 리그는 1000 단위·해당 리그 하한 연봉의 40%. */
function tradeSalary(ratio, LG) {
  if (LG) {
    const base = Number(G.salary) || LG.sal[0];
    const floor = Math.max(1000, Math.round(LG.sal[0] * 0.4));
    return Math.max(floor, Math.round(base * ratio / 1000) * 1000);
  }
  return Math.max(16000000, Math.round((G.salary || 30000000) * ratio / 1000000) * 1000000);
}
/* 트레이드 화면·결과의 연봉 표기 — 해외 리그는 통화 기호와 원화 환산을 함께 보여 준다 */
function tradePayText(salary, cur, leagueKey) {
  const L = (leagueKey && LEAGUES[leagueKey]) ? LEAGUES[leagueKey] : null;
  if (!L || !cur || cur === 'KRW') return wonText(salary || 0);
  const s = salary >= 1e6
    ? (salary / 1e6).toFixed(1).replace(/\.0$/, '') + 'M'
    : Math.round((salary || 0) / 1e3) + 'K';
  return L.sym + s + ' <span style="font-size:11.5px;color:var(--dim);font-weight:500">(약 ' + wonText(Math.round((salary || 0) * L.rate)) + ')</span>';
}
function tradeReason(team) {
  const ov = overall();
  if (team.rating > G.team.rating + 3) return '상위권 경쟁력을 위해 즉시 전력감을 원합니다.';
  if (ov >= 82) return '구단의 간판 선수 영입 계획의 핵심 후보입니다.';
  if (G.age <= 23) return '미래 자원 확보를 위한 리빌딩 카드로 평가했습니다.';
  return '주전 공백을 매울 자원으로 지목했습니다.';
}

function maybeTradeOffer(perf) {
  if (G.pending.some(p => p.type === 'trade')) return;
  /* 국내 V-리그는 내국인 선수끼리만 구단 간 트레이드가 성사된다.
     (V-리그 외국인·아시아쿼터 선수는 KOVO 규정상 시즌 중 타 구단 이적 불가)
     해외 리그 소속이면 같은 리그 안에서 타 구단이 영입을 제안할 수 있다. */
  if (isSemi() || (!isOverseas() && curNat().code !== 'KR')) return;
  const ov = overall();
  if (ov < 60) return;
  const LG = isOverseas() ? leagueOf() : null;
  if (isOverseas() && !LG) return;   // 리그 정보가 없는 옛 세이브 — 상대 구단을 고를 수 없다
  const p = clamp(0.06 + (ov - 60) / 130 + clamp(perf, 0, 1) * 0.2, 0, 0.55);
  if (Math.random() > p) return;
  const src = LG ? leagueTeamsOf(LG) : poolOf('pro');
  const pool = src.filter(t => t.name !== G.team.name && t.short !== G.team.short);
  if (!pool.length) return;
  const ranked = pool.slice().sort((a, b) => a.rating - b.rating);
  const cands = ranked.filter(t => t.rating >= G.team.rating - 4);
  const t = pick(cands.length ? cands : ranked);
  pushPending({ type: 'trade', data: { team: t, reason: tradeReason(t), leagueKey: LG ? LG.key : 'KR' } });
}

function tradeHTML(ev) {
  const d = ev.data;
  const t = d.team;
  const LG = (d.leagueKey && LEAGUES[d.leagueKey]) ? LEAGUES[d.leagueKey] : null;
  const raise = Math.round(clamp(1.02 + (t.rating - G.team.rating) * 0.01 + (G.lastPerf || 0) * 0.06, 1, 1.25) * 100) / 100;
  const after = tradeSalary(raise, LG);
  const lgLabel = LG ? leagueNameOf(LG) : proLeagueName();
  const lgKey = LG ? LG.key : 'KR';
  return '<div class="evscreen">' +
    '<div class="evhead"><div class="evkick">' + seasonYear() + ' 트레이드' + (LG ? ' · ' + esc(LG.country) : '') + '</div>' +
    '<h2>트레이드 <em>제안</em></h2>' +
    '<p>' + (LG ? '같은 리그의 다른 구단이' : '다른 구단이') + ' 당신을 지목했습니다.</p></div>' +
    '<div class="offer">' +
    '<div class="oh"><div class="ol"><span class="lg">' + esc(lgLabel) + '</span>트레이드 제안</div>' +
    '<div class="ot">' + esc(t.name) + '</div></div>' +
    '<div class="ob">' +
    '<div class="orow"><span>제안 이유</span><b style="font-size:13.5px;font-weight:600">' + esc(d.reason) + '</b></div>' +
    '<div class="orow"><span>팀 레이팅</span><b>' + G.team.rating + ' → ' + t.rating + '</b></div>' +
    '<div class="orow"><span>연봉</span><b style="color:var(--amber)">' + tradePayText(G.salary || 0, G.cur, G.team.leagueKey) + ' → ' + tradePayText(after, LG ? LG.cur : 'KRW', lgKey) + '</b></div>' +
    '</div></div>' +
    '<div class="hint" style="margin-top:14px">수락하면 즉시 새 구단 소속이 되고,<br>거절하면 현 소속을 유지합니다.</div>' +
    '<div id="trbtn" style="margin-top:18px"></div></div>';
}

function bindTrade(ev) {
  const d = ev.data;
  const t = d.team;
  const LG = (d.leagueKey && LEAGUES[d.leagueKey]) ? LEAGUES[d.leagueKey] : null;
  const raise = clamp(1.02 + (t.rating - G.team.rating) * 0.01 + (G.lastPerf || 0) * 0.06, 1, 1.25);
  const holder = $('#trbtn');
  holder.innerHTML = '<button class="btn" id="tracc">트레이드 수락</button><button class="btn ghost" id="trno">거절</button>';
  $('#tracc').onclick = () => {
    /* 같은 리그 안의 이적 — 리그·국가·통화를 그대로 유지한다 */
    G.team = LG
      ? { name: t.name, short: t.short, rating: t.rating, country: LG.country, leagueKey: LG.key, league: leagueNameOf(LG) }
      : { name: t.name, short: t.short, rating: t.rating, country: 'KR', leagueKey: 'KR', league: proLeagueName() };
    G.salary = tradeSalary(raise, LG);
    if (LG) G.cur = LG.cur;
    G.contractYears = Math.max(G.contractYears || 0, 2);
    G.popularity = clamp(G.popularity + 2, 0, 100);
    G.pending.shift();
    save();
    UI.screen = 'hub';
    render();
    toast(esc(t.short) + '으로 트레이드되었습니다');
  };
  $('#trno').onclick = () => {
    G.pending.shift();
    save();
    UI.screen = 'hub';
    render();
  };
}

/* 내가 구단에 트레이드를 요청 */
function doTradeRequest() {
  const ov = overall();
  const perf = clamp(G.lastPerf || 0, 0, 1);
  /* 해외 리그는 같은 리그 안에서만 트레이드된다 — 이적해도 리그·국가·통화가 그대로다 */
  const LG = isOverseas() ? leagueOf() : null;
  const src = LG ? leagueTeamsOf(LG) : poolOf('pro');
  const pool = (isOverseas() && !LG) ? [] : src.filter(t => t.name !== G.team.name && t.short !== G.team.short);
  G.season.prep.trade = (G.season.prep.trade || 0) + 1;
  if (!pool.length) {
    showResultSheet({ title: '트레이드 요청', sub: '이적할 상대 구단이 없습니다.', rows: '' }).then(finishAction);
    return;
  }
  const chance = clamp(0.16 + (ov - 62) / 70 + perf * 0.3, 0.05, 0.9);
  if (Math.random() < chance) {
    /* 오버롤이 비슷한 상위 2~3개 후보 중에서 고른다 — 해외 리그는 구단이 많아 선택 폭이 넓다 */
    const ranked = pool.slice().sort((a, b) => Math.abs(a.rating - ov) - Math.abs(b.rating - ov));
    const t = ranked[Math.min(rnd(0, 2), ranked.length - 1)];
    const before = G.team.short;
    G.team = LG
      ? { name: t.name, short: t.short, rating: t.rating, country: LG.country, leagueKey: LG.key, league: leagueNameOf(LG) }
      : { name: t.name, short: t.short, rating: t.rating, country: 'KR', leagueKey: 'KR', league: proLeagueName() };
    G.salary = tradeSalary(0.96, LG);
    if (LG) G.cur = LG.cur;
    G.contractYears = Math.max(G.contractYears || 0, 2);
    G.popularity = clamp(G.popularity - 1, 0, 100);
    save();
    showResultSheet({
      title: '트레이드 성사',
      sub: '구단 간 협상이 마무리되었습니다.',
      rows: row('소속', before + ' → ' + t.short, 'up') +
        row('새 연봉', tradePayText(G.salary, G.cur, G.team.leagueKey), 'gold') + row('계약', G.contractYears + '년') +
        (LG ? row('리그', esc(leagueNameOf(LG)) + ' · ' + esc(LG.country)) : '')
    }).then(finishAction);
  } else {
    save();
    showResultSheet({
      title: '트레이드 불발',
      sub: '상대 구단이 반대 급부를 원했습니다.',
      rows: row('결과', '협상 결렬', 'down') + row('소속', G.team.short)
    }).then(finishAction);
  }
}

/* 현역 연장 시 받을 수 있는 타 구단 영입 제안 — 기량·나이에 따라 갈린다 */
function veteranOffers() {
  const ov = overall();
  const perf = G.lastPerf || 0;
  const foreign = curNat().code !== 'KR';
  const out = [];
  if (!foreign) {
    if (ov >= 64 && perf >= 0.30) {
      const pool = poolOf('pro').filter(t => t.name !== G.team.name).sort((a, b) => a.rating - b.rating);
      if (pool.length) {
        const team = pool[ov >= 74 ? Math.min(2, pool.length - 1) : 0];
        out.push({
          kind: 'pro', team: team, leagueLabel: proLeagueName(),
          teamObj: { name: team.name, short: team.short, rating: team.rating, country: 'KR', leagueKey: 'KR', league: proLeagueName() },
          salary: veteranSalary(ov, 'pro')
        });
      }
    }
    if (ov >= 48 && G.age <= 44 && perf >= 0.28) {
      const sp = poolOf('semi');
      const pool = sp.filter(t => t.name !== G.team.name).sort((a, b) => a.rating - b.rating);
      const team = pool[0] || sp.find(t => t.name !== G.team.name) || sp[0];
      out.push({
        kind: 'semi', team: team, leagueLabel: '실업', teamObj: semiTeamObj(team),
        salary: veteranSalary(ov, 'semi')
      });
    }
  } else {
    /* 외국 국적 베테랑 — V-리그는 기량 기준을 넘어야 KOVO 외국인 트라이아웃 참가 자격이 생긴다.
       기준에 못 미치면 자국·해외 하부리그 오퍼만 온다. */
    const gate = krImportGate();
    if (ov >= gate && G.age <= 40) {
      const entry = kovoTryoutEntry();
      out.push({
        kind: 'tryout', team: entry.team, leagueLabel: entry.leagueLabel,
        teamObj: null, salary: entry.salary, cur: 'KRW', tierText: entry.tierText
      });
    }
    lowerTierOffers(ov, perf).forEach(o => out.push(o));
  }
  /* 해외 리그 소속이면 같은 리그의 다른 구단 제안도 받는다 */
  if (isOverseas() && G.age <= 42 && perf >= 0.3) {
    const LG = leagueOf();
    if (LG) {
      const lgp = leagueTeamsOf(LG);
      const pool = lgp.filter(t => t.name !== G.team.name).sort((a, b) => a.rating - b.rating);
      const team = pool[0] || lgp[0];
      out.push({
        kind: 'ovs', team: team, leagueLabel: leagueNameOf(LG) + ' · ' + LG.country,
        teamObj: { name: team.name, short: team.short, rating: team.rating, country: LG.key, leagueKey: LG.key, league: leagueNameOf(LG) },
        salary: veteranSalary(ov, 'ovs'), cur: LG.cur, adapt: 55
      });
    }
  }
  return out;
}

function retireNow(note) {
  G.retireNote = note || '';
  /* 은퇴 확정 전에 구단 레전드 조건을 따져 영구 결번을 지정한다 */
  if (G.stage !== 'retired') grantRetiredJerseys();
  G.stage = 'retired';
  G.pending = [];
  save();
  hofSyncPlayer(true);
  UI.screen = 'hub';
  render();
}

function contractUpdate(perf, summary) {
  /* V-리그 외국인·아시아쿼터는 연봉 상한이 정해진 1년 계약 — 시즌이 끝나도 연봉이 오르지 않는다 */
  if (curNat().code !== 'KR' && G.team && G.team.leagueKey === 'KR') {
    if (summary) summary.newSalary = G.salary;
    return;
  }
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
  /* 어느 구단에서 받은 상인지 — 은퇴 뒤 구단 레전드(영구 결번) 판정에 쓴다 */
  const team = (G.stage === 'pro' && G.team && G.team.name) ? G.team.name : '';
  G.career.awards.push({ name: name, where: where, year: seasonYear(), team: team });
}

/* 이번 시즌을 뛴 구단 집계 — 시즌 결산(프로) 때 한 번씩 센다 */
function countClubSeason() {
  if (!G || !G.team || !G.team.name) return;
  if (!G.clubSeasons) G.clubSeasons = {};
  if (!G.clubNames) G.clubNames = {};
  const k = clubKey(G.team.name);
  if (!k) return;
  G.clubSeasons[k] = (G.clubSeasons[k] || 0) + 1;
  G.clubNames[k] = G.team.name;
}

/* 이 구단에서 우승을 추가 — 같은 구단의 리그 우승 횟수를 센다 */
function addClubTitle() {
  if (!G || !G.team || !G.team.name) return;
  if (!G.clubTitles) G.clubTitles = {};
  if (!G.clubNames) G.clubNames = {};
  const k = clubKey(G.team.name);
  if (!k) return;
  G.clubTitles[k] = (G.clubTitles[k] || 0) + 1;
  G.clubNames[k] = G.team.name;
}

/* 매 시즌 국가대표 발탁 — 그 해에 열리는 현실 국제대회 일정을 함께 보여 준다 */
function maybeNational() {
  if (G.stage !== 'pro') return;
  if (G.pending.some(p => p.type === 'national' || p.type === 'intlResult' || p.type === 'intlResume')) return;
  if (G.proYear < 2) return;
  if (overall() < 78 || G.popularity < 52) return;
  const year = seasonYear();
  const comps = intlCompsForYear(year, curNat().code);
  if (!comps.length) return;
  pushPending({ type: 'national', data: { year: year, comps: comps } });
}

function maybeCallup(perf, sm) {
  if (!isSemi()) return;
  if (G.pending.some(p => p.type === 'callup')) return;
  const ov = overall();
  const rank = (sm && sm.lgRank) || 0;
  const nTeams = (sm && sm.lgTeams) || 0;
  const top3 = nTeams > 0 && rank >= 1 && rank <= 3;
  const champ = !!(sm && sm.poTxt === '우승');
  const awarded = !!(sm && sm.awards && sm.awards.length);
  let p = 0;
  // OVR 하한을 55까지 내리고, 상위권·우승·수상·활약으로 확률을 더한다
  if (ov >= 70) p = 0.92;
  else if (ov >= 66) p = 0.82;
  else if (ov >= 62) p = 0.68;
  else if (ov >= 58) p = 0.52;
  else if (ov >= 55) p = 0.35;
  else if (champ && ov >= 48) p = 0.3;
  else if (top3 && ov >= 50) p = 0.22;
  if (p > 0) {
    if (top3) p += 0.12;
    if (champ) p += 0.2;
    if (awarded) p += 0.1;
    if (perf >= 0.6) p += 0.08;
    if (G.age >= 31) p -= 0.08;
    p = clamp(p, 0, 0.96);
  }
  if (p > 0 && Math.random() < p) {
    const teams = poolOf('pro').slice().sort((a, b) => a.rating - b.rating);
    const pool = ov >= 72 ? teams.slice(-3) : teams.slice(0, 4);
    const team = pool[Math.floor(Math.random() * pool.length)];
    const want = Math.max(G.salary || 30000000, ov >= 72 ? 60000000 : 36000000);
    const salary = Math.max(30000000, Math.round(want / 1000000) * 1000000);
    pushPending({ type: 'callup', data: { team: team, salary: salary } });
  }
}

function maybeTransfer(perf) {
  if (G.pending.some(p => p.type === 'transfer')) return;
  const ov = overall();
  const mvp = G.career.awards.filter(a => a.name === 'MVP').length;
  let eligible = false;
  if (curNat().code !== 'KR') {
    eligible = ov >= 86 && G.proYear >= 2 && perf >= 0.60;
  } else if (!isOverseas()) {
    eligible = ov >= 86 && G.proYear >= 3 && perf >= 0.64 && (mvp >= 1 || G.national);
  } else {
    eligible = ov >= 89 && perf >= 0.64;
  }
  if (eligible && Math.random() < 0.36) {
    pushPending({ type: 'transfer', data: makeOffer() });
  }
}

function makeOffer() {
  const ov = overall();
  let key;
  const female = curGender() === 'F';
  const foreign = curNat().code !== 'KR';
  if (!isOverseas()) {
    if (foreign) {
      const pool = ['JPN'];
      if (ov >= 88 && !female) pool.push('POL');
      if (ov >= 89) pool.push('TUR');
      if (ov >= 90) pool.push('ITA');
      key = pick(pool.filter(k => k !== G.team.leagueKey)) || 'JPN';
    } else {
      const pool = [];
      if (ov >= 85) pool.push('JPN', 'JPN');
      if (ov >= 89 && !female) pool.push('POL');
      if (ov >= 89) pool.push('TUR');
      if (ov >= 91) pool.push('ITA');
      key = pool.length ? pick(pool) : 'JPN';
    }
  } else {
    if (foreign) {
      const order = [];
      if (curNat().home) order.push(curNat().home);
      if (ov >= 88) {
        (female ? ['ITA', 'TUR', 'JPN'] : ['ITA', 'TUR', 'POL', 'JPN']).forEach(k => { if (order.indexOf(k) < 0) order.push(k); });
      }
      const pool = order.filter(k => k !== G.team.leagueKey);
      key = pool.length ? pick(pool) : 'JPN';
    } else {
      const order = (female ? ['ITA', 'TUR', 'JPN'] : ['ITA', 'TUR', 'POL', 'JPN']).filter(k => k !== G.team.leagueKey);
      key = order.length ? pick(order) : 'ITA';
    }
  }
  const L = LEAGUES[key];
  const lteams = leagueTeamsOf(L);
  const teams = lteams.filter(t => t.name !== G.team.name);
  const team = pick(teams.length ? teams : lteams);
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
/* 상단 바 — 후원 계좌·방문자 수는 선수 생성 1단계(메인 화면)에서만 보인다 */
function updateTopbar() {
  const home = !G && UI.screen === 'create' && UI.createStep === 1;
  document.body.classList.toggle('at-create', home);
}

function render() {
  const app = $('#app');
  updateTopbar();
  if (UI.screen === 'match') return;
  if (!G) { app.innerHTML = createHTML(); bindCreate(); return; }
  if (G.stage === 'retired') { app.innerHTML = retireHTML(); bindRetire(); return; }
  guardRetiredNumber();
  if (G.pending.length) { renderPending(); return; }
  if (UI.screen === 'league' && G.season && G.season.lg) { app.innerHTML = leagueHTML(); bindLeague(); return; }
  app.innerHTML = hubHTML();
  bindHub();
}

function icon(name) {
  const paths = {
    train: '<path d="M4 9v6M7 6.5v11M17 6.5v11M20 9v6M7 12h10"/>',
    match: '<circle cx="12" cy="12" r="9"/><path d="M12 3c-3 3.7-3.4 10.6-.6 15.4M3.3 9.9c3.9-.5 8.4 1.4 10.6 5.1M20.7 9.9c-3.9-.6-8 1.2-10.1 4.9"/>',
    rest: '<path d="M3 18v-5.5A2.5 2.5 0 0 1 5.5 10h13A2.5 2.5 0 0 1 21 12.5V18"/><path d="M3 18h18M6.5 10V7.5A2.5 2.5 0 0 1 9 5h6a2.5 2.5 0 0 1 2.5 2.5V10"/>',
    trend: '<path d="M4 17V7M4 17h16"/><path d="M8 14v-3M12 14V8M16 14v-5M20 14V6"/>',
    skip: '<path d="M4.5 6.5l6.5 5.5-6.5 5.5z"/><path d="M12 6.5l6.5 5.5-6.5 5.5z"/><path d="M19.5 6v12"/>',
    media: '<rect x="9" y="2.8" width="6" height="11" rx="3"/><path d="M5.2 11a6.8 6.8 0 0 0 13.6 0M12 17.8V21"/>'
  };
  return '<svg class="ai" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + paths[name] + '</svg>';
}

/* ------------------------------ create screen ----------------------------- */
function createHTML() {
  return UI.createStep === 2 ? createSchoolHTML() : createProfileHTML();
}

function stepBar(step) {
  const youthPick = (function () { const n = natInfo(DRAFT_CHAR && DRAFT_CHAR.nationality).code; return n === 'KR' || n === 'JP'; })();
  return '<div class="steps">' +
    '<span class="stp on">1</span><i></i>' +
    '<span class="stp' + (step >= 2 ? ' on' : '') + '">2</span>' +
    '<span class="stp-lbl">' + (step === 2 ? (youthPick ? '고교 선택' : '유스팀 선택') : '선수 정보') + '</span></div>';
}

/* 국적에 따른 커리어 안내 — 생성 화면 국적 선택 아래에 보여 준다 */
function natHint(code) {
  const n = natInfo(code);
  if (n.code === 'KR') return '<b>대한민국</b> — 한국 고교 → KOVO 드래프트·대학·실업 → V-리그 → 해외 진출. 남자부는 병역·병역특례가 적용됩니다.';
  if (n.code === 'JP') return '<b>일본</b> — 일본 고교 → 일본 대학 또는 <b>SV.리그</b> 드래프트 → 유럽·V-리그(아시아쿼터) 이적. 한국 병역 대상이 아닙니다.';
  if (n.code === 'US' || n.code === 'BR') return '<b>' + n.name + '</b> — ' + esc(natLeague(n.code).hs) + ' 무대 → SV.리그·유럽 빅리그·V-리그(외국인 선수) 오퍼. 한국 병역 대상이 아닙니다.';
  return '<b>' + n.name + '</b> — ' + esc(natLeague(n.code).hs) + ' → 자국 프로 리그 → SV.리그·유럽·V-리그(외국인 선수) 이적. 한국 병역 대상이 아닙니다.';
}

function createProfileHTML() {
  const hand = DRAFT_CHAR.hand;
  const gen = DRAFT_CHAR.gender === 'F' ? 'F' : 'M';
  const nat = natInfo(DRAFT_CHAR.nationality);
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
    '<div class="kicker">' + flagHTML(nat.code) + ' ' + esc(nat.name) + ' · ' + (gen === 'F' ? '여자부' : '남자부') + ' 커리어 시뮬레이션</div>' +
    '<h1>배구선수 <em>키우기</em></h1>' +
    '<p>고교·유스 무대에서 시작해 드래프트, 프로, 해외 리그까지.<br>당신의 커리어를 직접 만들어 보세요.</p>' +
    '</div>' +

    stepBar(1) +

    '<div class="field"><div class="fl"><span class="lbl">선수 이름</span></div>' +
    '<div class="namerow">' +
    '<input class="nameinput" id="pname" maxlength="16" placeholder="예: 이현우" value="' + esc(DRAFT_CHAR.name) + '">' +
    '<button class="numrand" id="namerand" type="button">🎲 랜덤</button>' +
    '</div></div>' +

    '<div class="field"><div class="fl"><span class="lbl">국적</span><span class="fhn">대표팀 · 커리어 시작 무대</span></div>' +
    '<div class="natgrid">' + NAT_ORDER.map(code => {
      const n = NATIONS[code];
      return '<button class="natchip' + (DRAFT_CHAR.nationality === code ? ' on' : '') + '" data-nat="' + code + '">' +
        '<span class="nf">' + n.flag + '</span><span class="nn">' + n.name + '</span></button>';
    }).join('') + '</div>' +
    '<div class="hint">' + natHint(DRAFT_CHAR.nationality) + '</div></div>' +

    '<div class="field"><div class="fl"><span class="lbl">성별</span></div>' +
    '<div class="seg">' +
    '<button class="segbtn' + (gen === 'M' ? ' on' : '') + '" data-gender="M"><div class="sl">남자부</div><div class="ss">남자 V-리그 · 남자 고교/대학/실업</div></button>' +
    '<button class="segbtn' + (gen === 'F' ? ' on' : '') + '" data-gender="F"><div class="sl">여자부</div><div class="ss">여자 V-리그 · 여고/여대부/실업</div></button>' +
    '</div></div>' +

    '<div class="field"><div class="fl"><span class="lbl">포지션</span></div>' +
    '<div class="posgrid">' + cards + '</div></div>' +

    '<div class="field"><div class="fl"><span class="lbl">등번호</span><span class="fhn">1 ~ 99 · 유니폼 번호</span></div>' +
    '<div class="numrow">' +
    '<div class="numbox"><span class="nhash">#</span>' +
    '<input class="numinput" id="pnumber" type="text" inputmode="numeric" autocomplete="off" maxlength="2" ' +
    'placeholder="7" value="' + (normNumber(DRAFT_CHAR.number) || '') + '" aria-label="등번호 1에서 99">' +
    '</div>' +
    '<button class="numrand" id="numrand" type="button">🎲 랜덤</button>' +
    '</div>' +
    '<div class="numchips">' + NUM_PRESETS.map(n =>
      '<button class="numchip' + (normNumber(DRAFT_CHAR.number) === n ? ' on' : '') + '" data-num="' + n + '" type="button">' + n + '</button>').join('') +
    '</div>' +
    '<div class="hint" style="margin-top:10px">허브 선수 카드와 은퇴 총결산에 <b>No. ' + (normNumber(DRAFT_CHAR.number) || posDefaultNo(DRAFT_CHAR.pos)) + '</b> 로 표시됩니다. 자주 쓰는 번호를 탭하거나 직접 입력하세요.</div></div>' +

    '<div class="field"><div class="fl"><span class="lbl">주 사용 손</span></div>' +
    '<div class="seg">' +
    '<button class="segbtn' + (hand === 'R' ? ' on' : '') + '" data-hand="R"><div class="sl">오른손</div><div class="ss">안정적인 각도 · 스파이크 +1</div></button>' +
    '<button class="segbtn' + (hand === 'L' ? ' on' : '') + '" data-hand="L"><div class="sl">왼손</div><div class="ss">변칙 각도 · 아포짓 보너스</div></button>' +
    '</div>' +
    '<div class="hint">' + (hand === 'L'
      ? '<b>왼손잡이</b> — 오른쪽(아포짓) 공격과 서브에서 변칙 각도 보너스. 경기 승부처에서 <b>+4%</b>, 전용 중계 로그가 나옵니다.'
      : '<b>오른손잡이</b> — 안정적인 타점과 멘탈 +1. 모든 포지션에서 무난하게 강합니다.') +
    '</div></div>' +

    '<div class="acts" style="margin-top:22px"><button class="act primary wide" id="nextbtn">' +
    '<div class="at">다음: ' + (nat.code === 'KR' || nat.code === 'JP' ? '고교 선택' : '유스팀 선택') + '</div><div class="as">' + esc(natLeague(nat.code).hs) + (isEN() ? ' · choose from 8 teams' : ' 8팀 중에서 선택합니다') + '</div></button></div>' +
    '<div style="margin-top:10px"><button class="btn ghost" id="create-hof-btn" type="button">🏆 명예의 전당 · 전체 선수 Top 10</button></div>' +
    '<div class="foot"><span class="fnote">키·체중은 포지션·성별에 맞춰 랜덤 배정되며 능력치에 반영됩니다.<br>진행 상황은 자동 저장됩니다.</span></div>' +
    '</div>';
}

function createSchoolHTML() {
  const gen = DRAFT_CHAR.gender === 'F' ? 'F' : 'M';
  const pool = hsPool(gen, DRAFT_CHAR.nationality);
  let assigned = pool.find(t => t.short === DRAFT_CHAR.school);
  if (!assigned) {
    assigned = pick(pool);
    DRAFT_CHAR.school = assigned.short;
  }
  const isSchool = curNat().code === 'KR' || curNat().code === 'JP';

  return '<div class="create">' +
    '<div class="evhead" style="padding-top:26px">' +
    '<div class="evkick">' + flagHTML(curNat().code) + ' ' + esc(curNat().name) + ' · ' + (gen === 'F' ? '여자부' : '남자부') + ' · ' + esc(hsLeagueName(gen, DRAFT_CHAR.nationality)) + '</div>' +
    '<h2>' + (isSchool ? '고교' : '유스팀') + ' <em>랜덤 배정</em></h2>' +
    '<p>' + esc(DRAFT_CHAR.name || '선수') + ' · ' + POS[DRAFT_CHAR.pos].name + ' · ' +
    (DRAFT_CHAR.hand === 'L' ? '왼손' : '오른손') + '<br>' + (isSchool ? '배정된 고교' : '배정된 유스팀') + '에서 커리어를 시작합니다.</p></div>' +
    stepBar(2) +
    '<div class="tcard" style="margin-top:16px">' +
    '<div class="th">' +
    '<div class="tname">🎲 ' + esc(assigned.name || assigned.short) + '</div>' +
    '<div class="tsub">' + esc(assigned.region || '') + ' · 팀 레이팅 <b>' + assigned.rating + '</b></div>' +
    '</div>' +
    '</div>' +
    '<div style="margin-top:10px"><button class="btn ghost" id="reroll-school" type="button">🎲 다른 ' + (isSchool ? '학교' : '유스팀') + ' 랜덤 배정</button></div>' +
    '<div class="acts" style="margin-top:14px"><button class="act primary wide" id="startbtn">' +
    '<div class="at">커리어 시작</div><div class="as">' + esc(assigned.short) + ' · ' + POS[DRAFT_CHAR.pos].name + ' · ' + (gen === 'F' ? '여자부' : '남자부') + '</div></button></div>' +
    '<div style="margin-top:10px"><button class="btn ghost" id="backbtn">← 이전 단계</button></div>' +
    '<div class="foot"><span class="fnote">팀 레이팅이 높을수록 강한 상대와 붙지만,<br>그만큼 평가도 올라갑니다.</span></div>' +
    '</div>';
}

function randomDraftName() {
  const code = (DRAFT_CHAR && DRAFT_CHAR.nationality) || 'KR';
  const gen = (DRAFT_CHAR && DRAFT_CHAR.gender === 'F') ? 'F' : 'M';
  const nm = playerNameFor(code, gen);
  return (code === 'KR' && !isEN()) ? nm.replace(/\s+/g, '') : nm;
}

function bindCreate() {
  const nameEl = $('#pname');
  if (nameEl) {
    nameEl.addEventListener('input', () => { DRAFT_CHAR.name = nameEl.value; });
  }
  const nameRndBtn = $('#namerand');
  if (nameRndBtn) nameRndBtn.onclick = () => {
    const nm = randomDraftName().slice(0, 16);
    DRAFT_CHAR.name = nm;
    if (nameEl) nameEl.value = nm;
  };

  /* 등번호 — 숫자만 받고 1~99로 다듬는다 */
  const numEl = $('#pnumber');
  const setNumber = v => {
    DRAFT_CHAR.number = v;
    render();
  };
  if (numEl) {
    numEl.addEventListener('input', () => {
      const clean = numEl.value.replace(/[^0-9]/g, '').slice(0, 2);
      if (clean !== numEl.value) numEl.value = clean;
      const n = normNumber(clean);
      DRAFT_CHAR.number = n != null ? n : (clean === '' ? null : DRAFT_CHAR.number);
      // 입력 중에는 화면을 다시 그리지 않고, 프리셋 선택 상태만 바뀌도록 둔다
      $$('.numchip').forEach(c => c.classList.toggle('on', n != null && +c.dataset.num === n));
    });
    numEl.addEventListener('blur', () => {
      if (normNumber(DRAFT_CHAR.number) == null) { DRAFT_CHAR.number = posDefaultNo(DRAFT_CHAR.pos); render(); }
    });
  }
  $$('[data-num]').forEach(b => b.onclick = () => setNumber(+b.dataset.num));
  const rndBtn = $('#numrand');
  if (rndBtn) rndBtn.onclick = () => setNumber(rnd(NUM_MIN, 30));

  $$('[data-pos]').forEach(b => b.onclick = () => { DRAFT_CHAR.pos = b.dataset.pos; render(); });
  $$('[data-hand]').forEach(b => b.onclick = () => { DRAFT_CHAR.hand = b.dataset.hand; render(); });
  $$('[data-nat]').forEach(b => b.onclick = () => {
    if (DRAFT_CHAR.nationality === b.dataset.nat) return;
    DRAFT_CHAR.nationality = b.dataset.nat;
    DRAFT_CHAR.school = pick(hsPool(DRAFT_CHAR.gender, DRAFT_CHAR.nationality)).short;
    render();
  });
  $$('[data-gender]').forEach(b => b.onclick = () => {
    const g = b.dataset.gender === 'F' ? 'F' : 'M';
    if (DRAFT_CHAR.gender !== g) {
      DRAFT_CHAR.gender = g;
      DRAFT_CHAR.school = pick(hsPool(g, DRAFT_CHAR.nationality)).short;   // 성별에 맞는 학교로 랜덤 배정
    }
    render();
  });
  const next = $('#nextbtn');
  if (next) next.onclick = () => {
    const nm = (DRAFT_CHAR.name || '').trim();
    if (!nm) { toast('선수 이름을 입력해 주세요'); if (nameEl) nameEl.focus(); return; }
    const no = normNumber(DRAFT_CHAR.number);
    if (no == null) { toast('등번호를 1~99 사이로 입력해 주세요'); const el = $('#pnumber'); if (el) el.focus(); return; }
    DRAFT_CHAR.number = no;
    DRAFT_CHAR.school = pick(hsPool(DRAFT_CHAR.gender, DRAFT_CHAR.nationality)).short;
    UI.createStep = 2;
    render();
    window.scrollTo(0, 0);
  };
  const chof = $('#create-hof-btn');
  if (chof) chof.onclick = () => openHofModal();
  const back = $('#backbtn');
  if (back) back.onclick = () => { UI.createStep = 1; render(); window.scrollTo(0, 0); };
  const reroll = $('#reroll-school');
  if (reroll) reroll.onclick = () => {
    const pool = hsPool(DRAFT_CHAR.gender, DRAFT_CHAR.nationality);
    const others = pool.filter(t => t.short !== DRAFT_CHAR.school);
    DRAFT_CHAR.school = (others.length ? pick(others) : pick(pool)).short;
    render();
  };
  const s = $('#startbtn');
  if (s) s.onclick = () => {
    const nm = (DRAFT_CHAR.name || '').trim();
    if (!nm) { UI.createStep = 1; render(); toast('선수 이름을 입력해 주세요'); return; }
    const no = normNumber(DRAFT_CHAR.number);
    if (no == null) { UI.createStep = 1; render(); toast('등번호를 1~99 사이로 입력해 주세요'); return; }
    G = newGame(nm.slice(0, 16), DRAFT_CHAR.pos, DRAFT_CHAR.hand, DRAFT_CHAR.school, DRAFT_CHAR.gender, no, DRAFT_CHAR.nationality);
    save();
    UI.screen = 'hub';
    render();
    window.scrollTo(0, 0);
    if (G.prodigy) toast('🌟 희대의 레전드 유망주 탄생!');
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
  if (G.trophy.cup) shelfItems.push('<span class="chip volt">🏆 ' + esc(hsCupName()) + ' ' + G.trophy.cup + '회</span>');
  if (G.trophy.league) shelfItems.push('<span class="chip volt">🏆 리그 우승 ' + G.trophy.league + '회</span>');
  if (G.trophy.intl) shelfItems.push('<span class="chip gold">🌍 국제대회 ' + G.trophy.intl + '회</span>');
  if (G.national || G.nationalGames) shelfItems.push('<span class="chip">' + flagHTML(curNat().code) + ' 국가대표 ' + (G.nationalGames || 0) + '경기</span>');
  awards.slice(-3).reverse().forEach(a => shelfItems.push('<span class="chip gold">' + a.name + '</span>'));
  if (!shelfItems.length) shelfItems.push('<span class="chip empty">아직 트로피가 없습니다</span>');

  const bcastTitle = ovs
    ? leagueNameOf(L) + ' · ' + seasonYear()
    : G.team.league + ' · ' + seasonYear();

  const injuryBlock = sitOutNow();

  const lg = G.season.lg, po = G.season.po;
  const prep = G.season.prep || { train: 0, rest: 0, media: 0 };
  const pmax = { train: 3, rest: 2, media: 2, trade: 1 };
  const poLive = !!(po && po.rounds && po.rounds.length && !po.done);
  const cur = poLive ? poRound() : null;
  const lgInfo = stageLeague();

  let actHTML = '';
  if (!lg) {
    actHTML += '<button class="act primary wide" data-act="league">' + icon('match') +
      '<div class="at">' + (G.stage === 'hs' || isSemi() ? '리그전 자동 진행' : '정규리그 자동 진행') + '</div>' +
      '<div class="as">' + esc(lgInfo.name) + ' ' + lgInfo.games + '경기 자동 시뮬 · 순위표 + 개인 기록' +
      ((G.injuryOut || 0) > 0 ? ' · <b style="color:var(--danger)">부상 결장 ' + G.injuryOut + '경기</b>' : '') + '</div></button>';
    actHTML += '<button class="act" data-act="train"' + (prep.train >= pmax.train ? ' disabled' : '') + '>' + icon('train') +
      '<div class="at">개인 훈련</div><div class="as">' + (prep.train >= pmax.train ? '이번 시즌 훈련 완료' : '차근차근 성장 · ✨대성공/🔥돌파 · ' + (pmax.train - prep.train) + '회 남음') + '</div></button>';
    actHTML += '<button class="act" data-act="rest"' + (prep.rest >= pmax.rest ? ' disabled' : '') + '>' + icon('rest') +
      '<div class="at">휴식 / 재활</div><div class="as">' + (prep.rest >= pmax.rest ? '이번 시즌 휴식 완료'
        : ((G.injuryOut || 0) > 0 ? '치료는 되지만 결장 ' + G.injuryOut + '경기는 그대로' : '피로 −35 · ' + (pmax.rest - prep.rest) + '회 남음')) + '</div></button>';
    if (G.stage === 'pro') {
      actHTML += '<button class="act" data-act="media"' + (prep.media >= pmax.media ? ' disabled' : '') + '>' + icon('media') +
        '<div class="at">미디어 · 협상</div><div class="as">' + (prep.media >= pmax.media ? '이번 시즌 일정 종료' : (ovs && G.adapt < 75 ? '현지 적응 · 인기' : '팬 인기 · 연봉') + ' · ' + (pmax.media - prep.media) + '회 남음') + '</div></button>';
    } else {
      actHTML += '<button class="act" data-act="rest2" disabled>' + icon('media') +
        '<div class="at">미디어</div><div class="as">프로 데뷔 후 해금</div></button>';
    }

  } else if (poLive) {
    actHTML += '<button class="act primary wide" data-act="post"' + (injuryBlock ? ' disabled' : '') + '>' + icon('match') +
      '<div class="at">' + cur.name + ' ' + (cur.myW + cur.oppW + 1) + '차전</div>' +
      '<div class="as">' + (injuryBlock
        ? '부상 결장 · 이번 경기 출전 불가' + ((G.injuryOut || 0) > 1 ? ' (' + G.injuryOut + '경기 남음)' : '')
        : 'vs ' + esc(cur.oppShort) + ' · 시리즈 ' + cur.myW + ' : ' + cur.oppW + ' · ' + (cur.need === 1 ? '단판 승부' : cur.need === 2 ? '2선승제' : '3선승제')) + '</div>' +
      (injuryBlock ? '<span class="lock">결장</span>' : '') + '</button>';
    if (injuryBlock) {
      actHTML += '<button class="act" data-act="treat">' + icon('rest') +
        '<div class="at">치료 · 재활</div><div class="as">이번 경기는 결장 · 팀이 대신 경기를 치릅니다' +
        ((G.injuryOut || 0) > 1 ? ' · ' + ((G.injuryOut || 0) - 1) + '경기 더 결장' : ' · 다음 경기부터 복귀') + '</div></button>';
    }
    actHTML += '<button class="act skip" data-act="postskip">' + icon('skip') +
      '<div class="at">⏩ 포스트시즌 스킵</div><div class="as">' +
      (sitOutNow() ? '부상 결장 중 · 팀이 대신 치릅니다' : '남은 ' + (po.rounds.length - po.idx) + '라운드 자동 진행 · 시즌 결산까지') + '</div></button>';
    actHTML += '<button class="act" data-act="leagueview">' + icon('trend') +
      '<div class="at">순위표 · 기록</div><div class="as">정규리그 ' + lg.rank + '위 · 개인 기록</div></button>';
  } else {
    actHTML += '<button class="act primary wide" data-act="seasonend">' + icon('match') +
      '<div class="at">시즌 결산</div><div class="as">' + (po && po.eliminated ? '포스트시즌 탈락 · 다음 시즌 준비' : '시즌을 마무리합니다') + '</div></button>';
    actHTML += '<button class="act" data-act="leagueview">' + icon('trend') +
      '<div class="at">순위표 · 기록</div><div class="as">정규리그 ' + lg.rank + '위 · 개인 기록</div></button>';
  }

  if (G.stage === 'pro' && !isSemi() && !poLive) {
    actHTML += '<button class="act" data-act="trade"' + ((prep.trade || 0) >= pmax.trade ? ' disabled' : '') + '>' + icon('trend') +
      '<div class="at">트레이드 요청</div><div class="as">' + ((prep.trade || 0) >= pmax.trade ? '이번 시즌 요청 완료' : (ovs && L ? esc(leagueNameOf(L)) + ' 타 구단과 이적 협상 · 1회' : '타 구단과 이적 협상 · 1회')) + '</div></button>';
  }
  if (G.stage === 'pro' || G.assets > 0) {
    actHTML += '<button class="act" data-act="shop">' + icon('trophy') +
      '<div class="at">자산 상점</div><div class="as">장비·코치·집·기부 · 보유 ' + wonText(G.assets) + '</div></button>';
  }
  actHTML += '<button class="act" data-act="hof">' + icon('trophy') +
    '<div class="at">명예의 전당 · Top 10</div><div class="as">전체 유저 선수 랭킹 · 내 기록 등록</div></button>';
  /* 리얼 코트 랠리 — 어느 단계에서든 바로 켜서 해 보는 사이드뷰 2D 연습 단판 */
  actHTML += '<button class="act court" data-act="court">' + icon('match') +
    '<div class="at">🏐 리얼 코트 랠리</div><div class="as">' +
    (isEN() ? 'Side-view 2D rally · first to 5 · practice'
      : '사이드뷰 2D 직접 플레이 · 5점 단판 · 연습') + '</div></button>';

  const stripCells =
    '<div class="cell' + (ovs ? ' gold' : '') + '"><div class="cv">' + salaryText() + '</div><div class="cs">연봉' + (ovs && G.salary ? ' · 약 ' + wonText(salaryKRW()) : '') + (G.stage === 'pro' && G.contractYears > 0 ? ' · ' + G.contractYears + '년 남음' : (G.stage === 'pro' && !isSemi() ? ' · FA 임박' : '')) + '</div></div>' +
    '<div class="cell"><div class="cv">' + wonText(G.assets) + '</div><div class="cs">자산</div></div>' +
    '<div class="cell volt"><div class="cv">' + Math.round(G.popularity) + '</div><div class="cs">팬 인기도</div></div>';

  const lgSection = lg
    ? '<div class="section">' +
      '<div class="sec-head"><h2>정규리그 최종 순위</h2><div class="ov"><b>' + lg.rank + '</b>위 · ' + lg.my.w + '승 ' + lg.my.l + '패</div></div>' +
      leagueTableHTML(lg) +
      '<div class="lgnote">' + lg.games + '경기 · 상위 ' + ((po && po.cut) || 4) + '팀 포스트시즌 진출' +
      (lg.absent ? ' · <b style="color:var(--danger)">부상 결장 ' + lg.absent + '경기</b>' : '') + '</div>' +
      '</div>' +
      '<div class="section">' +
      '<div class="sec-head"><h2>내 시즌 기록</h2><div class="ov">' + POS[G.pos].name + '</div></div>' +
      seasonRecordHTML(lg) +
      '</div>'
    : '';

  const poSection = po && po.rounds && po.rounds.length
    ? '<div class="section">' +
      '<div class="sec-head"><h2>포스트시즌</h2><div class="ov">' + (po.champion ? '우승' : po.eliminated ? '탈락' : (po.rounds.length - po.idx) + '라운드 남음') + '</div></div>' +
      '<div class="pocard">' +
      po.rounds.map((r, i) => {
        const state = r.done ? (r.myW >= r.need ? 'win' : 'lose') : (i === po.idx ? 'now' : 'next');
        const sc = r.myW || r.oppW ? '<span class="psscore">' + r.myW + ' : ' + r.oppW + '</span>' : '';
        return '<div class="poround ' + state + '">' +
          '<span class="porank">' + (r.done ? (r.myW >= r.need ? '승' : '패') : (i === po.idx ? '진행' : '—')) + '</span>' +
          '<span class="poname">' + esc(r.name) + '</span>' +
          '<span class="poopp">' + esc(r.oppShort) + '</span>' + sc + '</div>';
      }).join('') +
      '</div></div>'
    : '';

  return '<div class="bcast">' +
    '<span class="live"><i></i>생중계</span>' +
    '<span class="bcast-title">' + esc(bcastTitle) + '</span>' +
    '<span class="bcast-round">' + stageLabelShort() + '</span>' +
    '</div>' +

    '<div class="idcard">' +
    '<div class="id-top">' +
    '<div class="jersey" id="jersey-badge" title="등번호 · 탭해서 변경"><span class="jno">No.</span><span class="jn">' + jerseyNo() + '</span></div>' +
    '<div class="who">' +
    '<div class="pname">' + esc(G.name) + '</div>' +
    '<div class="badges"><span class="badge pos">' + p.code + '</span>' +
    '<span class="badge">' + p.name + '</span>' +
    '<span class="badge nat">' + flagHTML(curNat().code) + ' ' + esc(curNat().name) + '</span>' +
    '<span class="badge gen' + (curGender() === 'F' ? ' f' : '') + '">' + (curGender() === 'F' ? '여자부' : '남자부') + '</span>' +
    (G.gender !== 'F' && G.stage === 'pro' && militaryLabel() ? '<span class="badge mil' + (G.military === 'served' || G.military === 'exempt' ? ' done' : '') + '">' + militaryLabel() + '</span>' : '') +
    '<span class="badge hand">' + (G.hand === 'L' ? '왼손' : '오른손') + '</span>' +
    '<span class="badge phys">' + physText() + '</span>' +
    (G.prodigy ? '<span class="badge ovs">🌟 레전드 재능</span>' : '') +
    ((Array.isArray(G.retiredJerseys) && G.retiredJerseys.length)
      ? '<span class="badge ovs">🎖️ ' + G.retiredJerseys.map(r => esc(r.club) + ' No.' + r.no).join(' · ') + ' 영구 결번</span>' : '') +
    (ovs ? '<span class="badge ovs">' + L.key + ' · ' + leagueNameOf(L) + '</span>' : '') +
    (G.national ? '<span class="badge ovs">국가대표</span>' : '') +
    '</div>' +
    '<div class="teamline"><span class="tltxt"><b>' + esc(G.team.name) + '</b> · ' + stageName() + '</span>' +
    '<span class="agelbl' + (G.age >= 33 ? ' vet' : '') + '">만 ' + G.age + '세</span></div>' +
    '</div></div>' +
    '<div class="gauges">' +
    '<div class="gauge"><div class="gl"><span class="lbl">컨디션</span><span class="gv" style="color:' + condColor + '">' + c + '</span></div>' +
    '<div class="track"><i style="width:' + c + '%;background:' + condColor + '"></i></div></div>' +
    '<div class="gauge"><div class="gl"><span class="lbl">부상 위험</span><span class="gv" style="color:' + (risk > 55 ? 'var(--danger)' : 'var(--muted)') + '">' + risk + '%</span></div>' +
    '<div class="track"><i style="width:' + risk + '%;background:' + (risk > 55 ? 'var(--danger)' : 'rgba(148,163,184,.45)') + '"></i></div></div>' +
    '</div>' +
    (ovs ? '<div class="gauges" style="margin-top:10px"><div class="gauge"><div class="gl"><span class="lbl">현지 적응</span><span class="gv" style="color:var(--accent-2)">' + Math.round(G.adapt) + '</span></div><div class="track"><i style="width:' + G.adapt + '%;background:var(--accent-2)"></i></div></div>' +
      '<div class="gauge"><div class="gl"><span class="lbl">소속 리그</span><span class="gv" style="color:var(--muted)">' + leagueNameOf(L) + '</span></div></div></div>' : '') +
    '</div>' +

    '<div class="strip">' + stripCells + '</div>' +

    (poLive ? poSection + lgSection : lgSection + poSection) +

    '<div class="section">' +
    '<div class="sec-head"><h2>능력치</h2><div class="ov"><b>' + ov + '</b> 종합</div></div>' +
    '<div class="stats">' + statRows + '</div>' +
    '</div>' +

    '<div class="section">' +
    '<div class="sec-head"><h2>수상 기록</h2><div class="ov">' + G.career.m + '경기 ' + G.career.w + '승</div></div>' +
    '<div class="shelf">' + shelfItems.join('') + '</div>' +
    '</div>' +

    '<div class="acts">' + actHTML + '</div>' +

    /* 어느 단계에서든 바로 은퇴 — 확인 시트를 거친다 */
    '<div class="retirewrap">' +
    '<button class="btn ghost" id="hub-share" type="button" style="margin-bottom:8px">📤 내 커리어 공유하기</button>' +
    '<button class="btn ghost retirebtn" id="retirenow">현역 은퇴</button>' +
    '<div class="rthin"><span>' + stageLabel() + '</span><span>' + (isEN()
      ? ' · summarize your career so far' : ' 단계 · 지금까지 기록으로 총결산') + '</span></div>' +
    '</div>' +

    '<div class="foot"><span class="fnote">' + esc(G.team.name) + ' · ' + stageLabel() + '<br>커리어 ' + G.career.m + '경기 ' + G.career.w + '승 ' + G.career.l + '패 · ' +
    (G.pos === 'L' ? '리시브 정확 ' + (G.career.rcvOk || 0) + '개 · 디그 ' + (G.career.dig || 0) + '개' : G.career.pts + '점') + '</span>' +
    '<button class="linkbtn" id="resetlink">새 커리어 시작</button></div>';
}

/* ----------------------------- league result ------------------------------ */
function leagueTableHTML(lg) {
  let html = '<div class="lgtable">' +
    '<div class="lgrow hd"><span class="rk">#</span><span class="tn">' + (isEN() ? 'Team' : '팀') + '</span>' +
    '<span class="num">' + (isEN() ? 'P' : '경기') + '</span><span class="num">' + (isEN() ? 'W' : '승') + '</span>' +
    '<span class="num">' + (isEN() ? 'L' : '패') + '</span><span class="num pts">' + (isEN() ? 'Pts' : '승점') + '</span></div>';
  lg.rows.forEach((r, i) => {
    const rank = i + 1;
    html += '<div class="lgrow' + (r.me ? ' me' : '') + '">' +
      '<span class="rk">' + rank + '</span>' +
      '<span class="tn">' + esc(r.name) + '</span>' +
      '<span class="num">' + r.m + '</span>' +
      '<span class="num">' + r.w + '</span>' +
      '<span class="num">' + r.l + '</span>' +
      '<span class="num pts">' + r.pts + '</span></div>';
  });
  return html + '</div>';
}

function seasonRecordHTML(lg) {
  const r = lg.rec;
  /* 포지션별 기록 카드 — 리베로는 수비 지표, 세터는 세트 성공 지표를 보여준다 */
  const cells = G.pos === 'L'
    ? [
      { l: '리시브 효율', v: (lg.recvEff || 0) + '%' },
      { l: '리시브 정확', v: (r.rcvOk || 0) + '개' },
      { l: '디그 성공', v: (r.dig || 0) + '개' },
      { l: '디그/수비 성공률', v: (lg.digPct || 0) + '%' }
    ]
    : G.pos === 'S'
      ? [
        { l: '세트 성공률', v: (lg.setPct || 0) + '%' },
        { l: '세트 성공', v: (r.setOk || 0) + '개' },
        { l: '득점', v: r.pts },
        { l: '경기당 득점', v: lg.avg },
        { l: '디그', v: r.dig },
        { l: '서브에이스', v: r.ace }
      ]
      : [
        { l: '득점', v: r.pts },
        { l: '경기당 득점', v: lg.avg },
        { l: '공격성공률', v: r.att ? lg.atkPct + '%' : '—' },
        { l: '디그', v: r.dig },
        { l: '블로킹', v: r.blk },
        { l: '서브에이스', v: r.ace }
      ];
  return '<div class="recdcard' + (G.pos === 'L' ? ' two' : '') + '">' + cells.map(c =>
    '<div class="recd"><div class="rv">' + c.v + '</div><div class="rl">' + c.l + '</div></div>').join('') + '</div>';
}

function highlightsHTML(lg) {
  if (!lg.highlights || !lg.highlights.length) return '';
  return '<div class="hlcard">' + lg.highlights.map(h =>
    '<div class="hl"><span class="hi">' + h.ic + '</span><div class="hb"><b>' + esc(h.t) + '</b>' +
    '<span class="hd2">' + esc(h.d) + '</span></div></div>').join('') + '</div>';
}

function leagueHTML() {
  const lg = G.season.lg;
  const po = G.season.po;
  const qual = !!(po && po.rounds && po.rounds.length);
  const first = qual ? po.rounds[0] : null;
  return '<div class="evscreen">' +
    '<div class="evhead"><div class="evkick">' + lg.year + ' 시즌 · ' + esc(lg.name) + '</div>' +
    '<h2>' + (isEN() ? 'Regular season <em>wrap-up</em>' : '정규리그 <em>최종 순위</em>') + '</h2>' +
    '<p>' + lg.games + '경기 정규리그를 모두 치렀습니다.<br>' +
    (qual ? first.name + ' 진출 · 상대 <b>' + esc(first.oppShort) + '</b>' : '아쉽게 포스트시즌 진출에 실패했습니다.') + '</p></div>' +
    '<div class="kv" style="margin-top:12px">' +
    '<div class="k"><div class="kk">최종 순위</div><div class="vv" style="color:var(--accent)">' + lg.rank + '위</div></div>' +
    '<div class="k"><div class="kk">정규리그 전적</div><div class="vv" style="font-size:16px">' + lg.my.w + '승 ' + lg.my.l + '패</div></div>' +
    '<div class="k"><div class="kk">승점</div><div class="vv">' + lg.my.pts + '</div></div>' +
    '<div class="k"><div class="kk">' + (G.pos === 'L' ? '리시브 효율' : G.pos === 'S' ? '세트 성공률' : '시즌 득점') + '</div><div class="vv">' +
    (G.pos === 'L' ? (lg.recvEff || 0) + '%' : G.pos === 'S' ? (lg.setPct || 0) + '%' : lg.rec.pts) + '</div></div>' +
    '</div>' +

    '<div class="section" style="margin-top:18px">' +
    '<div class="sec-head"><h2>최종 순위표</h2><div class="ov">' + lg.rows.length + '개 팀 · ' + lg.games + '경기</div></div>' +
    leagueTableHTML(lg) +
    '<div class="lgnote">상위 ' + ((po && po.cut) || 4) + '팀 포스트시즌 진출' +
    (lg.absent ? ' · <b style="color:var(--danger)">부상 결장 ' + lg.absent + '경기</b>' : '') + '</div>' +
    '</div>' +

    '<div class="section">' +
    '<div class="sec-head"><h2>내 시즌 개인 기록</h2><div class="ov">' + POS[G.pos].name + '</div></div>' +
    seasonRecordHTML(lg) +
    '</div>' +

    '<div class="section">' +
    '<div class="sec-head"><h2>주요 경기 하이라이트</h2><div class="ov">' + lg.my.m + '경기</div></div>' +
    highlightsHTML(lg) +
    '</div>' +

    '<div id="lgbtn" style="margin-top:20px">' +
    '<button class="btn" id="lgnext">' + (qual ? first.name + ' 진행' : '시즌 결산') + '</button>' +
    '</div></div>';
}

function bindLeague() {
  const b = $('#lgnext');
  if (!b) return;
  b.onclick = () => {
    const po = G.season.po;
    if (po && po.rounds && po.rounds.length) {
      G.turn = 1;
      UI.screen = 'hub';
      save();
      render();
    } else {
      endSeasonNow();
    }
  };
}

function nextOppName() {
  const k = matchKind();
  const o = chooseOpponent(k);
  return o.short + ' · ' + KIND_META[k].short;
}

function bindHub() {
  const jb = $('#jersey-badge');
  if (jb) { jb.style.cursor = 'pointer'; jb.onclick = openJerseySheet; }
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
  /* 상시 현역 은퇴 — 실수로 탭해도 확인 시트에서 한 번 더 물어본다 */
  const hs = $('#hub-share');
  if (hs) hs.onclick = () => openShareModal();
  const rn = $('#retirenow');
  if (rn) rn.onclick = async () => {
    if (UI.busy) return;
    const ok = await confirmSheet({
      title: '정말 현역에서 은퇴할까요?',
      sub: '지금까지 기록으로 총결산이 진행됩니다.',
      yes: '은퇴 확정',
      no: '계속 뛰기'
    });
    if (!ok) return;
    retireNow(stageLabel() + ' 무대에서 스스로 현역 은퇴를 선택했습니다.');
  };
}

function onAction(act) {
  if (UI.busy) return;
  if (act === 'train') openTrain();
  else if (act === 'rest') doRest();
  else if (act === 'media') openMedia();
  else if (act === 'league') runLeague();
  else if (act === 'post') startPostMatch();
  else if (act === 'postskip') askPostSkip();
  else if (act === 'seasonend') endSeasonNow();
  else if (act === 'treat') doTreat();
  else if (act === 'trade') doTradeRequest();
  else if (act === 'shop') openShop();
  else if (act === 'hof') openHofModal();
  else if (act === 'court') openRealCourtHub();
  else if (act === 'leagueview') { UI.screen = 'league'; render(); }
}

/* 포스트시즌 스킵 확인 — 실수 탭을 막되 한 번의 확인으로 진행 */
async function askPostSkip() {
  if (UI.busy) return;
  const po = G.season && G.season.po;
  if (!po || !po.rounds || !po.rounds.length || po.done) return;
  const r = poRound();
  const left = po.rounds.length - po.idx;
  /* 확인 시트가 열린 동안 다른 액션이 겹치지 않게 잠그고, 진행 전에 풀어 준다 */
  UI.busy = true;
  const ok = await confirmSheet({
    title: '포스트시즌을 스킵할까요?',
    sub: (r ? esc(r.name) + ' vs ' + esc(r.oppShort) + '부터 ' : '') + '남은 ' + left + '라운드를 자동으로 진행합니다.<br>' +
      '경기 결과·개인 기록·성장·우승 여부가 모두 반영되고 시즌 결산으로 이어집니다.' +
      (sitOutNow() ? '<br><b style="color:var(--danger)">부상 결장 중</b> — 결장 경기는 팀이 대신 칩니다.' : ''),
    yes: '스킵 진행',
    no: '직접 플레이'
  });
  UI.busy = false;
  if (ok) runPostSkip();
}

/* 정규리그 36/12/8경기 자동 진행 */
function runLeague() {
  if (UI.busy || G.season.lg) return;
  UI.busy = true;
  const cfg = stageLeague();
  toast(cfg.name + ' ' + cfg.games + '경기 진행 중…');
  setTimeout(() => {
    const res = simRegularSeason();
    applySeasonResult(res);
    /* 시즌 중 부상 결장은 이번 리그에서 모두 소화됐다 */
    G.injuryOut = 0;
    G.sitGame = false;
    UI.busy = false;
    UI.screen = 'league';
    save();
    render();
    const grew = G.season.growLog || [];
    if (grew.length) toast('시즌 성적 반영 성장 · ' + grew.map(g => STATS.find(s => s.k === g.k).n + ' +' + g.add).join(' · '));
  }, 480);
}

/* 포스트시즌 / 결승전 한 경기를 실시간 중계로 진행 */
function startPostMatch() {
  const po = G.season.po;
  const r = poRound();
  if (!po || !r || po.done || UI.busy) return;
  if (sitOutNow()) { toast('부상 결장 중입니다 · 다음 경기부터 출전할 수 있어요'); return; }
  const kind = G.stage === 'hs' ? 'hs-cup' : G.stage === 'college' ? 'col-cup'
    : isOverseas() ? 'os-cup' : 'pro-playoff';
  startMatch(kind, {
    opp: { name: r.oppName, short: r.oppShort, rating: r.oppRating, code: r.oppCode, players: oppPlayers(6, r.oppCode || (isOverseas() ? teamCountryCode() : 'KR')) },
    title: r.name + ' ' + (r.myW + r.oppW + 1) + '차전',
    post: true
  });
}

/* ------------------- 포스트시즌 스킵 (남은 경기 자동 진행) ------------------- */
/* 스킵에서 쓰는 랠리 승률 — 실시간 중계의 rallyP와 같은 재료를 쓴다.
   선수 종합 능력 62% + 팀 레이팅 38%, 피로·현지 적응을 반영한다. */
function postRallyP(oppRating) {
  const my = overall() * 0.38 + ((G.team && G.team.rating) || 70) * 0.62;
  let p = 0.5 + (my - (Number(oppRating) || 70)) / 145;
  p -= G.fatigue * 0.0011;
  if (isOverseas() && G.adapt < 70) p -= (70 - G.adapt) * 0.0014;
  if (G.stage === 'hs' || G.stage === 'pro') p += 0.005;
  return clamp(p, 0.30, 0.68);
}

/* 승부처에서 고를 수 있는 가장 좋은 작전의 성공 확률 — 실시간 중계의 승부처와 같은 계산 */
function bestTacticP() {
  const list = TACTICS[G.pos] || TACTICS.OH;
  let best = 0.5;
  list.forEach(t => { const p = tacticProb(t); if (p > best) best = p; });
  return best;
}

/* 스킵용 한 경기 — 실시간 중계와 같은 점 단위 확률로 세트를 끝까지 진행한다.
   그래서 직접 플레이했을 때와 같은 난이도·같은 세트 스코어 분포가 나온다. */
function simPostMatch(oppRating) {
  const p = postRallyP(oppRating);
  /* 실시간 랠리와 같은 압축 — 점수차가 과하게 벌어지지 않게 */
  const q = clamp(0.5 + (p - 0.5) * 0.31, 0.38, 0.62);
  let mySets = 0, oppSets = 0;
  const lines = [];
  let clutchDone = false;
  for (let s = 0; s < 5 && mySets < 3 && oppSets < 3; s++) {
    const tgt = s === 4 ? 15 : 25;
    let a = 0, b = 0, guard = 0;
    while (guard++ < 400) {
      const matchPoint = (a >= tgt - 1 || b >= tgt - 1) && Math.abs(a - b) < 2;
      if (matchPoint && (mySets >= 2 || oppSets >= 2) && !clutchDone) {
        /* 결정적인 세트의 매치포인트 한 점 — 실시간 중계처럼 가장 좋은 작전을 고른 것으로 본다 */
        clutchDone = true;
        if (Math.random() < bestTacticP()) a++; else b++;
      } else if (Math.random() < q) a++; else b++;
      if (Math.max(a, b) >= tgt && Math.abs(a - b) >= 2) break;
    }
    lines.push([a, b]);
    if (a > b) mySets++; else oppSets++;
  }
  return { mySets: mySets, oppSets: oppSets, lines: lines };
}

/* 스킵으로 치른 한 경기의 개인 기록·성장·피로·부상을 실제 경기와 같은 규칙으로 반영 */
function skipMatchApply(win, oppRating) {
  const line = myGameLine(win, oppRating);
  const out = { line: line, gains: [], pop: 0, fat: 0, injured: 0 };
  G.career.m++; G.season.m++;
  if (win) { G.season.w++; G.career.w++; } else G.career.l++;
  G.season.pts += line.pts; G.career.pts += line.pts;
  ['rcv', 'rcvOk', 'rcvErr', 'dig', 'digTry'].forEach(k => {
    const v = line[k] || 0;
    G.season[k] = (G.season[k] || 0) + v;
    G.career[k] = (G.career[k] || 0) + v;
  });
  ['setTry', 'setOk'].forEach(k => {
    const v = line[k] || 0;
    G.season[k] = (G.season[k] || 0) + v;
    G.career[k] = (G.career[k] || 0) + v;
  });
  /* 포스트시즌 인기도 상승 — 실시간 경기와 같은 기준(실업은 낮게) */
  const popBase = isSemi() ? 3 : 6;
  const pop = Math.round(win ? popBase : popBase * 0.35);
  if (pop > 0) { G.popularity = clamp(G.popularity + pop, 0, 100); out.pop = pop; }
  /* 프로 승리 수당 — 실시간 경기와 같은 기준 */
  if (G.stage === 'pro' && win) {
    const bonus = Math.round(salaryKRW() * 0.012);
    if (bonus > 0) G.assets += bonus;
  }
  const fatBefore = G.fatigue;
  G.fatigue = clamp(G.fatigue + rnd(10, 16), 0, 100);
  G.injuryRisk = clamp(G.injuryRisk + rnd(4, 9), 0, 100);
  /* 경기 후 성장 — 승리하면 조금 더 큰 폭 */
  const pool = growthPool();
  const tier = growRoll();
  const picked = [];
  for (let i = 0; i < 3; i++) {
    const k = pick(pool);
    if (picked.indexOf(k) >= 0) continue;
    picked.push(k);
    if (G.stats[k] >= GROW_CAP) continue;
    const dim = growDim(G.stats[k]);
    const add = growAdd(1, 3, tier, win ? 1.2 : 0.8, dim);
    if (!add) continue;
    G.stats[k] = clamp(G.stats[k] + add, 1, GROW_CAP);
    const hit = out.gains.filter(x => x.k === k)[0];
    if (hit) hit.add += add; else out.gains.push({ k: k, add: add });
  }
  /* 경기 중 부상 — 다음 경기부터 결장, 스킵은 그 경기들을 팀에 맡기고 계속 진행한다 */
  if (G.injuryRisk > 62 && Math.random() < 0.28) {
    const turns = rnd(1, 2);
    G.injuryOut = turns;
    G.sitGame = true;
    G.fatigue = clamp(G.fatigue + 15, 0, 100);
    G.injuryRisk = clamp(G.injuryRisk - 20, 0, 100);
    out.injured = turns;
  }
  out.fat = Math.round(G.fatigue - fatBefore);
  return out;
}

/* 남은 포스트시즌을 끝까지 자동 진행 — 라운드·시리즈·세트 스코어를 모아 결과 시트로 보여준다 */
async function runPostSkip() {
  if (UI.busy) return;
  const po = G.season && G.season.po;
  if (!po || !po.rounds || !po.rounds.length || po.done) return;
  UI.busy = true;
  const rounds = [];
  const tot = { m: 0, w: 0, pts: 0, dig: 0, rcv: 0, rcvOk: 0, rcvErr: 0, digTry: 0, setOk: 0, setTry: 0, pop: 0, gains: [], injured: 0, missed: 0 };
  let guard = 0;
  while (!po.done && guard++ < 60) {
    const r = poRound();
    if (!r) break;
    const rec = { name: r.name, opp: r.oppShort, games: [], win: false, myW: 0, oppW: 0, need: r.need };
    while (!r.done && guard++ < 60) {
      const out = sitOutNow();
      let win, mySets, oppSets;
      if (out) {
        /* 결장 — 선수 없이 팀 전력만으로 치른다. 결장 경기를 하나 소화한다. */
        const pWin = clamp(0.5 + (((G.team && G.team.rating) || 70) - (r.oppRating || 70)) * 0.012, 0.18, 0.82);
        const sc = simMatchSets(pWin);
        win = sc[0] > sc[1]; mySets = sc[0]; oppSets = sc[1];
        tot.missed++;
        if ((G.injuryOut || 0) > 0) G.injuryOut = Math.max(0, G.injuryOut - 1);
        G.sitGame = (G.injuryOut || 0) > 0;
      } else {
        const sc = simPostMatch(r.oppRating);
        win = sc.mySets > sc.oppSets; mySets = sc.mySets; oppSets = sc.oppSets;
        const e = skipMatchApply(win, r.oppRating);
        tot.m++; if (win) tot.w++;
        tot.pts += e.line.pts; tot.dig += e.line.dig || 0;
        tot.rcv += e.line.rcv || 0; tot.rcvOk += e.line.rcvOk || 0; tot.rcvErr += e.line.rcvErr || 0;
        tot.digTry += e.line.digTry || 0; tot.setOk += e.line.setOk || 0; tot.setTry += e.line.setTry || 0;
        tot.pop += e.pop;
        if (e.injured) tot.injured++;
        e.gains.forEach(g => {
          const hit = tot.gains.filter(x => x.k === g.k)[0];
          if (hit) hit.add += g.add; else tot.gains.push({ k: g.k, add: g.add });
        });
      }
      const info = recordPostGame(win, mySets, oppSets);
      rec.games.push({ my: mySets, opp: oppSets, w: win, out: out });
      rec.myW = r.myW; rec.oppW = r.oppW; rec.win = r.myW >= r.need;
      if (!info || r.done) break;
    }
    rounds.push(rec);
    if (po.done) break;
  }
  save();

  /* 결과 시트 — 라운드별 시리즈 전적과 세트 스코어, 개인 기록·성장 요약 */
  let rows = '';
  rounds.forEach(rd => {
    rows += row(esc(rd.name) + ' <span style="color:var(--faint)">vs ' + esc(rd.opp) + '</span>',
      (rd.win ? '승리' : '패배') + ' ' + rd.myW + ' : ' + rd.oppW + (rd.need === 1 ? ' (단판)' : ' (' + rd.need + '선승제)'),
      rd.win ? 'up' : 'down');
    const gtxt = rd.games.map(g => (g.out ? '결장' : g.my + ':' + g.opp)).join('  ');
    if (gtxt) rows += '<div class="rrow wrap"><span class="rk">세트 스코어</span><span class="rv">' + gtxt + '</span></div>';
  });
  if (!rounds.length) rows += row('진행', '남은 경기가 없습니다', '');
  rows += row('경기', tot.m + '경기 ' + tot.w + '승 ' + (tot.m - tot.w) + '패', '');
  if (G.pos === 'L') {
    const eff = tot.rcv ? Math.round(((tot.rcvOk - tot.rcvErr) / tot.rcv) * 1000) / 10 : 0;
    const dp = tot.digTry ? Math.round(tot.dig / tot.digTry * 1000) / 10 : 0;
    if (tot.m) rows += row('수비 기록', '리시브 효율 ' + eff + '% · 디그 ' + tot.dig + '개 · 디그 성공률 ' + dp + '%', '');
  } else if (G.pos === 'S') {
    if (tot.m) rows += row('세트 기록', '세트 성공 ' + tot.setOk + '개 · 성공률 ' + (tot.setTry ? Math.round(tot.setOk / tot.setTry * 1000) / 10 : 0) + '% · 득점 ' + tot.pts + '점', '');
  } else if (tot.m) {
    rows += row('득점', tot.pts + '점 · 경기당 ' + (Math.round(tot.pts / tot.m * 10) / 10), 'up');
  }
  if (tot.pop) rows += row('팬 인기도', '+' + tot.pop, 'up');
  if (tot.gains.length) rows += '<div class="rrow wrap"><span class="rk">성장</span><span class="rv up">' + tot.gains.map(g => STATS.find(s => s.k === g.k).n + ' +' + g.add).join(' · ') + '</span></div>';
  if (tot.missed) rows += row('부상 결장', tot.missed + '경기 · 팀이 대신 치렀습니다', 'down');
  if (tot.injured) rows += row('부상 발생', '이번 포스트시즌 중 ' + tot.injured + '회', 'down');
  if (po.champion) rows += row('포스트시즌', '🏆 우승', 'gold');
  else if (po.eliminated) rows += row('포스트시즌', '탈락', 'down');

  UI.busy = false;
  await showResultSheet({
    title: po.champion ? '🏆 포스트시즌 우승!' : po.eliminated ? '포스트시즌 종료' : '포스트시즌 진행 완료',
    sub: '남은 포스트시즌을 자동으로 치렀습니다.' +
      (tot.missed ? ' 부상 결장 ' + tot.missed + '경기는 팀이 대신 치렀습니다.' : '') +
      (po.champion ? ' 시즌 우승을 확정했습니다.' : po.eliminated ? ' 다음 시즌을 준비합니다.' : ''),
    rows: rows,
    btn: po.done ? '시즌 결산' : '계속'
  });
  if (po.done) endSeasonNow();
  else { save(); UI.screen = 'hub'; render(); }
}

/* --------------------------------- actions -------------------------------- */
/* 포지션별 전용 훈련 세트 — 세터·리베로·공격수·미들블로커가 서로 다른 메뉴를 받는다 */
const TRAIN_SETS = {
  OH: [
    { id: 'spike', name: '스파이크 결정력', desc: '오픈 · 후위 공격 마무리', stats: { spike: [4, 6], serve: [1, 1] }, fat: 15 },
    { id: 'recv', name: '리시브 · 수비', desc: '강서브 받아내기 · 코트 커버', stats: { receive: [3, 5], block: [1, 1] }, fat: 13 },
    { id: 'srv', name: '서브 · 백어택', desc: '서브 압박 · 후위 공격 가담', stats: { serve: [3, 5], spike: [1, 1] }, fat: 12 },
    { id: 'phy', name: '체력 · 멘탈', desc: '풀세트를 버티는 힘', stats: { stamina: [3, 5], mental: [1, 3] }, fat: 11 }
  ],
  OP: [
    { id: 'spike', name: '아포짓 강타', desc: '오른쪽에서 내려찍는 결정타', stats: { spike: [3, 5], serve: [1, 1] }, fat: 15 },
    { id: 'blk', name: '블로킹 · 높이', desc: '상대 오픈 공격 차단', stats: { block: [3, 5], receive: [1, 1] }, fat: 13 },
    { id: 'srv', name: '서브 · 파이프', desc: '강서브 · 후위 공격', stats: { serve: [3, 5], spike: [1, 1] }, fat: 12 },
    { id: 'phy', name: '체력 · 멘탈', desc: '풀세트를 버티는 힘', stats: { stamina: [3, 5], mental: [1, 3] }, fat: 11 }
  ],
  MB: [
    { id: 'quick', name: '속공 타이밍', desc: '세터와 호흡 · 빠른 공격', stats: { spike: [3, 6], mental: [1, 2] }, fat: 14 },
    { id: 'blk', name: '블로킹 벽', desc: '리드 · 이동 블로킹', stats: { block: [3, 5], serve: [1, 1] }, fat: 14 },
    { id: 'srv', name: '서브 · 위치선정', desc: '짧은 서브 · 네트 플레이', stats: { serve: [2, 4], receive: [1, 3] }, fat: 11 },
    { id: 'phy', name: '점프 · 체력', desc: '높이를 지키는 점프 근력', stats: { stamina: [3, 5], block: [1, 1] }, fat: 12 }
  ],
  S: [
    { id: 'toss', name: '토스 정밀도', desc: '공격수 손끝에 맞는 토스', stats: { mental: [3, 5], receive: [1, 1] }, fat: 12 },
    { id: 'tact', name: '경기 운영 · 전술', desc: '상대 블로킹 읽기 · 조율', stats: { mental: [3, 5], serve: [1, 1] }, fat: 10 },
    { id: 'blk', name: '블로킹 · 서브', desc: '네트 앞 가담 · 서브 압박', stats: { block: [2, 4], serve: [2, 3] }, fat: 13 },
    { id: 'phy', name: '민첩성 · 체력', desc: '빠른 발과 풀세트 지구력', stats: { stamina: [3, 5], mental: [1, 2] }, fat: 11 }
  ],
  L: [
    { id: 'recv', name: '서브 리시브', desc: '강서브를 정면으로 받아내기', stats: { receive: [2, 3], mental: [0, 1] }, fat: 13 },
    { id: 'dig', name: '디그 · 수비 커버', desc: '몸을 날리는 수비 · 커버', stats: { receive: [1, 3], stamina: [1, 2] }, fat: 14 },
    { id: 'lead', name: '리딩 · 민첩성', desc: '수비 대형 지휘 · 순발력', stats: { mental: [1, 3], stamina: [1, 1] }, fat: 10 },
    { id: 'phy', name: '체력 · 스텝', desc: '끝까지 따라가는 발놀림', stats: { stamina: [1, 3], receive: [0, 1] }, fat: 11 }
  ]
};

function trainGroups() {
  const set = TRAIN_SETS[G.pos] || TRAIN_SETS.OH;
  return set.map(g => ({ id: g.id, name: g.name, desc: g.desc, stats: g.stats, fat: g.fat }));
}

const POS_MG_MAP = {
  OH: ['timing', 'dig'],
  OP: ['timing', 'block'],
  MB: ['block', 'timing'],
  S:  ['timing', 'block'],
  L:  ['dig']
};

const MG_META = {
  timing: {
    tag: '⚡ 타이밍',
    titleByPos: {
      S:  '정밀 토스 · 서브 타이밍',
      MB: '속공 스파이크 타이밍',
      OH: '스파이크 · 서브 타이밍',
      OP: '백어택 · 강서브 타이밍'
    },
    sub: '게이지가 초록 구간에 올 때 타이밍 맞춰 탭하세요!',
    guide: '움직이는 노란 바가 가운데 초록색 구간에 들어왔을 때 [지금 탭!]을 누르세요. 파란 구간은 GOOD, 초록 구간은 PERFECT입니다.'
  },
  dig: {
    tag: '🛡️ 반응속도',
    titleByPos: {
      L:  '리베로 디그 · 리시브',
      OH: '리시브 · 디그 수비'
    },
    sub: '공이 날아오는 코스를 보고 제한 시간 안에 막아내세요!',
    guide: '잠시 후 좌·중·우 중 한 곳에 🏐 공이 뜹니다. 게이지가 다 닳기 전에 공이 뜬 코스를 빠르게 탭하세요!'
  },
  block: {
    tag: '🧱 수싸움',
    titleByPos: {
      MB: '미들 블로킹 수싸움',
      OP: '라이트 블로킹 수싸움',
      S:  '전위 블로킹 수싸움'
    },
    sub: '상대 세터의 움직임을 읽고 공격 코스를 셧아웃하세요!',
    guide: '위쪽 힌트를 보고 상대가 공격할 코스(좌·중·우)를 골라 막으세요. 정확히 맞추면 셧아웃(PERFECT), 옆 코스는 유효 블로킹(GOOD)입니다.'
  }
};

function pickPosMiniGame(pos) {
  const pool = POS_MG_MAP[pos] || ['timing'];
  return pick(pool);
}

function playPosMiniGame(opts) {
  const mode = (opts && opts.mode) || 'train';
  const rounds = mode === 'clutch' ? 1 : 3;
  const kind = (opts && opts.kind) || pickPosMiniGame(G.pos);
  const meta = MG_META[kind];
  const title = (meta.titleByPos && meta.titleByPos[G.pos]) || Object.values(meta.titleByPos)[0];

  return new Promise(resolve => {
    const wrap = document.createElement('div');
    wrap.className = 'mg-wrap';
    wrap.innerHTML =
      '<div class="mg-box" role="dialog" aria-modal="true">' +
      '<div class="mg-head"><span class="mg-tag">' + meta.tag + '</span>' +
      '<span class="mg-round" id="mg-rnd">준비 · ' + rounds + '라운드</span></div>' +
      '<div class="mg-title">' + title + '</div>' +
      '<div class="mg-sub">' + meta.sub + '</div>' +
      '<div class="mg-score">' + Array.from({ length: rounds }, (_, i) => '<div class="mg-pip" data-pip="' + i + '"></div>').join('') + '</div>' +
      '<div class="mg-stage" id="mg-stage">' +
      '<div class="mg-hint" style="text-align:left;line-height:1.55">' + meta.guide + '</div>' +
      '<button class="mg-tap" id="mg-start" type="button">▶ 시작하기</button>' +
      '</div>' +
      '<div class="mg-fb" id="mg-fb"></div>' +
      '</div>';
    document.body.appendChild(wrap);

    const stage = wrap.querySelector('#mg-stage');
    const fb = wrap.querySelector('#mg-fb');
    const rndEl = wrap.querySelector('#mg-rnd');
    const results = [];
    let closed = false;

    const finish = () => {
      if (closed) return;
      closed = true;
      wrap.remove();
      const score = results.reduce((a, r) => a + (r === 'perf' ? 2 : r === 'good' ? 1 : 0), 0);
      const maxScore = rounds * 2;
      const ratio = maxScore > 0 ? score / maxScore : 0;
      const grade = ratio >= 0.75 ? 'perf' : ratio >= 0.4 ? 'good' : 'miss';
      resolve({ kind, results, score, maxScore, grade });
    };

    const runRound = async idx => {
      if (closed) return;
      if (idx >= rounds) { setTimeout(finish, 450); return; }
      rndEl.textContent = (idx + 1) + ' / ' + rounds;
      fb.className = 'mg-fb';
      fb.textContent = '';

      let res = 'miss';
      if (kind === 'timing') res = await runTimingRound(stage, fb, idx);
      else if (kind === 'dig') res = await runDigRound(stage, fb, idx);
      else res = await runBlockRound(stage, fb, idx);

      results.push(res);
      const pip = wrap.querySelector('[data-pip="' + idx + '"]');
      if (pip) pip.classList.add(res);
      setTimeout(() => runRound(idx + 1), 650);
    };

    const startBtn = wrap.querySelector('#mg-start');
    if (startBtn) startBtn.onclick = () => runRound(0);
    else runRound(0);
  });
}

/* 미니게임이 읽는 능력치 — 세이브에 값이 없거나 깨져 있어도 50으로 안전하게 떨어진다
   (예전에 세터 타이밍이 없는 'toss' 스탯을 읽어 초록 구간이 NaN 이 되며 사라졌다) */
function mgStat(v) {
  const n = Number(v);
  return isFinite(n) ? clamp(n, 1, 100) : 50;
}

function runTimingRound(stage, fb, idx) {
  return new Promise(res => {
    /* 세터에게는 전용 '토스' 스탯이 없다 — 토스 정밀도를 올리는 멘탈·리시브를 기준으로 쓴다 */
    const statVal = G.pos === 'S' ? Math.max(mgStat(G.stats.mental), mgStat(G.stats.receive))
      : Math.max(mgStat(G.stats.spike), mgStat(G.stats.serve));
    const perfW = clamp(12 + (statVal - 50) * 0.14, 10, 22);
    const goodW = clamp(perfW + 20, 28, 44);
    const center = rnd(34, 66);
    const speed = 1.15 + idx * 0.18;

    stage.innerHTML =
      '<div class="mg-bar-wrap">' +
      '<div class="mg-zone-good" style="left:' + (center - goodW / 2) + '%;width:' + goodW + '%"></div>' +
      '<div class="mg-zone-perf" style="left:' + (center - perfW / 2) + '%;width:' + perfW + '%"></div>' +
      '<div class="mg-cursor" id="mg-cur" style="left:0%"></div>' +
      '</div>' +
      '<button class="mg-tap" id="mg-hit" type="button">💥 지금 탭!</button>';

    const cur = stage.querySelector('#mg-cur');
    const btn = stage.querySelector('#mg-hit');
    let pos = 5, dir = 1, raf = 0, done = false, last = performance.now();

    const step = now => {
      if (done) return;
      const dt = Math.min(40, now - last);
      last = now;
      pos += dir * speed * (dt / 10);
      if (pos >= 98) { pos = 98; dir = -1; }
      else if (pos <= 2) { pos = 2; dir = 1; }
      cur.style.left = pos + '%';
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);

    btn.onclick = () => {
      if (done) return;
      done = true;
      cancelAnimationFrame(raf);
      btn.disabled = true;
      const diff = Math.abs(pos - center);
      let out = 'miss';
      if (diff <= perfW / 2) {
        out = 'perf';
        fb.className = 'mg-fb perf';
        fb.textContent = '✨ PERFECT! 정타 폭발!';
      } else if (diff <= goodW / 2) {
        out = 'good';
        fb.className = 'mg-fb good';
        fb.textContent = '👍 GOOD! 깔끔한 처리';
      } else {
        fb.className = 'mg-fb miss';
        fb.textContent = '😅 MISS · 타이밍이 엇갈렸어요';
      }
      res(out);
    };
  });
}

function runDigRound(stage, fb, idx) {
  return new Promise(res => {
    const names = ['좌측 코스', '중앙 코스', '우측 코스'];
    const target = rnd(0, 2);
    const rcv = mgStat(G.stats.receive);
    const limitMs = clamp(1280 + (rcv - 50) * 8 - idx * 90, 920, 1650);

    stage.innerHTML =
      '<div class="mg-hint" id="mg-dig-hint">상대 공격수 스파이크 준비 중...</div>' +
      '<div class="mg-lanes" style="margin-top:10px">' +
      names.map((n, i) => '<button class="mg-lane" data-l="' + i + '" type="button" disabled>' +
        '<span class="ball-ic">🛡️</span>' + n + '</button>').join('') +
      '</div>' +
      '<div class="mg-timer"><i id="mg-tm"></i></div>';

    const hint = stage.querySelector('#mg-dig-hint');
    const lanes = $$('.mg-lane', stage);
    const tm = stage.querySelector('#mg-tm');
    let done = false, timerId = 0, start = 0;

    const windup = setTimeout(() => {
      hint.textContent = '⚡ ' + names[target] + ' 강타! 지금 막으세요!';
      lanes.forEach(b => { b.disabled = false; });
      const tgtLane = lanes[target];
      tgtLane.classList.add('hot');
      tgtLane.querySelector('.ball-ic').textContent = '🏐';
      start = performance.now();

      timerId = setInterval(() => {
        if (done) return;
        const elap = performance.now() - start;
        const pct = Math.max(0, 100 - (elap / limitMs) * 100);
        tm.style.width = pct + '%';
        if (elap >= limitMs) {
          done = true;
          clearInterval(timerId);
          lanes.forEach(b => { b.disabled = true; });
          tgtLane.classList.remove('hot');
          tgtLane.classList.add('no');
          fb.className = 'mg-fb miss';
          fb.textContent = '💥 뚫렸습니다 · 반응이 늦었어요';
          res('miss');
        }
      }, 30);
    }, rnd(450, 850));

    lanes.forEach(b => {
      b.onclick = () => {
        if (done) return;
        done = true;
        clearTimeout(windup);
        clearInterval(timerId);
        lanes.forEach(x => { x.disabled = true; x.classList.remove('hot'); });
        const pickIdx = +b.dataset.l;
        const elap = performance.now() - start;
        if (pickIdx === target) {
          b.classList.add('ok');
          if (elap <= limitMs * 0.58) {
            fb.className = 'mg-fb perf';
            fb.textContent = '✨ PERFECT! 슈퍼 디그!';
            res('perf');
          } else {
            fb.className = 'mg-fb good';
            fb.textContent = '👍 GOOD! 받아 올렸습니다';
            res('good');
          }
        } else {
          b.classList.add('no');
          lanes[target].classList.add('hot');
          fb.className = 'mg-fb miss';
          fb.textContent = '😅 방향이 어긋났습니다';
          res('miss');
        }
      };
    });
  });
}

function runBlockRound(stage, fb, idx) {
  return new Promise(res => {
    const names = ['오픈 (좌)', '속공 (중)', '백어택 (우)'];
    const target = rnd(0, 2);
    const readStat = Math.max(mgStat(G.stats.block), mgStat(G.stats.mental));
    const clearCue = Math.random() < clamp(0.45 + (readStat - 50) * 0.008, 0.35, 0.85);
    const cues = [
      '상대 세터가 왼쪽 안테나 쪽을 슬쩍 봅니다...',
      '상대 미들 블로커가 중앙에서 빠르게 뜁니다...',
      '상대 아포짓이 후위에서 강하게 스텝을 밟습니다...'
    ];
    const fakeIdx = (target + rnd(1, 2)) % 3;
    const hintText = clearCue ? cues[target] : '상대 세터가 시선을 숨긴 채 토스합니다... (' + names[fakeIdx] + ' 페인트?)';
    const limitMs = Math.max(1900, 2600 - idx * 180);

    stage.innerHTML =
      '<div class="mg-hint">' + hintText + '</div>' +
      '<div class="mg-lanes" style="margin-top:10px">' +
      names.map((n, i) => '<button class="mg-lane" data-l="' + i + '" type="button">' +
        '<span class="ball-ic">🧱</span>' + n + '</button>').join('') +
      '</div>' +
      '<div class="mg-timer"><i id="mg-tm"></i></div>';

    const lanes = $$('.mg-lane', stage);
    const tm = stage.querySelector('#mg-tm');
    let done = false;
    const start = performance.now();

    const timerId = setInterval(() => {
      if (done) return;
      const elap = performance.now() - start;
      const pct = Math.max(0, 100 - (elap / limitMs) * 100);
      tm.style.width = pct + '%';
      if (elap >= limitMs) {
        done = true;
        clearInterval(timerId);
        lanes.forEach(b => { b.disabled = true; });
        lanes[target].classList.add('hot');
        fb.className = 'mg-fb miss';
        fb.textContent = '⏱️ 점프 타이밍을 놓쳤습니다';
        res('miss');
      }
    }, 40);

    lanes.forEach(b => {
      b.onclick = () => {
        if (done) return;
        done = true;
        clearInterval(timerId);
        lanes.forEach(x => { x.disabled = true; });
        const pickIdx = +b.dataset.l;
        if (pickIdx === target) {
          b.classList.add('ok');
          fb.className = 'mg-fb perf';
          fb.textContent = '🧱 셧아웃! 완벽한 블로킹!';
          res('perf');
        } else if (Math.abs(pickIdx - target) === 1) {
          b.classList.add('hot');
          lanes[target].classList.add('ok');
          fb.className = 'mg-fb good';
          fb.textContent = '✋ 유효 블로킹! 원터치로 속도를 죽였습니다';
          res('good');
        } else {
          b.classList.add('no');
          lanes[target].classList.add('hot');
          fb.className = 'mg-fb miss';
          fb.textContent = '💥 노블록으로 뚫렸습니다';
          res('miss');
        }
      };
    });
  });
}

function openTrain() {
  const gs = trainGroups();
  const eff = G.fatigue > 65 ? 0.55 : G.fatigue > 40 ? 0.8 : 1;
  const form = seasonForm(G.lastSeason);
  const total = eff * (form ? form.mult : 1);
  const el = document.createElement('div');
  el.className = 'sheet-wrap';
  el.innerHTML = '<div class="sheet"><div class="grab"></div>' +
    '<div class="sh-title">' + POS[G.pos].name + ' 맞춤 훈련</div>' +
    '<div class="sh-sub">' + POS[G.pos].code + ' 전용 훈련 세트입니다. 이번 시즌 집중할 훈련을 고르세요.' +
    (eff < 1 ? ' <b style="color:var(--amber)">현재 성장 효율 ' + Math.round(eff * 100) + '%</b>' : '') +
    (form ? '<br><b style="color:' + (form.up === 'down' ? 'var(--danger)' : 'var(--mint)') + '">지난 시즌 ' + form.grade + ' · ' + formTeamText(form) + '</b> → 성장 ' + formMultText(form) : '') +
    '<br><b style="color:var(--amber)">' + growOddsText() + '</b></div>' +
    '<div class="sh-body">' +
    '<button class="act primary" style="width:100%;margin-bottom:10px" id="train-mg">' +
    '<div class="at">🎮 실전 미니게임 훈련</div><div class="as">' + POS[G.pos].name + ' 맞춤 미니게임 · 결과에 따라 성장 보너스!</div></button>' +
    gs.map((g, i) => {
      const keys = Object.keys(g.stats);
      const preview = keys.map(k => {
        const s = STATS.find(x => x.k === k);
        return s.n + ' +' + Math.round(g.stats[k][0] * total) + '~' + Math.round(g.stats[k][1] * total);
      }).join(' · ');
      return '<button class="act" style="width:100%;margin-bottom:8px" data-g="' + i + '">' +
        '<div class="at">' + g.name + '</div><div class="as">' + g.desc + '<br>' + preview + ' · 피로 +' + g.fat + '</div></button>';
    }).join('') + '</div>' +
    '<button class="btn ghost" id="cancel">취소</button></div>';
  document.body.appendChild(el);
  requestAnimationFrame(() => el.classList.add('in'));
  const close = () => { el.classList.remove('in'); setTimeout(() => el.remove(), 180); };
  el.querySelector('#cancel').onclick = close;
  $$('[data-g]', el).forEach(b => b.onclick = () => {
    close();
    doTrain(gs[+b.dataset.g], eff, 1);
  });
  const mgBtn = el.querySelector('#train-mg');
  if (mgBtn) mgBtn.onclick = async () => {
    close();
    const res = await playPosMiniGame({ mode: 'train' });
    const mgMult = res.grade === 'perf' ? 1.45 : res.grade === 'good' ? 1.20 : 0.90;
    const mgLabel = res.grade === 'perf' ? '✨ PERFECT (×1.45)' : res.grade === 'good' ? '👍 GOOD (×1.20)' : '😅 아쉬운 컨디션 (×0.90)';
    doTrain(gs[0], eff, mgMult, mgLabel);
  };
}

async function doTrain(g, eff, mgMult, mgLabel) {
  UI.busy = true;
  const gains = [];
  let any = false;
  const form = seasonForm(G.lastSeason);
  const mult = (form ? form.mult : 1) * (mgMult || 1);
  // 훈련 한 번에 한 번 굴린다 — 터지면 이번 훈련의 모든 능력치에 배수가 붙는다
  const tier = growRoll();
  Object.keys(g.stats).forEach(k => {
    const lo = g.stats[k][0], hi = g.stats[k][1];
    if (hi <= 0) return;
    const dim = growDim(G.stats[k]);
    let add = growAdd(lo, hi, tier, eff * mult, dim);
    if (G.stats[k] >= GROW_CAP) add = 0;
    if (add > 0) {
      G.stats[k] = clamp(G.stats[k] + add, 1, GROW_CAP);
      gains.push(row(STATS.find(s => s.k === k).n, '+' + add, tier.id === 'normal' ? 'up' : tier.cls));
      any = true;
    }
  });
  G.fatigue = clamp(G.fatigue + g.fat, 0, 100);
  G.injuryRisk = clamp(G.injuryRisk + (g.id === 'phy' ? 5 : 3), 0, 100);
  G.season.prep.train = (G.season.prep.train || 0) + 1;
  if (G.hand === 'L' && g.stats.serve && Math.random() < 0.25) {
    G.stats.serve = clamp(G.stats.serve + 1, 1, GROW_CAP);
    gains.push(row('왼손 서브 감각', '+1', 'gold'));
  }
  gains.push(row('피로도', '+' + g.fat, 'down'));
  if (form) gains.push('<div class="rrow wrap"><span class="rk">지난 시즌</span><span class="rv ' + (form.up || '') + '">' + form.grade + ' · ' + formTeamText(form) + ' → 성장 ' + formMultText(form) + '</span></div>');
  if (mgLabel) gains.unshift(row('미니게임 보너스', mgLabel, mgMult >= 1.4 ? 'gold' : mgMult >= 1.1 ? 'up' : 'down'));
  if (!any) gains.unshift(row('성장', '한계에 가깝습니다', 'down'));
  else if (tier.id !== 'normal') gains.unshift(row('훈련 결과', tier.emoji + ' ' + tier.label + '!', tier.cls));
  save();
  UI.busy = false;
  await showResultSheet({
    title: g.name + ' 완료',
    sub: tier.id === 'normal' ? '구슬땀을 흘렸습니다. 다음 경기에 반영됩니다.'
      : tier.id === 'great' ? '오늘은 손끝이 살아 있었습니다. 성장이 크게 튀었습니다!'
        : '한계를 뚫었습니다! 폭발적인 성장입니다.',
    rows: gains.join('')
  });
  finishAction();
}

function doRest() {
  const before = G.fatigue;
  const injured = (G.injuryOut || 0) > 0;
  G.season.prep.rest = (G.season.prep.rest || 0) + 1;
  G.fatigue = clamp(G.fatigue - 35, 0, 100);
  G.injuryRisk = clamp(G.injuryRisk - 14, 0, 100);
  G.stats.mental = clamp(G.stats.mental + 1, 1, GROW_CAP);
  /* 부상 결장은 컨디션이 아니라 경기로 소화한다 — 휴식으로는 결장이 줄지 않는다 */
  if (injured) G.sitGame = true;
  const healed = before - G.fatigue;
  save();
  const rows = row('피로도', '−' + healed, 'up') + row('부상 위험', '−14', 'up') + row('멘탈', '+1', 'up') +
    (injured ? row('부상 결장', G.injuryOut + '경기 · 다음 경기부터 복귀', 'down') : '');
  showResultSheet({
    title: '휴식 & 재활',
    sub: injured
      ? '몸은 회복됐지만 결장은 경기로 소화합니다. 부상 결장 ' + G.injuryOut + '경기는 출전하지 못하고, 그 경기들은 팀이 대신 치릅니다.'
      : '몸을 회복했습니다. 체력 관리도 실력입니다.',
    rows: rows
  }).then(finishAction);
}

/* 치료 · 재활 — 컨디션은 회복되지만 이번 경기는 이미 결장이다.
   해당 경기는 팀이 대신 치르고, 결장을 다 소화한 다음 경기부터 출전한다. */
function doTreat() {
  if (UI.busy) return;
  const wasOut = Math.max(1, G.injuryOut || 0);
  G.injuryOut = Math.max(0, wasOut - 1);
  G.fatigue = clamp(G.fatigue - 12, 0, 100);
  G.injuryRisk = clamp(G.injuryRisk - 8, 0, 100);
  G.stats.mental = clamp(G.stats.mental + 1, 1, GROW_CAP);
  /* 이번 경기를 결장으로 소화 — 포스트시즌이면 팀이 선수 없이 치른 결과가 시리즈에 반영된다 */
  const missed = simMissedGame();
  G.sitGame = G.injuryOut > 0;
  save();
  let rows = row('이번 경기', '결장 (출전 불가)', 'down');
  if (missed) {
    rows += row('팀 경기 결과', (missed.win ? '승리' : '패배') + ' ' + missed.sets, missed.win ? 'up' : 'down');
    if (missed.info) {
      rows += row('시리즈', missed.info.myW + ' : ' + missed.info.oppW + (missed.info.need > 1 ? ' (' + missed.info.need + '선승제)' : ' (단판)'), '');
      if (missed.info.eliminated) rows += row('포스트시즌', '탈락', 'down');
      if (missed.info.champion) rows += row('포스트시즌', '우승', 'gold');
    }
  }
  rows += row('회복', G.injuryOut > 0 ? '결장 ' + G.injuryOut + '경기 남음' : '회복 완료', G.injuryOut > 0 ? 'down' : 'up');
  rows += row('복귀', G.injuryOut > 0 ? '결장을 모두 소화한 뒤' : '다음 경기부터 출전', 'up');
  showResultSheet({
    title: '치료 · 재활',
    sub: G.injuryOut > 0
      ? '이번 경기는 결장입니다. 팀이 대신 치렀고, ' + G.injuryOut + '경기를 더 결장한 뒤 복귀합니다.'
      : '이번 경기는 결장입니다. 팀이 대신 치렀고, 다음 경기부터 출전할 수 있습니다.',
    rows: rows
  }).then(finishAction);
}

/* ----------------------------- 자산 상점 ----------------------------- */
const SHOP_ITEMS = [
  { id: 'shoes', cat: '장비 · 코치', name: '카본 배구화', cost: 3000000, once: true, desc: '체력 +2 · 팬 인기도 +2',
    apply: () => { G.stats.stamina = clamp(G.stats.stamina + 2, 1, GROW_CAP); G.popularity = clamp(G.popularity + 2, 0, 100); } },
  { id: 'sig_shoes', cat: '장비 · 코치', name: '커스텀 시그니처 배구화', cost: 8000000, once: true, desc: '주 스탯 +2 · 팬 인기도 +4',
    apply: () => { const k = POS[G.pos].keys[0]; G.stats[k] = clamp(G.stats[k] + 2, 1, GROW_CAP); G.popularity = clamp(G.popularity + 4, 0, 100); } },
  { id: 'guard', cat: '장비 · 코치', name: '프로 보호대 세트', cost: 5000000, once: true, desc: '리시브 +2 · 부상 위험 −10',
    apply: () => { G.stats.receive = clamp(G.stats.receive + 2, 1, GROW_CAP); G.injuryRisk = clamp(G.injuryRisk - 10, 0, 100); } },
  { id: 'sleeve', cat: '장비 · 코치', name: '맞춤 리커버리 슬리브', cost: 7000000, once: true, desc: '피로 −15 · 부상 위험 −12',
    apply: () => { G.fatigue = clamp(G.fatigue - 15, 0, 100); G.injuryRisk = clamp(G.injuryRisk - 12, 0, 100); } },
  { id: 'cryo', cat: '장비 · 코치', name: '가정용 크라이오 케어기', cost: 45000000, once: true, desc: '체력 +2 · 피로 −25 · 부상 위험 −15',
    apply: () => { G.stats.stamina = clamp(G.stats.stamina + 2, 1, GROW_CAP); G.fatigue = clamp(G.fatigue - 25, 0, 100); G.injuryRisk = clamp(G.injuryRisk - 15, 0, 100); } },
  { id: 'trainer', cat: '장비 · 코치', name: '개인 피지컬 코치', cost: 25000000, once: true, desc: '체력 +3 · 멘탈 +2 · 피로 −15',
    apply: () => { G.stats.stamina = clamp(G.stats.stamina + 3, 1, GROW_CAP); G.stats.mental = clamp(G.stats.mental + 2, 1, GROW_CAP); G.fatigue = clamp(G.fatigue - 15, 0, 100); } },
  { id: 'nutri', cat: '장비 · 코치', name: '전담 스포츠 영양사', cost: 18000000, once: true, desc: '체력 +2 · 피로 −12 · 부상 위험 −8',
    apply: () => { G.stats.stamina = clamp(G.stats.stamina + 2, 1, GROW_CAP); G.fatigue = clamp(G.fatigue - 12, 0, 100); G.injuryRisk = clamp(G.injuryRisk - 8, 0, 100); } },
  { id: 'psych', cat: '장비 · 코치', name: '멘탈 퍼포먼스 코치', cost: 22000000, once: true, desc: '멘탈 +4 · 팬 인기도 +3',
    apply: () => { G.stats.mental = clamp(G.stats.mental + 4, 1, GROW_CAP); G.popularity = clamp(G.popularity + 3, 0, 100); } },
  { id: 'video', cat: '장비 · 코치', name: '전담 전력분석 코치', cost: 40000000, once: true, desc: '주 포지션 핵심 스탯 +3 · 멘탈 +3',
    apply: () => { const k = POS[G.pos].keys[0]; G.stats[k] = clamp(G.stats[k] + 3, 1, GROW_CAP); G.stats.mental = clamp(G.stats.mental + 3, 1, GROW_CAP); } },
  { id: 'suv', cat: '집 · 차 · 자산', name: '프리미엄 전기 SUV', cost: 75000000, once: true, desc: '팬 인기도 +7 · 피로 −8',
    apply: () => { G.popularity = clamp(G.popularity + 7, 0, 100); G.fatigue = clamp(G.fatigue - 8, 0, 100); } },
  { id: 'car', cat: '집 · 차 · 자산', name: '스포츠 세단', cost: 60000000, once: true, desc: '팬 인기도 +6 · 멘탈 +2',
    apply: () => { G.popularity = clamp(G.popularity + 6, 0, 100); G.stats.mental = clamp(G.stats.mental + 2, 1, GROW_CAP); } },
  { id: 'villa', cat: '집 · 차 · 자산', name: '청담 고급 빌라', cost: 450000000, once: true, desc: '팬 인기도 +10 · 멘탈 +3',
    apply: () => { G.popularity = clamp(G.popularity + 10, 0, 100); G.stats.mental = clamp(G.stats.mental + 3, 1, GROW_CAP); } },
  { id: 'apt', cat: '집 · 차 · 자산', name: '한강뷰 아파트', cost: 800000000, once: true, desc: '팬 인기도 +14 · 멘탈 +4 · 체력 +2',
    apply: () => { G.popularity = clamp(G.popularity + 14, 0, 100); G.stats.mental = clamp(G.stats.mental + 4, 1, GROW_CAP); G.stats.stamina = clamp(G.stats.stamina + 2, 1, GROW_CAP); } },
  { id: 'pent', cat: '집 · 차 · 자산', name: '펜트하우스', cost: 2500000000, once: true, desc: '팬 인기도 +25 · 멘탈 +6',
    apply: () => { G.popularity = clamp(G.popularity + 25, 0, 100); G.stats.mental = clamp(G.stats.mental + 6, 1, GROW_CAP); } },
  { id: 'donate_school', cat: '기부 · 팬미팅', name: '모교 배구부 발전기금', cost: 10000000, once: false, desc: '팬 인기도 +8 · 멘탈 +3',
    apply: () => { G.popularity = clamp(G.popularity + 8, 0, 100); G.stats.mental = clamp(G.stats.mental + 3, 1, GROW_CAP); } },
  { id: 'fan_meet', cat: '기부 · 팬미팅', name: '단독 팬미팅 개최', cost: 15000000, once: false, desc: '팬 인기도 +12',
    apply: () => { G.popularity = clamp(G.popularity + 12, 0, 100); } },
  { id: 'charity', cat: '기부 · 팬미팅', name: '자선 애장품 경매', cost: 12000000, once: false, desc: '팬 인기도 +10 · 멘탈 +2',
    apply: () => { G.popularity = clamp(G.popularity + 10, 0, 100); G.stats.mental = clamp(G.stats.mental + 2, 1, GROW_CAP); } },
  { id: 'youth_camp', cat: '기부 · 팬미팅', name: '유소년 배구 캠프', cost: 30000000, once: false, desc: '팬 인기도 +18 · 멘탈 +4',
    apply: () => { G.popularity = clamp(G.popularity + 18, 0, 100); G.stats.mental = clamp(G.stats.mental + 4, 1, GROW_CAP); } }
];

/* 매 시즌 새로운 상품이 섞여 나오도록 시즌 연도 기준으로 8개 품목을 골라 보여 준다 */
function seasonShopItems() {
  const owned = G.owned || [];
  const yr = seasonYear();
  const availOnce = SHOP_ITEMS.filter(it => it.once && owned.indexOf(it.id) < 0);
  const repeat = SHOP_ITEMS.filter(it => !it.once);
  const pickRot = (arr, count, salt) => {
    if (arr.length <= count) return arr.slice();
    const out = [];
    const start = (yr * 3 + salt) % arr.length;
    for (let i = 0; i < count; i++) out.push(arr[(start + i * 2) % arr.length]);
    return out;
  };
  const picked = pickRot(availOnce, 5, 1).concat(pickRot(repeat, 3, 2));
  const seen = {};
  return picked.filter(it => { if (seen[it.id]) return false; seen[it.id] = true; return true; });
}

function openShop() {
  if (!G.owned) G.owned = [];
  const el = document.createElement('div');
  el.className = 'sheet-wrap';
  const renderList = () => {
    const items = seasonShopItems();
    const body = items.map(it => {
      const owned = it.once && G.owned.indexOf(it.id) >= 0;
      const afford = G.assets >= it.cost;
      const dis = owned || !afford;
      const badge = owned ? '보유 중' : wonText(it.cost);
      return '<button class="act wide" data-shop="' + it.id + '"' + (dis ? ' disabled' : '') + ' style="display:flex;align-items:center;justify-content:space-between;gap:10px">' +
        '<div><div class="at">' + esc(it.name) + '</div><div class="as">' + esc(it.cat) + ' · ' + esc(it.desc) + '</div></div>' +
        '<span style="font-weight:800;font-size:13px;white-space:nowrap;color:' + (owned ? 'var(--mint)' : afford ? 'var(--accent)' : 'var(--faint)') + '">' + badge + '</span></button>';
    }).join('');
    el.innerHTML =
      '<div class="sheet">' +
      '<div class="grab"></div>' +
      '<div class="sh-title">자산 상점</div>' +
      '<div class="sh-sub">보유 자산: <b>' + wonText(G.assets) + '</b> · ' + seasonYear() + ' 시즌 입고 상품 (매 시즌 새 상품으로 바뀝니다)</div>' +
      '<div class="sh-body"><div class="actions" style="grid-template-columns:1fr;margin-top:4px;max-height:52vh;overflow-y:auto">' + body + '</div>' +
      '<button class="btn ghost" id="sh-c" style="margin-top:12px">닫기</button></div>' +
      '</div>';
    el.querySelectorAll('[data-shop]').forEach(b => {
      b.onclick = () => {
        const it = SHOP_ITEMS.find(x => x.id === b.dataset.shop);
        if (!it) return;
        if (it.once && G.owned.indexOf(it.id) >= 0) return;
        if (G.assets < it.cost) { toast('자산이 부족합니다'); return; }
        G.assets -= it.cost;
        it.apply();
        if (it.once) G.owned.push(it.id);
        G.career.peak = Math.max(G.career.peak || 0, overall());
        save();
        toast(it.name + ' · 구매 완료');
        renderList();
        render();
      };
    });
    el.querySelector('#sh-c').onclick = () => { el.classList.remove('in'); setTimeout(() => { el.remove(); render(); }, 200); };
  };
  el.onclick = e => { if (e.target === el) { el.classList.remove('in'); setTimeout(() => { el.remove(); render(); }, 200); } };
  document.body.appendChild(el);
  renderList();
  requestAnimationFrame(() => el.classList.add('in'));
}

/* 결장한 경기의 팀 결과 — 포스트시즌 진행 중이면 선수 없이 시뮬레이션한다 */
function simMissedGame() {
  const po = G.season && G.season.po;
  const r = (po && po.rounds && po.rounds.length && !po.done) ? poRound() : null;
  if (!r) return null;
  const teamRating = (G.team && G.team.rating) || 70;
  const diff = teamRating - (r.oppRating || 70);
  const pWin = clamp(0.5 + diff * 0.012, 0.18, 0.82);
  const win = Math.random() < pWin;
  const need = r.need || 1;
  const mySets = win ? need : rnd(0, Math.max(0, need - 1));
  const oppSets = win ? rnd(0, Math.max(0, need - 1)) : need;
  const info = recordPostGame(win, mySets, oppSets);
  return { win: win, sets: mySets + ' : ' + oppSets, info: info };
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
  G.season.prep.media = (G.season.prep.media || 0) + 1;
  const rows = [];
  if (o.id === 'interview') {
    const g = rnd(4, 9) + (G.popularity > 60 ? 2 : 0);
    G.popularity = clamp(G.popularity + g, 0, 100);
    G.fatigue = clamp(G.fatigue + 4, 0, 100);
    G.stats.mental = clamp(G.stats.mental + 1, 1, GROW_CAP);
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
    G.stats.mental = clamp(G.stats.mental + 1, 1, GROW_CAP);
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

/* 상대 팀 선수 이름 — country 에 국가 코드를 넘기면 그 나라 이름 풀을 쓴다.
   예전 호출(boolean)은 false = 한국, true = 지금 리그/국가로 처리한다. */
function oppPlayers(n, country) {
  const g = curGender();
  let code;
  if (typeof country === 'string') code = country;
  else if (country === false) code = 'KR';
  else code = teamCountryCode();
  const arr = [];
  for (let i = 0; i < n; i++) arr.push(playerNameFor(code, g));
  return arr;
}

function chooseOpponent(kind) {
  if (kind === 'hs-league' || kind === 'hs-cup') {
    const hs = hsPool();
    const pool = hs.filter(t => t.short !== G.team.short);
    const o = pool[detIndex(pool.length, 1)] || hs[0];
    return { name: o.name, short: o.short, rating: o.rating + (G.yearIndex - 1) * 2, players: oppPlayers(6, curNat().code) };
  }
  if (kind === 'col-league' || kind === 'col-cup') {
    const cp = collegePool();
    const pool = cp.filter(t => t.short !== G.team.short);
    const o = pool[detIndex(pool.length, 4)] || cp[0];
    return { name: o.name, short: o.short, rating: o.rating + (G.colYear - 1) * 2 + (kind === 'col-cup' ? 2 : 0), players: oppPlayers(6, curNat().code) };
  }
  if (kind === 'intl') {
    const o = pick(intlPool('WORLD'));
    return { name: o.name, short: o.short, code: o.code, flag: o.flag, rating: o.rating, players: oppPlayers(6, o.code) };
  }
  if (kind === 'os-cup') {
    /* 국제 클럽대항전(CEV·AVC 챔피언스리그)은 다른 나라 구단과 붙는다 */
    const pool = clubCupPool().filter(t => t.name !== G.team.name);
    const arr = pool.length ? pool : clubCupPool();
    const o = arr[detIndex(arr.length, 3)] || { name: '페루자 발리', short: '페루자', rating: 88, code: 'IT' };
    return { name: o.name, short: o.short, rating: o.rating + (G.season.m % 3), code: o.code, players: oppPlayers(6, o.code) };
  }
  if (kind === 'os-league') {
    const L = leagueOf();
    const lteams = leagueTeamsOf(L);
    const pool = lteams.filter(t => t.name !== G.team.name);
    const arr = pool.length ? pool : lteams;
    const o = arr[detIndex(arr.length, 3)];
    return { name: o.name, short: o.short, rating: o.rating + (G.season.m % 3), players: oppPlayers(6, teamCountryCode()) };
  }
  if (isSemi()) {
    // 실업 리그전 상대는 실업팀만 — V-리그 구단과 섞이지 않는다
    const sp = poolOf('semi');
    const pool = sp.filter(t => t.short !== G.team.short);
    const arr = pool.length ? pool : sp;
    const o = arr[detIndex(arr.length, 2)];
    return { name: o.name, short: o.short, rating: o.rating + (G.season.m % 3) - 1, players: oppPlayers(6, false) };
  }
  const pp = poolOf('pro');
  const pool = pp.filter(t => t.name !== G.team.name);
  const o = pool[detIndex(pool.length, 2)] || pp[0];
  return { name: o.name, short: o.short, rating: o.rating + (G.season.m % 3) - 1, players: oppPlayers(6, false) };
}

/* 클럽 대항전 상대 풀 — 유럽은 세리에 A1·플루스리가·에펠레르 리기, 아시아는 SV.리그·V-리그 구단 */
function clubCupPool() {
  const L = leagueOf();
  if (!L) return [];
  const keys = (L.key === 'JPN') ? ['JPN', 'KR'] : ['ITA', 'TUR', 'POL'];
  const codeOf = { JPN: 'JP', KR: 'KR', ITA: 'IT', TUR: 'TR', POL: 'PL' };
  const out = [];
  keys.forEach(k => {
    const Lg = LEAGUES[k];
    if (!Lg) return;
    leagueTeamsOf(Lg).forEach(t => {
      out.push({ name: t.name, short: t.short, rating: t.rating, code: codeOf[k] || 'IT' });
    });
  });
  return out;
}

function detIndex(n, salt) {
  const s = G.name + '|' + G.turn + '|' + G.yearIndex + '|' + G.proYear + '|' + G.career.m + '|' + salt;
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 100000;
  return h % n;
}

function rallyP() {
  const myRating = (M.kind === 'intl') ? nationalRating(curNat().code, curGender()) : G.team.rating;
  const my = overall() * 0.38 + myRating * 0.62;
  const opp = Number(M.opp.rating) || 70;
  let p = 0.5 + (my - opp) / 145;
  p -= G.fatigue * 0.0011;
  if (isOverseas() && G.adapt < 70) p -= (70 - G.adapt) * 0.0014;
  if (M.kind === 'intl') p -= 0.02;
  if (M.kind === 'os-cup') p -= 0.02;
  if (M.kind === 'pro-playoff' || M.kind === 'hs-cup') p += 0.005;
  return clamp(p, 0.30, 0.68);
}

/* 실시간 랠리에서 한 점을 따낼 확률 — 전력차는 유지하되 점수차가 과하게 벌어지지 않게 압축 */
function rallyPointP() {
  return clamp(0.5 + (rallyP() - 0.5) * 0.31 + (Math.random() - 0.5) * 0.02, 0.38, 0.62);
}

function doMatch() {
  if (UI.busy) return;
  if (sitOutNow()) { toast('부상 결장 중입니다 · 다음 경기부터 출전할 수 있어요'); return; }
  startMatch(matchKind());
}

function startMatch(kind, opts) {
  if (UI.busy) return;
  UI.busy = true;
  UI.screen = 'match';
  const opp = (opts && opts.opp) ? opts.opp : chooseOpponent(kind);
  if (!opp.players) opp.players = oppPlayers(6, opp.code || teamCountryCode());
  M = {
    kind: kind, opp: opp,
    sets: [], mySets: 0, oppSets: 0,
    a: 0, b: 0, pts: 0, kills: 0,
    rcv: 0, rcvOk: 0, rcvErr: 0, dig: 0, digTry: 0, setTry: 0, setOk: 0,
    clutch: 0, speed: RALLY_MS, over: false, lastWin: true,
    noAdvance: !!(opts && opts.noAdvance),
    post: !!(opts && opts.post),
    title: (opts && opts.title) || kindLabel(kind),
    intlEvent: (opts && opts.intlEvent) || null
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
  if (!M.post) {
    if (M.kind === 'os-cup' && leagueOf()) { const LL = leagueOf(); title = (curGender() === 'F' && LL.cupF) ? LL.cupF : LL.cup; }
    if (M.kind === 'os-league' && leagueOf()) title = leagueOf().name + ' 정규리그';
  }
  /* 국가대항전은 소속 구단이 아니라 국적 국가로 표시한다 */
  const sub = (M.kind === 'intl')
    ? curNat().flag + ' ' + esc(curNat().name) + ' vs ' + (M.opp.flag ? M.opp.flag + ' ' : '') + esc(M.opp.name)
    : esc(M.opp.name) + ' · ' + seasonYear();
  app.innerHTML =
    '<div class="mtop">' +
    '<span class="live"><i></i>생중계</span>' +
    '<div class="mk"><b>' + esc(title) + '</b><span class="mksub' + (M.kind === 'intl' ? ' nat' : '') + '">' + sub + '</span></div>' +
    '<button class="skipbtn" id="skip">빨리감기 »</button>' +
    '</div>' +
    '<div class="board" id="board"></div>' +
    '<div class="setline"><span class="sl-l" id="setlbl"><span class="pulse"></span>1세트 진행 중</span><span class="sl-r" id="setinfo">25점제 · 5세트</span></div>' +
    '<div class="feed" id="feed"></div>';
  const sk = $('#skip');
  if (sk) sk.onclick = () => { if (M) { M.speed = 6; toast('빨리감기'); } };
  renderBoard();
}

/* 스코어보드·결과에 쓰는 내 팀 표기 — 국가대항전이면 국적 국가, 아니면 소속 구단 */
function mySide() {
  if (M && M.kind === 'intl') {
    const n = curNat();
    return { name: n.name, short: n.name, flag: n.flag, isNat: true };
  }
  const t = (G && G.team) || {};
  return { name: t.name || '', short: t.short || t.name || '', flag: '', isNat: false };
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

  b.innerHTML = head + teamRow('me', mySide().short, true) + teamRow('opp', M.opp.short, false);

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

/* 리베로 수비 지표 — 랠리마다 확률적으로 리시브·디그 시도로 집계한다 */
function liberoRallyStats(win) {
  const rcv = G.stats.receive, men = G.stats.mental;
  if (Math.random() < 0.18) {
    M.rcv++;
    const ok = Math.random() < clamp(0.56 + (rcv - 45) * 0.005 + (win ? 0.12 : -0.10), 0.2, 0.92);
    if (ok) M.rcvOk++;
    else if (Math.random() < 0.45) M.rcvErr++;
  }
  if (Math.random() < 0.14) {
    M.digTry++;
    const ok = Math.random() < clamp(0.55 + (rcv - 45) * 0.005 + (men - 45) * 0.002 + (win ? 0.10 : -0.12), 0.2, 0.9);
    if (ok) M.dig++;
  }
}

/* 세터: 랠리마다 토스 시도/성공을 집계한다 */
function setterRallyStats(win) {
  if (Math.random() < 0.34) {
    M.setTry++;
    const men = G.stats.mental;
    const ok = Math.random() < clamp(0.44 + (men - 45) * 0.003 + (win ? 0.06 : -0.06), 0.22, 0.68);
    if (ok) M.setOk++;
  }
}

function rally() {
  const p = rallyPointP();
  const win = Math.random() < p;
  const isL = G.pos === 'L';
  if (isL) liberoRallyStats(win);
  if (G.pos === 'S') setterRallyStats(win);
  if (win) {
    M.a++; M.lastWin = true;
    if (isL) {
      /* 리베로는 득점을 올리지 않는다 — 수비로 살린 팀 득점만 중계 */
      addFeed('me', scoreTag() + '<span class="ft"><b>' + esc(G.name) + '</b> — ' + pick(LIBERO_RALLY_LINES) + '</span>');
    } else if (G.pos === 'S') {
      /* 세터: 직접 득점(덤정·블로킹·서브)은 드물고, 대부분 토스로 공격수를 살린다 */
      if (Math.random() < 0.08) {
        M.pts++;
        M.kills++;
        addFeed('me', scoreTag() + '<span class="ft"><b>' + esc(G.name) + '</b> — ' + pick(PLAYS.S) + '</span>');
      } else {
        const mate = mateName();
        addFeed('me', scoreTag() + '<span class="ft"><b>' + esc(G.name) + '</b>' + (isEN()
          ? '’s set → ' + esc(mate) + ' puts it away'
          : '의 토스 → ' + esc(mate) + ' 공격 성공') + '</span>');
      }
    } else {
      const mine = Math.random() < 0.26;
      if (mine) {
        M.pts++;
        M.kills++;
        let line;
        if (G.hand === 'L' && Math.random() < 0.45) {
          line = pick(LEFT_LINES);
        } else {
          line = pick(PLAYS[G.pos]);
        }
        addFeed('me', scoreTag() + '<span class="ft"><b>' + esc(G.name) + '</b> — ' + line + '</span>');
      } else {
        const mate = mateName();
        addFeed('me', scoreTag() + '<span class="ft">' + esc(mate) + (isEN() ? '’s attack lands' : '의 공격이 통했습니다') + '</span>');
      }
    }
  } else {
    M.b++; M.lastWin = false;
    const oppName = pick(M.opp.players);
    const t = pick(isEN() ? (isL ? OPP_PLAYS_L_EN : OPP_PLAYS_EN) : (isL ? OPP_PLAYS_L : OPP_PLAYS))
      .replace('${n}', oppName).replace('${me}', G.name);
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
  if (G.hand === 'L' && G.pos !== 'L' && (t.stat === 'spike' || t.stat === 'serve')) p += 0.035;
  if (isOverseas() && G.adapt < 60) p -= 0.02;
  return clamp(p, 0.08, 0.94);
}

async function runClutch(tgt) {
  M.clutch++;
  const list = TACTICS[G.pos].map(t => ({ t: t, p: tacticProb(t) }));
  const choice = await new Promise(res => renderClutch(list, res));
  const prob = choice.mgBonus != null ? clamp(choice.p + choice.mgBonus, 0.12, 0.97) : choice.p;
  const ok = choice.forced != null ? !!choice.forced : (Math.random() < prob);
  G.clutchStat.n++;
  if (ok) {
    M.a++; M.lastWin = true;
    /* 리베로는 승부처에서도 득점이 아니라 리시브·디그로 기록된다 */
    if (G.pos === 'L') {
      M.rcv++; M.rcvOk++; M.digTry++; M.dig++;
    } else if (G.pos === 'S') {
      M.setTry++; M.setOk++;
      if (Math.random() < 0.5) M.pts++;
    } else if (Math.random() < 0.6) M.pts++;
    G.clutchStat.w++;
    G.popularity = clamp(G.popularity + (choice.t.pop || 0.6), 0, 100);
    G.stats.mental = clamp(G.stats.mental + 1, 1, GROW_CAP);
  } else {
    M.b++; M.lastWin = false;
    if (G.pos === 'L') { M.rcv++; M.rcvErr++; }
    G.stats.mental = clamp(G.stats.mental - 1, 1, GROW_CAP);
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
      /* 성공 확률은 화면에 내지 않는다 — 고르는 재미를 위해 내부 확률만 쓴다 */
      return '<button class="tact' + (i === 0 ? ' t0' : '') + '" data-i="' + i + '">' +
        '<div><div class="tn">' + t.name + '</div>' +
        '<div class="td"><span class="risk-tag ' + t.risk + '">' + t.riskTxt + '</span>' +
        '<span class="tdinfo"><span class="tds">' + STATS.find(s => s.k === t.stat).n + ' ' + G.stats[t.stat] + '</span>' +
        ' · <span class="tdd">' + t.desc + '</span></span></div></div>' +
        '</button>';
    }).join('') +
    '<button class="tact" id="clutch-mg" style="border-color:rgba(96,165,250,.55);background:rgba(37,99,235,.14)">' +
    '<div><div class="tn">🎮 직접 플레이로 승부</div>' +
    '<div class="td"><span class="tdinfo">' + POS[G.pos].name + ' 맞춤 미니게임 1판 · 성공 시 승부처 확률 대폭 상승!</span></div></div>' +
    '</button>' +
    '<button class="tact" id="clutch-rc" style="border-color:rgba(52,211,153,.55);background:rgba(16,185,129,.12)">' +
    '<div><div class="tn">🏐 리얼 코트 랠리로 직접 승부</div>' +
    '<div class="td"><span class="tdinfo">' + (isEN()
      ? 'Side-view 2D rally · first to 3 · win it to take the clutch point'
      : '사이드뷰 2D 랠리 3점 단판 · 이기면 이 승부처를 가져옵니다') + '</span></div></div>' +
    '</button>' +
    '</div>' +
    '</div>';
  /* 승부처 모달이 열린 동안은 빨리감기 버튼을 숨긴다 (backdrop-filter가 쓰이므로 오버레이를 붙이기 전에) */
  const sk = $('#skip');
  const skDisplay = sk ? sk.style.display : '';
  if (sk) sk.style.display = 'none';
  document.body.appendChild(el);
  $$('.tact[data-i]', el).forEach(b => {
    b.onclick = () => {
      const c = list[+b.dataset.i];
      if (sk) sk.style.display = skDisplay;
      el.remove();
      resolve(c);
    };
  });
  const cmg = el.querySelector('#clutch-mg');
  if (cmg) cmg.onclick = async () => {
    el.style.display = 'none';
    const mgRes = await playPosMiniGame({ mode: 'clutch' });
    const base = list[0];
    const mgBonus = mgRes.grade === 'perf' ? 0.25 : mgRes.grade === 'good' ? 0.10 : -0.10;
    if (sk) sk.style.display = skDisplay;
    el.remove();
    resolve({ t: base.t, p: base.p, mgBonus });
  };
  /* 사이드뷰 2D 리얼 코트 랠리 — 3점 단판 결과가 승부처 승패를 그대로 결정한다 */
  const crc = el.querySelector('#clutch-rc');
  if (crc) crc.onclick = async () => {
    el.style.display = 'none';
    let out = null;
    try {
      out = await rcOpen({ mode: 'clutch', oppShort: M.opp.short, oppRating: M.opp.rating });
    } catch (e) { out = null; }
    if (!out || out.win == null) {
      /* 중간에 닫았으면 승부처 선택지로 되돌린다 — 결과를 잃지 않게 */
      el.style.display = '';
      if (sk) sk.style.display = 'none';
      return;
    }
    const base = list[0];
    if (sk) sk.style.display = skDisplay;
    el.remove();
    resolve({ t: base.t, p: base.p, mgBonus: 0, forced: !!out.win });
  };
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
  /* 국가대표 경기는 리그 시즌 기록과 섞지 않고 커리어·대표팀 기록으로만 남긴다 */
  const isIntlMatch = (kind === 'intl');
  G.career.m++;
  if (!isIntlMatch) G.season.m++;
  if (win) { if (!isIntlMatch) G.season.w++; G.career.w++; } else { G.career.l++; }
  if (!isIntlMatch) G.season.pts += M.pts;
  G.career.pts += M.pts;
  // 리베로 수비 기록 누적
  ['rcv', 'rcvOk', 'rcvErr', 'dig', 'digTry'].forEach(k => {
    if (!isIntlMatch) G.season[k] = (G.season[k] || 0) + (M[k] || 0);
    G.career[k] = (G.career[k] || 0) + (M[k] || 0);
  });
  ['setTry', 'setOk'].forEach(k => {
    if (!isIntlMatch) G.season[k] = (G.season[k] || 0) + (M[k] || 0);
    G.career[k] = (G.career[k] || 0) + (M[k] || 0);
  });

  let popBase = { 'hs-league': 2, 'hs-cup': 5, 'col-league': 3, 'col-cup': 6, 'pro-league': 2.5, 'pro-playoff': 6, 'os-league': 2.5, 'os-cup': 7, 'intl': 8 }[kind] || 2;
  if (isSemi()) popBase = kind === 'pro-playoff' ? 3 : 1.2;
  const pop = Math.round(win ? popBase : popBase * 0.35);
  if (pop > 0) { G.popularity = clamp(G.popularity + pop, 0, 100); rows.push(row('팬 인기도', '+' + pop, 'up')); }

  /* 국가대표 경기는 비시즌에 몰아 열리므로 리그 경기보다 피로 누적을 낮춘다 */
  G.fatigue = clamp(G.fatigue + (isIntlMatch ? rnd(4, 7) : rnd(10, 16)), 0, 100);
  G.injuryRisk = clamp(G.injuryRisk + (isIntlMatch ? rnd(2, 5) : rnd(4, 9)), 0, 100);
  rows.push(row('피로도', '+' + Math.round(G.fatigue - fatBefore), 'down'));

  const pool = growthPool();
  const picked = [];
  // 경기 후 성장에도 확률형 밴드가 붙는다 — 승리하면 성공률·성장량 모두 유리
  const tier = growRoll();
  for (let i = 0; i < 3; i++) {
    const k = pick(pool);
    if (picked.indexOf(k) >= 0) continue;
    picked.push(k);
    const dim = growDim(G.stats[k]);
    if (G.stats[k] >= GROW_CAP) continue;
    const add = growAdd(1, 3, tier, win ? 1.2 : 0.8, dim);
    if (add > 0) {
      G.stats[k] = clamp(G.stats[k] + add, 1, GROW_CAP);
      rows.push(row(STATS.find(s => s.k === k).n, '+' + add, tier.id === 'normal' ? 'up' : tier.cls));
    }
  }
  if (tier.id !== 'normal') rows.push(row('경기 성장', tier.emoji + ' ' + tier.label + '!', tier.cls));

  if (!M.post) {
    if (win) {
      if (kind === 'hs-cup') { G.trophy.cup++; G.season.titles++; addAward(hsCupName() + ' 우승'); rows.push(row('트로피', hsCupName() + ' 우승', 'gold')); }
      if (kind === 'col-cup') { G.season.titles++; addAward(colCupName() + ' 우승'); rows.push(row('트로피', colCupName() + ' 우승', 'gold')); }
      if (kind === 'pro-playoff') {
        G.trophy.league++; G.season.titles++;
        addClubTitle();
        addAward(isSemi() ? '실업 챔피언' : 'V-리그 챔피언');
        rows.push(row('트로피', (isSemi() ? '실업' : 'V-리그') + ' 우승', 'gold'));
      }
      if (kind === 'os-cup') {
        const L = leagueOf();
        const cupName = L ? ((curGender() === 'F' && L.cupF) ? L.cupF : L.cup) : '국제 클럽대회';
        G.trophy.intl++; G.season.titles++; addAward(cupName + ' 우승'); rows.push(row('트로피', cupName + ' 우승', 'gold'));
      }
    }
    if (kind === 'intl') recordIntlMatch(win, rows);
  }

  if (G.stage === 'pro' && win) {
    const bonus = Math.round(salaryKRW() * 0.012);
    if (bonus > 0) { G.assets += bonus; rows.push(row('승리 수당', '+' + wonText(bonus), 'gold')); }
  }

  // injury roll — 다음 경기부터 결장이고, 이번 경기(방금 치른 경기)는 이미 출전했다
  if (G.injuryRisk > 62 && Math.random() < 0.28) {
    const turns = rnd(1, 2);
    G.injuryOut = turns;
    G.sitGame = true;
    G.fatigue = clamp(G.fatigue + 15, 0, 100);
    G.injuryRisk = clamp(G.injuryRisk - 20, 0, 100);
    rows.push(row('부상', turns + '경기 결장 · 회복해도 다음 경기부터', 'down'));
  }
  save();
  return rows;
}

async function finishMatch() {
  if (!M) return;
  M.over = true;
  const win = M.mySets > M.oppSets;
  renderBoard();
  await sleep(480);
  const rows = applyMatchResult(win);
  const score = M.sets.map(s => s.a + ':' + s.b).join('  ');
  const kind = M.kind;
  const mySets = M.mySets, oppSets = M.oppSets, myPts = M.pts;
  const myRcv = M.rcv, myRcvOk = M.rcvOk, myRcvErr = M.rcvErr, myDig = M.dig, myDigTry = M.digTry;
  const mySetTry = M.setTry || 0, mySetOk = M.setOk || 0;
  const oppShort = M.opp.short;
  const post = !!M.post;
  const info = post ? recordPostGame(win, mySets, oppSets) : null;
  const noAdvance = !!M.noAdvance;
  /* 결과 카드의 개인 기록 줄 — 리베로는 득점 대신 리시브·디그 지표 */
  const statTxt = G.pos === 'L'
    ? '리시브 효율 ' + (myRcv ? Math.round(((myRcvOk - myRcvErr) / myRcv) * 1000) / 10 : 0) + '% · 리시브 정확 ' + myRcvOk + '개 · 디그 ' + myDig + '개 · 디그/수비 성공률 ' + (myDigTry ? Math.round(myDig / myDigTry * 1000) / 10 : 0) + '%'
    : G.pos === 'S'
      ? '세트 성공 ' + mySetOk + '개 · 세트 성공률 ' + (mySetTry ? Math.round(mySetOk / mySetTry * 1000) / 10 : 0) + '% · 득점 ' + myPts + '점'
      : '나의 득점 ' + myPts + '점';

  let title = win ? '경기 승리' : '경기 패배';
  const myShort = mySide().short;
  let sub = esc(myShort) + ' <b style="color:var(--accent)">' + mySets + '</b> : <b style="color:var(--danger)">' + oppSets + '</b> ' + esc(oppShort) +
    '<br><span style="color:var(--dim);font-size:12.5px">세트 스코어 ' + score + ' · ' + statTxt + '</span>' +
    (M.kind === 'intl' ? '<br><span style="color:var(--muted);font-size:13px">' + esc(M.title) + '</span>' : '');
  if (info) {
    if (info.title) title = info.title + ' 달성!';
    else if (info.seriesWon) title = '시리즈 승리';
    else if (info.seriesLost) title = '시리즈 패배';
    sub = esc(myShort) + ' <b style="color:var(--accent)">' + mySets + '</b> : <b style="color:var(--danger)">' + oppSets + '</b> ' + esc(oppShort) +
      '<br><span style="color:var(--dim);font-size:12.5px">' + info.roundName + ' ' + info.myW + ' : ' + info.oppW +
      ' (' + (info.need === 1 ? '단판' : info.need + '선승제') + ') · ' + statTxt + '</span>' +
      (info.next ? '<br><span style="color:var(--muted);font-size:13px">다음 · ' + esc(info.next.name) + ' vs ' + esc(info.next.oppShort) + '</span>' : '') +
      (info.champion ? '<br><span style="color:var(--amber);font-size:13.5px">🏆 시즌 우승을 확정했습니다!</span>' : '') +
      (info.eliminated ? '<br><span style="color:var(--danger);font-size:13px">포스트시즌에서 탈락했습니다.</span>' : '');
  }

  const intlFlow = (kind === 'intl' && !!G.intlTour);
  M = null;
  UI.screen = 'hub';
  await showResultSheet({ title: title, sub: sub, rows: rows.join(''), btn: '계속' });
  UI.busy = false;
  if (intlFlow) { save(); advanceIntlFlow(); return; }
  if (noAdvance) { save(); render(); }
  else if (post) {
    if (info && info.seasonOver) {
      toast(info.champion ? '🏆 시즌 우승!' : '시즌 종료 · 결산으로 이동');
      endSeasonNow();
    } else {
      save();
      render();
      if (info && info.next) toast('다음 상대 · ' + info.next.oppShort);
    }
  } else finishAction();
}

/* ------------------------------- pending events --------------------------- */
function renderPending() {
  const ev = G.pending[0];
  const app = $('#app');
  if (ev.type === 'season') { app.innerHTML = seasonHTML(ev.data); bindSeason(ev); return; }
  if (ev.type === 'route') { app.innerHTML = routeHTML(); bindRoute(); return; }
  if (ev.type === 'entry') { app.innerHTML = entryHTML(ev); bindEntry(ev); return; }
  if (ev.type === 'college') { app.innerHTML = collegeHTML(); bindCollege(); return; }
  if (ev.type === 'colchoice') { app.innerHTML = colchoiceHTML(); bindColchoice(); return; }
  if (ev.type === 'draft') { app.innerHTML = draftHTML(ev); bindDraft(ev); return; }
  if (ev.type === 'transfer') { app.innerHTML = transferHTML(ev.data); bindTransfer(ev); return; }
  if (ev.type === 'fa') { app.innerHTML = faHTML(ev); bindFA(ev); return; }
  if (ev.type === 'military') { app.innerHTML = militaryHTML(ev); bindMilitary(ev); return; }
  if (ev.type === 'discharge') { app.innerHTML = dischargeHTML(ev); bindDischarge(ev); return; }
  if (ev.type === 'trade') { app.innerHTML = tradeHTML(ev); bindTrade(ev); return; }
  if (ev.type === 'callup') { app.innerHTML = callupHTML(ev.data); bindCallup(ev); return; }
  if (ev.type === 'national') { app.innerHTML = nationalHTML(ev.data); bindNational(ev); return; }
  if (ev.type === 'intlResult') { app.innerHTML = intlResultHTML(ev.data && ev.data.summary); bindIntlResult(ev); return; }
  if (ev.type === 'intlResume') { app.innerHTML = intlResumeHTML(); bindIntlResume(ev); return; }
  if (ev.type === 'retireOffer') { app.innerHTML = retireOfferHTML(ev.data); bindRetireOffer(ev); return; }
  if (ev.type === 'release') { app.innerHTML = releaseHTML(ev.data); bindRelease(ev); return; }
  if (ev.type === 'veteranOffer') { app.innerHTML = veteranOfferHTML(ev.data.offers); bindVeteranOffer(ev); return; }
  if (ev.type === 'kovoTryout') { app.innerHTML = kovoTryoutHTML(ev); bindKovoTryout(ev); return; }
  if (ev.type === 'retire') {
    const note = (ev.data && ev.data.note) || '';
    G.pending.shift();
    retireNow(note);
    return;
  }
  G.pending.shift(); save(); render();
}

function seasonHTML(d) {
  const yr = d.year;
  const title = isEN()
    ? (d.isPro ? 'Pro year ' + d.proYear
      : d.stage === 'college' ? 'College year ' + (d.colYear || 1)
        : ((curNat().code === 'KR' || curNat().code === 'JP') ? 'HS year ' + d.yearIndex : 'Youth year ' + d.yearIndex))
    : (d.isPro ? ('프로 ' + d.proYear + '년차')
      : d.stage === 'college' ? ('대학 ' + (d.colYear || 1) + '년차')
        : ((curNat().code === 'KR' || curNat().code === 'JP') ? '고' + d.yearIndex : '유스 ' + d.yearIndex + '년차'));
  const rows =
    (d.age != null ? row('나이', ageText(d.age)) : '') +
    (d.aging ? row('종합 능력', d.ovBefore + ' → ' + d.ovAfter + ' (−' + (d.ovBefore - d.ovAfter) + ')', 'down') : '') +
    (d.aging ? '<div class="rrow wrap"><span class="rk">에이징 커브</span><span class="rv down">' + d.agingText + '</span></div>' : '') +
    (d.lgName ? row('정규리그', d.lgRank + '위 / ' + d.lgTeams + '팀 · ' + d.lgW + '승 ' + d.lgL + '패 · ' + d.lgPts + '승점', d.lgRank <= 4 ? 'up' : '') : '') +
    (d.lgName ? row('포스트시즌', d.poTxt, d.poTxt === '우승' ? 'gold' : d.poTxt === '탈락' ? 'down' : '') : '') +
    (d.growth && d.growth.length ? '<div class="rrow wrap"><span class="rk">성장</span><span class="rv up">' + d.growth.map(g => STATS.find(s => s.k === g.k).n + ' +' + g.add).join(' · ') + '</span></div>' : '') +
    (d.growForm
      ? '<div class="rrow wrap"><span class="rk">성장 기준</span><span class="rv ' + (d.growForm.up || '') + '">' + d.growForm.grade + ' · ' + formTeamText(d.growForm) + ' → 성장 ' + formMultText(d.growForm) + '</span></div>'
      : (d.lgName ? '<div class="rrow wrap"><span class="rk">성장 기준</span><span class="rv">기본 성장 흐름</span></div>' : '')) +
    row('경기', d.m + '경기 ' + d.w + '승 ' + (d.m - d.w) + '패') +
    (d.isL
      ? row('리시브 효율', d.recvEff + '%') + row('리시브 정확', d.rcvOk + '개') + row('디그 성공', d.digs + '개') + row('디그/수비 성공률', d.digPct + '%')
      : d.isS
        ? row('세트 성공률', d.setPct + '%') + row('세트 성공', d.setOk + '개') + row('시즌 득점', d.pts + '점')
        : row('시즌 득점', d.pts + '점')) +
    row('팬 인기도', '+' + d.popGain, 'up') +
    (d.awards.length ? row('수상', d.awards.join(' · '), 'gold') : '') +
    (d.isPro ? row('연봉 수령', wonText(d.earned), 'gold') : '') +
    (d.isPro && d.newSalary ? row('다음 시즌 연봉', salaryFmt(d.newSalary), 'up') : '') +
    (d.fa ? row('계약', '만료 · FA 자격 획득', 'gold') : '');

  const headline = d.awards.indexOf('MVP') >= 0 ? 'MVP' : d.poTxt === '우승' ? '우승' : d.awards.length ? d.awards[0] : d.perf >= 70 ? '최고의 시즌' : '시즌 종료';
  const agingNote = d.aging
    ? '<div class="agingbox"><b>에이징 커브</b> — 만 ' + d.age + '세 시즌을 마치며 기량이 하락했습니다.<br>' +
      '신체 능력은 빠르게, 리시브·멘탈은 완만하게 떨어집니다. <span class="adown">종합 ' + d.ovBefore + ' → ' + d.ovAfter + '</span></div>'
    : '';
  return '<div class="evscreen">' +
    '<div class="evhead"><div class="evkick">' + yr + ' 시즌 · 만 ' + (d.age != null ? d.age : G.age) + '세</div>' +
    '<h2>' + title + ' <em>' + headline + '</em></h2>' +
    '<p>' + yr + ' 시즌이 끝났습니다. 기록을 돌아봅니다.</p></div>' +
    '<div class="stats" style="margin-top:6px">' + rows + '</div>' +
    agingNote +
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
function hsOverseasOffers(ev) {
  if (ev && Array.isArray(ev.ovsOffers) && ev.ovsOffers.every(o => !isHomeLeague(o.leagueKey))) return ev.ovsOffers;
  const ov = overall();
  if (ov < 59) {
    if (ev) ev.ovsOffers = [];
    return [];
  }
  const keys = ['JPN', 'ITA', 'POL', 'TUR'].filter(k => {
    const L = LEAGUES[k];
    return L && !isHomeLeague(k);
  });
  const count = ov >= 78 ? 3 : (ov >= 68 ? 2 : 1);
  const pickedKeys = keys.slice(0, count);
  const out = [];
  pickedKeys.forEach((key, idx) => {
    const L = LEAGUES[key];
    if (!L) return;
    const teams = leagueTeamsOf(L).slice().sort((a, b) => ov >= 78 ? b.rating - a.rating : a.rating - b.rating);
    const pool = teams.slice(0, Math.min(4, teams.length));
    const team = pool[Math.min(pool.length - 1, idx)] || teams[0];
    const t = clamp((ov - 59) / 31, 0, 1);
    const raw = L.sal[0] * 0.16 + (L.sal[1] - L.sal[0]) * (0.03 + t * 0.07);
    out.push({
      leagueKey: key, team: team,
      leagueLabel: leagueNameOf(L) + ' · ' + L.country, country: L.country, cur: L.cur,
      salary: Math.round(raw / 10000) * 10000, years: 2
    });
  });
  if (ev) ev.ovsOffers = out;
  return out;
}

function routeHTML() {
  const ev = G.pending && G.pending[0];
  const ov = Math.round(overall());
  const ready = ov >= 68;
  const jp = curNat().code === 'JP';
  const ovsOffers = hsOverseasOffers(ev);
  const ovsHTML = ovsOffers.length
    ? '<div class="section" style="margin-top:18px">' +
      '<div class="sec-head"><h2>🌍 해외 구단 직행 오퍼</h2><div class="ov">' + (ov >= 78 ? 'OVR 78+ 특급' : 'OVR 59+ 달성') + '</div></div>' +
      '<div class="teamlist">' + ovsOffers.map((o, i) => {
        const pay = LEAGUES[o.leagueKey].sym + (o.salary >= 1e6 ? (o.salary / 1e6).toFixed(1).replace(/\.0$/, '') + 'M' : Math.round(o.salary / 1e3) + 'K');
        return '<button class="teamrow" data-hsovs="' + i + '">' +
          '<span class="tname">' + esc(o.team.name) + '</span>' +
          '<span class="tag">' + esc(o.leagueLabel) + ' · 연봉 ' + pay + ' · 2년</span>' +
          '<b class="tr">' + o.team.rating + '</b></button>';
      }).join('') + '</div></div>'
    : '';
  return '<div class="evscreen">' +
    '<div class="evhead"><div class="evkick">고교 졸업 · 진로 선택</div>' +
    '<h2>대학 진학? <em>프로 도전?</em></h2>' +
    '<p>고3 시즌이 끝났습니다. 대학 무대에서 더 키우거나,<br>지금 바로 ' + (jp ? 'SV.리그' : '프로') + ' 무대에 도전할 수 있습니다.</p></div>' +
    '<div class="kv">' +
    '<div class="k"><div class="kk">종합 능력</div><div class="vv">' + ov + '</div></div>' +
    '<div class="k"><div class="kk">고교 통산</div><div class="vv" style="font-size:16px">' + G.career.m + '경기 ' + G.career.w + '승</div></div>' +
    '<div class="k"><div class="kk">수상</div><div class="vv">' + (G.career.awards.length ? G.career.awards.length + '회' : '—') + '</div></div>' +
    '<div class="k"><div class="kk">팬 인기도</div><div class="vv">' + Math.round(G.popularity) + '</div></div>' +
    '</div>' +
    '<div class="hint" style="margin-top:14px">' + (ovsOffers.length
      ? '<b>' + (ov >= 78 ? 'OVR 78 이상 특급 유망주!' : 'OVR 59 이상 달성!') + '</b> 해외 구단에서도 직행 오퍼가 왔습니다. 해외로 바로 떠나거나 국내 대학·드래프트에 도전할 수 있어요.'
      : (ready
        ? '<b>지금 실력이면 ' + (jp ? 'SV.리그 드래프트' : '얼리 드래프트') + '에서도 통합니다.</b> 그래도 대학 3년을 보내면 드래프트 순위와 첫 연봉이 더 올라갑니다.'
        : '대학에서 3년 더 뛰며 스탯과 수상 실적을 쌓으면 드래프트 순위가 크게 올라갑니다.')) + '</div>' +
    '<div style="margin-top:18px">' +
    '<button class="btn" id="tocollege">대학 진학 · ' + esc(jp ? '일본 대학' : 'U-리그') + '</button>' +
    '<button class="btn ghost" id="early">' + (jp ? 'SV.리그 드래프트 도전' : '프로 얼리 드래프트 도전') + '</button>' +
    '</div>' + ovsHTML + '</div>';
}
function bindRoute() {
  const ev = G.pending && G.pending[0];
  const ovsOffers = hsOverseasOffers(ev);
  $('#tocollege').onclick = () => { G.pending.shift(); pushPending({ type: 'college' }); save(); render(); };
  $('#early').onclick = () => { const yr = seasonYear() + 1; G.pending.shift(); pushPending({ type: 'draft', data: { year: yr } }); save(); render(); };
  $$('[data-hsovs]').forEach(b => b.onclick = () => {
    const o = ovsOffers[+b.dataset.hsovs];
    if (!o) return;
    const L = LEAGUES[o.leagueKey];
    G.team = { name: o.team.name, short: o.team.short, rating: o.team.rating, country: L.country, leagueKey: L.key, league: leagueNameOf(L) };
    G.stage = 'pro';
    G.proYear = 1;
    G.age = Math.max(G.age, 19);
    G.proStartYear = seasonYear() + 1;
    G.yearIndex = 0;
    G.turn = 0;
    G.cur = L.cur;
    G.salary = o.salary;
    G.draft = '고졸 해외 직행 (' + leagueNameOf(L) + ')';
    G.adapt = 30;
    G.contractYears = o.years || 2;
    G.nextFA = 1 + (o.years || 2);
    G.popularity = clamp(G.popularity + 4, 0, 100);
    G.pending.shift();
    save(); UI.screen = 'hub'; render();
  });
}

/* ----- 유스 졸업 · 첫 프로 계약 (일본·유럽·미국·브라질 국적) ----- */
/* 자국 리그가 있으면 자국 리그를, 없으면 SV.리그를 먼저 제안한다. */
function entryOffers() {
  const ov = overall();
  const nat = curNat();
  const keys = [];
  if (nat.home) keys.push(nat.home);
  ['JPN', 'ITA', 'TUR', 'POL'].forEach(k => { if (keys.indexOf(k) < 0) keys.push(k); });
  const out = [];
  keys.slice(0, 2).forEach((key, i) => {
    const L = LEAGUES[key];
    if (!L) return;
    const teams = leagueTeamsOf(L).slice().sort((a, b) => a.rating - b.rating);
    const pool = teams.slice(0, Math.min(5, teams.length));
    const team = pool[Math.min(pool.length - 1, i + 1)] || teams[0];
    const t = clamp((ov - 58) / 32, 0, 1);
    const raw = L.sal[0] * 0.18 + (L.sal[1] - L.sal[0]) * (0.04 + t * 0.06);
    out.push({
      kind: 'ovs', leagueKey: key, team: team,
      leagueLabel: leagueNameOf(L) + ' · ' + L.country, country: L.country, cur: L.cur,
      salary: Math.round(raw / 10000) * 10000, years: 2
    });
  });
  return out;
}
function entryHTML(ev) {
  const offers = (ev.data && ev.data.offers) || [];
  return '<div class="evscreen">' +
    '<div class="evhead"><div class="evkick">' + flagHTML(curNat().code) + ' ' + esc(curNat().name) + ' · 유스 졸업</div>' +
    '<h2>첫 프로 <em>계약</em></h2>' +
    '<p>' + esc(youthName()) + ' 무대를 마쳤습니다. 이제 프로 무대에서<br>실력을 증명할 차례입니다.</p></div>' +
    '<div class="kv">' +
    '<div class="k"><div class="kk">종합 능력</div><div class="vv">' + Math.round(overall()) + '</div></div>' +
    '<div class="k"><div class="kk">유스 통산</div><div class="vv" style="font-size:16px">' + G.career.m + '경기 ' + G.career.w + '승</div></div>' +
    '<div class="k"><div class="kk">수상</div><div class="vv">' + (G.career.awards.length ? G.career.awards.length + '회' : '—') + '</div></div>' +
    '<div class="k"><div class="kk">팬 인기도</div><div class="vv">' + Math.round(G.popularity) + '</div></div>' +
    '</div>' +
    '<div class="teamlist" style="margin-top:16px">' + offers.map((o, i) => {
      const pay = LEAGUES[o.leagueKey].sym + (o.salary >= 1e6 ? (o.salary / 1e6).toFixed(1).replace(/\.0$/, '') + 'M' : Math.round(o.salary / 1e3) + 'K');
      return '<button class="teamrow" data-off="' + i + '">' +
        '<span class="tname">' + esc(o.team.name) + '</span>' +
        '<span class="tag">' + esc(o.leagueLabel) + ' · 연봉 ' + pay + '</span>' +
        '<b class="tr">' + o.team.rating + '</b></button>';
    }).join('') + '</div>' +
    '<div class="hint" style="margin-top:14px">연봉은 현지 통화 기준입니다. 계약하면 2시즌을 뛰고 이후 이적·재계약을 협상합니다.</div>' +
    '</div>';
}
function bindEntry(ev) {
  const offers = (ev.data && ev.data.offers) || [];
  $$('[data-off]').forEach(b => b.onclick = () => {
    const o = offers[+b.dataset.off];
    if (!o) return;
    const L = LEAGUES[o.leagueKey];
    G.team = { name: o.team.name, short: o.team.short, rating: o.team.rating, country: L.country, leagueKey: L.key, league: leagueNameOf(L) };
    G.stage = 'pro';
    G.proYear = 1;
    G.age = Math.max(G.age, 19);
    G.proStartYear = seasonYear() + 1;
    G.yearIndex = 0;
    G.turn = 0;
    G.cur = L.cur;
    G.salary = o.salary;
    G.draft = '유스 졸업 · 첫 프로 계약';
    G.adapt = isHomeLeague(L.key) ? 100 : 30;
    G.contractYears = 2;
    G.nextFA = 3;
    G.popularity = clamp(G.popularity + 3, 0, 100);
    G.pending.shift();
    save(); UI.screen = 'hub'; render();
  });
}

/* ----- 대학 선택 (실력 기반 오퍼) ----- */
function collegeOffers(ev) {
  if (ev && Array.isArray(ev.offers) && ev.offers.length) return ev.offers;
  const pool = collegePool().slice().sort((a, b) => b.rating - a.rating);
  const ov = overall();
  const bonus = winRate() * 3 + Math.min(3, ((G.career && G.career.awards) || []).length * 1.2) + ((G.trophy && G.trophy.cup) ? 1.5 : 0);
  const sc = ov + bonus;
  let picked = pool.filter(t => {
    const req = t.rating >= 67 ? 65 : t.rating >= 65 ? 61.5 : t.rating >= 63 ? 58 : 53;
    return sc >= req;
  });
  if (picked.length > 5) picked = picked.slice(0, 5);
  if (picked.length < 2) {
    picked = pool.slice(-2);
  }
  const offers = picked.map(t => {
    const role = sc >= t.rating + 2 ? '에이스 스카우트' : sc >= t.rating - 1 ? '주전 영입' : '육성 제의';
    return Object.assign({}, t, { offerRole: role });
  });
  if (ev) ev.offers = offers;
  return offers;
}

function collegeHTML() {
  const ev = G.pending && G.pending[0];
  const offers = collegeOffers(ev);
  const ov = Math.round(overall());
  const rows = offers.map((t, i) =>
    '<button class="teamrow" data-c="' + i + '">' +
    '<span class="tname">' + t.short + '</span>' +
    '<span class="tag">' + esc(t.offerRole || t.tag || '대학 배구부') + ' · ' + esc(t.tag || '') + '</span>' +
    '<b class="tr">' + t.rating + '</b>' +
    '</button>').join('');
  return '<div class="evscreen">' +
    '<div class="evhead"><div class="evkick">대학 진학 오퍼 · ' + esc(collegeLeagueName()) + '</div>' +
    '<h2>도착한 <em>대학 오퍼</em></h2>' +
    '<p>고교 실력(종합 능력 <b>' + ov + '</b>)과 성적을 보고 <b>' + offers.length + '개 대학</b>에서 입단 제의가 왔습니다.</p></div>' +
    '<div class="teamlist">' + rows + '</div>' +
    '<div class="foot"><span class="fnote">실력이 높을수록 상위권 대학의 오퍼가 옵니다.<br>대학 3년 과정이며, 2시즌 후 프로 조기 지명에 도전할 수 있어요.</span></div>' +
    '</div>';
}
function bindCollege() {
  const ev = G.pending && G.pending[0];
  const offers = collegeOffers(ev);
  $$('[data-c]').forEach(b => b.onclick = () => {
    const t = offers[+b.dataset.c];
    if (!t) return;
    G.team = { name: t.name, short: t.short, rating: t.rating, country: curNat().code, leagueKey: 'COL', league: collegeLeagueName() };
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
    '<p>' + esc(collegeLeagueName()) + ' 두 시즌을 마쳤습니다. 지금 드래프트에 나가면<br>프로 커리어가 한 시즌 빨라집니다.</p></div>' +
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
/* 신인 드래프트 팀 배정 — KOVO 방식.
   1라운드는 하위권 구단에 확률이 높은 추첨(꼴찌 1팀이 1순위를 독식하지 않는다),
   2라운드는 1라운드 역순, 3라운드도 같은 방식으로 이어진다.
   그래서 고졸 지명도 1라운드 후반·2~3라운드에서는 중상위권 구단으로 흩어진다. */
function draftFirstRoundOrder(teams) {
  const pool = (teams || poolOf('pro')).slice().sort((a, b) => a.rating - b.rating); // 약체 → 강호
  const out = [];
  while (pool.length) {
    // 남은 팀 중 약체일수록 큰 추첨 가중치 (n, n-1, … 1)
    const total = pool.reduce((s, t, i) => s + (pool.length - i), 0);
    let r = Math.random() * total;
    let k = pool.length - 1;
    for (let i = 0; i < pool.length; i++) {
      r -= (pool.length - i);
      if (r <= 0) { k = i; break; }
    }
    out.push(pool.splice(k, 1)[0]);
  }
  return out;
}
function draftPickOrder(rounds, teams) {
  const first = draftFirstRoundOrder(teams);
  const n = first.length;
  const picks = [];
  for (let r = 0; r < (rounds || 3); r++) {
    const seq = r % 2 === 0 ? first : first.slice().reverse();
    for (let i = 0; i < seq.length; i++) {
      picks.push({ no: r * n + i + 1, round: r + 1, slot: i + 1, team: seq[i] });
    }
  }
  return picks;
}
/* 성적 밴드 → 지명 순위 범위. 밴드 안에서도 그날 구단 평가·경쟁자 운에 따라 순위가 갈린다. */
const DRAFT_BANDS = [
  { min: 88, lo: 1, hi: 2, salary: 50000000 },
  { min: 81, lo: 2, hi: 4, salary: 42000000 },
  { min: 74, lo: 3, hi: 7, salary: 36000000 },
  { min: 66, lo: 6, hi: 12, salary: 30000000 },
  { min: 58, lo: 9, hi: 16, salary: 26000000 },
  { min: 50, lo: 13, hi: 21, salary: 24000000 }
];
/* SV.리그 신인 계약 — 엔화 기준(¥) */
const DRAFT_BANDS_JP = [
  { min: 88, lo: 1, hi: 2, salary: 12000000 },
  { min: 81, lo: 2, hi: 4, salary: 9000000 },
  { min: 74, lo: 3, hi: 7, salary: 7000000 },
  { min: 66, lo: 6, hi: 12, salary: 6000000 },
  { min: 58, lo: 9, hi: 16, salary: 5000000 },
  { min: 50, lo: 13, hi: 21, salary: 4000000 }
];
/* 선수 국적에 따라 어느 리그의 신인 드래프트로 들어가는지 */
function draftTarget() {
  if (curNat().code === 'JP') {
    const L = LEAGUES.JPN;
    return { key: 'JPN', L: L, name: leagueNameOf(L), teams: leagueTeamsOf(L), cur: L.cur, bands: DRAFT_BANDS_JP, label: 'SV.리그' };
  }
  return { key: 'KR', L: null, name: proLeagueName(), teams: poolOf('pro'), cur: 'KRW', bands: DRAFT_BANDS, label: 'V-리그' };
}
/* 한 번 뽑은 추첨 결과를 이벤트에 남겨 화면을 다시 그려도 같은 구단이 유지된다 */
function draftResult(ev) {
  if (ev && ev.data && ev.data.dr) return ev.data.dr;
  const ov = overall();
  const awards = G.career.awards.length;
  const T = draftTarget();
  const score = ov * 0.82 + awards * 3 + G.career.w * 0.45 + G.popularity * 0.18 + (G.colYear ? 6 + Math.min(G.colYear, 4) * 2 : 0);
  const picks = draftPickOrder(3, T.teams);
  const band = T.bands.find(b => score >= b.min) || null;
  let res;
  if (!band) {
    res = {
      rank: 0, round: 0, slot: 0, cur: T.cur,
      salary: T.key === 'KR' ? 22000000 : T.bands[T.bands.length - 1].salary,
      txt: '미지명', team: null, picks: picks
    };
  } else {
    const rank = rnd(band.lo, band.hi);
    const p = picks[rank - 1] || picks[picks.length - 1];
    res = {
      rank: rank, round: p.round, slot: p.slot, salary: band.salary, cur: T.cur,
      txt: p.round + '라운드 ' + p.slot + '순위',
      team: { name: p.team.name, short: p.team.short, rating: p.team.rating },
      train: p.round >= 3, picks: picks
    };
  }
  if (ev && ev.data) ev.data.dr = res;
  return res;
}

function draftHTML(ev) {
  const draftYear = (ev && ev.data && ev.data.year) || seasonYear() + 1;
  const dr = draftResult(ev);
  const board = [];
  const names = [];
  for (let i = 0; i < 5; i++) names.push(playerNameFor(curNat().code, curGender()));
  for (let no = 1; no <= 5; no++) {
    const isMe = dr.rank === no;
    const p = dr.picks[no - 1];
    board.push('<div class="dpick' + (isMe ? ' me' : '') + '">' +
      '<span class="dn">' + no + '</span>' +
      '<span class="dwho">' + (isMe ? esc(G.name) : names[no - 1]) + '</span>' +
      '<span class="dteam">' + esc(p ? p.team.short : '—') + '</span>' +
      '</div>');
  }
  if (dr.rank > 5) {
    const p = dr.picks[dr.rank - 1];
    if (dr.rank > 6) board.push('<div class="dpick" style="opacity:.45"><span class="dn">…</span><span class="dwho">' + (dr.rank - 6) + '명 더 지명</span><span class="dteam"></span></div>');
    board.push('<div class="dpick me"><span class="dn">' + dr.rank + '</span><span class="dwho">' + esc(G.name) + '</span><span class="dteam">' + esc(p ? p.team.short : '—') + '</span></div>');
  }

  const ov = Math.round(overall());
  const scout = ov >= 75 ? '즉시 전력감. 프로 무대에서도 통할 재목으로 평가됩니다.'
    : ov >= 66 ? '가능성이 큰 선수. 구단 육성 시스템에 따라 빠르게 성장할 수 있습니다.'
      : ov >= 58 ? '기본기는 갖췄지만 결정력이 과제입니다. 시간이 필요합니다.'
        : '평가가 갈리는 선수입니다. 보여줄 시간이 부족했습니다.';

  const T = draftTarget();
  const semiOff = semiTeamFor(G.name);
  const canCollege = G.stage === 'hs';
  const missTxt = isEN()
    ? (T.key !== 'KR'
      ? 'You were not picked.<br>You join <b>' + esc(T.name) + '</b> as a training player and chase your chance there.'
      : 'You were not picked.<br>' + (canCollege
        ? 'Try again in college, or look for a chance with <b>' + esc(semiOff.name) + '</b>.'
        : 'Look for another chance with ' + esc(semiOff.name) + '.'))
    : (T.key !== 'KR'
      ? '아쉽게 지명받지 못했습니다.<br><b>' + esc(T.name) + '</b> 하위권 구단의 수련선수로 입단해 기회를 노립니다.'
      : '아쉽게 지명받지 못했습니다.<br>' + (canCollege
        ? '대학 무대에서 다시 도전하거나, <b>' + esc(semiOff.name) + '</b>에서 기회를 노릴 수 있습니다.'
        : esc(semiOff.name) + '에서 다시 기회를 노립니다.'));
  const pickNote = dr.rank ? '<div class="sh-sub" style="margin-top:6px">' + esc(dr.team.name) + ' 지명' +
    (dr.train ? ' · 수련선수 계약' : '') + '</div>' : '';

  return '<div class="evscreen">' +
    '<div class="evhead"><div class="evkick">' + draftYear + ' ' + esc(T.name) + ' 신인 드래프트</div>' +
    '<h2>프로 <em>신인 드래프트</em></h2>' +
    '<p>' + (G.colYear ? esc(collegeLeagueName()) + ' ' + Math.max(1, G.colYear - 1) + '시즌 · 대학 기록까지 평가에 반영됩니다.' : (curNat().code === 'KR' ? '고교 3년의 기록이 지명 순위를 결정합니다.' : '고교 3년의 기록이 지명 순위를 결정합니다.')) + '</p></div>' +
    '<div class="draftboard">' + board.join('') + '</div>' +
    '<div class="kv" style="margin-top:12px">' +
    '<div class="k"><div class="kk">종합 능력</div><div class="vv">' + ov + '</div></div>' +
    '<div class="k"><div class="kk">' + (G.colYear ? '대학까지 성적' : '고교 성적') + '</div><div class="vv" style="font-size:16px">' + G.career.w + '승 ' + G.career.l + '패</div></div>' +
    '<div class="k"><div class="kk">수상</div><div class="vv">' + (G.career.awards.length ? G.career.awards.length + '회' : '—') + '</div></div>' +
    '<div class="k"><div class="kk">출신</div><div class="vv" style="font-size:16px">' + (G.colYear ? esc(G.team.short) : esc(G.hsSchool || '고교')) + '</div></div>' +
    '</div>' +
    '<div style="text-align:center;margin-top:16px">' +
    '<div class="lbl">지명 결과</div>' +
    '<div style="font-family:\'Black Han Sans\',sans-serif;font-size:30px;color:var(--accent);margin-top:6px">' + dr.txt + '</div>' +
    pickNote +
    '<div class="sh-sub" style="margin-top:8px">' + (dr.rank ? scout : missTxt) + '</div>' +
    '</div>' +
    '<div id="draftbtn" style="margin-top:18px"></div>' +
    '</div>';
}

function bindDraft(ev) {
  const dr = draftResult(ev);
  const holder = $('#draftbtn');
  const draftYear = (ev && ev.data && ev.data.year) || seasonYear() + 1;

  const T = draftTarget();
  const signPro = () => {
    const team = dr.team || T.teams[T.teams.length - 1] || poolOf('pro')[0];
    G.team = T.L
      ? { name: team.name, short: team.short, rating: team.rating, country: T.L.country, leagueKey: T.L.key, league: leagueNameOf(T.L) }
      : { name: team.name, short: team.short, rating: team.rating, country: 'KR', leagueKey: 'KR', league: proLeagueName() };
    G.cur = T.cur;   // KRW 또는 JPY
    G.salary = dr.salary;
    G.stage = 'pro';
    G.proYear = 1;
    G.age = Math.max(G.age, 19);
    G.proStartYear = draftYear;
    G.yearIndex = 0;
    G.turn = 0;
    G.draft = dr.rank ? dr.txt : '수련선수 계약';
    G.adapt = (T.L && !isHomeLeague(T.key)) ? 30 : 100;
    G.contractYears = T.L ? 2 : 3;
    G.nextFA = T.L ? 3 : (G.colYear ? 6 : 7);
    G.pending.shift();
    save();
    UI.screen = 'hub';
    render();
  };

  const signSemi = () => {
    G.team = semiTeamObj(semiTeamFor(G.name));
    G.cur = 'KRW';
    G.salary = dr.salary;
    G.stage = 'pro';
    G.proYear = 1;
    G.age = Math.max(G.age, 19);
    G.proStartYear = draftYear;
    G.yearIndex = 0;
    G.turn = 0;
    G.draft = dr.txt;
    G.adapt = 100;
    G.contractYears = 2;
    G.nextFA = 0;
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

  if (dr.rank > 0) {
    holder.innerHTML = '<button class="btn" id="sign">계약서에 서명</button>';
    $('#sign').onclick = signPro;
    return;
  }
  // 일본 무대는 미지명이어도 하위권 구단 수련선수로 시작
  if (T.key !== 'KR') {
    holder.innerHTML = '<button class="btn" id="sign">수련선수로 입단</button>';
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

/* ----- KOVO 외국인 트라이아웃 & 드래프트 (V-리그 입단 관문) ----- */
/* 트라이아웃 당일의 기량 평가 — 시즌 기량에 직전 시즌 활약·인기도, 당일 컨디션(변동)을 더한다 */
function kovoTryoutScore() {
  const ov = overall();
  const perf = clamp(G.lastPerf || 0, 0, 1);
  const pop = clamp((G.popularity || 0) / 100, 0, 1);
  return Math.round((ov + (perf - 0.45) * 9 + pop * 3 + rnd(-3, 3)) * 10) / 10;
}
/* 트라이아웃 지명 확률 — 실제처럼 커트라인 근처면 미지명이 흔하고,
   초특급이면 거의 확정 지명된다. 화면에는 확률 숫자를 드러내지 않는다. */
function kovoTryoutChance(score) {
  const gate = krImportGate();
  const over = score - gate;                 /* 커트라인 대비 여유 */
  let p;
  if (over < 0) p = clamp(0.30 + over * 0.055, 0.04, 0.30);      /* 기준 미달 */
  else if (over < 4) p = 0.50 + over * 0.09;                     /* 72~76 */
  else if (over < 9) p = 0.86 + (over - 4) * 0.026;              /* 76~81 */
  else p = 0.99;                                                 /* 81+ 초특급 */
  /* 나이 — 어리면 경험 부족, 32세 이상은 구단이 꺼린다 */
  const age = G.age || 26;
  if (age <= 20) p -= (21 - age) * 0.03;
  else if (age >= 32) p -= (age - 31) * 0.05;
  /* 포지션 경쟁 — 외국인 선수는 공격수 자리가 가장 좁다 */
  const posAdj = { OH: -0.05, OP: -0.04, MB: -0.02, S: -0.03, L: -0.08 };
  p += (posAdj[G.pos] || 0);
  return clamp(p, 0.03, 0.985);
}
/* 지난 시즌 하위 구단부터 지명한다 — 기량이 높을수록 앞 순번(하위 구단)에서 뽑힌다 */
function kovoTryoutPick(score) {
  const gate = krImportGate();
  /* 경쟁에서 밀리면 이름이 불리지 않는다 — 미지명 */
  if (Math.random() > kovoTryoutChance(score)) return null;
  const pool = poolOf('pro').slice().sort((a, b) => a.rating - b.rating);
  let idx;
  if (score < gate) idx = pool.length - 1;   /* 기준 미달인데 지명된다면 마지막 순번 */
  else idx = clamp(Math.floor((score - gate) / 4), 0, pool.length - 1);
  return { team: pool[idx], order: idx + 1, clubs: pool.length };
}
function kovoTestRow(score) {
  const s = G.stats || {};
  const spd = Math.round(82 + (s.spike || 60) * 0.38 + (score - overall()) * 1.1);
  const reach = Math.round(288 + (s.block || 60) * 0.66);
  const rcv = Math.round(28 + (s.receive || 60) * 0.62);
  const stm = Math.round(38 + (s.stamina || 60) * 0.56);
  return { spd: spd, reach: reach, rcv: rcv, stm: stm };
}
function kovoGrade(score) {
  const gate = krImportGate();
  if (score >= gate + 8) return 'A';
  if (score >= gate + 2) return 'B';
  if (score >= gate) return 'C';
  return 'D';
}
function kovoRuleBox() {
  const t = kovoTier();
  return '<div class="agingbox" style="margin-top:14px">' +
    '<b>KOVO 외국인 선수 제도</b> — 트라이아웃은 매년 5월 튀르키예 이스탄불에서 남녀부가 함께 열립니다.<br>' +
    (t.asia
      ? '아시아쿼터(일본 남자부) 연봉은 <b>1년차 $' + KOVO_USD.M.asia[0].toLocaleString('en-US') + ' / 2년차부터 $' + KOVO_USD.M.asia[1].toLocaleString('en-US') + '</b>로 정해져 있습니다.'
      : '연봉 상한은 <b>1년차 $' + (curGender() === 'F' ? '250,000' : '400,000') + ' / 2년차부터 $' + (curGender() === 'F' ? '300,000' : '550,000') + '</b>입니다.') +
    '<br>계약은 <b>1년</b>씩이고, 지난 시즌 V-리그에서 뛴 선수는 <b>원소속 구단 우선지명</b>으로 트라이아웃을 면제받습니다.</div>';
}
function kovoTryoutHTML(ev) {
  const d = (ev && ev.data) || {};
  const phase = d.phase || 'intro';
  const ov = Math.round(overall());
  const t = kovoTier();
  const asia = t.asia;
  let body = '';

  if (phase === 'intro') {
    body = '<div class="evhead"><div class="evkick">' + seasonYear() + ' KOVO 외국인선수 트라이아웃 · ' + (asia ? '아시아쿼터' : '외국인 선수') + '</div>' +
      '<h2>KOVO <em>트라이아웃</em></h2>' +
      '<p>이스탄불에서 열리는 트라이아웃에 참가합니다.<br>각 구단 감독·코치 앞에서 기량을 보이고, 드래프트에서 지명을 받아야 V-리그 무대를 밟습니다.</p></div>' +
      '<div class="kv" style="margin-top:6px">' +
      '<div class="k"><div class="kk">종합 능력</div><div class="vv">' + ov + '</div></div>' +
      '<div class="k"><div class="kk">직전 시즌</div><div class="vv" style="font-size:16px">' + perfGrade(G.lastPerf) + '</div></div>' +
      '<div class="k"><div class="kk">포지션</div><div class="vv" style="font-size:16px">' + POS[G.pos].code + '</div></div>' +
      '<div class="k"><div class="kk">나이</div><div class="vv">' + ageText(G.age) + '</div></div>' +
      '</div>' +
      kovoRuleBox() +
      '<div class="hint" style="margin-top:12px">지명을 받지 못하면 이번 시즌 V-리그 무대는 없습니다.</div>' +
      '<div id="ktbtn" style="margin-top:18px"></div>';
  } else if (phase === 'result') {
    const score = d.score || 0;
    const pick = d.pick;
    const gd = kovoGrade(score);
    const ts = kovoTestRow(score);
    const board = (() => {
      if (!pick) return '';
      const rows = [];
      for (let i = 0; i < Math.min(pick.clubs, 7); i++) {
        const isMe = i === pick.order - 1;
        rows.push('<div class="dpick' + (isMe ? ' me' : '') + '">' +
          '<span class="dn">' + (i + 1) + '</span>' +
          '<span class="dwho">' + (isMe ? esc(G.name) : playerNameFor(curNat().code, curGender())) + '</span>' +
          '<span class="dteam">' + esc(poolOf('pro').slice().sort((a, b) => a.rating - b.rating)[i].short) + '</span>' +
          '</div>');
      }
      return '<div class="draftboard" style="margin-top:12px">' + rows.join('') + '</div>';
    })();
    body = '<div class="evhead"><div class="evkick">KOVO 트라이아웃 · 이스탄불 · 결과</div>' +
      '<h2>트라이아웃 <em>평가</em></h2>' +
      '<p>기술·체력 테스트를 마쳤습니다. 구단 스태프들이 지명 순번을 정합니다.</p></div>' +
      '<div class="stats" style="margin-top:6px">' +
      row('스파이크 속도', ts.spd + ' km/h') + row('블로킹 리치', ts.reach + ' cm') +
      row('리시브 안정성', ts.rcv + '%') + row('체력 테스트', ts.stm + '점') +
      row('종합 평가', gd, gd === 'A' || gd === 'B' ? 'up' : gd === 'D' ? 'down' : '') +
      '</div>' +
      (pick
        ? '<div style="text-align:center;margin-top:16px"><div class="lbl">지명 결과</div>' +
          '<div style="font-family:\'Black Han Sans\',sans-serif;font-size:28px;color:var(--accent);margin-top:6px">' + pick.order + '순위 지명</div>' +
          '<div class="sh-sub" style="margin-top:6px">' + esc(pick.team.name) + '</div>' +
          '<div class="sh-sub" style="margin-top:4px">' + esc(kovoTierText()) + '</div></div>' + board
        : '<div class="agingbox" style="margin-top:16px"><b>아쉽게 KOVO 트라이아웃에서 미지명되었습니다.</b><br>구단들의 평가 기준에 미치지 못해 이번 드래프트에서 이름이 불리지 않았습니다.<br>자국 리그와 해외 하부리그에서 다시 기회를 노릴 수 있습니다.</div>') +
      '<div id="ktbtn" style="margin-top:18px"></div>';
  } else {
    const outs = (ev.data && ev.data.lowers) || [];
    body = '<div class="evhead"><div class="evkick">V-리그 무대 없이 · 자국·해외 하부리그</div>' +
      '<h2>하부리그 <em>오퍼</em></h2>' +
      '<p>이번 시즌 V-리그에서는 뛰지 못합니다.<br>대신 자국 리그와 해외 하부리그 구단들이 접근했습니다.</p></div>' +
      (outs.length
        ? '<div class="teamlist" style="margin-top:14px">' + outs.map((o, i) => {
          const LO = LEAGUES[o.leagueKey];
          const pay = (LO ? LO.sym : '') + (o.salary >= 1e6 ? (o.salary / 1e6).toFixed(1).replace(/\.0$/, '') + 'M' : Math.round(o.salary / 1e3) + 'K');
          return '<button class="teamrow" data-lower="' + i + '">' +
            '<span class="tname">' + esc(o.team.name) + '</span>' +
            '<span class="tag">' + esc(o.leagueLabel) + ' · 연봉 ' + pay + '</span>' +
            '<b class="tr">' + o.team.rating + '</b></button>';
        }).join('') + '</div>'
        : '<div class="agingbox" style="margin-top:14px">오퍼를 보낸 구단이 없습니다.</div>') +
      '<div id="ktbtn" style="margin-top:18px"></div>';
  }
  return '<div class="evscreen">' + body + '</div>';
}
function kovoSignKovo(team) {
  const t = kovoTier();
  G.team = { name: team.name, short: team.short, rating: team.rating, country: 'KR', leagueKey: 'KR', league: proLeagueName() };
  G.cur = 'KRW';
  G.salary = t.krw;
  G.contractYears = 1;
  G.nextFA = G.proYear + 1;
  G.adapt = Math.max(G.adapt || 0, 70);
  G.popularity = clamp(G.popularity + 6, 0, 100);
  G.pending.shift();
  save();
  UI.screen = 'hub';
  render();
  showResultSheet({
    title: 'V-리그 입단',
    sub: 'KOVO 외국인 트라이아웃 지명으로 계약했습니다.',
    rows: row('소속', team.name, 'gold') + row('계약', '1년 · ' + kovoTierShort()) +
      row('연봉', wonText(G.salary)) + row('적응도', '새 리그 · 적응이 필요합니다')
  });
}
function kovoSignLower(o) {
  G.team = o.teamObj;
  G.salary = o.salary;
  G.cur = o.cur || 'KRW';
  G.contractYears = Math.max(1, o.years || 1);
  G.nextFA = G.proYear + G.contractYears;
  G.adapt = o.adapt != null ? o.adapt : 55;
  G.popularity = clamp(G.popularity - 2, 0, 100);
  G.pending.shift();
  save();
  UI.screen = 'hub';
  render();
  toast(esc(o.team.short) + '과 ' + G.contractYears + '년 계약했습니다');
}
function bindKovoTryout(ev) {
  const d = (ev.data = ev.data || {});
  const holder = $('#ktbtn');
  if ((d.phase || 'intro') === 'intro') {
    holder.innerHTML = '<button class="btn" id="kt-go">트라이아웃 참가</button>' +
      '<button class="btn ghost" id="kt-pass">참가 포기</button>';
    $('#kt-go').onclick = () => {
      const score = kovoTryoutScore();
      d.score = score;
      d.pick = kovoTryoutPick(score);
      d.phase = 'result';
      save();
      render();
    };
    $('#kt-pass').onclick = () => {
      d.lowers = lowerTierOffers(overall(), G.lastPerf || 0);
      d.phase = 'lower';
      save();
      render();
    };
    return;
  }
  if (d.phase === 'result') {
    if (d.pick) {
      holder.innerHTML = '<button class="btn" id="kt-sign">1년 계약서에 서명</button>' +
        '<button class="btn ghost" id="kt-refuse">지명 거절</button>';
      $('#kt-sign').onclick = () => kovoSignKovo(d.pick.team);
      $('#kt-refuse').onclick = () => {
        d.lowers = lowerTierOffers(overall(), G.lastPerf || 0);
        d.phase = 'lower';
        save();
        render();
      };
    } else {
      holder.innerHTML = '<button class="btn" id="kt-lower">자국·해외 하부리그 오퍼 보기</button>';
      $('#kt-lower').onclick = () => {
        d.lowers = lowerTierOffers(overall(), G.lastPerf || 0);
        d.phase = 'lower';
        save();
        render();
      };
    }
    return;
  }
  /* 하부리그 오퍼 */
  const outs = d.lowers || [];
  $$('[data-lower]').forEach(b => b.onclick = () => {
    const o = outs[+b.dataset.lower];
    if (o) kovoSignLower(o);
  });
  holder.innerHTML = '<button class="btn ghost" id="kt-retire">현역 은퇴</button>';
  $('#kt-retire').onclick = () => {
    G.pending.shift();
    retireNow('V-리그 지명을 받지 못하고 현역에서 물러났습니다.');
  };
}

/* ----- callup (실업 → V-리그) ----- */
function callupHTML(off) {
  return '<div class="evscreen">' +
    '<div class="evhead"><div class="evkick">' + proLeagueName() + ' 콜업</div>' +
    '<h2>' + proLeagueName() + ' <em>콜업</em></h2>' +
    '<p>실업 무대에서의 활약을 지켜본 구단이 부름을 보냈습니다.</p></div>' +
    '<div class="offer">' +
    '<div class="oh"><div class="ol"><span class="lg">V-리그</span>대한민국 · ' + proLeagueName() + '</div>' +
    '<div class="ot">' + esc(off.team.name) + '</div></div>' +
    '<div class="ob">' +
    '<div class="orow"><span>연봉</span><b style="color:var(--amber)">' + wonText(off.salary) + '</b></div>' +
    '<div class="orow"><span>리그 수준</span><b>팀 레이팅 ' + off.team.rating + '</b></div>' +
    '<div class="orow"><span>현재 소속</span><b>' + esc(G.team.name) + '</b></div>' +
    '</div></div>' +
    '<div class="hint" style="margin-top:14px">정식 계약으로 ' + proLeagueName() + ' 무대를 밟을 기회입니다. 잡으면 커리어가 달라집니다.</div>' +
    '<div id="cbtn" style="margin-top:18px"></div>' +
    '</div>';
}

function bindCallup(ev) {
  const off = ev.data;
  const holder = $('#cbtn');
  holder.innerHTML = '<button class="btn" id="accept">콜업 수락</button><button class="btn ghost" id="decline">잔류</button>';
  $('#accept').onclick = () => {
    G.team = { name: off.team.name, short: off.team.short, rating: off.team.rating, country: 'KR', leagueKey: 'KR', league: proLeagueName() };
    G.salary = off.salary;
    G.cur = 'KRW';
    G.contractYears = 3;
    G.nextFA = G.proYear + 3;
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
    '<div class="evhead"><div class="evkick">해외 이적 오퍼 · No. ' + jerseyNo() + '</div>' +
    '<h2>해외 리그 <em>오퍼</em></h2>' +
    '<p>당신의 활약을 지켜본 구단이 접근했습니다.</p></div>' +
    '<div class="offer">' +
    '<div class="oh"><div class="ol"><span class="lg">' + L.key + '</span>' + L.country + ' · ' + leagueNameOf(L) + '</div>' +
    '<div class="ot">' + esc(off.team.name) + '</div></div>' +
    '<div class="ob">' +
    '<div class="orow"><span>연봉</span><b style="color:var(--amber)">' + cur + '</b></div>' +
    '<div class="orow"><span>원화 환산</span><b>' + wonText(krw) + ' <span style="color:' + (diff >= 0 ? 'var(--mint)' : 'var(--danger)') + ';font-size:12px">(' + (diff >= 0 ? '+' : '') + wonText(Math.abs(diff)).replace('원', '') + ')</span></b></div>' +
    '<div class="orow"><span>리그 수준</span><b>팀 레이팅 ' + off.team.rating + '</b></div>' +
    '<div class="orow"><span>국제대회</span><b>' + ((curGender() === 'F' && L.cupF) ? L.cupF : L.cup) + '</b></div>' +
    '</div></div>' +
    '<div class="kv" style="margin-top:12px">' +
    '<div class="k"><div class="kk">현재 소속</div><div class="vv" style="font-size:15px">' + esc(G.team.name) + '</div></div>' +
    '<div class="k"><div class="kk">새 소속</div><div class="vv" style="font-size:15px;color:var(--amber)">' + esc(off.team.name) + '</div></div>' +
    '<div class="k"><div class="kk">현재 연봉</div><div class="vv" style="font-size:15px">' + salaryText() + '</div></div>' +
    '<div class="k"><div class="kk">제안 연봉</div><div class="vv" style="font-size:15px;color:var(--amber)">' + cur + '</div></div>' +
    '</div>' +
    '<div class="hint" style="margin-top:14px">' + (isHomeLeague(L.key)
      ? '<b>홈 리그 복귀</b>입니다. 익숙한 무대에서 바로 전력으로 뛸 수 있습니다.'
      : '<b>현지 적응</b>이 필요합니다. 낯선 언어와 생활 속에서 멘탈 관리가 중요해집니다.') + '</div>' +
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
      country: L.country, leagueKey: L.key, league: leagueNameOf(L)
    };
    G.salary = off.salary;
    G.cur = L.cur;
    G.adapt = isHomeLeague(L.key) ? 100 : 30;
    G.contractYears = 3;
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

/* ----- national team · 국제대회 -------------------------------------------- */
/* 한 해 일정: VNL → 올림픽/아시안게임 → 대륙 선수권 → 세계선수권 (현실 주기 그대로)
   한 대회는 조별리그(예선) 2경기 → 준결승(4강) → 결승/동메달전으로 치른다. */
function nationalHTML(data) {
  data = data || {};
  const n = curNat();
  const year = data.year || seasonYear();
  const comps = (data.comps && data.comps.length) ? data.comps : intlCompsForYear(year, n.code);
  const list = comps.map(k => {
    const c = INTL_COMPS[k];
    if (!c) return '';
    return '<div class="rrow"><span class="rk">' + flagHTML(n.code) + ' ' + esc(c.name) + '</span>' +
      '<span class="rv">' + intlCompCycleText(c) + '</span></div>';
  }).join('');
  const career = G.intlCareer || { games: 0, medals: {}, comps: [] };
  const medalTxt = (career.medals && (career.medals['금'] || career.medals['은'] || career.medals['동']))
    ? '금 ' + (career.medals['금'] || 0) + ' · 은 ' + (career.medals['은'] || 0) + ' · 동 ' + (career.medals['동'] || 0)
    : '—';
  return '<div class="evscreen">' +
    '<div class="evhead"><div class="evkick">' + year + ' 시즌 · 국가대표 발탁</div>' +
    '<h2>' + flagHTML(n.code) + ' ' + esc(n.name) + ' <em>대표팀</em></h2>' +
    '<p>' + flagHTML(n.code) + ' ' + esc(n.name) + ' 대표팀 유니폼을 입을 기회가 찾아왔습니다.<br>올해 국제대회 일정은 아래와 같습니다.</p></div>' +
    '<div class="kv">' +
    '<div class="k"><div class="kk">종합 능력</div><div class="vv">' + Math.round(overall()) + '</div></div>' +
    '<div class="k"><div class="kk">팬 인기도</div><div class="vv">' + Math.round(G.popularity) + '</div></div>' +
    '<div class="k"><div class="kk">대표팀 전력</div><div class="vv">' + nationalRating(n.code, curGender()) + '</div></div>' +
    '<div class="k"><div class="kk">국제대회 메달</div><div class="vv" style="font-size:16px">' + medalTxt + '</div></div>' +
    '</div>' +
    '<div class="section" style="margin-top:16px">' +
    '<div class="sec-head"><h2>올해 국제대회</h2><div class="ov">' + comps.length + '개 대회</div></div>' +
    list +
    '</div>' +
    '<div class="hint" style="margin-top:12px">' + (isEN()
      ? 'Each competition runs <b>2 group matches → semifinal → final / bronze match</b>. ' +
        (curNat().code === 'KR' && G.gender !== 'F'
          ? 'An Asian Games gold or an Olympic medal brings a <b>military exemption</b>.'
          : 'International medals go on your career record.')
      : '합류하면 대회마다 <b>조별리그(예선) 2경기 → 준결승(4강) → 결승·동메달전</b>을 치릅니다. ' +
        (curNat().code === 'KR' && G.gender !== 'F' ? '아시안게임 금메달 · 올림픽 메달이면 <b>병역특례</b>가 주어집니다.' : '국제대회 메달은 커리어 기록에 남습니다.')) + '</div>' +
    '<div id="nbtn" style="margin-top:18px"></div>' +
    '</div>';
}

/* 대회 단계 이름 */
function intlStageName(key, stage) {
  const c = INTL_COMPS[key];
  if (c && c.stageNames && c.stageNames[stage]) return c.stageNames[stage];
  return { group: '조별리그', sf: '준결승', final: '결승', bronze: '3·4위전' }[stage] || '경기';
}
/* 지금 치를 경기의 단계 표기 */
function intlCompStageText(T) {
  const nm = intlStageName(T.key, T.phase);
  if (T.phase === 'group') {
    const n = T.matches.filter(m => m.stage === 'group').length + 1;
    return nm + ' ' + n + '차전';
  }
  return nm;
}
/* 그 대회에 나갈 상대 대표팀 — 세계 대회는 세계 강호, 대륙 대회는 그 대륙 국가 */
function intlTourOpponents(comp, count) {
  const g = curGender();
  const pool = intlPool(comp.scope).map(o => ({ code: o.code, name: o.name, flag: o.flag, rating: (g === 'F' && o.ratingF) ? o.ratingF : o.rating }));
  const strong = pool.slice().sort((a, b) => b.rating - a.rating).slice(0, Math.min(pool.length, 10));
  const out = [];
  while (out.length < count && strong.length) {
    out.push(strong.splice(Math.floor(Math.random() * strong.length), 1)[0]);
  }
  return out;
}
/* 결선(준결승·결승) 상대 — 아직 만나지 않은 강호 중에서 */
function intlKnockoutOpp(T) {
  const comp = INTL_COMPS[T.key] || INTL_COMPS.VNL;
  const g = curGender();
  const faced = T.matches.map(m => m.code);
  const all = intlPool(comp.scope).map(o => ({ code: o.code, name: o.name, flag: o.flag, rating: (g === 'F' && o.ratingF) ? o.ratingF : o.rating }));
  let pool = all.filter(o => faced.indexOf(o.code) < 0);
  if (!pool.length) pool = all;
  const strong = pool.slice().sort((a, b) => b.rating - a.rating).slice(0, Math.max(2, Math.ceil(pool.length * 0.4)));
  return strong[Math.floor(Math.random() * strong.length)];
}
function newIntlTournament(key, year) {
  const comp = INTL_COMPS[key] || INTL_COMPS.VNL;
  return {
    key: key, name: comp.name, year: year, phase: 'group',
    group: intlTourOpponents(comp, 2), koOpp: null,
    matches: [], medal: null, placement: '', done: false
  };
}
function intlCurrentOpp(T) {
  if (!T) return null;
  if (T.phase === 'group') return T.group[T.groupIdx || 0] || T.group[0] || null;
  return T.koOpp || null;
}
/* 대표팀 합류 → 올해 일정의 첫 대회부터 시작 */
function startNextIntlComp() {
  if (!G.intlQueue || !G.intlQueue.length) {
    G.intlQueue = [];
    save();
    UI.screen = 'hub';
    render();
    return;
  }
  const key = G.intlQueue.shift();
  const comp = INTL_COMPS[key] || INTL_COMPS.VNL;
  G.intlTour = newIntlTournament(key, G.intlYear || seasonYear());
  save();
  toast(comp.name + ' 개막');
  startIntlNextMatch();
}
function startIntlNextMatch() {
  const T = G.intlTour;
  if (!T || T.done || UI.busy) return;
  const o = intlCurrentOpp(T);
  if (!o) { finishIntlTournament('', []); return; }
  const stageTxt = intlCompStageText(T);
  const comp = INTL_COMPS[T.key] || INTL_COMPS.VNL;
  if (sitOutNow()) {
    const natR = nationalRating(curNat().code, curGender());
    const pWin = clamp(0.5 + (natR - (Number(o.rating) || 70)) / 160 - 0.04, 0.22, 0.78);
    const win = Math.random() < pWin;
    const mySets = win ? 3 : rnd(0, 2);
    const oppSets = win ? rnd(0, 2) : 3;
    G.injuryOut = Math.max(0, (G.injuryOut || 0) - 1);
    G.sitGame = G.injuryOut > 0;
    G.fatigue = clamp(G.fatigue - 10, 0, 100);
    const rows = [
      row('이번 경기', '결장 (출전 불가)', 'down'),
      row('팀 경기 결과', curNat().flag + ' ' + esc(curNat().name) + ' ' + mySets + ' : ' + oppSets + ' ' + (o.flag ? o.flag + ' ' : '') + esc(o.name), win ? 'up' : 'down')
    ];
    recordIntlMatch(win, rows, { mySets: mySets, oppSets: oppSets, satOut: true });
    save();
    showResultSheet({
      title: comp.short + ' · ' + stageTxt + ' (부상 결장)',
      sub: G.injuryOut > 0
        ? '이번 경기는 결장입니다. 팀이 대신 치렀고, ' + G.injuryOut + '경기를 더 결장한 뒤 복귀합니다.'
        : '이번 경기는 결장입니다. 팀이 대신 치렀고, 다음 경기부터 출전할 수 있습니다.',
      rows: rows.join('')
    }).then(advanceIntlFlow);
    return;
  }
  startMatch('intl', {
    opp: { name: o.name, short: o.name, code: o.code, flag: o.flag, rating: o.rating, players: oppPlayers(6, o.code) },
    title: comp.short + ' · ' + stageTxt,
    noAdvance: true,
    intlEvent: { key: T.key, name: T.name, stage: stageTxt, phase: T.phase }
  });
}
/* 경기 하나를 대회 기록에 넣고 다음 단계로 넘긴다 */
function recordIntlMatch(win, rows, opts) {
  const T = G.intlTour;
  const satOut = !!(opts && opts.satOut);
  if (!satOut) {
    G.nationalGames++;
    if (!G.intlCareer) G.intlCareer = { games: 0, medals: {}, comps: [] };
    G.intlCareer.games = (G.intlCareer.games || 0) + 1;
  }
  if (!T) return;
  const o = intlCurrentOpp(T) || { code: '', name: '' };
  const myS = (opts && opts.mySets != null) ? opts.mySets : M.mySets;
  const oppS = (opts && opts.oppSets != null) ? opts.oppSets : M.oppSets;
  T.matches.push({ stage: T.phase, code: o.code, name: o.name, my: myS, opp: oppS, w: !!win });

  if (T.phase === 'group') {
    const gc = T.matches.filter(m => m.stage === 'group');
    const wins = gc.filter(m => m.w).length;
    if (gc.length < 2) {
      T.groupIdx = gc.length;
      rows.push(row('조별리그', wins + '승 ' + (gc.length - wins) + '패', wins ? 'up' : 'down'));
      return;
    }
    if (wins === 0) { finishIntlTournament('조별리그 탈락', rows); return; }
    T.phase = 'sf';
    T.koOpp = intlKnockoutOpp(T);
    rows.push(row('조별리그', wins + '승 ' + (2 - wins) + '패 · ' + intlStageName(T.key, 'sf') + ' 진출', 'up'));
    return;
  }
  if (T.phase === 'sf') {
    if (win) {
      T.phase = 'final';
      T.koOpp = intlKnockoutOpp(T);
      rows.push(row(intlStageName(T.key, 'sf'), '승리 · 결승 진출', 'gold'));
    } else {
      T.phase = 'bronze';
      T.koOpp = intlKnockoutOpp(T);
      rows.push(row(intlStageName(T.key, 'sf'), '패배 · 동메달 결정전', 'down'));
    }
    return;
  }
  if (T.phase === 'final') { finishIntlTournament(win ? '금' : '은', rows); return; }
  if (T.phase === 'bronze') { finishIntlTournament(win ? '동' : '4위', rows); }
}
/* 대회 성적 표기 — VNL은 조별리그 대신 '예선'으로 부른다 */
function intlPlaceLabel(placement, key) {
  const map = {
    '금': '금메달', '은': '은메달', '동': '동메달',
    '4위': '4위', '조별리그 탈락': (key === 'VNL') ? '예선 탈락' : '조별리그 탈락'
  };
  return map[placement] || '본선 진출';
}
/* 대회 종료 — 메달·기록·병역특례 반영 */
function finishIntlTournament(placement, rows) {
  const T = G.intlTour;
  if (!T) return;
  const comp = INTL_COMPS[T.key] || INTL_COMPS.VNL;
  const medal = (placement === '금' || placement === '은' || placement === '동') ? placement : '';
  T.done = true; T.placement = placement; T.medal = medal;
  const label = intlPlaceLabel(placement, T.key);
  if (medal) {
    addAward(comp.name + ' ' + label);
    if (medal === '금') G.trophy.intl++;
    rows.push(row('대회 결과', comp.name + ' ' + label, medal === '금' ? 'gold' : 'up'));
  } else {
    rows.push(row('대회 결과', comp.name + ' · ' + label, 'down'));
  }
  const exemptable = (T.key === 'AG' && medal === '금') || (T.key === 'OG' && !!medal);
  if (exemptable && curNat().code === 'KR' && G.gender !== 'F' && (G.military === 'unserved' || G.military == null || G.military === 'sangmu')) {
    const wasSangmu = (G.military === 'sangmu');
    G.military = 'exempt';
    G.militaryLeft = 0;
    // 상무 복무 중 특례를 받으면 원래 소속팀으로 돌아온다
    if (wasSangmu && G.sangmuPrev) { G.team = G.sangmuPrev; G.sangmuPrev = null; G.cur = 'KRW'; }
    rows.push(row('병역', '병역특례 부여', 'gold'));
  }
  if (!G.intlCareer) G.intlCareer = { games: 0, medals: {}, comps: [] };
  if (!G.intlCareer.medals) G.intlCareer.medals = {};
  if (medal) G.intlCareer.medals[medal] = (G.intlCareer.medals[medal] || 0) + 1;
  if (!G.intlCareer.comps) G.intlCareer.comps = [];
  G.intlCareer.comps.push({ key: T.key, name: comp.name, year: T.year, placement: placement });
  save();
}
/* 경기 결과 시트를 닫은 뒤 — 다음 경기 또는 대회 요약 */
function advanceIntlFlow() {
  const T = G.intlTour;
  if (!T) { finishAction(); return; }
  if (!T.done) {
    setTimeout(() => startIntlNextMatch(), 380);
    return;
  }
  const summary = {
    key: T.key, name: T.name, year: T.year, placement: T.placement, medal: T.medal,
    matches: T.matches.slice(),
    wins: T.matches.filter(m => m.w).length, losses: T.matches.filter(m => !m.w).length
  };
  G.intlTour = null;
  pushPending({ type: 'intlResult', data: { summary: summary } });
  save();
  render();
}
function intlResultHTML(s) {
  if (!s) return '<div class="evscreen"><div class="evhead"><h2>대회 <em>종료</em></h2></div><div id="intlbtn"></div></div>';
  const medal = s.medal;
  const placeTxt = intlPlaceLabel(s.placement, s.key);
  const head = medal === '금' ? '🥇 금메달' : medal === '은' ? '🥈 은메달' : medal === '동' ? '🥉 동메달' : placeTxt;
  const rows = s.matches.map(m =>
    row(intlStageName(s.key, m.stage), (m.w ? '승 ' : '패 ') + m.my + '–' + m.opp + ' · ' + esc(m.name), m.w ? 'up' : 'down')
  ).join('');
  return '<div class="evscreen">' +
    '<div class="evhead"><div class="evkick">' + s.year + ' ' + esc(s.name) + '</div>' +
    '<h2>' + esc(s.name) + ' <em>' + head + '</em></h2>' +
    '<p>' + esc(s.name) + ' 일정을 마쳤습니다.<br>' + s.wins + '승 ' + s.losses + '패 · 최종 ' + placeTxt + '</p></div>' +
    '<div class="section">' +
    '<div class="sec-head"><h2>경기 결과</h2><div class="ov">' + (s.wins + s.losses) + '경기</div></div>' +
    rows +
    '</div>' +
    '<div id="intlbtn" style="margin-top:18px"></div>' +
    '</div>';
}
function bindIntlResult(ev) {
  const holder = $('#intlbtn');
  if (!holder) return;
  const more = G.intlQueue && G.intlQueue.length;
  holder.innerHTML = '<button class="btn" id="intlcont">' + (more ? '다음 국제대회' : '계속') + '</button>';
  $('#intlcont').onclick = () => {
    G.pending.shift();
    save();
    UI.screen = 'hub';
    render();
    if (more) setTimeout(() => startNextIntlComp(), 300);
  };
}
function intlResumeHTML() {
  const T = G.intlTour;
  const name = T ? T.name : '국가대표';
  return '<div class="evscreen">' +
    '<div class="evhead"><div class="evkick">국가대표 · 진행 중</div>' +
    '<h2>' + esc(name) + '</h2>' +
    '<p>진행 중인 국가대표 일정이 있습니다. 이어서 경기를 치릅니다.</p></div>' +
    '<div id="intlbtn" style="margin-top:18px"></div></div>';
}
function skipIntlAll() {
  const runOneTour = () => {
    const T = G.intlTour;
    if (!T) return;
    while (!T.done) {
      const o = intlCurrentOpp(T);
      if (!o) { finishIntlTournament('', []); break; }
      const satOut = sitOutNow();
      const natR = nationalRating(curNat().code, curGender());
      const myR = satOut ? natR : (overall() * 0.38 + natR * 0.62);
      const pWin = clamp(0.5 + (myR - (Number(o.rating) || 70)) / 145 - 0.02 - (satOut ? 0.04 : 0) + (Math.random() - 0.5) * 0.12, 0.18, 0.72);
      const win = Math.random() < pWin;
      const mySets = win ? 3 : rnd(0, 2);
      const oppSets = win ? rnd(0, 2) : 3;
      if (satOut) {
        G.injuryOut = Math.max(0, (G.injuryOut || 0) - 1);
        G.sitGame = G.injuryOut > 0;
        G.fatigue = clamp(G.fatigue - 10, 0, 100);
      } else {
        G.fatigue = clamp(G.fatigue + rnd(8, 13), 0, 100);
        G.injuryRisk = clamp(G.injuryRisk + rnd(3, 7), 0, 100);
      }
      const rows = [];
      recordIntlMatch(win, rows, { mySets: mySets, oppSets: oppSets, satOut: satOut });
    }
    const summary = {
      key: T.key, name: T.name, year: T.year, placement: T.placement, medal: T.medal,
      matches: T.matches.slice(),
      wins: T.matches.filter(m => m.w).length, losses: T.matches.filter(m => !m.w).length
    };
    G.intlTour = null;
    pushPending({ type: 'intlResult', data: { summary: summary } });
  };
  if (G.intlTour && !G.intlTour.done) runOneTour();
  while (G.intlQueue && G.intlQueue.length) {
    const key = G.intlQueue.shift();
    G.intlTour = newIntlTournament(key, G.intlYear || seasonYear());
    runOneTour();
  }
  save();
  UI.screen = 'hub';
  render();
}

function bindIntlResume(ev) {
  const holder = $('#intlbtn');
  if (!holder) return;
  holder.innerHTML = '<button class="btn" id="intlgo">이어서 경기</button><button class="btn ghost" id="intlskip">⏩ 남은 대회 스킵</button>';
  $('#intlgo').onclick = () => {
    G.pending.shift();
    save();
    UI.screen = 'hub';
    render();
    setTimeout(() => { if (G.intlTour && !G.intlTour.done) startIntlNextMatch(); else advanceIntlFlow(); }, 260);
  };
  $('#intlskip').onclick = () => {
    G.pending.shift();
    skipIntlAll();
  };
}

function bindNational(ev) {
  const data = (ev && ev.data) || {};
  const holder = $('#nbtn');
  if (!holder) return;
  holder.innerHTML = '<button class="btn" id="join">대표팀 합류</button><button class="btn ghost" id="joinskip">⏩ 대회 자동 스킵</button><button class="btn ghost" id="pass">이번엔 사양</button>';
  $('#join').onclick = () => {
    const year = data.year || seasonYear();
    const comps = (data.comps && data.comps.length) ? data.comps.slice() : intlCompsForYear(year, curNat().code);
    G.national = true;
    G.pending.shift();
    G.intlYear = year;
    G.intlQueue = comps;
    if (!G.intlCareer) G.intlCareer = { games: 0, medals: {}, comps: [] };
    if (!G.intlTour) G.intlTour = null;
    save();
    UI.screen = 'hub';
    render();
    setTimeout(() => startNextIntlComp(), 280);
  };
  $('#joinskip').onclick = () => {
    const year = data.year || seasonYear();
    const comps = (data.comps && data.comps.length) ? data.comps.slice() : intlCompsForYear(year, curNat().code);
    G.national = true;
    G.pending.shift();
    G.intlYear = year;
    G.intlQueue = comps;
    if (!G.intlCareer) G.intlCareer = { games: 0, medals: {}, comps: [] };
    if (!G.intlTour) G.intlTour = null;
    skipIntlAll();
  };
  $('#pass').onclick = () => {
    G.pending.shift();
    save();
    UI.screen = 'hub';
    render();
  };
}

/* ----- retire offer (은퇴 권유) ----- */
function retireOfferHTML(d) {
  d = d || {};
  const ov = Math.round(overall());
  const peak = Math.round(G.career.peak || ov);
  const why = {
    low: '종합 능력이 리그 경쟁력 아래로 내려왔습니다.',
    drop: '전성기 기량에서 크게 벗어났습니다.',
    age: '고령으로 인한 기량 저하가 뚜렷합니다.',
    slump: '지난 시즌 활약이 기대에 미치지 못했습니다.'
  }[d.reason] || '구단이 세대교체를 준비하고 있습니다.';
  return '<div class="evscreen">' +
    '<div class="evhead"><div class="evkick">시즌 종료 · 구단 면담 · 만 ' + G.age + '세 · No. ' + jerseyNo() + '</div>' +
    '<h2>은퇴 <em>권유</em></h2>' +
    '<p>구단이 현역 은퇴를 권유했습니다.<br>' + esc(why) + '</p></div>' +
    '<div class="kv">' +
    '<div class="k"><div class="kk">나이</div><div class="vv">' + ageText(G.age) + '</div></div>' +
    '<div class="k"><div class="kk">종합 능력</div><div class="vv">' + ov + '</div></div>' +
    '<div class="k"><div class="kk">전성기 대비</div><div class="vv" style="font-size:16px;color:var(--danger)">−' + Math.max(0, peak - ov) + '</div></div>' +
    '<div class="k"><div class="kk">지난 시즌 평가</div><div class="vv" style="font-size:16px">' + perfGrade(G.lastPerf) + '</div></div>' +
    '</div>' +
    '<div class="hint" style="margin-top:14px"><b>현역 연장</b>을 택하면 다른 구단의 영입 제안을 찾습니다. ' + (curNat().code === 'KR' ? 'V-리그 타 구단·실업팀, 해외 리그 구단' : 'V-리그(외국인 선수)·SV.리그·유럽 리그 구단') + '이 부르면 계속 뛰고, <b>아무 팀도 제안하지 않으면 현역에서 물러납니다.</b></div>' +
    '<div style="margin-top:18px">' +
    '<button class="btn" id="acceptret">은퇴 수락</button>' +
    '<button class="btn ghost" id="seekteam">현역 연장 · 타팀 제안 찾기</button>' +
    '</div></div>';
}

function bindRetireOffer(ev) {
  $('#acceptret').onclick = () => {
    G.pending.shift();
    retireNow('구단의 은퇴 권유를 받아들여 현역에서 물러납니다.');
  };
  $('#seekteam').onclick = () => {
    G.pending.shift();
    const offers = veteranOffers();
    if (!offers.length) {
      retireNow('영입을 원하는 구단이 없어 현역에서 물러납니다.');
      return;
    }
    pushPending({ type: 'veteranOffer', data: { offers: offers } });
    save();
    render();
  };
}

function releaseHTML(d) {
  d = d || {};
  const ov = Math.round(overall());
  const why = d.reason === 'gap'
    ? '구단 전력 기준에 미치지 못해 전력 외 통보를 받았습니다.'
    : '지난 시즌 극심한 부진으로 구단이 계약 해지를 결정했습니다.';
  return '<div class="evscreen">' +
    '<div class="evhead"><div class="evkick">시즌 종료 · 전력 외 통보 · No. ' + jerseyNo() + '</div>' +
    '<h2>방출 <em>통보</em></h2>' +
    '<p>' + esc(d.team || (G.team && G.team.name) || '소속 구단') + '에서 방출되었습니다. ' + why + '</p></div>' +
    '<div class="card">' +
    row('현재 종합 능력', String(ov), 'down') +
    row('지난 시즌 활약', Math.round((G.lastPerf || 0) * 100) + '점', 'down') +
    '</div>' +
    '<div class="stack" style="margin-top:16px">' +
    '<button class="btn" id="seekwaiver">타 구단 영입 제안 찾기</button>' +
    '<button class="btn ghost" id="retirewaiver">현역 은퇴</button>' +
    '</div></div>';
}

function bindRelease(ev) {
  $('#seekwaiver').onclick = () => {
    G.pending.shift();
    const offers = veteranOffers();
    if (!offers.length) {
      retireNow('방출 후 영입을 원하는 구단이 없어 현역에서 물러납니다.');
      return;
    }
    pushPending({ type: 'veteranOffer', data: { offers: offers } });
    save();
    render();
  };
  $('#retirewaiver').onclick = () => {
    G.pending.shift();
    retireNow('방출 통보 후 현역에서 물러납니다.');
  };
}

function veteranOfferHTML(offers) {
  return '<div class="evscreen">' +
    '<div class="evhead"><div class="evkick">현역 연장 · 만 ' + G.age + '세 · No. ' + jerseyNo() + '</div>' +
    '<h2>타 구단 <em>영입 제안</em></h2>' +
    '<p>현역 연장을 선택했습니다. 제안을 보낸 구단입니다.<br>한 곳을 고르면 다음 시즌도 코트에 섭니다.</p></div>' +
    '<div class="teamlist">' + offers.map((o, i) => {
      const LO = LEAGUES[o.leagueKey];
      const pay = (o.cur && o.cur !== 'KRW' && LO)
        ? LO.sym + (o.salary >= 1e6 ? (o.salary / 1e6).toFixed(1).replace(/\.0$/, '') + 'M' : Math.round(o.salary / 1e3) + 'K')
        : wonText(o.salary);
      const tag = o.kind === 'tryout'
        ? 'KOVO 외국인 트라이아웃 · 지명 시 ' + pay
        : esc(o.leagueLabel) + ' · 연봉 ' + pay;
      return '<button class="teamrow" data-off="' + i + '">' +
        '<span class="tname">' + esc(o.team.name) + '</span>' +
        '<span class="tag">' + tag + '</span>' +
        '<b class="tr">' + (o.kind === 'tryout' ? '—' : o.team.rating) + '</b></button>';
    }).join('') +
    '</div>' +
    (offers.some(o => o.kind === 'tryout')
      ? '<div class="hint" style="margin-top:12px">V-리그 외국인 선수는 <b>KOVO 외국인 트라이아웃·드래프트</b>에서 지명받아야 합니다. 연봉 상한과 1년 계약이 정해져 있습니다.</div>'
      : '') +
    '<div class="hint" style="margin-top:14px">제안을 모두 거절하면 <b>현역에서 물러납니다.</b></div>' +
    '<div style="margin-top:18px"><button class="btn ghost" id="allret">모두 거절하고 은퇴</button></div>' +
    '</div>';
}

function bindVeteranOffer(ev) {
  const offers = ev.data.offers;
  $$('[data-off]').forEach(b => b.onclick = () => {
    const o = offers[+b.dataset.off];
    if (!o) return;
    if (o.kind === 'tryout') {
      G.pending.shift();
      pushPending({ type: 'kovoTryout', data: {} });
      save();
      render();
      return;
    }
    G.team = o.teamObj;
    G.salary = o.salary;
    G.cur = o.cur || 'KRW';
    G.adapt = o.adapt != null ? o.adapt : 100;
    G.contractYears = (o.kind === 'pro' && curNat().code === 'KR') ? rnd(1, 2) : 1;
    G.nextFA = (o.teamObj && o.teamObj.leagueKey === 'KR' && curNat().code !== 'KR') ? G.proYear + 1 : G.proYear + G.contractYears;
    G.proYear++;
    G.age++;
    G.pending.shift();
    save();
    UI.screen = 'hub';
    render();
    toast(esc(o.team.short) + '과 계약했습니다');
  });
  $('#allret').onclick = () => {
    G.pending.shift();
    retireNow('새 구단의 제안을 모두 거절하고 현역에서 물러납니다.');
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
    careerEquivPts() / 55 + winRate() * 46 +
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
  if (G.national) arr.push(curNat().name + ' 대표팀');
  const out = [];
  arr.forEach(x => { if (out[out.length - 1] !== x) out.push(x); });
  return out.join(' → ');
}

function retireHTML() {
  const c = G.career;
  const grade = careerGrade();
  const rjs = Array.isArray(G.retiredJerseys) ? G.retiredJerseys : [];
  const mvp = c.awards.filter(a => a.name === 'MVP').length;
  const b7 = c.awards.filter(a => a.name === '베스트7').length;
  const titles = G.trophy.cup + G.trophy.league + G.trophy.intl;
  const awards = c.awards.slice(-8).map(a => '<span class="chip gold">' + a.name + '</span>').join('');
  return '<div class="evscreen">' +
    '<div class="evhead"><div class="evkick">커리어 총결산</div>' +
    '<h2>' + (isEN() ? 'Retirement <em>in numbers</em>' : '은퇴 · <em>커리어 총결산</em>') + '</h2></div>' +
    (G.retireNote ? '<div class="agingbox">' + esc(G.retireNote) + '</div>' : '') +
    '<div class="bigresult"><div class="grade">' + grade.g + '</div><div class="gl2">커리어 등급</div></div>' +
    '<div class="tcard">' +
    '<div class="th"><div class="tname">' + esc(G.name) + '</div>' +
    '<div class="tsub">No. ' + jerseyNo() + ' · ' + POS[G.pos].code + ' · ' + POS[G.pos].name + ' · ' + (G.hand === 'L' ? '왼손' : '오른손') + ' · ' + physText() + ' · ' + flagHTML(curNat().code) + ' ' + esc(curNat().name) + '</div>' +
    '<div class="teamflow" style="margin-top:10px">' + esc(teamFlow()) + '</div></div>' +
    '<div class="tb">' +
    row('은퇴 나이', '만 ' + G.age + '세') +
    row('통산 경기', c.m + '경기 ' + c.w + '승 ' + c.l + '패') +
    row('승률', (winRate() * 100).toFixed(1) + '%', 'up') +
    (G.pos === 'L'
      ? row('통산 리시브 효율', careerLibero().eff + '%') +
        row('통산 리시브 정확', (c.rcvOk || 0).toLocaleString('ko-KR') + '개') +
        row('통산 디그', (c.dig || 0).toLocaleString('ko-KR') + '개') +
        row('통산 디그/수비 성공률', careerLibero().digPct + '%')
      : row('통산 득점', c.pts.toLocaleString('ko-KR') + '점')) +
    row('우승', titles + '회', 'gold') +
    row('MVP / 베스트7', mvp + '회 / ' + b7 + '회', 'gold') +
    row('최고 연봉', wonText(G.maxSalary), 'gold') +
    row('통산 자산', wonText(G.assets)) +
    row('국가대표', (G.national ? '발탁' : '—') + (G.nationalGames ? ' · ' + G.nationalGames + '경기' : '') +
      (G.intlCareer && G.intlCareer.medals && (G.intlCareer.medals['금'] || G.intlCareer.medals['은'] || G.intlCareer.medals['동'])
        ? ' · 금 ' + (G.intlCareer.medals['금'] || 0) + ' 은 ' + (G.intlCareer.medals['은'] || 0) + ' 동 ' + (G.intlCareer.medals['동'] || 0)
        : '')) +
    row('최고 종합 능력', Math.round(c.peak)) +
    '</div></div>' +
    (rjs.length
      ? '<div class="tcard" style="margin-top:12px"><div class="th"><div class="tname">🎖️ 영구 결번</div>' +
        '<div class="tsub">구단이 당신의 등번호를 영구 결번으로 지정했습니다</div></div><div class="tb">' +
        rjs.map(r => row(esc(r.club), 'No.' + r.no + ' 영구 결번' +
          (r.seasons ? ' · ' + r.seasons + '시즌' : '') + (r.titles ? ' · 우승 ' + r.titles + '회' : ''), 'gold')).join('') +
        '</div></div>'
      : '') +
    (awards ? '<div class="shelf" style="margin-top:12px">' + awards + '</div>' : '') +
    '<div style="margin-top:20px">' +
    '<button class="btn primary" id="retire-share-btn" type="button" style="margin-bottom:10px">📤 내 커리어 카드 공유하기</button>' +
    '<button class="btn ghost" id="retire-hof-btn" type="button" style="margin-bottom:10px">🏆 명예의 전당 · Top 10 보기</button>' +
    '<button class="btn" id="newcareer">새 커리어 시작</button></div>' +
    '</div>';
}

function bindRetire() {
  const rs = $('#retire-share-btn');
  if (rs) rs.onclick = () => openShareModal();
  const h = $('#retire-hof-btn');
  if (h) h.onclick = () => openHofModal('retired');
  const b = $('#newcareer');
  if (b) b.onclick = () => resetGame();
}

function careerShareText() {
  if (!G) return '';
  const c = G.career || {};
  const titles = (G.trophy ? (G.trophy.cup || 0) + (G.trophy.league || 0) + (G.trophy.intl || 0) : 0);
  const mvp = (c.awards || []).filter(a => a.name === 'MVP').length;
  const ov = Math.round(overall());
  const peak = Math.round(Math.max(c.peak || 0, ov));
  const rec = (c.m || 0) + '전 ' + (c.w || 0) + '승 ' + (c.l || 0) + '패';
  const statLine = G.pos === 'L'
    ? ('리시브 ' + (c.rcvOk || 0).toLocaleString('ko-KR') + ' · 디그 ' + (c.dig || 0).toLocaleString('ko-KR'))
    : ('통산 ' + (c.pts || 0).toLocaleString('ko-KR') + '득점');
  const flow = collectTeamHistory(G).join(' → ');
  const rjs = (Array.isArray(G.retiredJerseys) ? G.retiredJerseys : []).map(r => '🎖️ ' + r.club + ' No.' + r.no + ' 영구 결번');
  return [
    '🏐 [배구선수 키우기] ' + (G.prodigy ? '🌟 레전드 재능 · ' : '') + G.name + ' (No.' + jerseyNo() + ' · ' + POS[G.pos].name + ')',
    curNat().flag + ' ' + curNat().name + ' · ' + (G.gender === 'F' ? '여자부' : '남자부') + ' · ' + physText() + ' · 만 ' + G.age + '세',
    '소속 이력: ' + flow,
    '최고 OVR ' + peak + ' · ' + rec + ' · ' + statLine + ' · 우승 ' + titles + '회 · MVP ' + mvp + '회',
  ].concat(rjs).concat([
    '👉 나도 키워보기: https://volleyball-sim-slva.vercel.app'
  ]).join('\n');
}

function drawCareerCardPNG() {
  const cv = document.createElement('canvas');
  cv.width = 760; cv.height = 420;
  const ctx = cv.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 760, 420);
  grad.addColorStop(0, '#0f172a');
  grad.addColorStop(1, '#1e293b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 760, 420);

  ctx.strokeStyle = 'rgba(251, 191, 36, 0.45)';
  ctx.lineWidth = 3;
  ctx.strokeRect(16, 16, 728, 388);

  ctx.fillStyle = '#fbbf24';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText('VOLLEYBALL CAREER SIMULATOR', 40, 56);

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 38px sans-serif';
  ctx.fillText(G.name + '  No.' + jerseyNo(), 40, 108);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 20px sans-serif';
  ctx.fillText(curNat().name + ' · ' + (G.gender === 'F' ? '여자부' : '남자부') + ' · ' + POS[G.pos].name + ' · ' + physText(), 40, 144);

  const c = G.career || {};
  const ov = Math.round(overall());
  const peak = Math.round(Math.max(c.peak || 0, ov));
  const titles = (G.trophy ? (G.trophy.cup || 0) + (G.trophy.league || 0) + (G.trophy.intl || 0) : 0);
  const mvp = (c.awards || []).filter(a => a.name === 'MVP').length;

  const boxes = [
    ['최고 OVR', String(peak)],
    ['우승', titles + '회'],
    ['MVP', mvp + '회'],
    [G.pos === 'L' ? '리시브·디그' : '통산 득점', G.pos === 'L' ? (((c.rcvOk || 0) + (c.dig || 0)).toLocaleString('ko-KR')) : ((c.pts || 0).toLocaleString('ko-KR') + '점')]
  ];
  boxes.forEach((b, i) => {
    const x = 40 + i * 172;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
    ctx.fillRect(x, 175, 158, 92);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, 175, 158, 92);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 15px sans-serif';
    ctx.fillText(b[0], x + 14, 204);
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText(b[1], x + 14, 246);
  });

  const flow = collectTeamHistory(G).join(' → ');
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '600 17px sans-serif';
  ctx.fillText(flow.length > 52 ? flow.slice(0, 50) + '…' : flow, 40, 314);

  /* 영구 결번 — 구단이 등번호를 걸어 둔 선수면 카드에 금색으로 남긴다 */
  const rjs = Array.isArray(G.retiredJerseys) ? G.retiredJerseys : [];
  if (rjs.length) {
    const rt = '🎖️ ' + rjs.map(r => r.club + ' No.' + r.no).join(' · ') + ' 영구 결번';
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText(rt.length > 56 ? rt.slice(0, 54) + '…' : rt, 40, 344);
  }

  ctx.fillStyle = '#60a5fa';
  ctx.font = 'bold 17px sans-serif';
  ctx.fillText('https://volleyball-sim-slva.vercel.app', 40, rjs.length ? 382 : 368);

  return cv.toDataURL('image/png');
}

function openShareModal() {
  if (!G) return;
  const txt = careerShareText();
  const pngUrl = drawCareerCardPNG();
  const el = document.createElement('div');
  el.className = 'sheet-wrap';
  el.innerHTML = '<div class="sheet"><div class="grab"></div>' +
    '<div class="sh-title">📤 내 커리어 공유하기</div>' +
    '<div class="sh-sub">카드를 이미지로 저장하거나 아래 텍스트를 길게 눌러 복사해 커뮤니티·SNS에 올리세요.</div>' +
    '<img src="' + pngUrl + '" alt="커리어 카드" style="width:100%;border-radius:12px;border:1px solid rgba(148,163,184,.25);margin-bottom:10px">' +
    '<a class="act primary wide" id="dl-card" href="' + pngUrl + '" download="' + esc(G.name || 'volleyball') + '-career.png" style="display:block;text-align:center;text-decoration:none;margin-bottom:10px">' +
    '<div class="at">🖼️ 커리어 카드 이미지 저장</div><div class="as">PNG 이미지 다운로드</div></a>' +
    '<div class="share-pre" id="share-txt">' + esc(txt) + '</div>' +
    '<button class="btn ghost" id="share-close" type="button" style="margin-top:12px">닫기</button></div>';
  document.body.appendChild(el);
  requestAnimationFrame(() => el.classList.add('in'));
  const close = () => { el.classList.remove('in'); setTimeout(() => el.remove(), 180); };
  el.querySelector('#share-close').onclick = close;
  el.onclick = e => { if (e.target === el) close(); };
}

/* --------------------------- 계정 · 클라우드 저장 --------------------------- */
/* 로그인은 선택 사항 — 로그아웃 상태에서도 게임의 모든 기능이 그대로 동작한다.
   로그인하면 지금 선수를 public.volleyball_saves 에 저장하고, 다른 기기에서 불러올 수 있다.
   Supabase Auth(이메일·비밀번호)와 PostgREST 를 SDK 없이 fetch 로만 쓴다. */
const ACCT_KEY = 'vb:acct:1';
const SAVE_TABLE = 'volleyball_saves';
const NET_MSG = '서버에 연결하지 못했어요. 네트워크를 확인해 주세요. (피클 앱 안의 미니앱 화면에서는 외부 서버 연결이 막혀 있어요 — 브라우저에서 열면 로그인할 수 있습니다.)';

const ACC = {
  sess: null,        // { access_token, refresh_token, expires_at, user_id, email }
  saves: null,       // 클라우드에 저장된 선수 목록 (null = 아직 읽지 않음)
  listErr: '',
  msg: '', msgKind: '',
  saving: false, loading: false, authBusy: false,
  draftEmail: ''
};

function accReadSess() {
  try {
    const raw = localStorage.getItem(ACCT_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw);
    return (s && s.access_token && s.user_id) ? s : null;
  } catch (e) { return null; }
}
function accIsIn() { return !!(ACC.sess && ACC.sess.access_token); }
function accEmail() { return (ACC.sess && ACC.sess.email) || ''; }
function accWriteSess(s) {
  ACC.sess = s || null;
  try {
    if (s) localStorage.setItem(ACCT_KEY, JSON.stringify(s));
    else localStorage.removeItem(ACCT_KEY);
  } catch (e) { /* 저장 공간이 없으면 이번 실행에서만 로그인 상태로 둔다 */ }
  accPaint();
}
function accMsg(text, kind) { ACC.msg = text || ''; ACC.msgKind = kind || ''; }
function accMsgPaint() {
  const el = $('#acct-msg');
  if (!el) return;
  el.textContent = ACC.msg || '';
  el.className = 'acct-msg' + (ACC.msg ? ' on ' + (ACC.msgKind || '') : '');
}
/* 상단 바 버튼 — 로그아웃: 로그인 · 저장 / 로그인: 계정 · 내 선수 N */
function accPaint() {
  const b = $('#tb-account');
  if (!b) return;
  b.classList.toggle('on', accIsIn());
  if (accIsIn()) {
    const n = Array.isArray(ACC.saves) ? ACC.saves.length : null;
    b.textContent = n == null ? '계정 · 내 선수' : '계정 · 내 선수 ' + n;
    b.setAttribute('aria-label', '계정 · 클라우드에 저장한 선수' + (n == null ? '' : ' ' + n + '명'));
  } else {
    b.textContent = '로그인 · 저장';
    b.setAttribute('aria-label', '로그인 · 클라우드 선수 저장');
  }
}

/* -------- auth -------- */
function accAuthError(body, status) {
  const code = String((body && (body.error_code || body.error)) || '');
  const msg = String((body && (body.msg || body.message || body.error_description)) || '');
  const m = msg.toLowerCase();
  if (code === 'invalid_credentials' || /invalid login credentials/.test(m)) return '이메일 또는 비밀번호가 올바르지 않아요.';
  if (code === 'email_not_confirmed' || /email not confirmed/.test(m)) return '이메일 인증이 아직 안 됐어요. 메일함의 인증 링크를 눌러 주세요.';
  if (code === 'user_already_exists' || /already registered/.test(m)) return '이미 가입된 이메일이에요. [로그인]을 눌러 주세요.';
  if (code === 'weak_password' || /password should be/.test(m)) return '비밀번호는 6자 이상으로 정해 주세요.';
  if (code === 'over_email_send_rate_limit' || /rate limit/.test(m)) return '메일 발송이 잠시 제한됐어요. 1~2분 뒤 다시 시도해 주세요.';
  if (code === 'signup_disabled') return '지금은 새 가입을 받지 않는 상태예요.';
  if (status === 429) return '요청이 너무 잦아요. 잠시 뒤 다시 시도해 주세요.';
  return msg ? ('요청을 처리하지 못했어요: ' + msg) : ('요청을 처리하지 못했어요 (오류 ' + status + ').');
}
async function accAuthPost(path, payload) {
  let res;
  try {
    res = await fetch(SB_URL + path, {
      method: 'POST',
      headers: { apikey: SB_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
  } catch (e) { throw new Error(NET_MSG); }
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(accAuthError(body, res.status));
  return body;
}
function accApplyAuth(body) {
  if (!body || !body.access_token || !body.user) throw new Error('로그인 응답을 읽지 못했어요.');
  accWriteSess({
    access_token: body.access_token,
    refresh_token: body.refresh_token || '',
    expires_at: body.expires_at || (Math.floor(Date.now() / 1000) + (Number(body.expires_in) || 3600)),
    user_id: body.user.id,
    email: body.user.email || ''
  });
}
async function accLogin(email, password) {
  const body = await accAuthPost('/auth/v1/token?grant_type=password', { email: email, password: password });
  accApplyAuth(body);
}
async function accSignup(email, password) {
  const body = await accAuthPost('/auth/v1/signup', { email: email, password: password });
  if (body.access_token && body.user) { accApplyAuth(body); return true; }
  return false;   // 메일 인증이 필요한 프로젝트 — 인증 링크를 눌러야 로그인된다
}
async function accRefresh() {
  if (!ACC.sess || !ACC.sess.refresh_token) return false;
  try {
    const res = await fetch(SB_URL + '/auth/v1/token?grant_type=refresh_token', {
      method: 'POST',
      headers: { apikey: SB_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh_token: ACC.sess.refresh_token })
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok || !body.access_token || !body.user) return false;
    accApplyAuth(body);
    return true;
  } catch (e) { return false; }
}
async function accEnsure() {
  if (!accIsIn()) return false;
  const now = Math.floor(Date.now() / 1000);
  if (ACC.sess.expires_at && ACC.sess.expires_at - 60 > now) return true;
  return accRefresh();
}

/* -------- PostgREST -------- */
async function accRest(path, opts, retried) {
  const headers = Object.assign({ apikey: SB_KEY, Accept: 'application/json' }, (opts && opts.headers) || {});
  if (accIsIn()) headers.Authorization = 'Bearer ' + ACC.sess.access_token;
  let res;
  try {
    res = await fetch(SB_URL + path, Object.assign({}, opts, { headers: headers }));
  } catch (e) { throw new Error(NET_MSG); }
  if (res.status === 401 && !retried) {
    if (await accRefresh()) return accRest(path, opts, true);
    throw new Error('로그인이 만료됐어요. 다시 로그인해 주세요.');
  }
  return res;
}
async function accErrText(res) {
  let b = null;
  try { b = await res.json(); } catch (e) { }
  if (b && b.message) return b.message;
  if (res.status === 401 || res.status === 403) return '권한이 없어요. 다시 로그인해 주세요.';
  return '요청을 처리하지 못했어요 (오류 ' + res.status + ').';
}

/* -------- 저장본 요약 -------- */
function accNo(d) {
  const n = normNumber(d && d.number);
  if (n != null) return n;
  const o = normNumber(d && d.jersey);
  return o != null ? o : posDefaultNo(d && d.pos);
}
function accOverall(d) {
  const p = POS[d && d.pos];
  if (!p || !d.stats) return 0;
  let s = 0;
  for (const k in p.w) s += (Number(d.stats[k]) || 0) * p.w[k];
  return Math.min(GROW_CAP, Math.round(s));
}
function accStageOf(d) {
  if (!d || !d.stage) return '';
  if (isEN()) {
    if (d.stage === 'retired') return 'Retired';
    if (d.stage === 'hs') return 'HS year ' + (d.yearIndex || 1);
    if (d.stage === 'college') return 'College year ' + (d.colYear || 0);
    if (d.team && d.team.league === SEMI_LEAGUE) return 'Semi-pro year ' + (d.proYear || 1);
    if (d.stage === 'pro') return 'Pro year ' + (d.proYear || 1);
    return '';
  }
  if (d.stage === 'retired') return '은퇴';
  if (d.stage === 'hs') return '고' + (d.yearIndex || 1);
  if (d.stage === 'college') return '대학 ' + (d.colYear || 0) + '년차';
  if (d.team && d.team.league === SEMI_LEAGUE) return '실업 ' + (d.proYear || 1) + '년차';
  if (d.stage === 'pro') return '프로 ' + (d.proYear || 1) + '년차';
  return '';
}
/* 저장 시각 — 한국 시간(KST) 기준 */
function accFmtDate(iso) {
  const t = new Date(iso).getTime();
  if (!isFinite(t)) return '';
  const k = new Date(t + 9 * 3600 * 1000);
  const mo = k.getUTCMonth() + 1, da = k.getUTCDate();
  const hh = String(k.getUTCHours()).padStart(2, '0'), mm = String(k.getUTCMinutes()).padStart(2, '0');
  if (isEN()) {
    const mon = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][mo - 1];
    return mon + ' ' + da + ', ' + hh + ':' + mm;
  }
  return mo + '월 ' + da + '일 ' + hh + ':' + mm;
}
/* 한 선수 = 한 슬롯. 선수 생성 시각으로 슬롯 키를 잡아 다시 저장하면 같은 행을 덮어쓴다 */
function accSlotOf(g) {
  if (!g.created) g.created = Date.now();
  return 'p' + g.created;
}
function accSavedRow(slot) {
  if (!Array.isArray(ACC.saves)) return null;
  return ACC.saves.find(r => String(r.slot_key) === String(slot)) || null;
}
function accRowById(id) {
  if (!Array.isArray(ACC.saves)) return null;
  return ACC.saves.find(r => String(r.id) === String(id)) || null;
}

/* -------- 클라우드 목록 읽기 -------- */
async function accFetchSaves() {
  if (!accIsIn()) { ACC.saves = null; accPaint(); return; }
  ACC.loading = true;
  ACC.listErr = '';
  try {
    if (!(await accEnsure())) throw new Error('로그인이 만료됐어요. 다시 로그인해 주세요.');
    const res = await accRest('/rest/v1/' + SAVE_TABLE + '?select=id,slot_key,created_at,save_data&order=created_at.desc', { method: 'GET' });
    if (!res.ok) throw new Error(await accErrText(res));
    const rows = await res.json().catch(() => []);
    ACC.saves = Array.isArray(rows) ? rows : [];
    hofSyncCloudSaves(ACC.saves);
  } catch (e) {
    ACC.listErr = (e && e.message) || '목록을 불러오지 못했어요.';
  }
  ACC.loading = false;
  accPaint();
}

/* -------- 현재 선수 저장 (있으면 PATCH, 없으면 POST) -------- */
async function accSaveCurrent() {
  if (!G) { toast('저장할 선수가 없어요'); return; }
  if (ACC.saving) return;
  ACC.saving = true;
  accRender();
  const slot = accSlotOf(G);
  const snap = JSON.parse(JSON.stringify(G));
  const now = new Date().toISOString();
  try {
    if (!(await accEnsure())) throw new Error('로그인이 만료됐어요. 다시 로그인해 주세요.');
    let res = await accRest('/rest/v1/' + SAVE_TABLE + '?slot_key=eq.' + encodeURIComponent(slot), {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Prefer: 'return=representation' },
      body: JSON.stringify({ save_data: snap, created_at: now })
    });
    if (!res.ok) throw new Error(await accErrText(res));
    let rows = await res.json().catch(() => []);
    if (!Array.isArray(rows) || !rows.length) {
      res = await accRest('/rest/v1/' + SAVE_TABLE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Prefer: 'return=representation' },
        body: JSON.stringify([{ slot_key: slot, user_id: ACC.sess.user_id, save_data: snap, created_at: now }])
      });
      if (!res.ok) throw new Error(await accErrText(res));
      rows = await res.json().catch(() => []);
    }
    accMsg('클라우드에 저장했어요 · ' + (snap.name || '선수'), 'ok');
    toast('☁️ 클라우드에 저장했어요');
    ACC.saving = false;
    await accFetchSaves();
  } catch (e) {
    ACC.saving = false;
    accMsg((e && e.message) || '저장하지 못했어요.', 'err');
    toast('저장하지 못했어요');
  }
  accRender();
}

/* -------- 불러오기 -------- */
async function accLoadSave(row) {
  const d = row && row.save_data;
  if (!d || !d.pos) { toast('이 저장본을 읽지 못했어요'); return; }
  if (UI.screen === 'match' || UI.busy) { toast('경기 중에는 불러올 수 없어요 · 경기가 끝난 뒤 다시 시도해 주세요'); return; }
  if (G && String(G.created || '') !== String(d.created || '')) {
    const ok = await confirmSheet({
      title: (d.name || '선수') + ' 선수를 불러올까요?',
      sub: '지금 이 기기에 있던 커리어는 이 선수로 바뀝니다. 클라우드 저장본은 그대로 남아 있어요.',
      yes: '불러오기',
      no: '취소'
    });
    if (!ok) return;
  }
  let prev = null;
  try { prev = localStorage.getItem(SAVE_KEY); } catch (e) { }
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(d)); } catch (e) { toast('저장 공간이 부족해 불러오지 못했어요'); return; }
  const g = load();
  if (!g) {
    /* 읽지 못한 저장본으로 기존 세이브를 덮어쓰지 않는다 */
    try {
      if (prev != null) localStorage.setItem(SAVE_KEY, prev);
      else localStorage.removeItem(SAVE_KEY);
    } catch (e2) { }
    toast('이 저장본을 읽지 못했어요');
    return;
  }
  G = g; M = null; UI.screen = 'hub'; UI.busy = false;
  save();
  closeAcct();
  render();
  window.scrollTo(0, 0);
  toast('☁️ ' + G.name + ' 선수를 불러왔어요');
}

/* -------- 삭제 -------- */
async function accDeleteSave(row) {
  const d = row.save_data || {};
  const ok = await confirmSheet({
    title: '클라우드에서 삭제할까요?',
    sub: (d.name || '선수') + ' 저장본이 계정에서 사라집니다. 이 기기에 있는 커리어는 그대로예요.',
    yes: '삭제', no: '취소'
  });
  if (!ok) return;
  try {
    if (!(await accEnsure())) throw new Error('로그인이 만료됐어요. 다시 로그인해 주세요.');
    const res = await accRest('/rest/v1/' + SAVE_TABLE + '?id=eq.' + encodeURIComponent(row.id), {
      method: 'DELETE',
      headers: { Prefer: 'return=representation' }
    });
    if (!res.ok) throw new Error(await accErrText(res));
    const rows = await res.json().catch(() => []);
    if (Array.isArray(rows) && !rows.length) toast('이미 삭제된 저장본이에요');
    else toast('클라우드에서 삭제했어요');
    await accFetchSaves();
  } catch (e) {
    accMsg((e && e.message) || '삭제하지 못했어요.', 'err');
    toast('삭제하지 못했어요');
  }
  accRender();
}

/* -------- 로그아웃 -------- */
async function accLogout() {
  const s = ACC.sess;
  accWriteSess(null);
  ACC.saves = null;
  ACC.listErr = '';
  ACC.msg = '';
  accMsg('로그아웃했습니다. 저장한 선수는 계정에 그대로 있어요.', '');
  accPaint();
  accRender();
  if (s && s.access_token) {
    try {
      await fetch(SB_URL + '/auth/v1/logout', {
        method: 'POST',
        headers: { apikey: SB_KEY, Authorization: 'Bearer ' + s.access_token }
      });
    } catch (e) { /* 토큰 폐기는 서버 몫 — 실패해도 로컬 세션은 이미 지웠다 */ }
  }
}

/* -------- 계정 시트 -------- */
function accOutHTML() {
  const msg = ACC.msg ? '<div class="acct-msg on ' + (ACC.msgKind || '') + '" id="acct-msg">' + esc(ACC.msg) + '</div>'
    : '<div class="acct-msg" id="acct-msg"></div>';
  return '<div class="acct-lead">로그인하면 <b>선수를 클라우드에 저장</b>하고 다른 기기에서도 이어서 플레이할 수 있어요.' +
    '<br>로그인하지 않아도 게임은 그대로 즐길 수 있습니다.</div>' +
    '<div class="acct-field"><label for="acct-email">이메일</label>' +
    '<input id="acct-email" type="email" inputmode="email" autocomplete="email" autocapitalize="off" spellcheck="false" placeholder="you@example.com" value="' + esc(ACC.draftEmail) + '"></div>' +
    '<div class="acct-field"><label for="acct-pw">비밀번호</label>' +
    '<input id="acct-pw" type="password" autocomplete="current-password" placeholder="6자 이상"></div>' +
    msg +
    '<div class="acct-btns"><button class="btn" id="acct-login" type="button">로그인</button>' +
    '<button class="btn ghost" id="acct-signup" type="button">회원가입</button></div>' +
    '<div class="acct-fine">회원가입하면 입력한 주소로 확인 메일이 갑니다. 메일함의 인증 링크를 누른 뒤 [로그인]해 주세요.<br>공부 앱과 같은 계정으로도 로그인할 수 있어요.</div>';
}
function accCurHTML() {
  const d = G;
  const p = POS[d.pos] || POS.OH;
  const row = accSavedRow(accSlotOf(d));
  return '<div class="acct-cur">' +
    '<div class="acct-jn"><span>No.</span><b>' + accNo(d) + '</b></div>' +
    '<div class="acct-cinfo"><b>' + esc(d.name) + '</b>' +
    '<span>' + p.name + ' · ' + esc(accStageOf(d)) + ' · 종합 <b>' + accOverall(d) + '</b></span>' +
    '<span class="sub">' + esc((d.team && d.team.name) || '') + '</span></div></div>' +
    '<div class="acct-btns"><button class="btn" id="acct-save" type="button"' + (ACC.saving ? ' disabled' : '') + '>' +
    (ACC.saving ? '저장 중…' : (row ? '☁️ 최신 상태로 다시 저장' : '☁️ 이 선수 클라우드에 저장')) + '</button></div>' +
    (row ? '<div class="acct-last">마지막 저장 · ' + accFmtDate(row.created_at) + '</div>' : '');
}
function accRowHTML(r) {
  const d = r.save_data || {};
  const p = POS[d.pos] || { name: '' };
  const cur = G && String(r.slot_key) === accSlotOf(G);
  return '<div class="acct-row' + (cur ? ' cur' : '') + '">' +
    '<button class="acct-pick" type="button" data-load="' + esc(r.id) + '">' +
    '<span class="rn">' + esc(d.name || '이름 없음') + ' <i class="rno">No.' + accNo(d) + '</i>' + (cur ? ' <i class="rnow">이 기기</i>' : '') +
    ((Array.isArray(d.retiredJerseys) && d.retiredJerseys.length) ? ' <i class="rno">🎖️ 영구 결번</i>' : '') + '</span>' +
    '<span class="rm">' + esc(p.name) + ' · ' + esc(accStageOf(d)) + ' · 종합 <b>' + accOverall(d) + '</b></span>' +
    '<span class="rm sub">' + esc((d.team && d.team.name) || '—') + ' · ' + accFmtDate(r.created_at) + '</span>' +
    '</button>' +
    '<button class="acct-del" type="button" data-del="' + esc(r.id) + '" aria-label="' + (isEN()
      ? 'Delete ' + esc(d.name || 'player') : esc(d.name || '선수') + ' 삭제') + '">삭제</button>' +
    '</div>';
}
function accInHTML() {
  const cur = G ? accCurHTML()
    : '<div class="acct-empty">지금은 이 기기에 선수가 없어요.<br>새 커리어를 시작하면 이 계정에 저장할 수 있습니다.</div>';
  let list;
  if (ACC.listErr) list = '<div class="acct-err">' + esc(ACC.listErr) + '</div>';
  else if (ACC.saves == null || ACC.loading) list = '<div class="acct-load">불러오는 중…</div>';
  else if (!ACC.saves.length) list = '<div class="acct-empty">아직 클라우드에 저장한 선수가 없어요.</div>';
  else list = ACC.saves.map(accRowHTML).join('');
  const n = Array.isArray(ACC.saves) ? ACC.saves.length : '';
  return '<div class="acct-user"><span class="em">' + esc(accEmail()) + '</span>' +
    '<button class="acct-out" id="acct-out" type="button">로그아웃</button></div>' +
    '<div class="acct-msg' + (ACC.msg ? ' on ' + (ACC.msgKind || '') : '') + '" id="acct-msg">' + esc(ACC.msg) + '</div>' +
    '<div class="acct-sec"><div class="acct-sechead"><span>이 기기의 선수</span></div>' + cur + '</div>' +
    '<div class="acct-sec"><div class="acct-sechead"><span>내 선수 <b>' + n + '</b></span><span class="acct-tip">탭하면 불러옵니다</span></div>' +
    '<div class="acct-list">' + list + '</div></div>' +
    '<div class="acct-fine">저장한 선수는 이 메일 계정에 보관됩니다. 로그인하지 않은 기기에서는 보이지 않아요.</div>';
}
function accRender() {
  const body = $('#acct-body');
  if (!body) return;
  body.innerHTML = accIsIn() ? accInHTML() : accOutHTML();
  bindAcctBody();
}
function accBusyPaint(on, kind) {
  const l = $('#acct-login'), s = $('#acct-signup');
  if (l) { l.disabled = !!on; l.textContent = on && kind === 'login' ? '로그인 중…' : '로그인'; }
  if (s) { s.disabled = !!on; s.textContent = on && kind === 'signup' ? '가입 중…' : '회원가입'; }
}
async function accSubmit(kind) {
  if (ACC.authBusy) return;
  const emEl = $('#acct-email'), pwEl = $('#acct-pw');
  const em = ((emEl && emEl.value) || '').trim();
  const pw = (pwEl && pwEl.value) || '';
  ACC.draftEmail = em;
  if (!em) { accMsg('이메일을 입력해 주세요.', 'err'); accMsgPaint(); if (emEl) emEl.focus(); return; }
  if (!pw) { accMsg('비밀번호를 입력해 주세요.', 'err'); accMsgPaint(); if (pwEl) pwEl.focus(); return; }
  if (kind === 'signup' && pw.length < 6) { accMsg('비밀번호는 6자 이상으로 정해 주세요.', 'err'); accMsgPaint(); return; }
  ACC.authBusy = true;
  accMsg('', '');
  accMsgPaint();
  accBusyPaint(true, kind);
  try {
    if (kind === 'signup') {
      const signed = await accSignup(em, pw);
      if (signed) accMsg('가입하고 로그인했어요 · ' + accEmail(), 'ok');
      else accMsg('가입 확인 메일을 보냈어요. 메일함의 인증 링크를 누른 뒤 [로그인]해 주세요.', 'ok');
    } else {
      await accLogin(em, pw);
      accMsg('로그인했어요 · ' + accEmail(), 'ok');
    }
    if (accIsIn()) {
      ACC.saves = null;
      ACC.listErr = '';
      await accFetchSaves();
    }
  } catch (e) {
    accMsg((e && e.message) || '요청을 처리하지 못했어요.', 'err');
  }
  ACC.authBusy = false;
  if (accIsIn()) accRender();
  else { accBusyPaint(false); accMsgPaint(); }
}
function bindAcctBody() {
  const loginB = $('#acct-login');
  if (loginB) loginB.onclick = () => accSubmit('login');
  const signB = $('#acct-signup');
  if (signB) signB.onclick = () => accSubmit('signup');
  const em = $('#acct-email'), pw = $('#acct-pw');
  if (em) {
    em.addEventListener('input', () => { ACC.draftEmail = em.value; });
    em.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); if (pw) pw.focus(); else accSubmit('login'); } });
  }
  if (pw) pw.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); accSubmit('login'); } });
  const outB = $('#acct-out');
  if (outB) outB.onclick = accLogout;
  const saveB = $('#acct-save');
  if (saveB) saveB.onclick = accSaveCurrent;
  $$('[data-load]').forEach(b => b.onclick = () => {
    const r = accRowById(b.dataset.load);
    if (r) accLoadSave(r);
  });
  $$('[data-del]').forEach(b => b.onclick = e => {
    e.stopPropagation();
    const r = accRowById(b.dataset.del);
    if (r) accDeleteSave(r);
  });
}
function accEsc(e) { if (e.key === 'Escape') closeAcct(); }
function openAcct() {
  if ($('#acctwrap')) return;
  const el = document.createElement('div');
  el.className = 'acct-wrap';
  el.id = 'acctwrap';
  el.innerHTML =
    '<div class="acct-sheet" role="dialog" aria-modal="true" aria-label="계정 · 클라우드 저장">' +
    '<div class="acct-head"><div class="acct-title">계정 · 클라우드 저장</div>' +
    '<button class="acct-x" id="acct-x" type="button" aria-label="닫기">✕</button></div>' +
    '<div id="acct-body"></div></div>';
  document.body.appendChild(el);
  document.addEventListener('keydown', accEsc);
  el.addEventListener('click', e => { if (e.target === el) closeAcct(); });
  el.querySelector('#acct-x').onclick = closeAcct;
  requestAnimationFrame(() => el.classList.add('in'));
  ACC.msg = '';
  ACC.listErr = '';
  accRender();
  if (accIsIn()) accFetchSaves().then(accRender);
}
function closeAcct() {
  const el = $('#acctwrap');
  if (!el) return;
  document.removeEventListener('keydown', accEsc);
  el.classList.remove('in');
  setTimeout(() => { if (el.parentNode) el.remove(); }, 240);
}
function accInit() {
  ACC.sess = accReadSess();
  const b = $('#tb-account');
  if (b) {
    b.onclick = openAcct;
    b.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openAcct(); } };
  }
  accPaint();
  /* 네트워크가 막힌 화면(미니앱 내부)에서는 세션 확인 요청을 보내지 않는다 */
  if (accIsIn() && (location.protocol === 'http:' || location.protocol === 'https:')) {
    accFetchSaves().then(() => { const body = $('#acct-body'); if (body) accRender(); });
  }
}

/* --------------------------------- boot ----------------------------------- */
/* ------------------------------ header bar -------------------------------- */
/* 상단 바: 왼쪽 후원 계좌(탭하면 복사) · 오른쪽 오늘/누적 방문자 수 */
const DONATE_ACCOUNT = '888004552254';
const SB_URL = 'https://etgliarqjycklufspmve.supabase.co';
const SB_KEY = 'sb_publishable_0XJMvXWklNfKZVHJwyCbqg_N0tiSvXB';
const VISIT_TABLE = 'volleyball_visit_logs';

/* 한국 시간(KST) 기준 날짜 YYYY-MM-DD */
function kstDate() {
  return new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10);
}

/* 기기마다 하나씩 생기는 익명 방문자 ID */
function visitorId() {
  try {
    let v = localStorage.getItem('vb:visitor');
    if (!v) {
      v = 'v' + Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
      localStorage.setItem('vb:visitor', v);
    }
    return v;
  } catch (e) { return ''; }
}

async function sbCount(query) {
  const res = await fetch(SB_URL + '/rest/v1/' + VISIT_TABLE + '?select=visit_date' + query, {
    headers: {
      apikey: SB_KEY,
      Authorization: 'Bearer ' + SB_KEY,
      Prefer: 'count=exact',
      Range: '0-0'
    }
  });
  if (!res.ok) throw new Error('HTTP ' + res.status);
  const cr = res.headers.get('content-range') || '';
  const m = cr.match(/\/(\d+)\s*$/);
  if (m) return parseInt(m[1], 10);
  const arr = await res.json();
  return Array.isArray(arr) ? arr.length : 0;
}

/* 하루 한 번만 익명 방문 기록 */
async function logVisitOnce() {
  const day = kstDate();
  const key = 'vb:visit:' + day;
  try { if (localStorage.getItem(key)) return; } catch (e) { }
  const vid = visitorId();
  if (!vid) return;
  const hdr = { apikey: SB_KEY, Authorization: 'Bearer ' + SB_KEY };
  try {
    const chk = await fetch(SB_URL + '/rest/v1/' + VISIT_TABLE +
      '?select=visitor_id&visit_date=eq.' + day + '&visitor_id=eq.' + encodeURIComponent(vid) + '&limit=1', { headers: hdr });
    if (chk.ok) {
      const rows = await chk.json();
      if (Array.isArray(rows) && rows.length) {
        try { localStorage.setItem(key, '1'); } catch (e) { }
        return;
      }
    }
  } catch (e) { }
  try {
    const res = await fetch(SB_URL + '/rest/v1/' + VISIT_TABLE, {
      method: 'POST',
      headers: {
        apikey: SB_KEY, Authorization: 'Bearer ' + SB_KEY,
        'Content-Type': 'application/json', Prefer: 'return=minimal'
      },
      body: JSON.stringify([{ visit_date: day, visitor_id: vid }])
    });
    if (res.ok) { try { localStorage.setItem(key, '1'); } catch (e) { } }
  } catch (e) { }
}

async function refreshVisitors() {
  const today = $('#tb-today');
  const all = $('#tb-all');
  const box = $('#tb-visit');
  if (!today) return;
  /* 웹(http/https)으로 열렸을 때만 네트워크를 시도한다. 앱 내부 페이지는 조용한 — 로 남긴다 */
  if (location.protocol !== 'http:' && location.protocol !== 'https:') {
    if (box) box.classList.add('off');
    today.textContent = '–';
    if (all) all.textContent = '';
    return;
  }
  try {
    await logVisitOnce();
    const a = await sbCount('');
    today.textContent = a;
  } catch (e) {
    /* 네트워크가 없거나 막혀 있다면(미니앱 내부 등) — 숫자 자리는 조용한 — 로 남긴다 */
    if (box) box.classList.add('off');
    today.textContent = '–';
    if (all) all.textContent = '';
  }
}

function initHeader() {
  /* 언어 전환 — 누르면 화면 전체가 그 자리에서 바뀐다 */
  $$('.tb-lang [data-lang]').forEach(b => {
    b.onclick = () => setLang(b.dataset.lang);
  });
  const btn = $('#tb-donate');
  if (btn) {
    const copy = () => {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(DONATE_ACCOUNT)
          .then(() => toast('계좌번호가 복사되었어요'))
          .catch(() => toast('계좌번호를 길게 눌러 복사하세요'));
      } else {
        /* 클립보드 API가 막힌 화면(앱 내부 등) — 길게 눌러 선택한 뒤 복사 */
        toast('계좌번호를 길게 눌러 복사하세요');
      }
    };
    btn.onclick = copy;
    btn.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); copy(); } };
  }
  refreshVisitors();
  /* 다른 탭에 갔다 왔다 돌아오면 방문자 수를 새로 읽는다 */
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') refreshVisitors();
  });
}

/* --------------------------- 명예의 전당 · Top 10 --------------------------- */
const HOF_TABLE = 'volleyball_hall_of_fame';

function hofEnsureKey() {
  if (!G) return null;
  if (!G.hofKey) {
    G.hofKey = 'p_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
    save();
  }
  return G.hofKey;
}

function hofOverallOf(g) {
  if (!g || !g.pos || !POS[g.pos] || !g.stats) return 60;
  const w = POS[g.pos].w;
  let s = 0;
  for (const k in w) s += (g.stats[k] || 0) * w[k];
  return Math.min(GROW_CAP, s);
}

function hofCalc(g, fallbackKey) {
  if (!g) return null;
  const specialMax = isSpecialMaxName(g.name);
  const ov = Math.round(hofOverallOf(g));                 // 현재 오버롤은 노쇠화를 그대로 반영
  const peak = specialMax ? Math.max(99, ov) : Math.round(Math.max((g.career && g.career.peak) || 0, ov));
  const titles = ((g.trophy && g.trophy.cup) || 0) + ((g.trophy && g.trophy.league) || 0) + ((g.trophy && g.trophy.intl) || 0);
  const mvps = ((g.career && g.career.awards) || []).filter(a => a.name === 'MVP').length;
  const m = (g.intlCareer && g.intlCareer.medals) || {};
  const intlMedals = (m['금'] || 0) + (m['은'] || 0) + (m['동'] || 0);
  const totalPts = Math.round(g.pos === 'L'
    ? (((g.career && g.career.rcvOk) || 0) + ((g.career && g.career.dig) || 0))
    : ((g.career && g.career.pts) || 0));
  const best7 = ((g.career && g.career.awards) || []).filter(a => a.name === '베스트7').length;
  const teams = collectTeamHistory(g);
  /* 커리어 활약 점수 — 포지션마다 쌓이는 기록 종류가 달라 단순 합산하면
     리시브·디그가 많은 리베로와 공격수만 유리하고, 토스·속공 위주인 세터·미들블로커는
     같은 활약을 해도 점수가 절반 아래로 깔렸다. 포지션별 기여도를 같은 자로 재서 넣는다.
     (표시되는 통산 기록 total_pts 는 그대로 둔다) */
  const activity = g.pos === 'S'
    ? (((g.career && g.career.pts) || 0) + ((g.career && g.career.setOk) || 0) * 0.5)
    : g.pos === 'MB'
      ? ((g.career && g.career.pts) || 0) * 1.6
      : totalPts;
  const careerScore = peak * 10 + titles * 120 + mvps * 100 + intlMedals * 90 + (g.proYear || 0) * 15 + Math.min(300, Math.floor(activity / 100));
  return {
    player_key: g.hofKey || fallbackKey || (g === G ? hofEnsureKey() : null),
    player_name: g.name || '선수',
    gender: g.gender === 'F' ? 'F' : 'M',
    pos: g.pos || 'OH',
    nationality: (g.nationality || 'KR').toUpperCase(),
    team_name: (g.team && (g.team.short || g.team.name)) || '',
    age: Math.round(g.age || 19),
    ovr: ov,
    peak_ovr: peak,
    career_score: specialMax ? Math.max(Math.round(careerScore), 10040) : Math.round(careerScore),
    titles: titles,
    mvps: mvps,
    intl_medals: intlMedals,
    total_pts: totalPts,
    retired: g.stage === 'retired',
    summary: {
      proYear: g.proYear || 0,
      w: (g.career && g.career.w) || 0,
      l: (g.career && g.career.l) || 0,
      m: (g.career && g.career.m) || 0,
      pts: (g.career && g.career.pts) || 0,
      rcvOk: (g.career && g.career.rcvOk) || 0,
      dig: (g.career && g.career.dig) || 0,
      best7: best7,
      cup: (g.trophy && g.trophy.cup) || 0,
      league: (g.trophy && g.trophy.league) || 0,
      intl: (g.trophy && g.trophy.intl) || 0,
      medals: { g: m['금'] || 0, s: m['은'] || 0, b: m['동'] || 0 },
      teams: teams,
      national: !!g.national,
      height: g.height || null,
      weight: g.weight || null,
      no: g.number || g.jersey || null,
      hand: g.hand === 'L' ? 'L' : 'R',
      draft: g.draft || '',
      retiredJerseys: (Array.isArray(g.retiredJerseys) ? g.retiredJerseys : []).map(r => ({ club: r.club || '', no: Number(r.no) || 0 })).filter(r => r.club && r.no)
    }
  };
}

async function hofSyncCloudSaves(rows) {
  if (!Array.isArray(rows) || !rows.length) return;
  const payload = [];
  const seenSig = new Set();
  const seenKey = new Set();
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    const g = r && r.save_data;
    if (!g || !g.name) continue;
    if (g.stage !== 'pro' && g.stage !== 'retired') continue;
    if (!g.hofKey && G && G.hofKey && g.name === G.name && g.pos === G.pos && g.gender === G.gender) continue;
    const key = g.hofKey || ('save_' + (r.slot_key || r.id || (g.name + '_' + (g.pos || 'OH'))));
    if (seenKey.has(key)) continue;
    const row = hofCalc(g, key);
    if (row && row.player_key) {
      const sig = [row.player_name, row.gender, row.pos, row.nationality, row.team_name, row.career_score].join('|');
      if (seenSig.has(sig)) continue;
      seenKey.add(key);
      seenSig.add(sig);
      row.updated_at = r.created_at || new Date().toISOString();
      payload.push(row);
    }
  }
  if (!payload.length) return;
  try {
    await fetch(SB_URL + '/rest/v1/' + HOF_TABLE + '?on_conflict=player_key', {
      method: 'POST',
      headers: {
        apikey: SB_KEY,
        Authorization: 'Bearer ' + SB_KEY,
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates,return=minimal'
      },
      body: JSON.stringify(payload)
    });
  } catch (e) {}
}

async function hofSyncPlayer(silent) {
  if (!G) return { ok: false, error: 'no_player' };
  const row = hofCalc(G);
  row.updated_at = new Date().toISOString();
  try {
    const res = await fetch(SB_URL + '/rest/v1/' + HOF_TABLE + '?on_conflict=player_key', {
      method: 'POST',
      headers: {
        apikey: SB_KEY,
        Authorization: 'Bearer ' + SB_KEY,
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates,return=minimal'
      },
      body: JSON.stringify(row)
    });
    if (!res.ok) {
      if (!silent) toast('랭킹 등록에 실패했어요 (' + res.status + ')');
      return { ok: false, status: res.status };
    }
    if (!silent) toast('명예의 전당에 내 기록이 반영되었어요!');
    return { ok: true };
  } catch (e) {
    if (!silent) toast(NET_MSG);
    return { ok: false, error: 'network' };
  }
}

async function hofFetch(filter) {
  let q = SB_URL + '/rest/v1/' + HOF_TABLE + '?select=player_key,player_name,gender,pos,nationality,team_name,age,ovr,peak_ovr,career_score,titles,mvps,intl_medals,total_pts,retired,summary&order=career_score.desc,peak_ovr.desc&limit=25';
  if (filter === 'M' || filter === 'F') q += '&gender=eq.' + filter;
  else if (filter === 'retired') q += '&retired=eq.true';
  const res = await fetch(q, {
    headers: { apikey: SB_KEY, Authorization: 'Bearer ' + SB_KEY }
  });
  if (!res.ok) throw new Error('HTTP ' + res.status);
  const raw = await res.json();
  if (!Array.isArray(raw)) return [];
  const out = [];
  const seen = new Set();
  for (let i = 0; i < raw.length; i++) {
    const r = raw[i];
    /* 옛 버전 클라이언트(999,999 하한)가 남긴 값이 들어와도 표시는 10,040으로 정리한다 */
    if (isSpecialMaxName(r.player_name) && Number(r.career_score) > 10040) r.career_score = 10040;
    const sig = [r.player_name, r.gender, r.pos, r.nationality, r.team_name, r.career_score].join('|');
    if (seen.has(sig)) continue;
    seen.add(sig);
    out.push(r);
    if (out.length >= 10) break;
  }
  return out;
}

function openHofCardModal(r, rk) {
  let cw = $('#hof-card-wrap');
  if (cw) cw.remove();
  const en = isEN();
  const s = (r && r.summary) || {};
  const fl = flagHTML(r.nationality || 'KR');
  const rkTxt = rk === 1 ? '🥇 1위' : rk === 2 ? '🥈 2위' : rk === 3 ? '🥉 3위' : rk + (en ? 'th' : '위');
  const posObj = POS[r.pos] || { code: r.pos, name: r.pos };
  const subParts = [
    s.no ? 'No. ' + s.no : null,
    posObj.name || r.pos,
    s.hand ? (s.hand === 'L' ? (en ? 'Left' : '왼손') : (en ? 'Right' : '오른손')) : null,
    (s.height && s.weight) ? (s.height + 'cm · ' + s.weight + 'kg') : null,
    (r.gender === 'F' ? (en ? 'Women' : '여자부') : (en ? 'Men' : '남자부')),
    (en ? 'Age ' : '만 ') + r.age + (en ? '' : '세')
  ].filter(Boolean);

  const teams = Array.isArray(s.teams) && s.teams.length
    ? s.teams.slice()
    : (r.team_name ? [r.team_name] : []);
  if (s.national && teams[teams.length - 1] !== '국가대표팀') {
    teams.push((natInfo(r.nationality || 'KR').name || '') + ' 대표팀');
  }
  const teamsHTML = teams.length
    ? teams.map((t, i) => (i > 0 ? '<span class="hof-card-arr">→</span>' : '') +
        '<span class="hof-card-team' + (i === teams.length - 1 ? ' cur' : '') + '">' + esc(t) + '</span>').join('')
    : '<span class="hof-card-team cur">' + esc(r.team_name || '—') + '</span>';

  const m = Number(s.m || 0);
  const w = Number(s.w || 0);
  const l = s.l != null ? Number(s.l) : Math.max(0, m - w);
  const winPct = m > 0 ? ((w / m) * 100).toFixed(1) + '%' : '—';
  const recStr = m > 0 ? (m + '경기 ' + w + '승 ' + l + '패 (' + winPct + ')') : '—';

  const ptsVal = r.pos === 'L'
    ? ((s.rcvOk || s.dig)
      ? ('리시브 ' + Number(s.rcvOk || 0).toLocaleString('ko-KR') + ' · 디그 ' + Number(s.dig || 0).toLocaleString('ko-KR'))
      : (Number(r.total_pts || 0).toLocaleString('ko-KR') + '회'))
    : (Number(s.pts != null ? s.pts : (r.total_pts || 0)).toLocaleString('ko-KR') + (en ? ' pts' : '점'));

  const chips = [];
  if (s.league) chips.push((en ? 'League Title ' : '리그 우승 ') + s.league + '회');
  if (s.cup) chips.push((en ? 'Cup Title ' : '컵 우승 ') + s.cup + '회');
  if (s.intl) chips.push((en ? 'Intl Title ' : '국제 우승 ') + s.intl + '회');
  if (!s.league && !s.cup && !s.intl && r.titles) chips.push((en ? 'Titles ' : '우승 ') + r.titles + '회');
  if (r.mvps) chips.push('MVP ' + r.mvps + '회');
  if (s.best7) chips.push('베스트7 ' + s.best7 + '회');
  const md = s.medals || {};
  if (md.g) chips.push('🥇 금 ' + md.g);
  if (md.s) chips.push('🥈 은 ' + md.s);
  if (md.b) chips.push('🥉 동 ' + md.b);
  if (!md.g && !md.s && !md.b && r.intl_medals) chips.push((en ? 'National Medals ' : '국대 메달 ') + r.intl_medals + '개');

  cw = document.createElement('div');
  cw.className = 'acct-wrap hof-card-wrap';
  cw.id = 'hof-card-wrap';
  cw.innerHTML =
    '<div class="acct-sheet" role="dialog" aria-modal="true" aria-labelledby="hof-card-title">' +
    '<div class="acct-head">' +
    '<div class="acct-title" id="hof-card-title">' + rkTxt + ' · ' + (en ? 'Player Career' : '선수 커리어 카드') + '</div>' +
    '<button class="acct-x" id="hof-card-close" type="button" aria-label="닫기">✕</button>' +
    '</div>' +
    '<div class="hof-card-hero">' +
    '<div class="hof-card-top">' +
    '<div>' +
    '<div class="hof-card-name">' + fl + ' <span>' + esc(r.player_name) + '</span>' +
    '<span class="hof-pos">' + esc(r.pos) + '</span>' +
    '<span class="hof-badge">' + (r.retired ? (en ? 'RET' : '은퇴') : (en ? 'ACTIVE' : '현역')) + '</span>' +
    (Array.isArray(s.retiredJerseys) && s.retiredJerseys.length
      ? '<span class="hof-badge">🎖️ ' + (en ? 'Jersey retired' : '영구 결번') + '</span>' : '') +
    '</div>' +
    '<div class="hof-card-sub">' + esc(subParts.join(' · ')) + '</div>' +
    '</div>' +
    '<div class="hof-card-score"><b>' + Number(r.career_score || 0).toLocaleString('ko-KR') + '</b><span>' + (en ? 'Career Score' : '커리어 점수') + '</span></div>' +
    '</div>' +
    '</div>' +
    '<div class="hof-card-sec">' +
    '<div class="hof-card-lbl">' + (en ? 'TEAMS' : '소속팀 이력') + '</div>' +
    '<div class="hof-card-flow">' + teamsHTML + '</div>' +
    '</div>' +
    (Array.isArray(s.retiredJerseys) && s.retiredJerseys.length
      ? '<div class="hof-card-sec">' +
        '<div class="hof-card-lbl">' + (en ? 'RETIRED JERSEY' : '영구 결번') + '</div>' +
        '<div class="hof-card-chips">' + s.retiredJerseys.map(rj =>
          '<span class="hof-card-chip">🎖️ ' + esc(rj.club) + ' No.' + rj.no + (en ? ' retired' : ' 영구 결번') + '</span>').join('') + '</div>' +
        '</div>'
      : '') +
    '<div class="hof-card-sec">' +
    '<div class="hof-card-lbl">' + (en ? 'CAREER STATS' : '통산 기록') + '</div>' +
    '<div class="hof-card-grid">' +
    '<div class="hof-card-stat"><div class="k">' + (r.pos === 'L' ? '통산 수비 (리시브·디그)' : '통산 득점') + '</div><div class="v">' + esc(ptsVal) + '</div></div>' +
    '<div class="hof-card-stat"><div class="k">최고 / 현재 OVR</div><div class="v">' + r.peak_ovr + ' / ' + r.ovr + '</div></div>' +
    '<div class="hof-card-stat"><div class="k">통산 전적</div><div class="v">' + esc(recStr) + '</div></div>' +
    '<div class="hof-card-stat"><div class="k">프로 연차</div><div class="v">' + (s.proYear ? s.proYear + '시즌' : '—') + '</div></div>' +
    '</div>' +
    '</div>' +
    (chips.length ? '<div class="hof-card-sec"><div class="hof-card-lbl">' + (en ? 'HONORS' : '우승 · 수상') + '</div><div class="hof-card-chips">' +
      chips.map(c => '<span class="hof-card-chip">' + esc(c) + '</span>').join('') + '</div></div>' : '') +
    (s.draft ? '<div class="hof-card-sec"><div class="hof-card-lbl">드래프트 / 입단</div><div class="hof-me-info">' + esc(s.draft) + '</div></div>' : '') +
    '<button class="btn ghost" id="hof-card-ok" type="button" style="margin-top:16px">' + (en ? 'Close' : '닫기') + '</button>' +
    '</div>';

  document.body.appendChild(cw);
  requestAnimationFrame(() => cw.classList.add('in'));
  const closeCard = () => {
    cw.classList.remove('in');
    setTimeout(() => { if (cw.parentNode) cw.remove(); }, 220);
  };
  $('#hof-card-close').onclick = closeCard;
  $('#hof-card-ok').onclick = closeCard;
  cw.onclick = e => { if (e.target === cw) closeCard(); };
}

function openHofModal(initFilter) {
  let wrap = $('#hof-wrap');
  if (wrap) wrap.remove();
  let curFilter = initFilter || 'all';
  const en = isEN();

  wrap = document.createElement('div');
  wrap.className = 'acct-wrap';
  wrap.id = 'hof-wrap';
  wrap.innerHTML =
    '<div class="acct-sheet" role="dialog" aria-modal="true" aria-labelledby="hof-title">' +
    '<div class="acct-head">' +
    '<div class="acct-title" id="hof-title">' + (en ? '🏆 Hall of Fame · Top 10' : '🏆 명예의 전당 · Top 10') + '</div>' +
    '<button class="acct-x" id="hof-close" type="button" aria-label="닫기">✕</button>' +
    '</div>' +
    '<div class="acct-lead">' + (en
      ? 'Top 10 players across all users, ranked by Career Score (Peak OVR, titles, MVPs, national medals & stats).'
      : '모든 유저의 선수를 합산한 <b>커리어 점수 Top 10</b>이에요. (최고 OVR·우승·MVP·국대 메달·누적 기록 반영)') +
    '</div>' +
    '<div class="hof-tabs">' +
    '<button class="hof-tab on" data-hf="all" type="button">' + (en ? 'All Top 10' : '전체 Top 10') + '</button>' +
    '<button class="hof-tab" data-hf="M" type="button">' + (en ? 'Men' : '남자부') + '</button>' +
    '<button class="hof-tab" data-hf="F" type="button">' + (en ? 'Women' : '여자부') + '</button>' +
    '<button class="hof-tab" data-hf="retired" type="button">' + (en ? 'Retired' : '은퇴 레전드') + '</button>' +
    '</div>' +
    (G ? (function () {
      const me = hofCalc(G);
      return '<div class="hof-me">' +
        '<div class="hof-me-info"><b>' + esc(me.player_name) + '</b> (' + POS[me.pos].code + ' · ' + esc(me.team_name) + ')<br>' +
        (en ? 'Score ' : '커리어 점수 ') + '<b>' + me.career_score.toLocaleString('ko-KR') + '</b> · Peak ' + me.peak_ovr + '</div>' +
        '<button class="btn ghost" id="hof-push" type="button" style="width:auto;padding:7px 11px;font-size:12px">' + (en ? 'Submit' : '내 기록 등록') + '</button>' +
        '</div>';
    })() : '') +
    '<div class="hof-list" id="hof-list"><div class="hof-empty">' + (en ? 'Loading rankings…' : '랭킹을 불러오는 중…') + '</div></div>' +
    '</div>';

  document.body.appendChild(wrap);
  requestAnimationFrame(() => wrap.classList.add('in'));

  const close = () => {
    wrap.classList.remove('in');
    setTimeout(() => { if (wrap.parentNode) wrap.remove(); }, 220);
  };
  $('#hof-close').onclick = close;
  wrap.onclick = e => { if (e.target === wrap) close(); };

  async function loadList() {
    const box = $('#hof-list');
    if (!box) return;
    box.innerHTML = '<div class="hof-empty">' + (en ? 'Loading rankings…' : '랭킹을 불러오는 중…') + '</div>';
    try {
      const rows = await hofFetch(curFilter);
      if (!rows || !rows.length) {
        box.innerHTML = '<div class="hof-empty">' + (en ? 'No players registered yet. Be the first!' : '아직 등록된 선수가 없어요.<br>첫 번째 레전드로 이름을 올려 보세요!') + '</div>';
        return;
      }
      const myKey = G && G.hofKey;
      box.innerHTML = rows.map((r, idx) => {
        const rk = idx + 1;
        const rkCls = rk === 1 ? ' top1' : rk === 2 ? ' top2' : rk === 3 ? ' top3' : '';
        const rkTxt = rk === 1 ? '🥇' : rk === 2 ? '🥈' : rk === 3 ? '🥉' : rk;
        const mine = myKey && r.player_key === myKey ? ' mine' : '';
        const fl = flagHTML(r.nationality || 'KR');
        const subParts = [r.team_name || (r.gender === 'F' ? '여자부' : '남자부')];
        if (r.titles) subParts.push((en ? 'Titles ' : '우승 ') + r.titles);
        if (r.mvps) subParts.push('MVP ' + r.mvps);
        if (r.intl_medals) subParts.push((en ? 'Medals ' : '메달 ') + r.intl_medals);
        return '<button type="button" class="hof-row' + mine + '" data-hof-idx="' + idx + '">' +
          '<div class="hof-rk' + rkCls + '">' + rkTxt + '</div>' +
          '<div class="hof-main">' +
          '<div class="hof-name">' + fl + ' <span>' + esc(r.player_name) + '</span>' +
          '<span class="hof-pos">' + esc(r.pos) + '</span>' +
          (r.retired ? '<span class="hof-badge">' + (en ? 'RET' : '은퇴') + '</span>' : '') +
          (r.summary && Array.isArray(r.summary.retiredJerseys) && r.summary.retiredJerseys.length
            ? '<span class="hof-badge">🎖️</span>' : '') +
          '</div>' +
          '<div class="hof-sub">' + esc(subParts.join(' · ')) + '</div>' +
          '</div>' +
          '<div class="hof-sc">' +
          '<div class="hof-pts">' + Number(r.career_score || 0).toLocaleString('ko-KR') + (en ? ' pt' : '점') + '</div>' +
          '<div class="hof-ovr">Peak ' + r.peak_ovr + ' · ' + (en ? 'Age ' : '만 ') + r.age + (en ? '' : '세') + '</div>' +
          '</div>' +
          '</button>';
      }).join('');
      box.querySelectorAll('[data-hof-idx]').forEach(btn => {
        btn.onclick = () => {
          const i = +btn.dataset.hofIdx;
          if (rows[i]) openHofCardModal(rows[i], i + 1);
        };
      });
    } catch (e) {
      box.innerHTML = '<div class="hof-empty">' + (en ? 'Could not load rankings. Check network or browser.' : '랭킹을 불러오지 못했어요.<br>(미니앱 내부에서는 외부 서버 연결이 막혀 있어 브라우저에서 확인하실 수 있어요.)') + '</div>';
    }
  }

  wrap.querySelectorAll('.hof-tab').forEach(btn => {
    btn.classList.toggle('on', btn.dataset.hf === curFilter);
    btn.onclick = () => {
      curFilter = btn.dataset.hf;
      wrap.querySelectorAll('.hof-tab').forEach(b => b.classList.toggle('on', b.dataset.hf === curFilter));
      loadList();
    };
  });

  const pushBtn = $('#hof-push');
  if (pushBtn) {
    pushBtn.onclick = async () => {
      pushBtn.disabled = true;
      const res = await hofSyncPlayer(false);
      pushBtn.disabled = false;
      if (res.ok) loadList();
    };
  }

  if (G && (G.stage === 'pro' || G.stage === 'retired')) {
    hofSyncPlayer(true).then(() => loadList());
  } else {
    loadList();
  }
}

/* ============================================================================
   🏐 리얼 코트 랠리 (Real Court Rally) — 사이드뷰 2D 랠리 미니게임
   · 랠리 포인트제 — 직전 랠리를 이긴 팀이 다음 서브권을 가진다.
   · 우리 서브는 왼쪽 엔드라인 바깥, 상대 서브는 오른쪽 엔드라인 바깥에서
     공을 높이 토스해 최고점에서 때린다.
   · 내 선수의 스파이크·점프·서브·리시브·블로킹·체력이 이동 속도·점프 높이·판정에 반영된다.
   ========================================================================== */
const RCG = {
  W: 800, H: 500, GROUND: 430,
  NET_X: 400, NET_TOP: 268, NET_W: 30,
  L_BASE: 76, R_BASE: 724, L_ATK: 292, R_ATK: 508,
  SERVE_ME: 32, SERVE_OPP: 768,
  BALL_R: 13, BODY: 132, PGRAV: 1150,
  SWEET: 0.62
};
let rc = null;

function rcT(ko, en) { return isEN() ? en : ko; }
function rcOkState() { return !!(rc && !rc.closed); }

/* 내 선수 능력치 → 미니게임 실제 수치 */
function rcDerive() {
  const st = (G && G.stats) || { spike: 50, serve: 50, receive: 50, block: 50, stamina: 50, mental: 50 };
  const hgt = (G && G.height) || ((G && G.gender === 'F') ? 176 : 186);
  const hFac = clamp((hgt - 168) / 26, 0, 1);            /* 168cm → 0, 194cm → 1 */
  const stm = clamp(rc ? rc.stamina : 100, 0, 100) / 100;
  const fat = clamp((G && G.fatigue) || 0, 0, 100);
  const speed = (216 + st.receive * 0.46 + st.stamina * 0.84) * (0.86 + 0.14 * stm) * (1 - fat * 0.0012);
  const jumpH = clamp((46 + st.spike * 0.30 + st.block * 0.22 + hFac * 14) * (0.90 + 0.10 * stm), 30, 108);
  return {
    speed: speed,
    jumpH: jumpH,
    jumpV: Math.sqrt(2 * RCG.PGRAV * jumpH),
    hand: 150 + hFac * 18 + st.block * 0.10,   /* 발 기준 손끝 높이 */
    reach: 56 + st.receive * 0.40,             /* 좌우 리시브 범위 */
    dive: 84 + st.receive * 0.44,
    spike: st.spike, serve: st.serve, block: st.block, receive: st.receive,
    stamina: st.stamina, mental: st.mental
  };
}

/* 서브 게이지 초록 구간 반폭 — 서브 능력치가 높으면 넓다 */
function rcServeHalf() { return 0.16 + rcDerive().serve * 0.0018; }
/* 서브 게이지 → 서브 품질 (최고점 정확도 + 서브 능력치) */
function rcServeQuality(c) {
  const d = rcDerive();
  const half = rcServeHalf();
  const acc = clamp(1 - Math.abs(c - RCG.SWEET) / (half * 1.35), 0, 1);
  const over = Math.max(0, c - 1.06);
  return clamp(acc * (0.74 + d.serve * 0.0028) - over * 0.6, 0, 1);
}
/* 토스 궤적 — 게이지 c 를 그대로 시간축으로 쓴다 (c = SWEET 에서 최고점) */
function rcServeBallY(topY, handY, c) {
  const u = c / RCG.SWEET;
  if (u <= 1) {
    /* 토스는 빠르게 올라가 최고점에서 잠깐 떠 있고, 그 사이 선수가 점프해 올라간다 */
    const e = 1 - Math.pow(1 - clamp(u, 0, 1), 2.6);
    return handY + (topY - handY) * e;
  }
  const t = (u - 1) * (RCG.SWEET * 0.92);
  return topY + 0.5 * 900 * t * t;
}
function rcServeJump(c) {
  const u = c / RCG.SWEET;
  const d = rcDerive();
  if (u <= 0.28) return 0;          /* 토스를 올려 놓고 나서 점프 */
  if (u <= 1) return d.jumpH * 0.95 * Math.sin(Math.PI * 0.5 * clamp((u - 0.28) / 0.72, 0, 1));
  return Math.max(0, d.jumpH * 0.95 * (1 - (u - 1) * 2.1));
}
function rcServeTopY() {
  const d = rcDerive();
  return RCG.GROUND - (d.hand + d.jumpH * 0.95) - 6;
}

/* 연기(resolve) 헬퍼 — 먼저 끝난 쪽만 유효하다 */
function rcDefer() {
  let done = false, res = null;
  const p = new Promise(r => { res = r; });
  return {
    p: p,
    isDone() { return done; },
    resolve(v) { if (done) return; done = true; res(v); }
  };
}

function rcSleep(ms) {
  return new Promise(res => {
    if (!rcOkState()) { res(false); return; }
    const t = setTimeout(() => { if (rc) rc.timers.delete(t); res(rcOkState()); }, ms);
    rc.timers.add(t);
  });
}

/* 값 트윈 — rcUpdate 가 매 프레임 굴린다 */
function rcTween(obj, key, from, to, dur, ease) {
  return new Promise(res => {
    if (!rcOkState()) { res(false); return; }
    rc.tw.push({ obj: obj, key: key, from: from, to: to, dur: Math.max(0.01, dur), t: 0, ease: ease || 'smooth', done: res });
  });
}
function rcTweenStep(dt) {
  const list = rc.tw;
  for (let i = list.length - 1; i >= 0; i--) {
    const tw = list[i];
    tw.t += dt;
    const u = clamp(tw.t / tw.dur, 0, 1);
    let e;
    if (tw.ease === 'out') e = 1 - Math.pow(1 - u, 2);
    else if (tw.ease === 'in') e = u * u;
    else e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
    tw.obj[tw.key] = tw.from + (tw.to - tw.from) * e;
    if (u >= 1) {
      list.splice(i, 1);
      if (tw.done) tw.done(true);
    }
  }
}

/* ------------------------------------------------------------- 이펙트/문구 -- */
function rcFx(x, y, kind) {
  if (!rc) return;
  rc.fx.push({ x: x, y: y, t: 0, dur: kind === 'block' ? 0.62 : 0.5, kind: kind });
  if (rc.fx.length > 18) rc.fx.shift();
}
function rcPop(txt, x, y, tone) {
  if (!rc || !txt) return;
  rc.pops.push({ x: clamp(x, 70, RCG.W - 70), y: clamp(y, 90, RCG.GROUND - 40), t: 0, dur: 1.05, txt: txt, tone: tone || 'gold' });
  if (rc.pops.length > 6) rc.pops.shift();
}
function rcStepFx(dt) {
  for (let i = rc.fx.length - 1; i >= 0; i--) {
    rc.fx[i].t += dt;
    if (rc.fx[i].t >= rc.fx[i].dur) rc.fx.splice(i, 1);
  }
  for (let i = rc.pops.length - 1; i >= 0; i--) {
    rc.pops[i].t += dt;
    if (rc.pops[i].t >= rc.pops[i].dur) rc.pops.splice(i, 1);
  }
}

/* ------------------------------------------------------------- HTML/CSS -- */
function rcBuildDom(o) {
  const mode = o.mode;
  const target = o.target;
  const wrap = document.createElement('div');
  wrap.className = 'rc-wrap';
  wrap.innerHTML =
    '<div class="rc-inner">' +
      '<div class="rc-head">' +
        '<span class="rc-tag">🏐 ' + rcT('리얼 코트 랠리', 'Real Court Rally') + '</span>' +
        '<span class="rc-mode">' + (mode === 'clutch'
          ? rcT('승부처 · ' + target + '점 단판', 'Clutch · first to ' + target)
          : rcT(target + '점 단판 · 연습', 'First to ' + target + ' · practice')) + '</span>' +
        '<button type="button" class="rc-x" id="rc-x" aria-label="' + rcT('닫기', 'Close') + '">✕</button>' +
      '</div>' +
      '<div class="rc-board">' +
        '<div class="rc-side me"><span class="rc-nm" id="rc-mynm"></span><span class="rc-no" id="rc-myno"></span></div>' +
        '<div class="rc-sc"><b id="rc-sm">0</b><i>:</i><b id="rc-so">0</b></div>' +
        '<div class="rc-side opp"><span class="rc-nm" id="rc-oppnm"></span><span class="rc-no">AI</span></div>' +
      '</div>' +
      '<div class="rc-srvbar"><span class="rc-srv" id="rc-srv"></span></div>' +
      '<div class="rc-stam"><i id="rc-stam"></i></div>' +
      '<div class="rc-stage guided" id="rc-stage">' +
        '<canvas id="rc-cv"></canvas>' +
        '<div class="rc-guide" id="rc-guide">' +
          '<div class="rc-g-ttl">' + rcT('리얼 코트 랠리', 'Real Court Rally') + '</div>' +
          '<div class="rc-g-sub">' + (mode === 'clutch'
            ? rcT('이 랠리를 이기면 승부처를 가져옵니다.', 'Win this rally and take the clutch point.')
            : rcT('사이드뷰 코트에서 3:3 랠리를 직접 플레이합니다.', 'Play out a 3-on-3 rally on a side-view court.')) + '</div>' +
          '<ul class="rc-g-list">' +
            '<li><b>' + rcT('이동', 'Move') + '</b> ◀ ▶ ' + rcT('버튼 · PC ← → / A D', 'buttons · PC ← → / A D') + '</li>' +
            '<li><b>' + rcT('서브', 'Serve') + '</b> ' + rcT('엔드라인 뒤에서 높이 토스 → 초록 구간(최고점)에서 놓기', 'toss high behind the endline → release in the green zone at the top') + '</li>' +
            '<li><b>' + rcT('리시브', 'Dig') + '</b> ' + rcT('노란 낙하 링으로 이동해 액션 버튼', 'move to the yellow mark, press the action button') + '</li>' +
            '<li><b>' + rcT('스파이크', 'Spike') + '</b> ' + rcT('공이 내려올 때 점프 → 다시 눌러 강타 · S = 페인트', 'jump as it drops, press again to hit · S = tip') + '</li>' +
            '<li><b>' + rcT('블로킹', 'Block') + '</b> ' + rcT('상대 스파이크 타이밍에 네트 앞 점프', 'jump at the net on their swing') + '</li>' +
            '<li><b>' + rcT('서브권', 'Serve') + '</b> ' + rcT('직전 랠리를 이긴 팀이 다음 서브를 넣습니다', 'the team that wins the rally serves next') + '</li>' +
          '</ul>' +
          '<div class="rc-g-stats" id="rc-g-stats"></div>' +
          '<button type="button" class="rc-start" id="rc-start">▶ ' + rcT('시작하기', 'Start') + '</button>' +
        '</div>' +
      '</div>' +
      '<div class="rc-hint" id="rc-hint"></div>' +
      '<div class="rc-gauge" id="rc-gauge"><div class="rc-gsweet" id="rc-gsweet"></div><i id="rc-gcur"></i></div>' +
      '<div class="rc-pad">' +
        '<button type="button" class="rc-mv" data-k="left" aria-label="' + rcT('왼쪽으로 이동', 'Move left') + '">◀</button>' +
        '<button type="button" class="rc-mv" data-k="right" aria-label="' + rcT('오른쪽으로 이동', 'Move right') + '">▶</button>' +
        '<button type="button" class="rc-main" data-k="primary"><b id="rc-p-lbl">' + rcT('서브', 'Serve') + '</b><span id="rc-p-sub">' + rcT('누르고 놓기', 'hold & release') + '</span></button>' +
        '<button type="button" class="rc-alt" data-k="secondary"><b id="rc-s-lbl">' + rcT('페인트', 'Tip') + '</b><span id="rc-s-sub">' + rcT('연타', 'soft') + '</span></button>' +
      '</div>' +
    '</div>';
  return wrap;
}

/* ------------------------------------------------------------------ open -- */
function rcOpen(opts) {
  const o = opts || {};
  return new Promise(resolve => {
    if (rc && !rc.closed) rcClose({ closed: true });
    const mode = o.mode === 'clutch' ? 'clutch' : 'hub';
    const target = mode === 'clutch' ? 3 : 5;
    let oppName = o.oppShort || '';
    let oppRating = Number(o.oppRating) || 74;
    if (!oppName) {
      try {
        const op = chooseOpponent(matchKind());
        oppName = op.short || op.name || '';
        oppRating = Number(op.rating) || 74;
      } catch (e) { oppName = ''; }
    }
    if (!oppName) oppName = rcT('도전 팀', 'Rival VC');

    const wrap = rcBuildDom({ mode: mode, target: target });
    document.body.appendChild(wrap);

    rc = {
      el: wrap,
      cv: wrap.querySelector('#rc-cv'),
      ctx: wrap.querySelector('#rc-cv').getContext('2d'),
      mode: mode, target: target, oppName: oppName, oppRating: clamp(oppRating, 55, 95),
      scoreMe: 0, scoreOpp: 0,
      phase: 'guide', server: 'me',
      me: { x: 200, y: RCG.GROUND, vy: 0, air: false, face: 1, stun: 0, dive: 0, arms: 0, swing: 0 },
      mate: { x: 132, y: RCG.GROUND, face: 1 },
      setter: { x: 320, y: RCG.GROUND, face: 1 },
      opps: [{ x: 470, y: RCG.GROUND, face: -1 }, { x: 560, y: RCG.GROUND, face: -1 }, { x: 640, y: RCG.GROUND, face: -1 }],
      ball: { x: 200, y: RCG.GROUND - 150, vx: 0, vy: 0, mode: 'idle', shot: null },
      trail: [],
      stamina: 100,
      gauge: { active: false, charging: false, c: 0 },
      keys: { left: false, right: false },
      pend: null,
      land: null,
      serve: null,
      serveStart: null,
      blockable: false,
      blockArmed: false,
      netHit: false,
      digQ: 1,
      flash: 0, flashTxt: '', flashKind: '',
      msg: '', msgT: 0,
      stats: { ace: 0, kill: 0, tip: 0, block: 0, dig: 0, fault: 0 },
      timers: new Set(),
      tw: [], fx: [], pops: [],
      raf: 0, last: 0, closed: false, done: resolve,
      scale: 1, dpr: 1, cssW: 360, cssH: 225, clock: 0,
      dom: {}
    };

    wrap.querySelector('#rc-mynm').textContent = (G && G.name) || rcT('내 선수', 'My player');
    wrap.querySelector('#rc-myno').textContent = 'No.' + ((G && (G.number != null ? G.number : G.jersey)) || 7);
    wrap.querySelector('#rc-oppnm').textContent = oppName;
    rc.dom = {
      sm: wrap.querySelector('#rc-sm'), so: wrap.querySelector('#rc-so'),
      stam: wrap.querySelector('#rc-stam'), hint: wrap.querySelector('#rc-hint'),
      srv: wrap.querySelector('#rc-srv'),
      gauge: wrap.querySelector('#rc-gauge'), gsweet: wrap.querySelector('#rc-gsweet'),
      gcur: wrap.querySelector('#rc-gcur'),
      plbl: wrap.querySelector('#rc-p-lbl'), psub: wrap.querySelector('#rc-p-sub'),
      slbl: wrap.querySelector('#rc-s-lbl'), ssub: wrap.querySelector('#rc-s-sub'),
      main: wrap.querySelector('[data-k="primary"]'), alt: wrap.querySelector('[data-k="secondary"]')
    };

    const stEl = wrap.querySelector('#rc-g-stats');
    if (stEl) {
      const d0 = rcDerive();
      stEl.innerHTML =
        '<span>' + rcT('스파이크', 'Spike') + ' <b>' + Math.round(d0.spike) + '</b></span>' +
        '<span>' + rcT('서브', 'Serve') + ' <b>' + Math.round(d0.serve) + '</b></span>' +
        '<span>' + rcT('리시브', 'Receive') + ' <b>' + Math.round(d0.receive) + '</b></span>' +
        '<span>' + rcT('블로킹', 'Block') + ' <b>' + Math.round(d0.block) + '</b></span>' +
        '<span>' + rcT('점프', 'Jump') + ' <b>' + Math.round(d0.jumpH) + '</b></span>' +
        '<span>' + rcT('스피드', 'Speed') + ' <b>' + Math.round(d0.speed) + '</b></span>';
    }

    wrap.querySelectorAll('[data-k]').forEach(btn => {
      const k = btn.dataset.k;
      btn.addEventListener('pointerdown', e => {
        e.preventDefault();
        try { btn.setPointerCapture(e.pointerId); } catch (err) { /* 구형 브라우저 */ }
        rcInputDown(k);
      });
      btn.addEventListener('pointerup', e => { e.preventDefault(); rcInputUp(k); });
      btn.addEventListener('pointercancel', () => rcInputUp(k));
      btn.addEventListener('contextmenu', e => e.preventDefault());
    });
    wrap.querySelector('#rc-x').onclick = () => rcClose({ closed: true, win: null });
    wrap.querySelector('#rc-start').onclick = () => {
      const stage = wrap.querySelector('#rc-stage');
      if (stage) stage.classList.remove('guided');
      wrap.querySelector('#rc-guide').classList.add('hide');
      rcSize();
      rcStart();
    };

    document.addEventListener('keydown', rcKeyHandlers.down);
    document.addEventListener('keyup', rcKeyHandlers.up);
    window.addEventListener('resize', rcSize);
    try { document.documentElement.style.overflow = 'hidden'; } catch (e) { /* noop */ }

    rcSize();
    rc.last = (typeof performance !== 'undefined' ? performance.now() : Date.now());
    rc.raf = requestAnimationFrame(rcLoop);

    /* 테스트용 최소 상태 조회 훅 (닫으면 사라진다) */
    if (typeof window !== 'undefined') {
      window.__vbRcCfg = RCG;
      window.__vbRc = () => (rc && !rc.closed ? {
        phase: rc.phase, scoreMe: rc.scoreMe, scoreOpp: rc.scoreOpp, target: rc.target,
        server: rc.server,
        ball: { x: Math.round(rc.ball.x), y: Math.round(rc.ball.y), mode: rc.ball.mode },
        me: { x: Math.round(rc.me.x), y: Math.round(rc.me.y), air: rc.me.air },
        opp: { x: Math.round(rc.opps[0].x), y: Math.round(rc.opps[0].y) },
        serveStart: rc.serveStart ? { x: Math.round(rc.serveStart.x), y: Math.round(rc.serveStart.y), who: rc.serveStart.who } : null,
        land: rc.land ? Math.round(rc.land.x) : null,
        stamina: Math.round(rc.stamina), stats: Object.assign({}, rc.stats),
        gauge: rc.gauge.active ? Math.round(rc.gauge.c * 100) / 100 : null
      } : null);
    }
    rcDraw();
    rcHud();
  });
}

/* ---------------------------------------------------------------- sizing -- */
function rcSize() {
  if (!rcOkState() || !rc.cv) return;
  const cv = rc.cv;
  const w = cv.clientWidth || 360;
  const h = Math.round(w * RCG.H / RCG.W);
  const dpr = Math.min(2.5, (typeof window !== 'undefined' && window.devicePixelRatio) || 1);
  cv.width = Math.round(w * dpr);
  cv.height = Math.round(h * dpr);
  cv.style.height = h + 'px';
  rc.scale = (w * dpr) / RCG.W;
  rc.dpr = dpr;
  rc.cssW = w;
  rc.cssH = h;
}

/* ----------------------------------------------------------------- input -- */
function rcInputDown(k) {
  if (!rcOkState()) return;
  if (k === 'left') { rc.keys.left = true; rc.walk = null; return; }
  if (k === 'right') { rc.keys.right = true; rc.walk = null; return; }
  if (k === 'primary') { rcPrimaryDown(); return; }
  if (k === 'secondary') { rcSecondaryDown(); return; }
}
function rcInputUp(k) {
  if (!rcOkState()) return;
  if (k === 'left') { rc.keys.left = false; return; }
  if (k === 'right') { rc.keys.right = false; return; }
  if (k === 'primary') { rcPrimaryUp(); return; }
}

const rcKeyHandlers = {
  down(e) {
    if (!rcOkState()) return;
    if (e.key === 'Escape') { rcClose({ closed: true, win: null }); return; }
    if (rc.phase === 'guide' || rc.phase === 'idle' || rc.phase === 'over') return;
    const c = e.code;
    if (c === 'ArrowLeft' || c === 'KeyA') { rc.keys.left = true; rc.walk = null; e.preventDefault(); return; }
    if (c === 'ArrowRight' || c === 'KeyD') { rc.keys.right = true; rc.walk = null; e.preventDefault(); return; }
    if (c === 'Space' || c === 'KeyW' || c === 'ArrowUp') {
      e.preventDefault();
      if (!e.repeat) rcPrimaryDown();
      return;
    }
    if (c === 'KeyS' || c === 'ArrowDown') {
      e.preventDefault();
      if (!e.repeat) rcSecondaryDown();
    }
  },
  up(e) {
    if (!rcOkState()) return;
    const c = e.code;
    if (c === 'ArrowLeft' || c === 'KeyA') { rc.keys.left = false; return; }
    if (c === 'ArrowRight' || c === 'KeyD') { rc.keys.right = false; return; }
    if (c === 'Space' || c === 'KeyW' || c === 'ArrowUp') { rcPrimaryUp(); }
  }
};

function rcPrimaryDown() {
  if (!rcOkState()) return;
  if (rc.gauge.active) { rc.gauge.charging = true; return; }
  const ph = rc.phase;
  if (ph === 'defend') { rcTryDefend(false); return; }
  if (ph === 'attack') { rcAttackPress(false); }
}
function rcPrimaryUp() {
  if (!rcOkState()) return;
  if (rc.gauge.active && rc.gauge.charging) {
    rc.gauge.charging = false;
    rc.gauge.active = false;
    const d = rc.pend;
    if (d) d.resolve(rc.gauge.c);
  }
}
function rcSecondaryDown() {
  if (!rcOkState()) return;
  if (rc.phase === 'attack') { rcAttackPress(true); return; }
  if (rc.phase === 'defend') { rcTryDefend(true); }
}

function rcJump() {
  if (!rcOkState() || rc.me.air || rc.me.stun > 0) return;
  const d = rcDerive();
  rc.me.air = true;
  rc.me.vy = -d.jumpV;
  rc.me.arms = 1;
  rc.me.swing = 0.22;
  rc.stamina = clamp(rc.stamina - 1.0, 0, 100);
}

/* 리시브 / 블로킹 시도 */
function rcTryDefend(dive) {
  if (!rcOkState()) return;
  const d = rcDerive();
  const b = rc.ball;
  if (rc.blockable && !rc.me.air && rc.me.x > RCG.NET_X - 132 && b.mode === 'shot') {
    rcJump();
    rc.blockArmed = true;
    rc.msg = rcT('블로킹 점프!', 'Block jump!');
    rc.msgT = 0.9;
    return;
  }
  const reach = (dive ? d.dive : d.reach) * (rc.me.stun > 0 ? 0.65 : 1);
  const dx = Math.abs(b.x - rc.me.x);
  const low = b.y > RCG.GROUND - 235;
  if (dive && !rc.me.air) { rc.me.dive = 0.36; rc.stamina = clamp(rc.stamina - 1.8, 0, 100); }
  if (low && dx < reach && b.y < RCG.GROUND - 14) {
    const q = clamp(1 - dx / (reach * 1.6), 0.28, 1) * (dive ? 0.96 : 1);
    rcDigSuccess(q);
    return;
  }
  /* 낙하지점 근처까지만 가도 공은 살린다 — 판정을 너그럽게 */
  if (low && dx < reach * 1.9) { rcDigSuccess(0.42); return; }
  if (low && dx < reach * 2.6) { rcDigSuccess(0.22); return; }
  rc.me.stun = 0.22;
  rc.msg = b.y < RCG.GROUND - 235
    ? rcT('공이 아직 높습니다', 'Ball is still high')
    : rcT('거리가 멉니다 · 더 붙으세요', 'Too far — close in');
  rc.msgT = 0.9;
}

function rcDigSuccess(q) {
  if (!rc.pend || rc.pend.isDone()) return;
  rc.stamina = clamp(rc.stamina - 0.9, 0, 100);
  if (rc.ball.shot) rc.ball.shot = null;
  rc.ball.mode = 'idle';
  rc.blockArmed = false;
  const d = rcDerive();
  /* 상대 타구가 강해도 대부분 살아난다 — 실수 확률은 낮게 */
  const pFail = clamp(0.03 + (rc.digFailP || 0) * 0.18 - (d.receive - 50) * 0.0032 - q * 0.16, 0.01, 0.20);
  if (Math.random() < pFail) {
    rc.pend.resolve({ type: 'digfail', q: q });
    return;
  }
  rc.pend.resolve({ type: 'dig', q: q });
}

/* 스파이크 / 페인트 */
function rcAttackPress(tip) {
  if (!rcOkState()) return;
  const d = rcDerive();
  const b = rc.ball;
  if (!rc.me.air) {
    rcJump();
    rc.msg = rcT('점프! 공이 내려오면 다시 누르세요', 'Jump! Press again as it drops');
    rc.msgT = 0.9;
    return;
  }
  const dx = Math.abs(b.x - rc.me.x);
  if (dx > d.reach * 1.9) {
    rc.msg = rcT('공에서 너무 멉니다', 'Too far from the ball');
    rc.msgT = 0.7;
    return;
  }
  const handY = rc.me.y - d.hand;
  const ideal = handY + 30;
  const diff = b.y - ideal;
  /* 판정 윈도우를 넉넉하게 — 헛스윙이 덜 나게 */
  if (diff < -108 || diff > 138) {
    rc.msg = diff < 0
      ? rcT('아직 높습니다 · 조금 기다리세요', 'Still high — wait a beat')
      : rcT('너무 늦었습니다', 'Too late');
    rc.msgT = 0.7;
    return;
  }
  const hq = clamp(1 - Math.abs(diff) / 132, 0, 1);
  if (!rc.pend || rc.pend.isDone()) return;
  rc.ball.mode = 'idle';
  rc.ball.shot = null;
  rc.me.swing = 0.18;
  rc.pend.resolve({ type: b.y > RCG.NET_TOP - 14 ? 'low' : 'hit', q: hq, tip: !!tip });
}

/* ------------------------------------------------------------------ loop -- */
function rcLoop(now) {
  if (!rc || rc.closed) return;
  const dt = Math.min(0.034, Math.max(0.001, (now - rc.last) / 1000));
  rc.last = now;
  rc.clock = (rc.clock || 0) + dt;
  rcUpdate(dt);
  rcDraw();
  rcHud();
  rc.raf = requestAnimationFrame(rcLoop);
}

function rcUpdate(dt) {
  const d = rcDerive();
  const me = rc.me;

  rcTweenStep(dt);
  rcStepFx(dt);

  if (me.stun > 0) me.stun = Math.max(0, me.stun - dt);
  if (me.dive > 0) me.dive = Math.max(0, me.dive - dt);
  if (me.swing > 0) me.swing = Math.max(0, me.swing - dt);
  const dir = (rc.keys.right ? 1 : 0) - (rc.keys.left ? 1 : 0);
  if (dir) me.face = dir;
  if (rc.walk && !dir) {
    rc.walk.t += dt;
    const u = clamp(rc.walk.t / rc.walk.dur, 0, 1);
    const e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
    me.x = rc.walk.from + (rc.walk.to - rc.walk.from) * e;
    if (u >= 1) rc.walk = null;
  }
  if (dir && me.stun <= 0 && me.dive <= 0) {
    const lo = (rc.phase === 'serve' ? 16 : RCG.L_BASE + 12);
    const sp = d.speed * (me.air ? 0.88 : 1) * (me.dive > 0 ? 1.45 : 1);
    me.x = clamp(me.x + dir * sp * dt, lo, RCG.NET_X - 30);
  }
  if (me.air) {
    me.vy += RCG.PGRAV * dt;
    me.y += me.vy * dt;
    if (me.y >= RCG.GROUND) { me.y = RCG.GROUND; me.air = false; me.vy = 0; me.arms = 0; }
  }
  /* 세터는 토스·세트 때 네트 쪽으로 붙는다 */
  const setterWant = (rc.phase === 'toss' || rc.phase === 'set') ? 322 : 338;
  rc.setter.x += clamp(setterWant - rc.setter.x, -90 * dt, 90 * dt);
  rc.mate.x += clamp((rc.phase === 'defend' ? 150 : 128) - rc.mate.x, -70 * dt, 70 * dt);

  /* 게이지 충전 */
  if (rc.gauge.active && rc.gauge.charging) {
    rc.gauge.c = Math.min(1.3, rc.gauge.c + dt / 0.92);
  }

  /* 공 */
  const b = rc.ball;
  if (b.mode === 'shot' && b.shot) {
    const sh = b.shot;
    sh.t += dt;
    const s = Math.min(1, sh.t / sh.dur);
    const prevX = b.x;
    const next = rcShotPos(sh, s);
    if (sh.type === 'serve' || sh.type === 'attack' || sh.type === 'tip') {
      if ((prevX - RCG.NET_X) * (next.x - RCG.NET_X) < 0) {
        const sn = clamp((RCG.NET_X - sh.from.x) / ((sh.to.x - sh.from.x) || 1), 0, 1);
        const yn = rcShotPos(sh, sn).y;
        if (yn > RCG.NET_TOP + 2) {
          rc.netHit = true;
          rcFx(RCG.NET_X, RCG.NET_TOP + 18, 'net');
          const fin = sh;
          b.mode = 'idle';
          b.shot = null;
          b.x = RCG.NET_X;
          b.y = RCG.NET_TOP + 8;
          if (fin._res) fin._res(false);
          if (rc.pend && !rc.pend.isDone()) rc.pend.resolve({ type: 'net' });
          return;
        }
      }
    }
    b.x = next.x;
    b.y = next.y;
    rcPushTrail();
    if (s >= 1) {
      const fin = sh;
      b.mode = 'idle';
      b.shot = null;
      if (fin._res) fin._res(true);
    }
  } else if (b.mode === 'drop') {
    b.vy += 560 * dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    rcPushTrail();
    if (b.y >= RCG.GROUND - RCG.BALL_R) {
      b.y = RCG.GROUND - RCG.BALL_R;
      b.mode = 'idle';
      if (rc.pend && !rc.pend.isDone()) {
        /* 공격 도중이면 발밑에서라도 걷어 올린다 — 억울한 실점을 줄인다 */
        if (rc.phase === 'attack' && Math.abs(b.x - rc.me.x) < d.reach * 1.8) rc.pend.resolve({ type: 'low' });
        else rc.pend.resolve({ type: 'floor' });
      }
    }
  } else if (b.mode === 'held') {
    if (rc.serve && rc.serve.active) {
      const c = rc.gauge.c;
      b.y = rcServeBallY(rc.serve.topY, rc.serve.handY, c);
      b.x = me.x + 14 + 12 * Math.min(1, c / RCG.SWEET);
      me.y = RCG.GROUND - rcServeJump(c);
      me.air = false;
      me.vy = 0;
      me.arms = c < RCG.SWEET * 0.55 ? 0 : 1;
    } else {
      b.x = me.x + 22;
      b.y = me.y - 92;
    }
  }

  /* 블로킹 접촉 */
  if (rc.blockArmed && me.air && b.mode === 'shot' && b.shot && b.shot.type === 'attack') {
    if (Math.abs(b.x - RCG.NET_X) < 40 && b.y < RCG.NET_TOP + 10 && b.y > RCG.NET_TOP - 130) {
      rc.blockArmed = false;
      const hands = me.y - d.hand;
      const tq = clamp((RCG.NET_TOP - hands) / 70, 0, 1);
      if (rc.pend && !rc.pend.isDone()) {
        b.mode = 'idle';
        b.shot = null;
        rcFx(b.x, b.y, 'block');
        rc.pend.resolve({ type: 'block', q: tq });
      }
    }
  }

  if (rc.flash > 0) rc.flash = Math.max(0, rc.flash - dt * 1.15);
  if (rc.msgT > 0) {
    rc.msgT = Math.max(0, rc.msgT - dt);
    if (rc.msgT === 0) rc.msg = '';
  }
}

function rcPushTrail() {
  const b = rc.ball;
  const last = rc.trail[rc.trail.length - 1];
  if (!last || Math.abs(last.x - b.x) + Math.abs(last.y - b.y) > 4) {
    rc.trail.push({ x: b.x, y: b.y, a: 1 });
    if (rc.trail.length > 22) rc.trail.shift();
  }
  for (let i = 0; i < rc.trail.length; i++) rc.trail[i].a = Math.max(0, rc.trail[i].a - 0.045);
}

/* --------------------------------------------------------------- 공 궤적 -- */
function rcShotPos(sh, s) {
  const x = sh.from.x + (sh.to.x - sh.from.x) * s;
  const y = sh.from.y + (sh.to.y - sh.from.y) * s - sh.arc * 4 * s * (1 - s);
  return { x: x, y: y };
}

function rcLaunch(from, to, arc, dur, type) {
  const sh = { from: { x: from.x, y: from.y }, to: { x: to.x, y: to.y }, arc: arc, dur: dur, t: 0, type: type, _res: null };
  sh.p = new Promise(r => { sh._res = r; });
  rc.ball.mode = 'shot';
  rc.ball.shot = sh;
  rc.ball.x = from.x;
  rc.ball.y = from.y;
  rc.trail = [];
  return sh;
}
/* 시작점·도착점으로 네트를 넘는 데 필요한 궤적 높이를 계산한다 */
function rcArcFor(from, to, clearance) {
  const sN = clamp((RCG.NET_X - from.x) / ((to.x - from.x) || 1), 0.03, 0.97);
  const yLin = from.y + (to.y - from.y) * sN;
  const tgt = RCG.NET_TOP - (clearance || 42);
  return clamp((yLin - tgt) / Math.max(0.12, 4 * sN * (1 - sN)), 16, 235);
}

/* ---------------------------------------------------------------- render -- */
function rcRound(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  ctx.lineTo(x + rr, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
  ctx.lineTo(x, y + rr);
  ctx.quadraticCurveTo(x, y, x + rr, y);
  ctx.closePath();
}

function rcLimb(ctx, pts, w, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = w;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
  ctx.stroke();
}

/* 선수 — 포즈별로 팔·다리 관절을 잡아 그린다 */
function rcPerson(p, o) {
  const ctx = rc.ctx;
  const h = RCG.BODY * (o.scale || 1);
  const x = p.x, feet = p.y;
  const face = p.face || 1;
  const pose = o.pose || 'idle';
  const jersey = o.jersey || '#60a5fa';
  const pants = o.pants || '#0f1a2b';
  const skin = o.skin || '#e3bd9c';
  const hairCol = o.hair || '#221a15';
  const crouch = (pose === 'receive' ? h * 0.10 : pose === 'dive' ? h * 0.05 : 0);
  const hip = feet - h * 0.46 + crouch;
  const shY = feet - h * 0.81 + crouch;
  const headY = feet - h * 0.90 + crouch * 1.1;
  const headR = h * 0.083;
  const lw = h * 0.070;

  /* 그림자 — 뛰어올라도 바닥에 남는다 */
  const off = clamp((RCG.GROUND - feet) / 120, 0, 1);
  ctx.save();
  ctx.globalAlpha = 0.36 * (1 - off * 0.55);
  ctx.fillStyle = '#02060d';
  ctx.beginPath();
  ctx.ellipse(x, RCG.GROUND + 4, h * 0.26 * (1 - off * 0.22), 6.5 * (1 - off * 0.3), 0, 0, 7);
  ctx.fill();
  ctx.restore();

  /* 다리 */
  const kneeL = [x - h * 0.055 - (pose === 'dive' ? h * 0.02 : 0), (hip + feet) / 2 + h * 0.02];
  const kneeR = [x + h * 0.06, (hip + feet) / 2 + h * 0.02];
  const footL = [x - h * 0.075, feet - 2];
  const footR = [x + h * 0.085, feet - 2];
  if (pose === 'dive') {
    rcLimb(ctx, [x - h * 0.03, hip, x - h * 0.20, hip + h * 0.16, x - h * 0.30, hip + h * 0.30], lw, pants);
    rcLimb(ctx, [x + h * 0.03, hip, x + h * 0.12, hip + h * 0.22, x + h * 0.14, hip + h * 0.40], lw, pants);
  } else {
    rcLimb(ctx, [x - h * 0.045, hip, kneeL[0], kneeL[1], footL[0], footL[1]], lw, pants);
    rcLimb(ctx, [x + h * 0.045, hip, kneeR[0], kneeR[1], footR[0], footR[1]], lw, pants);
  }
  /* 무릎 보호대 */
  ctx.fillStyle = 'rgba(226,232,240,.86)';
  if (pose !== 'dive') {
    rcRound(ctx, kneeL[0] - h * 0.032, kneeL[1] - h * 0.026, h * 0.064, h * 0.056, h * 0.02);
    ctx.fill();
    rcRound(ctx, kneeR[0] - h * 0.032, kneeR[1] - h * 0.026, h * 0.064, h * 0.056, h * 0.02);
    ctx.fill();
  }
  /* 신발 */
  ctx.fillStyle = '#f1f5f9';
  ctx.beginPath();
  ctx.ellipse(footL[0] - h * 0.012, footL[1] - 3, h * 0.053, h * 0.026, 0, 0, 7);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(footR[0] + h * 0.012, footR[1] - 3, h * 0.053, h * 0.026, 0, 0, 7);
  ctx.fill();

  /* 몸통 */
  const tw = h * 0.215;
  rcRound(ctx, x - tw / 2, shY, tw, hip - shY + h * 0.05, 6);
  const jg = ctx.createLinearGradient(x - tw / 2, shY, x + tw / 2, hip);
  jg.addColorStop(0, jersey);
  jg.addColorStop(1, jersey);
  ctx.fillStyle = jg;
  ctx.fill();
  ctx.strokeStyle = 'rgba(8,14,24,.6)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.20)';
  ctx.fillRect(x - tw / 2, shY, tw, h * 0.026);

  /* 등번호 */
  if (o.no != null) {
    ctx.fillStyle = 'rgba(8,14,24,.86)';
    ctx.font = '700 ' + Math.round(h * 0.115) + 'px "Barlow Condensed", Pretendard, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(o.no), x, shY + (hip - shY) * 0.45);
  }

  /* 팔 — 포즈별 */
  const aw = h * 0.052;
  const shL = [x - tw * 0.42, shY + h * 0.04];
  const shR = [x + tw * 0.42, shY + h * 0.04];
  if (pose === 'toss') {
    rcLimb(ctx, [shR[0], shR[1], x + face * h * 0.10, shY - h * 0.28, x + face * h * 0.04, shY - h * 0.46], aw, skin);
    rcLimb(ctx, [shL[0], shL[1], x - face * h * 0.10, shY + h * 0.14, x - face * h * 0.16, shY + h * 0.24], aw, skin);
  } else if (pose === 'swing') {
    /* 0 = 팔을 위로 젖힌 순간, 1 = 최고점에서 때리고 내려오는 순간 */
    const ph = o.swingPh == null ? 1 : o.swingPh;
    const ex = x + face * (h * 0.09 + ph * h * 0.05);
    const ey = shY - h * 0.40 + ph * h * 0.06;
    const hx = x + face * (h * 0.15 + ph * h * 0.09);
    const hy = shY - h * 0.60 + ph * h * 0.32;
    rcLimb(ctx, [shR[0], shR[1], ex, ey, hx, hy], aw, skin);
    rcLimb(ctx, [shL[0], shL[1], x - face * h * 0.12, shY + h * 0.10, x - face * h * 0.16, shY + h * 0.22], aw, skin);
  } else if (pose === 'block') {
    rcLimb(ctx, [shR[0], shR[1], x + h * 0.09, shY - h * 0.26, x + h * 0.045, shY - h * 0.50], aw, skin);
    rcLimb(ctx, [shL[0], shL[1], x - h * 0.09, shY - h * 0.26, x - h * 0.045, shY - h * 0.50], aw, skin);
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.arc(x + h * 0.04, shY - h * 0.52, aw * 0.72, 0, 7);
    ctx.arc(x - h * 0.04, shY - h * 0.52, aw * 0.72, 0, 7);
    ctx.fill();
  } else if (pose === 'receive') {
    rcLimb(ctx, [shR[0], shR[1], x + face * h * 0.14, shY + h * 0.14, x + face * h * 0.26, shY + h * 0.10], aw, skin);
    rcLimb(ctx, [shL[0], shL[1], x + face * h * 0.02, shY + h * 0.18, x + face * h * 0.20, shY + h * 0.16], aw, skin);
  } else if (pose === 'dive') {
    rcLimb(ctx, [shR[0], shR[1], x - h * 0.10, shY - h * 0.06, x + face * h * 0.22, shY + h * 0.06], aw, skin);
    rcLimb(ctx, [shL[0], shL[1], x - h * 0.16, shY + h * 0.10, x - h * 0.24, shY + h * 0.20], aw, skin);
  } else if (pose === 'spike' || pose === 'jump') {
    const up = pose === 'spike';
    rcLimb(ctx, [shR[0], shR[1], x + face * h * 0.10, shY - h * 0.26, x + face * h * 0.06, shY - (up ? 0.50 : 0.42) * h], aw, skin);
    rcLimb(ctx, [shL[0], shL[1], x - face * h * 0.08, shY + h * 0.02, x - face * h * 0.12, shY + h * 0.16], aw, skin);
  } else {
    rcLimb(ctx, [shR[0], shR[1], x + h * 0.11, shY + h * 0.16, x + h * 0.13, hip + h * 0.02], aw, skin);
    rcLimb(ctx, [shL[0], shL[1], x - h * 0.11, shY + h * 0.16, x - h * 0.13, hip + h * 0.02], aw, skin);
  }

  /* 머리 */
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.arc(x + face * h * 0.012, headY, headR, 0, 7);
  ctx.fill();
  ctx.fillStyle = hairCol;
  ctx.beginPath();
  ctx.arc(x + face * h * 0.012, headY - headR * 0.22, headR * 1.03, Math.PI * 1.02, Math.PI * 2.02);
  ctx.fill();
  /* 눈 — 살짝만 */
  ctx.fillStyle = 'rgba(8,14,24,.75)';
  ctx.beginPath();
  ctx.arc(x + face * (h * 0.012 + headR * 0.42), headY + headR * 0.06, headR * 0.12, 0, 7);
  ctx.fill();

  /* 내 선수 강조 링 */
  if (o.isMe) {
    ctx.save();
    ctx.strokeStyle = 'rgba(96,165,250,.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(x, RCG.GROUND + 4, h * 0.31, 9, 0, 0, 7);
    ctx.stroke();
    ctx.restore();
    const label = o.label || '';
    if (label) {
      ctx.font = '700 12.5px Pretendard, sans-serif';
      const lw2 = ctx.measureText(label).width;
      const bx = clamp(x - lw2 / 2 - 8, 3, RCG.W - lw2 - 19), by = RCG.GROUND + 24;
      ctx.fillStyle = 'rgba(8,14,24,.84)';
      rcRound(ctx, bx, by, lw2 + 16, 18, 6);
      ctx.fill();
      ctx.strokeStyle = 'rgba(96,165,250,.55)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = '#dbeafe';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, x, by + 9);
    }
  }
}

/* 우리 선수 포즈 */
function rcMePose() {
  const ph = rc.phase;
  if (ph === 'serve') {
    if (rc.gauge.c > RCG.SWEET * 0.92) return 'swing';
    return 'toss';
  }
  if (ph === 'attack') return rc.me.air ? 'spike' : 'jump';
  if (ph === 'toss' || ph === 'set') return rc.me.air ? 'spike' : 'idle';
  if (ph === 'defend') {
    if (rc.me.air) return 'block';
    return rc.me.dive > 0 ? 'dive' : 'receive';
  }
  return 'idle';
}

/* ------------------------------------------------------------ 코트/네트 -- */
function rcCourt(ctx) {
  const GY = RCG.GROUND, W = RCG.W;
  /* 관중석 */
  for (let r = 0; r < 4; r++) {
    ctx.fillStyle = r % 2 ? 'rgba(19,31,49,.72)' : 'rgba(15,25,40,.72)';
    ctx.fillRect(0, 10 + r * 26, W, 24);
    ctx.fillStyle = 'rgba(148,163,184,.12)';
    ctx.fillRect(0, 34 + r * 26, W, 1);
  }
  for (let i = 0; i < 250; i++) {
    const r = i % 4;
    const x = (i * 61 + r * 19) % W;
    const y = 14 + r * 26 + ((i * 13) % 11);
    const a = 0.035 + ((i * 7) % 9) * 0.011;
    ctx.fillStyle = 'rgba(203,213,225,' + a.toFixed(3) + ')';
    ctx.fillRect(x, y, 4, 3);
  }
  ctx.fillStyle = 'rgba(8,14,26,.65)';
  ctx.fillRect(0, 0, W, 12);

  /* 조명 */
  const lg = ctx.createRadialGradient(W / 2, -60, 40, W / 2, -60, 540);
  lg.addColorStop(0, 'rgba(148,197,253,.16)');
  lg.addColorStop(1, 'rgba(148,197,253,0)');
  ctx.fillStyle = lg;
  ctx.fillRect(0, 0, W, GY);

  /* 광고 보드 */
  const bdX = RCG.L_BASE - 6, bdW = (RCG.R_BASE - RCG.L_BASE) + 12, bdY = GY - 76;
  ctx.fillStyle = '#0d1a2c';
  ctx.fillRect(bdX, bdY, bdW, 34);
  for (let i = 0; i < 9; i++) {
    const pw = bdW / 9;
    ctx.fillStyle = i % 2 ? 'rgba(96,165,250,.06)' : 'rgba(148,163,184,.035)';
    ctx.fillRect(bdX + i * pw + 2, bdY + 3, pw - 4, 28);
  }
  ctx.fillStyle = 'rgba(96,165,250,.22)';
  ctx.fillRect(bdX, bdY, bdW, 2);

  /* 바닥 */
  const fl = ctx.createLinearGradient(0, GY - 34, 0, RCG.H);
  fl.addColorStop(0, '#0d1930');
  fl.addColorStop(1, '#0a1425');
  ctx.fillStyle = fl;
  ctx.fillRect(0, GY - 34, W, RCG.H - GY + 34);

  /* 코트(원근 살짝) — 뒤 사이드라인 ~ 앞 사이드라인 */
  const nx = 26, fy = GY - 30, ny = GY + 18;
  ctx.beginPath();
  ctx.moveTo(RCG.L_BASE + nx, fy);
  ctx.lineTo(RCG.R_BASE - nx, fy);
  ctx.lineTo(RCG.R_BASE, ny);
  ctx.lineTo(RCG.L_BASE, ny);
  ctx.closePath();
  const cg = ctx.createLinearGradient(0, fy, 0, ny);
  cg.addColorStop(0, '#1a3557');
  cg.addColorStop(0.55, '#22456c');
  cg.addColorStop(1, '#1b3a5e');
  ctx.fillStyle = cg;
  ctx.fill();
  /* 코트 안쪽 결 */
  ctx.save();
  ctx.clip();
  ctx.globalAlpha = 0.05;
  for (let i = 0; i < 26; i++) {
    ctx.fillStyle = i % 2 ? '#e2e8f0' : '#0b1626';
    ctx.fillRect(0, fy + i * 2, 0, 0);
  }
  ctx.globalAlpha = 0.07;
  ctx.fillStyle = '#93c5fd';
  ctx.fillRect(RCG.NET_X, fy, 2, ny - fy);
  ctx.restore();

  /* 라인 — 사이드라인·엔드라인·어택라인·센터라인 */
  ctx.strokeStyle = 'rgba(241,245,249,.88)';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'butt';
  /* 사이드라인 (앞·뒤) */
  ctx.beginPath(); ctx.moveTo(RCG.L_BASE, ny); ctx.lineTo(RCG.R_BASE, ny); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(RCG.L_BASE + nx, fy); ctx.lineTo(RCG.R_BASE - nx, fy); ctx.stroke();
  /* 엔드라인 */
  ctx.beginPath(); ctx.moveTo(RCG.L_BASE, ny); ctx.lineTo(RCG.L_BASE + nx, fy); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(RCG.R_BASE, ny); ctx.lineTo(RCG.R_BASE - nx, fy); ctx.stroke();
  /* 어택라인 */
  ctx.lineWidth = 2.1;
  ctx.strokeStyle = 'rgba(241,245,249,.72)';
  [RCG.L_ATK, RCG.R_ATK].forEach(ax => {
    ctx.beginPath();
    ctx.moveTo(ax - 8, ny);
    ctx.lineTo(ax + 8, fy);
    ctx.stroke();
  });
  /* 센터라인 */
  ctx.strokeStyle = 'rgba(241,245,249,.9)';
  ctx.beginPath();
  ctx.moveTo(RCG.NET_X - 8, ny);
  ctx.lineTo(RCG.NET_X + 8, fy);
  ctx.stroke();
}

function rcNet(ctx) {
  const GY = RCG.GROUND, NX = RCG.NET_X, NT = RCG.NET_TOP;
  const hw = RCG.NET_W / 2;
  const bottom = GY - 48;
  /* 네트 포스트 */
  [NX - hw, NX + hw].forEach(px => {
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(px - 3.5, NT - 8, 7, GY + 6 - (NT - 8));
    ctx.fillStyle = 'rgba(148,163,184,.35)';
    ctx.fillRect(px - 3.5, NT - 8, 2, GY + 6 - (NT - 8));
    /* 포스트 보호대 */
    ctx.fillStyle = '#334155';
    rcRound(ctx, px - 6, GY - 34, 12, 34, 4);
    ctx.fill();
  });
  /* 안테나 — 네트 위로 붉은/흰 줄무늬 */
  [NX - hw, NX + hw].forEach(px => {
    const top = NT - 74;
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = i % 2 ? '#f8fafc' : '#dc2626';
      ctx.fillRect(px - 2.2, top + i * 9, 4.4, 9);
    }
    ctx.fillStyle = 'rgba(248,250,252,.5)';
    ctx.fillRect(px - 2.2, top, 4.4, 1.6);
  });
  /* 그물 */
  ctx.save();
  ctx.fillStyle = 'rgba(203,213,225,.055)';
  ctx.fillRect(NX - hw, NT + 6, hw * 2, bottom - NT - 6);
  ctx.strokeStyle = 'rgba(203,213,225,.30)';
  ctx.lineWidth = 0.8;
  for (let y = NT + 8; y < bottom; y += 7.5) {
    ctx.beginPath(); ctx.moveTo(NX - hw, y); ctx.lineTo(NX + hw, y); ctx.stroke();
  }
  for (let x = NX - hw; x <= NX + hw; x += 7.5) {
    ctx.beginPath(); ctx.moveTo(x, NT + 6); ctx.lineTo(x, bottom); ctx.stroke();
  }
  ctx.restore();
  /* 상단 흰 테이프 */
  ctx.fillStyle = '#f1f5f9';
  ctx.fillRect(NX - hw - 1, NT - 5, hw * 2 + 2, 7);
  ctx.fillStyle = 'rgba(96,165,250,.5)';
  ctx.fillRect(NX - hw - 1, NT + 2, hw * 2 + 2, 1.6);
  /* 하단 밴드 */
  ctx.fillStyle = 'rgba(226,232,240,.65)';
  ctx.fillRect(NX - hw, bottom - 2, hw * 2, 3);
}

function rcDraw() {
  if (!rc || !rc.ctx) return;
  const ctx = rc.ctx;
  const S = rc.scale || 1;
  ctx.setTransform(S, 0, 0, S, 0, 0);
  const W = RCG.W, H = RCG.H, GY = RCG.GROUND;

  /* 배경 */
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#0a1220');
  bg.addColorStop(0.6, '#111d31');
  bg.addColorStop(1, '#091120');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  rcCourt(ctx);

  /* 낙하 지점 링 */
  if (rc.land) {
    const pulse = 0.55 + 0.45 * Math.abs(Math.sin(rc.clock * 4));
    ctx.save();
    ctx.globalAlpha = pulse;
    ctx.strokeStyle = 'rgba(251,191,36,.95)';
    ctx.lineWidth = 3;
    ctx.setLineDash([7, 6]);
    ctx.beginPath();
    ctx.ellipse(rc.land.x, GY + 4, 34, 12, 0, 0, 7);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 0.6;
    ctx.beginPath();
    ctx.ellipse(rc.land.x, GY + 4, 21, 8, 0, 0, 7);
    ctx.stroke();
    ctx.globalAlpha = pulse;
    ctx.fillStyle = 'rgba(251,191,36,.95)';
    ctx.beginPath();
    ctx.moveTo(rc.land.x - 9, GY - 52);
    ctx.lineTo(rc.land.x + 9, GY - 52);
    ctx.lineTo(rc.land.x, GY - 36);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  /* 공 예고 궤적 — 수비할 때 어디로 오는지 미리 보여 준다 */
  const b = rc.ball;
  if (rc.phase === 'defend' && b.mode === 'shot' && b.shot) {
    const sh = b.shot;
    const s0 = clamp(sh.t / sh.dur, 0, 1);
    ctx.save();
    ctx.strokeStyle = 'rgba(251,191,36,.42)';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 7]);
    ctx.beginPath();
    for (let i = 0; i <= 18; i++) {
      const s = s0 + (1 - s0) * (i / 18);
      const pp = rcShotPos(sh, s);
      if (i === 0) ctx.moveTo(pp.x, pp.y); else ctx.lineTo(pp.x, pp.y);
    }
    ctx.stroke();
    ctx.restore();
  }

  /* 상대 팀 (3) */
  rc.opps.forEach((p, i) => {
    rcPerson(p, {
      jersey: i === 0 ? '#e2e8f0' : '#cbd5e1', pants: '#1e293b', hair: '#2b2118',
      no: 4 + i * 5, scale: 0.98,
      pose: i === 0 && rc.server === 'opp' && rc.phase === 'serve' && (b.mode === 'toss' || b.mode === 'held') ? 'toss'
        : (i === 0 && rc.server === 'opp' && rc.phase === 'serve' ? 'swing' : 'idle')
    });
  });

  /* 내 팀 */
  rcPerson(rc.mate, { jersey: '#3f7fbf', pants: '#0f1a2b', no: 9, scale: 0.97, pose: rc.phase === 'defend' ? 'receive' : 'idle' });
  rcPerson(rc.setter, { jersey: '#3f7fbf', pants: '#0f1a2b', no: 6, scale: 0.97, pose: (rc.phase === 'dig' || rc.phase === 'set' || rc.phase === 'toss') ? 'toss' : 'idle' });
  const meNo = (G && (G.number != null ? G.number : G.jersey)) || 7;
  rcPerson(rc.me, {
    jersey: '#60a5fa', pants: '#0b1626', hair: '#1b1510', no: meNo, isMe: true,
    pose: rcMePose(),
    swingPh: rc.me.swing > 0 ? clamp(1 - rc.me.swing / 0.22, 0, 1) : (rc.phase === 'serve' ? 0 : 1),
    label: (G && G.name ? G.name : '') + ' No.' + meNo
  });

  /* 네트 */
  rcNet(ctx);

  /* 공 궤적(잔상) */
  const fast = b.mode === 'shot' && b.shot && (b.shot.type === 'attack' || b.shot.type === 'serve');
  const tn = rc.trail.length;
  rc.trail.forEach((p, i) => {
    if (p.a <= 0) return;
    const k = (i + 1) / Math.max(1, tn);
    ctx.globalAlpha = p.a * (fast ? 0.55 : 0.32) * (0.35 + k * 0.65);
    ctx.fillStyle = fast ? '#bfdbfe' : '#93c5fd';
    ctx.beginPath();
    ctx.arc(p.x, p.y, RCG.BALL_R * (fast ? 0.34 + k * 0.34 : 0.5), 0, 7);
    ctx.fill();
  });
  ctx.globalAlpha = 1;

  /* 공 그림자 */
  const bh = clamp(1 - (GY - b.y) / 420, 0.2, 1);
  ctx.save();
  ctx.globalAlpha = 0.32 * bh;
  ctx.fillStyle = '#02060d';
  ctx.beginPath();
  ctx.ellipse(b.x, GY + 6, RCG.BALL_R * 1.7 * bh, 5.5 * bh, 0, 0, 7);
  ctx.fill();
  ctx.restore();

  /* 공 */
  ctx.save();
  ctx.shadowColor = 'rgba(191,219,254,.6)';
  ctx.shadowBlur = 10;
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.arc(b.x, b.y, RCG.BALL_R, 0, 7);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#3b82f6';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(b.x - 1, b.y, RCG.BALL_R * 0.96, -1.15, 1.15);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(b.x + 1, b.y, RCG.BALL_R * 0.96, Math.PI - 1.05, Math.PI + 1.05);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(59,130,246,.75)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(b.x, b.y + 2, RCG.BALL_R * 0.7, Math.PI * 0.15, Math.PI * 0.85);
  ctx.stroke();

  /* 공격 타이밍 링 */
  if (rc.phase === 'attack') {
    ctx.save();
    ctx.strokeStyle = rc.me.air ? 'rgba(52,211,153,.75)' : 'rgba(251,191,36,.65)';
    ctx.lineWidth = 2.4;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.arc(b.x, b.y, RCG.BALL_R + 15, 0, 7);
    ctx.stroke();
    ctx.restore();
  }

  /* 이펙트 */
  rc.fx.forEach(f => {
    const u = clamp(f.t / f.dur, 0, 1);
    const a = 1 - u;
    const r = 10 + u * 46;
    ctx.save();
    ctx.globalAlpha = a * 0.9;
    if (f.kind === 'spike') {
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2.6;
      for (let i = 0; i < 10; i++) {
        const ang = i * Math.PI / 5 + 0.2;
        const r0 = r * 0.30, r1 = r * (0.85 + (i % 3) * 0.14);
        ctx.beginPath();
        ctx.moveTo(f.x + Math.cos(ang) * r0, f.y + Math.sin(ang) * r0);
        ctx.lineTo(f.x + Math.cos(ang) * r1, f.y + Math.sin(ang) * r1);
        ctx.stroke();
      }
    } else if (f.kind === 'block') {
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(f.x, f.y, r * 0.7, 0, 7);
      ctx.stroke();
      ctx.fillStyle = 'rgba(226,232,240,.25)';
      ctx.beginPath();
      ctx.arc(f.x, f.y, r * 0.34, 0, 7);
      ctx.fill();
    } else if (f.kind === 'net') {
      ctx.strokeStyle = 'rgba(248,113,113,.85)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 5; i++) {
        const ang = -1.2 + i * 0.55;
        ctx.beginPath();
        ctx.moveTo(f.x, f.y);
        ctx.lineTo(f.x + Math.cos(ang) * r, f.y + Math.sin(ang) * r);
        ctx.stroke();
      }
    } else {
      ctx.strokeStyle = 'rgba(148,163,184,.7)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(f.x, f.y, r, r * 0.4, 0, 0, 7);
      ctx.stroke();
    }
    ctx.restore();
  });

  /* 플로팅 피드백 */
  rc.pops.forEach(p => {
    const u = clamp(p.t / p.dur, 0, 1);
    const a = u < 0.65 ? 1 : Math.max(0, 1 - (u - 0.65) / 0.35);
    const y = p.y - u * 36;
    const sc = u < 0.14 ? 0.68 + (u / 0.14) * 0.42 : 1.1 - Math.min(0.1, (u - 0.14) * 0.5);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(p.x, y);
    ctx.scale(sc, sc);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '800 27px "Barlow Condensed", Pretendard, system-ui, sans-serif';
    ctx.lineWidth = 5.5;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(6,11,20,.92)';
    ctx.strokeText(p.txt, 0, 0);
    ctx.fillStyle = p.tone === 'me' ? '#a7f3d0' : p.tone === 'opp' ? '#fecaca' : '#fef3c7';
    ctx.fillText(p.txt, 0, 0);
    ctx.restore();
  });

  /* 득점 플래시 */
  if (rc.flash > 0) {
    const a = Math.min(1, rc.flash);
    ctx.fillStyle = 'rgba(6,11,20,' + (0.55 * a) + ')';
    ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = a;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '800 52px Pretendard, system-ui, sans-serif';
    ctx.fillStyle = rc.flashKind === 'me' ? '#34d399' : '#f87171';
    ctx.fillText(rc.flashTxt || '', W / 2, H * 0.34);
    ctx.font = '700 22px Pretendard, system-ui, sans-serif';
    ctx.fillStyle = '#e2e8f0';
    ctx.fillText(rc.scoreMe + ' : ' + rc.scoreOpp, W / 2, H * 0.34 + 52);
    ctx.font = '700 14px Pretendard, system-ui, sans-serif';
    ctx.fillStyle = 'rgba(226,232,240,.85)';
    ctx.fillText(rc.server === 'me' ? rcT('다음 서브 · 우리', 'Next serve · us') : rcT('다음 서브 · 상대', 'Next serve · them'), W / 2, H * 0.34 + 84);
    ctx.globalAlpha = 1;
  }

  /* 사이드 라벨 */
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.font = '700 13px Pretendard, system-ui, sans-serif';
  ctx.fillStyle = 'rgba(148,163,184,.75)';
  ctx.fillText(rcT('나', 'ME') + ' ◀', 12, 8);
  ctx.textAlign = 'right';
  ctx.fillText(rcT('상대', 'THEM') + ' ▶', W - 12, 8);
  ctx.textAlign = 'left';
}

/* ------------------------------------------------------------------ HUD -- */
function rcHintText() {
  if (!rc || rc.closed) return '';
  if (rc.msg && rc.msgT > 0) return rc.msg;
  if (rc.gauge.active) return rcT('공이 최고점일 때(초록 구간) 놓으세요!', 'Release at the top — when the gauge hits the green zone');
  const b = rc.ball;
  if (rc.phase === 'defend') {
    if (rc.blockable && rc.me.x > RCG.NET_X - 132) return rcT('블로킹 찬스! 네트 앞에서 점프', 'Block chance — jump at the net');
    return rcT('노란 낙하 링으로 이동해 리시브!', 'Move to the yellow mark and dig');
  }
  if (rc.phase === 'toss') return rcT('세터가 토스를 올립니다 · 공 아래로!', 'Setter is tossing — get under it');
  if (rc.phase === 'attack') {
    if (Math.abs(b.x - rc.me.x) > 62) return rcT('공 아래로 이동!', 'Move under the ball!');
    if (!rc.me.air && b.mode === 'drop' && b.y > 150) return rcT('지금 점프!', 'Jump now!');
    if (rc.me.air) return rcT('타이밍 맞춰 강타! (S = 페인트)', 'Time your hit! (S = tip)');
    return rcT('점프로 타격 준비', 'Jump to attack');
  }
  if (rc.phase === 'serve') {
    if (rc.server === 'opp') return rcT('상대 서브 · 낙하 링으로 이동해 리시브!', 'Their serve — move to the yellow mark and dig');
    return rcT('높이 토스 — 초록 구간(최고점)에서 놓기', 'Toss high — release at the top in the green zone');
  }
  if (rc.phase === 'ready') return rcT('준비…', 'Ready…');
  if (rc.phase === 'dig' || rc.phase === 'set') return rcT('연결 중…', 'Linking up…');
  return '';
}

function rcHud() {
  if (!rc || rc.closed || !rc.dom.sm) return;
  const dm = rc.dom;
  const mtxt = String(rc.scoreMe);
  if (dm.sm.textContent !== mtxt) dm.sm.textContent = mtxt;
  const otxt = String(rc.scoreOpp);
  if (dm.so.textContent !== otxt) dm.so.textContent = otxt;
  dm.stam.style.width = Math.round(rc.stamina) + '%';

  const hint = rcHintText();
  if (dm.hint.textContent !== hint) dm.hint.textContent = hint;

  /* 서브권 표시 */
  if (dm.srv) {
    const mine = rc.server === 'me';
    const st = mine ? rcT('우리 서브', 'Our serve') : rcT('상대 서브', 'Their serve');
    if (dm.srv.textContent !== st) dm.srv.textContent = st;
    dm.srv.classList.toggle('opp', !mine);
  }

  /* 게이지 */
  const gOn = !!rc.gauge.active;
  dm.gauge.classList.toggle('on', gOn);
  if (gOn) {
    const half = rcServeHalf();
    dm.gsweet.style.left = ((RCG.SWEET - half) / 1.3 * 100) + '%';
    dm.gsweet.style.width = ((half * 2) / 1.3 * 100) + '%';
    dm.gcur.style.left = (rc.gauge.c / 1.3 * 100) + '%';
  }

  /* 버튼 라벨 */
  let pl = rcT('서브', 'Serve'), ps = rcT('누르고 놓기', 'hold & release');
  let sl = rcT('페인트', 'Tip'), ss = rcT('연타', 'soft'), altOn = true;
  const ph = rc.phase;
  if (ph === 'defend') {
    const blockChance = rc.blockable && rc.me.x > RCG.NET_X - 132;
    pl = blockChance ? rcT('블로킹', 'Block') : rcT('리시브', 'Dig');
    ps = blockChance ? rcT('네트 앞 점프', 'jump at net') : rcT('액션', 'action');
    sl = rcT('다이빙', 'Dive');
    ss = rcT('넓은 수비', 'wide reach');
  } else if (ph === 'toss') {
    pl = rcT('점프', 'Jump'); ps = rcT('타이밍', 'timing');
    sl = rcT('페인트', 'Tip'); ss = rcT('연타', 'soft');
  } else if (ph === 'attack') {
    pl = rc.me.air ? rcT('스파이크', 'Spike') : rcT('점프', 'Jump');
    ps = rc.me.air ? rcT('강타', 'power') : rcT('준비', 'wind up');
    sl = rcT('페인트', 'Tip'); ss = rcT('연타', 'soft');
  } else if (rc.gauge.active || ph === 'set') {
    pl = rcT('서브', 'Serve'); ps = rcT('누르고 놓기', 'hold & release');
    altOn = false;
  } else if (ph === 'serve') {
    if (rc.server === 'opp') {
      pl = rcT('대기', 'Wait'); ps = rcT('이동해서 리시브', 'move to dig');
    } else {
      pl = rcT('서브', 'Serve'); ps = rcT('누르고 놓기', 'hold & release');
    }
    altOn = false;
  } else if (ph === 'guide' || ph === 'idle' || ph === 'dig' || ph === 'flight' || ph === 'ready') {
    pl = rcT('대기', 'Wait'); ps = rcT('자동 연결', 'auto');
    altOn = false;
  }
  if (dm.plbl.textContent !== pl) dm.plbl.textContent = pl;
  if (dm.psub.textContent !== ps) dm.psub.textContent = ps;
  if (dm.slbl.textContent !== sl) dm.slbl.textContent = sl;
  if (dm.ssub.textContent !== ss) dm.ssub.textContent = ss;
  dm.alt.classList.toggle('off', !altOn);
  dm.main.classList.toggle('off', ph === 'guide' || ph === 'idle');
  dm.main.classList.toggle('hot', ph === 'attack' || (ph === 'defend' && rc.blockable && rc.me.x > RCG.NET_X - 132));
}

/* -------------------------------------------------------------- 경기 흐름 -- */
function rcStart() {
  if (!rcOkState()) return;
  rc.phase = 'idle';
  rcMatchLoop();
}

/* 랠리 포인트제 — 직전 랠리를 이긴 팀이 다음 서브권을 가진다 */
async function rcMatchLoop() {
  rc.server = 'me';
  while (rcOkState()) {
    const w = await rcPlayRally();
    if (!rcOkState() || !w) return;
    if (w === 'me') { rc.scoreMe++; rc.server = 'me'; } else { rc.scoreOpp++; rc.server = 'opp'; }
    rcFlash(w);
    rc.stamina = clamp(rc.stamina - rnd(3, 5), 0, 100);
    if (rc.scoreMe >= rc.target || rc.scoreOpp >= rc.target) {
      if (!(await rcSleep(1000))) return;
      rcFinish();
      return;
    }
    if (!(await rcSleep(1250))) return;
  }
}

function rcFlash(w) {
  if (!rc) return;
  rc.flash = 1;
  rc.flashKind = w;
  rc.flashTxt = w === 'me'
    ? rcT('득점!', 'POINT!')
    : rcT('실점', 'LOST');
  rc.lastMsg = w === 'me' ? rcT('득점!', 'Point!') : rcT('실점', 'Point lost');
}

async function rcPlayRally() {
  if (!rcOkState()) return null;
  rc.trail = [];
  rc.land = null;
  rc.serve = null;
  rc.blockable = false;
  rc.blockArmed = false;
  rc.netHit = false;
  rc.me.air = false;
  rc.me.y = RCG.GROUND;
  rc.me.vy = 0;
  rc.me.stun = 0;
  rc.me.dive = 0;
  rc.me.arms = 0;
  rc.me.swing = 0;
  rc.me.face = 1;
  rc.me.x = rc.server === 'me' ? RCG.SERVE_ME : 210;
  rc.mate.x = 132; rc.mate.y = RCG.GROUND; rc.mate.face = 1;
  rc.setter.x = 330; rc.setter.y = RCG.GROUND; rc.setter.face = 1;
  rc.opps.forEach((o, i) => {
    o.x = i === 0 ? (rc.server === 'opp' ? RCG.SERVE_OPP : 470) : (560 + i * 40);
    o.y = RCG.GROUND;
    o.face = -1;
  });
  rc.walk = null;
  rc.fx = [];
  rc.pops = [];
  rc.msg = '';
  rc.msgT = 0;
  rc.lastMsg = '';
  rc.ball.mode = 'idle';
  rc.ball.shot = null;
  rc.ball.x = rc.server === 'me' ? RCG.SERVE_ME + 16 : RCG.SERVE_OPP - 16;
  rc.ball.y = RCG.GROUND - 100;
  rc.pend = null;
  rc.digFailP = 0;
  rc.gauge.active = false;
  rc.gauge.charging = false;
  rc.gauge.c = 0;
  rc.phase = 'ready';
  rc.msg = rc.server === 'me' ? rcT('우리 서브', 'Our serve') : rcT('상대 서브', 'Their serve');
  rc.msgT = 1.0;
  if (!(await rcSleep(640))) return null;
  if (rc.server === 'me') return await rcMeServe();
  return await rcOppServe();
}

/* 서브 뒤 코트로 복귀 */
function rcWalkIn(toX) {
  if (!rc || !rcOkState()) return;
  rc.walk = { from: rc.me.x, to: toX, t: 0, dur: 0.75 };
}

/* --- 내 서브: 엔드라인 바깥에서 높이 토스 → 최고점 스윙 --- */
async function rcMeServe() {
  if (!rcOkState()) return null;
  rc.phase = 'serve';
  rc.server = 'me';
  rc.me.x = RCG.SERVE_ME;
  rc.me.y = RCG.GROUND;
  rc.me.face = 1;
  rc.me.air = false;
  rc.serve = { active: true, topY: rcServeTopY(), handY: RCG.GROUND - 100 };
  rc.ball.mode = 'held';
  rc.ball.x = rc.me.x + 14;
  rc.ball.y = RCG.GROUND - 100;
  rc.gauge = { active: true, charging: false, c: 0 };
  const d = rcDefer();
  rc.pend = d;
  rc.msg = rcT('높이 토스 — 초록 구간(최고점)에서 놓으세요', 'Toss high — release in the green zone at the top');
  rc.msgT = 5;
  const auto = rcSleep(6500).then(ok => (ok ? 0.34 : null));
  const c0 = await Promise.race([d.p, auto]);
  rc.serve.active = false;
  rc.gauge.active = false;
  rc.gauge.charging = false;
  rc.pend = null;
  if (!rcOkState() || c0 == null) return null;
  const c = typeof c0 === 'number' ? c0 : 0.34;
  const q = rcServeQuality(c);
  const topY = rcServeTopY();
  const cy = rcServeBallY(topY, RCG.GROUND - 100, c);
  const jump = rcServeJump(c);
  const contact = { x: rc.me.x + 14 + 12 * Math.min(1, c / RCG.SWEET), y: Math.min(cy, RCG.GROUND - 60) };
  rc.serveStart = { x: contact.x, y: contact.y, q: q, who: 'me' };
  rc.me.y = RCG.GROUND - jump;
  rc.me.air = true;
  rc.me.vy = -30;
  rc.me.swing = 0.22;
  rc.ball.mode = 'idle';
  rc.ball.x = contact.x;
  rc.ball.y = contact.y;
  rc.msg = '';
  rc.msgT = 0;

  if (q > 0.82) rcPop(rcT('PERFECT!', 'PERFECT!'), contact.x + 30, contact.y - 20, 'me');

  const fault = q < 0.17;
  if (fault) {
    rc.stats.fault++;
    rc.phase = 'flight';
    const net = Math.random() < 0.55;
    const to = net ? { x: RCG.NET_X + 4, y: RCG.NET_TOP + 44 } : { x: 812, y: RCG.GROUND - 26 };
    const arc = rcArcFor(contact, to, net ? -10 : 60);
    const sh = rcLaunch(contact, to, net ? 20 : arc, 0.85, 'serve');
    if (Math.abs(c - RCG.SWEET) > rcServeHalf() * 1.1) rcPop(rcT('토스가 흔들렸습니다', 'Shaky toss'), contact.x + 40, contact.y - 30, 'opp');
    await sh.p;
    if (!rcOkState()) return null;
    rc.lastMsg = net ? rcT('서브 네트 · 실점', 'Serve into the net') : rcT('서브 아웃 · 실점', 'Serve out');
    rcWalkIn(210);
    if (!(await rcSleep(260))) return null;
    return 'opp';
  }

  const pAce = clamp(0.015 + q * 0.10 - (rc.oppRating - 70) * 0.0022, 0.008, 0.13);
  const ace = Math.random() < pAce;
  const landX = clamp(560 + q * 140 + rnd(-34, 34), 486, RCG.R_BASE - 10);
  const to = { x: landX, y: ace ? RCG.GROUND - RCG.BALL_R : RCG.GROUND - 78 };
  rc.phase = 'flight';
  const arc = rcArcFor(contact, to, 34 + (1 - q) * 42);
  const sh = rcLaunch(contact, to, arc, 1.02 + (1 - q) * 0.42, 'serve');
  rcFx(contact.x + 14, contact.y, 'spike');
  rcWalkIn(210);
  if (ace) { rc.msg = rcT('서브 에이스!', 'Service ace!'); rc.msgT = 1.2; }
  await sh.p;
  if (!rcOkState()) return null;
  if (rc.netHit) { rc.netHit = false; rc.lastMsg = rcT('서브 네트 · 실점', 'Serve into the net'); return 'opp'; }
  if (ace) {
    rc.stats.ace++;
    rcPop(rcT('ACE!', 'ACE!'), landX, RCG.GROUND - 70, 'me');
    rc.msg = rcT('서브 에이스!', 'Service ace!');
    rc.msgT = 1.4;
    rc.lastMsg = rcT('서브 에이스!', 'Service ace!');
    if (!(await rcSleep(620))) return null;
    return 'me';
  }
  return await rcOppPossession({ x: landX, y: RCG.GROUND - 78 }, q);
}

/* --- 상대 서브: 상대 엔드라인 바깥에서 토스 → 최고점 타격 --- */
async function rcOppServe() {
  if (!rcOkState()) return null;
  rc.phase = 'serve';
  rc.server = 'opp';
  const s = rc.opps[0];
  s.x = RCG.SERVE_OPP;
  s.y = RCG.GROUND;
  s.face = -1;
  rc.ball.mode = 'toss';
  rc.ball.x = s.x - 16;
  rc.ball.y = RCG.GROUND - 100;
  rc.msg = rcT('상대 서브 · 리시브 준비', 'Their serve — get ready');
  rc.msgT = 1.6;
  const landX = rnd(150, 336);
  rc.land = { x: landX };
  if (!(await rcSleep(520))) return null;
  /* 토스 */
  const topY = RCG.GROUND - 208;
  if (!(await rcTween(rc.ball, 'y', RCG.GROUND - 100, topY, 0.44, 'out'))) return null;
  /* 점프 + 스윙 */
  rcTween(s, 'y', RCG.GROUND, RCG.GROUND - 54, 0.10, 'out');
  s.face = -1;
  if (!(await rcSleep(110))) return null;
  if (!rcOkState()) return null;
  rcFx(s.x - 18, topY + 6, 'spike');
  rc.serveStart = { x: s.x - 18, y: topY + 4, q: null, who: 'opp' };
  return await rcDefendIncoming({
    from: { x: s.x - 18, y: topY + 4 }, to: { x: landX, y: RCG.GROUND - 8 },
    arc: 0, dur: 1.46, blockable: false, type: 'serve', power: 0.20, autoArc: 40
  });
}

/* 상대 공격/서브 수비 */
async function rcDefendIncoming(opt) {
  if (!rcOkState()) return null;
  const d0 = rcDefer();
  rc.pend = d0;
  rc.phase = 'defend';
  rc.blockable = !!opt.blockable;
  rc.digFailP = Number(opt.power) || 0;
  rc.land = (opt.to.x > RCG.L_BASE && opt.to.x < RCG.R_BASE) ? { x: opt.to.x } : null;
  rc.msg = opt.type === 'serve'
    ? rcT('리시브!', 'Dig!')
    : (opt.blockable ? rcT('블로킹 또는 리시브!', 'Block or dig!') : rcT('수비!', 'Defend!'));
  rc.msgT = 0.9;
  const arc = opt.arc || rcArcFor(opt.from, opt.to, opt.autoArc || 42);
  const sh = rcLaunch(opt.from, opt.to, arc, opt.dur, opt.type);
  /* 서버가 코트로 복귀 */
  if (opt.type === 'serve' && rc.server === 'opp') {
    const s = rc.opps[0];
    rcTween(s, 'x', s.x, 470, 0.9, 'smooth');
    rcTween(s, 'y', s.y, RCG.GROUND, 0.34, 'in');
  }
  const res = await Promise.race([d0.p, sh.p.then(() => ({ type: 'land' }))]);
  rc.pend = null;
  rc.land = null;
  rc.blockable = false;
  rc.blockArmed = false;
  if (!rcOkState()) return null;
  if (!res) return 'opp';
  if (res.type === 'net') {
    rc.msg = rcT('상대 공격이 네트에 걸렸습니다', 'Their attack hit the net');
    rc.msgT = 1.3;
    rc.lastMsg = rcT('상대 범실 · 득점', 'Their error — point!');
    if (!(await rcSleep(460))) return null;
    return 'me';
  }
  if (res.type === 'land') {
    if (opt.miss) {
      rc.msg = rcT('상대 공격 아웃!', 'Their attack is out!');
      rc.lastMsg = rcT('상대 아웃 · 득점', 'Out — point!');
      rc.msgT = 1.2;
      rcFx(opt.to.x, RCG.GROUND - 6, 'land');
      if (!(await rcSleep(360))) return null;
      return 'me';
    }
    rc.msg = rcT('수비 실패', 'Could not defend');
    rcFx(opt.to.x, RCG.GROUND - 6, 'land');
    return 'opp';
  }
  if (res.type === 'block') return await rcBlockResolve(res.q);
  if (res.type === 'digfail') {
    rc.msg = rcT('손에 맞고 떨어졌습니다', 'Touched but dropped');
    rc.msgT = 1.3;
    if (rc.ball.mode === 'idle') {
      rc.ball.y = RCG.GROUND - 120;
      rc.ball.mode = 'drop';
      rc.ball.vy = 120;
      rc.ball.vx = 30;
    }
    if (!(await rcSleep(440))) return null;
    return 'opp';
  }
  if (res.type === 'dig') {
    rc.stats.dig++;
    rc.digQ = clamp(res.q, 0.2, 1);
    if (res.q > 0.82) rcPop(rcT('NICE DIG!', 'NICE DIG!'), rc.me.x + 26, RCG.GROUND - 130, 'me');
    else if (res.q > 0.55) rcPop(rcT('좋은 리시브!', 'GOOD DIG!'), rc.me.x + 26, RCG.GROUND - 130, 'me');
    rc.msg = res.q > 0.72 ? rcT('좋은 리시브!', 'Great dig!') : rcT('리시브 연결!', 'Dig up!');
    rc.msgT = 1.0;
    rc.me.dive = 0;
    return await rcMePossession(rc.digQ, { x: rc.ball.x, y: rc.ball.y });
  }
  return 'opp';
}

async function rcBlockResolve(q) {
  const d = rcDerive();
  const pWin = clamp(0.30 + d.block * 0.0044 + q * 0.30 - (rc.oppRating - 70) * 0.003, 0.12, 0.82);
  if (Math.random() < pWin) {
    rc.stats.block++;
    rc.msg = rcT('블로킹 셧아웃!', 'Stuff block!');
    rc.msgT = 1.4;
    rc.trail = [];
    rcFx(RCG.NET_X + 4, RCG.NET_TOP + 18, 'block');
    rcPop(rcT('MONSTER BLOCK!', 'MONSTER BLOCK!'), RCG.NET_X - 30, RCG.NET_TOP - 40, 'me');
    const sh = rcLaunch(
      { x: RCG.NET_X + 18, y: RCG.NET_TOP + 20 },
      { x: RCG.NET_X + 96, y: RCG.GROUND - RCG.BALL_R },
      0, 0.5, 'blocked'
    );
    await sh.p;
    if (!rcOkState()) return null;
    rc.lastMsg = rcT('블로킹 셧아웃!', 'Stuff block!');
    if (!(await rcSleep(480))) return null;
    return 'me';
  }
  rc.msg = rcT('블로킹 터치 · 공이 살아났습니다', 'Block touch — ball stays live');
  rc.msgT = 1.4;
  if (!(await rcSleep(260))) return null;
  const landX = clamp(rc.me.x + rnd(-70, 70), 110, 366);
  return await rcDefendIncoming({
    from: { x: RCG.NET_X - 12, y: RCG.NET_TOP + 26 },
    to: { x: landX, y: RCG.GROUND - 8 },
    arc: 44, dur: 1.0, blockable: false, type: 'dig', power: 0.10
  });
}

/* 상대 진영 랠리 → 상대 공격 */
async function rcOppPossession(fromPt, quality) {
  if (!rcOkState()) return null;
  rc.phase = 'flight';
  rc.msg = rcT('상대 리시브 → 세터', 'They dig and set');
  rc.msgT = 0.9;
  let sh = rcLaunch(fromPt, { x: 470, y: 246 }, 56, 0.46, 'dig');
  await sh.p;
  if (!rcOkState()) return null;
  sh = rcLaunch({ x: 470, y: 246 }, { x: 472, y: 202 }, 30, 0.34, 'set');
  await sh.p;
  if (!rcOkState()) return null;
  return await rcOppAttack(quality);
}

async function rcOppAttack(quality) {
  if (!rcOkState()) return null;
  const q = clamp(quality || 0.5, 0.15, 1);
  /* 서 있는 쪽 반대 코트로 흔들어 놓는다 */
  const away = rc.me.x < 235 ? rnd(246, 336) : rnd(112, 210);
  const landX = clamp(Math.random() < 0.62 ? away : rnd(112, 336), 104, 340);
  const blockable = Math.random() < 0.62;
  const miss = Math.random() < 0.11;
  const from = { x: RCG.NET_X + 44, y: 214 };
  const to = { x: miss ? 796 : landX, y: miss ? RCG.GROUND - 10 : RCG.GROUND - 8 };
  rc.msg = rcT('상대 스파이크!', 'Their spike!');
  rc.msgT = 1.0;
  return await rcDefendIncoming({
    from: from, to: to,
    arc: 0, autoArc: 44,
    dur: 1.14 + (1 - q) * 0.26, blockable: blockable, type: 'attack',
    miss: miss,
    power: 0.24 + q * 0.28 + (rc.oppRating - 70) * 0.004
  });
}

/* 내 진영 랠리 — 디그 후 세터 연결 */
async function rcMePossession(digQ, fromPt) {
  if (!rcOkState()) return null;
  const from = fromPt || { x: rc.ball.x, y: rc.ball.y };
  rc.phase = 'dig';
  rc.msg = rcT('세터에게 연결', 'To the setter');
  rc.msgT = 0.7;
  const sh = rcLaunch(from, { x: 322, y: 242 }, 66, 0.5, 'dig');
  await sh.p;
  if (!rcOkState()) return null;
  rcWalkIn(240);
  if (G && G.pos === 'S') return await rcSetterIsMe(digQ);
  if (G && G.pos === 'L') return await rcMateAttack(digQ);
  return await rcMeAttack(digQ);
}

/* 리베로·세터가 아닐 때: 내가 공격 */
async function rcMeAttack(digQ) {
  if (!rcOkState()) return null;
  const attackX = clamp(RCG.NET_X - 34 - (1 - digQ) * 44, RCG.NET_X - 88, RCG.NET_X - 26);
  const apexY = 150 + (1 - digQ) * 20;
  rc.phase = 'toss';
  rc.msg = rcT('세터 토스 · 점프 준비!', 'Setter toss — get ready!');
  rc.msgT = 1.2;
  const sh = rcLaunch({ x: 322, y: 242 }, { x: attackX, y: apexY }, 62, 0.56, 'set');
  await sh.p;
  if (!rcOkState()) return null;
  rc.ball.mode = 'drop';
  rc.ball.vx = 5;
  rc.ball.vy = 4;
  rc.trail = [];
  rc.phase = 'attack';
  rc.msg = rcT('지금 점프!', 'Jump now!');
  rc.msgT = 1.1;
  const d0 = rcDefer();
  rc.pend = d0;
  const res = await d0.p;
  rc.pend = null;
  if (!rcOkState() || !res) return null;
  if (res.type === 'floor') {
    rc.msg = rcT('공을 놓쳤습니다', 'Ball dropped');
    rcFx(rc.ball.x, RCG.GROUND - 6, 'land');
    return 'opp';
  }
  if (res.type === 'low') {
    rc.msg = rcT('낮은 공 · 프리볼로 넘겼습니다', 'Low ball — sent it over');
    rc.msgT = 1.1;
    rc.phase = 'flight';
    const lx = clamp(560 + rnd(-40, 90), 500, 700);
    const fromPt = { x: Math.min(rc.me.x + 14, RCG.NET_X - 16), y: RCG.NET_TOP + 18 };
    const sh2 = rcLaunch(fromPt, { x: lx, y: RCG.GROUND - 78 }, rcArcFor(fromPt, { x: lx, y: RCG.GROUND - 78 }, 26), 0.92, 'dig');
    await sh2.p;
    if (!rcOkState()) return null;
    return await rcOppPossession({ x: lx, y: RCG.GROUND - 78 }, 0.45);
  }
  if (res.type !== 'hit') return 'opp';

  const d = rcDerive();
  const hq = clamp(res.q, 0, 1);
  const tip = !!res.tip;
  const power = clamp((d.spike / 100) * 0.78 + hq * 0.5, 0, 1.45) * (0.74 + digQ * 0.26);
  /* 상대 수비·블로킹은 한 단계 낮춰 랠리가 이어지고 득점이 시원하게 나게 */
  const pBlock = clamp(0.17 + (rc.oppRating - 70) * 0.007 - hq * 0.17 - (tip ? 0.13 : 0) - (d.spike - 50) * 0.002, 0.03, 0.40);
  const pDigOut = clamp(0.52 - (d.spike - 50) * 0.0042 - hq * 0.30 + (tip ? 0.10 : 0) + (rc.oppRating - 70) * 0.004, 0.08, 0.58);
  const roll = Math.random();
  const contact = { x: Math.min(rc.me.x + 14, RCG.NET_X - 14), y: rc.ball.y };
  rc.phase = 'flight';
  rc.msg = tip ? rcT('페인트!', 'Tip!') : rcT('스파이크!', 'Spike!');
  rc.msgT = 0.9;
  rcFx(contact.x, contact.y, 'spike');

  if (roll < pBlock) {
    /* 상대 블로킹에 막힘 — 우리 코트로 떨어짐 */
    rc.msg = rcT('블로킹에 막혔습니다', 'Blocked');
    rc.msgT = 1.3;
    rcFx(RCG.NET_X - 6, RCG.NET_TOP + 20, 'block');
    const sh2 = rcLaunch(contact, { x: clamp(rc.me.x - rnd(10, 60), 96, 372), y: RCG.GROUND - 8 }, 18, 0.66, 'blocked');
    await sh2.p;
    if (!rcOkState()) return null;
    rc.lastMsg = rcT('블로킹에 막혔습니다', 'Blocked');
    return 'opp';
  }
  const landX = tip
    ? clamp(470 + rnd(0, 80), 452, 560)
    : clamp(640 + rnd(-40, 70) + (hq - 0.5) * 60, 510, RCG.R_BASE - 8);
  if (roll < pBlock + pDigOut) {
    /* 상대 디그 → 다시 랠리 */
    const sh2 = rcLaunch(contact, { x: landX, y: RCG.GROUND - 76 }, tip ? 46 : 22, tip ? 0.72 : 0.56, tip ? 'tip' : 'attack');
    await sh2.p;
    if (!rcOkState()) return null;
    if (rc.netHit) { rc.netHit = false; rc.lastMsg = rcT('네트 · 실점', 'Into the net'); return 'opp'; }
    rc.msg = rcT('상대가 살려냈습니다!', 'They dug it!');
    rc.msgT = 1.1;
    if (!(await rcSleep(260))) return null;
    return await rcOppPossession({ x: landX, y: RCG.GROUND - 76 }, hq);
  }
  /* 결정타 */
  if (tip) rc.stats.tip++; else rc.stats.kill++;
  const sh3 = rcLaunch(contact, { x: landX, y: RCG.GROUND - RCG.BALL_R }, tip ? 40 : 10, tip ? 0.62 : 0.40, tip ? 'tip' : 'attack');
  await sh3.p;
  if (!rcOkState()) return null;
  if (rc.netHit) { rc.netHit = false; rc.lastMsg = rcT('네트 · 실점', 'Into the net'); return 'opp'; }
  rcPop(tip ? rcT('페인트 성공!', 'TIP!') : (hq > 0.78 ? rcT('PERFECT!', 'PERFECT!') : rcT('KILL!', 'KILL!')),
    landX, RCG.GROUND - 60, 'me');
  rcFx(landX, RCG.GROUND - 6, 'land');
  rc.lastMsg = tip ? rcT('페인트 성공!', 'Tip kills!') : rcT('스파이크 성공!', 'Spike kills!');
  rc.msg = rc.lastMsg;
  rc.msgT = 1.2;
  if (!(await rcSleep(420))) return null;
  return 'me';
}

/* 세터 포지션: 내가 직접 토스 */
async function rcSetterIsMe(digQ) {
  if (!rcOkState()) return null;
  rc.phase = 'set';
  const d = rcDefer();
  rc.pend = d;
  rc.gauge = { active: true, charging: false, c: 0 };
  rc.msg = rcT('토스 타이밍! 초록 구간에서 놓기', 'Set timing — release in the green zone');
  rc.msgT = 3;
  const auto = rcSleep(6000).then(ok => (ok ? 0.4 : null));
  const c0 = await Promise.race([d.p, auto]);
  rc.gauge.active = false;
  rc.gauge.charging = false;
  rc.pend = null;
  if (!rcOkState() || c0 == null) return null;
  const c = typeof c0 === 'number' ? c0 : 0.4;
  const half = 0.14 + rcDerive().serve * 0.0016;
  const q = clamp(1 - Math.abs(c - RCG.SWEET) / (half * 1.5), 0.15, 1);
  rc.digQ = clamp(q, 0.2, 1);
  const attackX = clamp(RCG.NET_X - 34 - (1 - q) * 40, RCG.NET_X - 84, RCG.NET_X - 26);
  rc.phase = 'dig';
  const sh = rcLaunch({ x: 322, y: 242 }, { x: attackX, y: 178 + (1 - q) * 20 }, 62, 0.5, 'set');
  await sh.p;
  if (!rcOkState()) return null;
  rc.msg = rcT('토스 → 공격수!', 'Set → attacker!');
  rc.msgT = 0.9;
  if (!(await rcSleep(400))) return null;
  return await rcMateAttack(clamp(q, 0.25, 1));
}

/* 리베로: 동료가 공격 */
async function rcMateAttack(digQ) {
  if (!rcOkState()) return null;
  const d = rcDerive();
  const teamR = (G && G.team && G.team.rating) || 72;
  const pKill = clamp(0.36 + (teamR - 70) * 0.006 + (digQ - 0.5) * 0.22 - (rc.oppRating - 70) * 0.004, 0.18, 0.70);
  rc.phase = 'flight';
  rc.msg = rcT('세터의 토스 → 동료 공격', 'Setter feeds a teammate');
  rc.msgT = 1.1;
  if (!(await rcSleep(580))) return null;
  const landX = clamp(600 + rnd(-40, 110), 500, 712);
  const sh = rcLaunch({ x: RCG.NET_X + 46, y: 236 }, { x: landX, y: RCG.GROUND - 76 }, 20, 0.56, 'attack');
  await sh.p;
  if (!rcOkState()) return null;
  if (rc.netHit) { rc.netHit = false; rc.lastMsg = rcT('동료 공격 네트 · 실점', 'Teammate hits the net'); return 'opp'; }
  if (Math.random() < pKill) {
    rc.msg = rcT('동료 공격 성공!', 'Teammate scores!');
    rc.lastMsg = rc.msg;
    rc.msgT = 1.3;
    rcPop(rcT('KILL!', 'KILL!'), landX, RCG.GROUND - 60, 'me');
    rcFx(landX, RCG.GROUND - 6, 'land');
    if (!(await rcSleep(420))) return null;
    return 'me';
  }
  rc.msg = rcT('상대가 살려냈습니다', 'They dug it');
  rc.msgT = 1.0;
  if (!(await rcSleep(320))) return null;
  return await rcOppPossession({ x: landX, y: RCG.GROUND - 76 }, clamp(digQ * 0.8, 0.2, 1));
}

/* -------------------------------------------------------------- 결과/종료 -- */
function rcFinish() {
  if (!rcOkState()) return;
  rc.phase = 'over';
  const win = rc.scoreMe > rc.scoreOpp;
  const el = rc.el;
  const over = document.createElement('div');
  over.className = 'rc-over';
  const st = rc.stats;
  over.innerHTML =
    '<div class="rc-obox">' +
      '<div class="rc-otag">' + (rc.mode === 'clutch' ? rcT('승부처', 'Clutch') : rcT('연습 경기', 'Practice')) + '</div>' +
      '<div class="rc-otitle ' + (win ? 'win' : 'lose') + '">' + (win ? rcT('승리!', 'Victory!') : rcT('패배', 'Defeat')) + '</div>' +
      '<div class="rc-osc"><b>' + rc.scoreMe + '</b> : <b>' + rc.scoreOpp + '</b></div>' +
      '<div class="rc-osub">' + esc((G && G.name) || '') + ' · ' + esc(rc.oppName) + '</div>' +
      '<div class="rc-ostats">' +
        '<span>' + rcT('서브 에이스', 'Aces') + ' <b>' + st.ace + '</b></span>' +
        '<span>' + rcT('스파이크', 'Spikes') + ' <b>' + st.kill + '</b></span>' +
        '<span>' + rcT('페인트', 'Tips') + ' <b>' + st.tip + '</b></span>' +
        '<span>' + rcT('블로킹', 'Blocks') + ' <b>' + st.block + '</b></span>' +
        '<span>' + rcT('디그', 'Digs') + ' <b>' + st.dig + '</b></span>' +
        '<span>' + rcT('범실', 'Errors') + ' <b>' + st.fault + '</b></span>' +
      '</div>' +
      '<div class="rc-obtns">' +
        (rc.mode === 'hub' ? '<button type="button" class="rc-again" id="rc-again">' + rcT('다시 하기', 'Play again') + '</button>' : '') +
        '<button type="button" class="rc-done" id="rc-done">' + rcT('닫기', 'Close') + '</button>' +
      '</div>' +
    '</div>';
  el.appendChild(over);
  const again = over.querySelector('#rc-again');
  if (again) again.onclick = () => rcClose({ win: win, again: true });
  over.querySelector('#rc-done').onclick = () => rcClose({ win: win, again: false });
}

function rcClose(result) {
  if (!rc) return;
  const r = result || {};
  const state = rc;
  state.closed = true;
  if (state.raf) cancelAnimationFrame(state.raf);
  state.timers.forEach(t => clearTimeout(t));
  state.timers.clear();
  (state.tw || []).forEach(tw => { if (tw.done) tw.done(false); });
  state.tw = [];
  document.removeEventListener('keydown', rcKeyHandlers.down);
  document.removeEventListener('keyup', rcKeyHandlers.up);
  window.removeEventListener('resize', rcSize);
  try { document.documentElement.style.overflow = ''; } catch (e) { /* noop */ }
  if (state.el && state.el.parentNode) state.el.parentNode.removeChild(state.el);
  if (typeof window !== 'undefined' && window.__vbRc) {
    try { delete window.__vbRc; } catch (e) { window.__vbRc = null; }
  }
  rc = null;
  if (state.pend && !state.pend.isDone()) state.pend.resolve(null);
  if (state.done) state.done({ win: r.win == null ? null : !!r.win, again: !!r.again, closed: !!r.closed });
}

/* ------------------------------------------------------------- 진입 경로 -- */
/* 허브: 언제든 바로 켜는 연습 단판 */
async function openRealCourtHub() {
  if (UI.busy) return;
  UI.busy = true;
  let out = null;
  try {
    out = await rcOpen({ mode: 'hub' });
  } finally {
    UI.busy = false;
  }
  if (!out) return;
  if (out.again) { openRealCourtHub(); return; }
  if (out.win != null) {
    toast(out.win
      ? rcT('🏐 리얼 코트 랠리 승리! 감각이 살아 있네요', '🏐 Real Court Rally won!')
      : rcT('🏐 리얼 코트 랠리 패배 · 다시 도전해 보세요', '🏐 Real Court Rally lost — try again'));
  }
}

(function boot() {
  G = load();
  if (G && G.stage === 'retired') UI.screen = 'hub';
  if (!G) UI.screen = 'create';
  render();
  initHeader();
  accInit();
  applyLang();     /* 저장해 둔 언어로 시작 — KO 면 아무 일도 하지 않는다 */
  if (G && (G.stage === 'pro' || G.stage === 'retired')) {
    setTimeout(() => hofSyncPlayer(true), 300);
  }
})();
