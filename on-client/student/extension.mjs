// 이 파일은 학생이 같은 프로젝트에서 이어서 구현합니다.
// 제공 UI를 받은 것만으로 단계 완료를 인정하지 않습니다.
// 13단계: 로그인 사용자·기기·세션 표시 (createElement + textContent 만 사용)
const MODE_TEXT = { demo: '예제 자료', disconnected: '연결 없음', unknown: '확인 불가' };
const DEVICE_TEXT = { compliant: '정상', noncompliant: '점검 필요', unknown: '확인 불가' };
const SESSION_TEXT = { active: '사용 중', expired: '만료', revoked: '취소', unknown: '확인 불가' };

function h(tag, text, className) {
  const e = document.createElement(tag);
  if (text != null) e.textContent = text;
  if (className) e.className = className;
  return e;
}
function pick(map, key) { return Object.hasOwn(map, key) ? map[key] : '확인 불가'; }
function str(v) { return typeof v === 'string' && v ? v : '확인 불가'; }

function section(title, part, renderOk) {
  const box = h('section', null, 'student-identity-part');
  box.append(h('h3', title));
  const p = part && typeof part === 'object' ? part : {};
  const mode = Object.hasOwn(MODE_TEXT, p.mode) ? p.mode : (p.mode === 'connected' ? 'connected' : 'unknown');
  if (mode !== 'connected') box.append(h('p', '자료 상태: ' + MODE_TEXT[mode], 'student-identity-mode'));
  if (p.status === 'loading') {
    box.append(h('p', '불러오는 중'));
  } else if (p.status === 'error') {
    const msg = p.error && typeof p.error.message === 'string' && p.error.message ? p.error.message : '확인 불가';
    box.append(h('p', '연결 실패: ' + msg, 'student-identity-error'));
  } else if (p.status === 'ok' && p.data != null) {
    try { renderOk(box, p.data); } catch { box.append(h('p', '확인 불가: 받은 값의 형식이 올바르지 않습니다.')); }
  } else {
    box.append(h('p', '확인 불가'));
  }
  return box;
}

function renderIdentityView(input) {
  const { me, devices, sessions } = input || {};
  const root = h('div', null, 'student-identity');
  root.append(
    section('로그인 사용자', me, (box, d) => {
      box.append(h('p', '사용자: ' + str(d.user && d.user.label) + ' (' + str(d.user && d.user.id) + ')'));
      box.append(h('p', '현재 기기: ' + str(d.device && d.device.label) + ' · 상태: ' + pick(DEVICE_TEXT, d.device && d.device.status)));
      box.append(h('p', '현재 세션: ' + str(d.session && d.session.id) + ' · 상태: ' + pick(SESSION_TEXT, d.session && d.session.status)));
    }),
    section('기기 목록', devices, (box, list) => {
      if (!Array.isArray(list) || list.length === 0) return box.append(h('p', '표시할 기기가 없습니다.'));
      const ul = h('ul');
      for (const x of list) ul.append(h('li', str(x && x.label) + ' (' + str(x && x.id) + ') · 상태: ' + pick(DEVICE_TEXT, x && x.status)));
      box.append(ul);
    }),
    section('세션 목록', sessions, (box, list) => {
      if (!Array.isArray(list) || list.length === 0) return box.append(h('p', '표시할 세션이 없습니다.'));
      const ul = h('ul');
      for (const x of list) ul.append(h('li', str(x && x.id) + ' · 상태: ' + pick(SESSION_TEXT, x && x.status)));
      box.append(ul);
    }),
  );
  return root;
}

// 14단계: 업무 앱 접근 판정 표시 (textContent 만 사용)
const DECISION_TEXT = {
  allow: '접근 허용(allow)',
  deny: '접근 거부(deny)',
  challenge: '추가 인증 또는 확인 필요(challenge)',
  unknown: '판정 확인 불가(unknown)',
};
const DECISION_NOTE = {
  allow: '정책상 접근 허용이라는 뜻이며 실제 앱 접속 성공을 보장하지 않습니다.',
  deny: '정책상 접근이 거부되었습니다.',
  challenge: '추가 인증 또는 확인이 필요합니다. 이 앱이 추가 인증을 대신 수행하지 않습니다.',
  unknown: '판정을 확인할 수 없습니다. 접근이 허용되지 않은 것으로 취급합니다.',
};

function modeLine(mode) {
  if (mode === 'demo') return '자료 상태: 예제 자료';
  if (mode === 'disconnected') return '자료 상태: 연결 없음';
  if (mode === 'connected') return null;
  return '자료 상태: 확인 불가';
}

function renderDecisionView(input) {
  const { status, mode, data, error, appId } = input || {};
  const root = h('div', null, 'student-decision');
  root.dataset.studentDecisionStatus = String(status);
  const ml = modeLine(mode);
  if (ml) root.append(h('p', ml, 'student-decision-mode'));
  if (status === 'idle') {
    root.append(h('p', '앱을 골라 접속을 요청하세요.'));
    return root;
  }
  if (status === 'loading') {
    root.append(h('p', '판정 확인 중' + (typeof appId === 'string' && appId ? ' · 대상 앱: ' + appId : '')));
    return root;
  }
  if (status === 'error') {
    const msg = error && typeof error.message === 'string' && error.message ? error.message : '확인 불가';
    root.append(h('p', '요청 실패: ' + msg, 'student-decision-error'));
    root.append(h('p', '이것은 접근 거부 판정이 아닙니다. 서버의 판정을 받지 못했으므로 접근이 허용되었다는 뜻도 아닙니다.'));
    return root;
  }
  if (status === 'ok' && data && typeof data === 'object') {
    const code = typeof data.decision === 'string' ? data.decision : '';
    const known = Object.hasOwn(DECISION_TEXT, code);
    const label = known ? DECISION_TEXT[code] : '판정 확인 불가(unknown)';
    const note = known ? DECISION_NOTE[code] : DECISION_NOTE.unknown;
    root.dataset.studentDecision = known ? code : 'unknown';
    root.append(h('p', '대상 앱: ' + str(data.appId || appId)));
    root.append(h('p', '판정: ' + label, 'student-decision-result'));
    root.append(h('p', note));
    root.append(h('p', '판정 이유: ' + str(data.reason)));
    root.append(h('p', '판정 시각: ' + str(data.checkedAt)));
    return root;
  }
  root.append(h('p', '판정 확인 불가(unknown): 받은 값을 해석할 수 없습니다. 접근이 허용되지 않은 것으로 취급합니다.'));
  return root;
}

// 15단계: 내 접속 기록·XDR 경보 목록, 걸러 보기, 상세 보기 (textContent 만 사용)
// 새 자료로 renderEvents 가 다시 불리면 새 root 를 만들어 이전 목록·필터·상세 선택을 모두 버립니다.
const KIND_TEXT = { access: '접속 기록', xdr: 'XDR 경보' };
const ACCESS_TEXT = { allowed: '접속 허용됨', denied: '접속 거부됨', unknown: '확인 불가' };

function valueText(map, key) {
  if (typeof key !== 'string' || !Object.hasOwn(map, key)) return '확인 불가(unknown)';
  return map[key] + '(' + key + ')';
}
function when(at) {
  const t = typeof at === 'string' || typeof at === 'number' ? new Date(at) : null;
  const ms = t ? t.getTime() : NaN;
  return Number.isNaN(ms) ? str(typeof at === 'string' ? at : undefined) : String(at) + ' (한국 시각 ' + new Date(ms + 9 * 3600000).toISOString().replace('T', ' ').slice(0, 19) + ')';
}
function atMs(at) { const m = new Date(at).getTime(); return Number.isNaN(m) ? -Infinity : m; }
function validEvent(e) { return e && typeof e === 'object' && typeof e.id === 'string' && e.id; }

function renderEventsView(input) {
  const { status, mode, data, error } = input || {};
  const root = h('div', null, 'student-events');
  const ml = modeLine(mode);
  if (ml) root.append(h('p', ml, 'student-events-mode'));
  if (status === 'loading') { root.append(h('p', '기록 불러오는 중')); return root; }
  if (status === 'error') {
    const msg = error && typeof error.message === 'string' && error.message ? error.message : '확인 불가';
    const code = error && typeof error.code === 'string' ? error.code : '';
    root.append(h('p', (code === 'CONTRACT_MISMATCH' ? '기록을 확인할 수 없습니다(확인 불가): ' : '기록을 불러오지 못했습니다: ') + msg, 'student-events-error'));
    root.append(h('p', '이전 목록은 현재 결과가 아니므로 표시하지 않습니다.'));
    return root;
  }
  if (status !== 'ok' || !Array.isArray(data)) { root.append(h('p', '기록을 확인할 수 없습니다(확인 불가): 받은 값의 형식이 올바르지 않습니다.')); return root; }
  const events = data.filter(validEvent).slice().sort((a, b) => atMs(b.at) - atMs(a.at));
  if (events.length === 0) { root.append(h('p', '표시할 기록이 없습니다')); return root; }
  root.append(h('p', '내 최근 기록만 표시합니다(최대 40건). 전체 직원의 이력이나 실시간 전체 위협 탐지가 아닙니다.'));

  const filters = { kind: 'all', appId: 'all', access: 'all' };
  let selectedId = null;
  const bar = h('div', null, 'student-events-filters');
  const count = h('p', null, 'student-events-count');
  const list = h('ul', null, 'student-events-list');
  const detail = h('div', null, 'student-events-detail');
  const uniq = (fn) => [...new Set(events.map(fn).map((v) => (typeof v === 'string' && v ? v : 'unknown')))];
  function makeSelect(label, key, values, textOf) {
    const wrap = h('label', label + ' ');
    const sel = document.createElement('select');
    sel.setAttribute('aria-label', label);
    const all = document.createElement('option'); all.value = 'all'; all.textContent = '전체'; sel.append(all);
    for (const v of values) { const o = document.createElement('option'); o.value = v; o.textContent = textOf(v); sel.append(o); }
    sel.addEventListener('change', () => { filters[key] = sel.value; selectedId = null; draw(); });
    wrap.append(sel);
    bar.append(wrap);
  }
  const rawKind = (e) => (typeof e.kind === 'string' && e.kind ? e.kind : 'unknown');
  const rawApp = (e) => (typeof e.appId === 'string' && e.appId ? e.appId : 'unknown');
  const rawAccess = (e) => (e.state && typeof e.state.access === 'string' && e.state.access ? e.state.access : 'unknown');
  makeSelect('기록 종류', 'kind', uniq(rawKind), (v) => (Object.hasOwn(KIND_TEXT, v) ? KIND_TEXT[v] + '(' + v + ')' : v));
  makeSelect('업무 앱', 'appId', uniq(rawApp), (v) => (v === 'unknown' ? '앱 확인 불가(unknown)' : v));
  makeSelect('접속 상태', 'access', uniq(rawAccess), (v) => valueText(ACCESS_TEXT, v));

  function drawDetail() {
    detail.textContent = '';
    const e = events.find((x) => x.id === selectedId);
    if (!e) return;
    detail.setAttribute('data-student-event-detail', e.id);
    detail.append(h('h4', '기록 상세'));
    detail.append(h('p', '사건 ID: ' + e.id));
    detail.append(h('p', '업무 앱(appId): ' + (typeof e.appId === 'string' && e.appId ? e.appId : '앱을 확인할 수 없음(appId 없음)')));
    detail.append(h('p', '근거(evidence)'));
    const ev = Array.isArray(e.evidence) ? e.evidence : [];
    if (ev.length === 0) detail.append(h('p', '근거 없음'));
    else { const ul = h('ul'); for (const x of ev) ul.append(h('li', str(x && x.id) + ': ' + str(x && x.text))); detail.append(ul); }
    detail.append(h('p', '규칙(rules)'));
    const ru = Array.isArray(e.rules) ? e.rules : [];
    if (ru.length === 0) detail.append(h('p', '규칙 없음'));
    else { const ul = h('ul'); for (const x of ru) ul.append(h('li', str(x && x.id) + ': ' + str(x && x.text))); detail.append(ul); }
    const st = e.state && typeof e.state === 'object' ? e.state : {};
    detail.append(h('p', '접속 상태(state.access): ' + valueText(ACCESS_TEXT, st.access)));
    detail.append(h('p', '세션 상태(state.session): ' + valueText(SESSION_TEXT, st.session)));
    detail.append(h('p', '기기 상태(state.device): ' + valueText(DEVICE_TEXT, st.device)));
    // 16단계: 아직 연결되지 않은 조치는 요청을 보내지 않는 비활성 안내 버튼으로만 보여 줍니다.
    const actions = Array.isArray(e.supportedActions) ? e.supportedActions : [];
    for (const a of actions) {
      const name = typeof a === 'string' ? a : a && typeof a === 'object' ? (a.action || a.id || a.name) : '';
      if (typeof name !== 'string' || !name) continue;
      const b = document.createElement('button');
      b.type = 'button';
      b.disabled = true;
      b.textContent = name + ' 미지원';
      detail.append(b);
      detail.append(h('p', '조치 실행 연결은 준비 중입니다. 아직 지원하지 않는 조치이며 어떤 요청도 보내지 않습니다.'));
    }
  }
  function draw() {
    list.textContent = '';
    detail.textContent = '';
    detail.removeAttribute('data-student-event-detail');
    const shown = events.filter((e) => (filters.kind === 'all' || rawKind(e) === filters.kind) && (filters.appId === 'all' || rawApp(e) === filters.appId) && (filters.access === 'all' || rawAccess(e) === filters.access));
    count.textContent = '표시 ' + shown.length + '건 / 전체 ' + events.length + '건';
    if (shown.length === 0) list.append(h('li', '조건에 맞는 기록이 없습니다'));
    for (const e of shown) {
      const li = document.createElement('li');
      li.setAttribute('data-student-event-id', e.id);
      li.append(h('span', '사건 ID: ' + e.id + ' · 시각: ' + when(e.at) + ' · 종류: ' + valueText(KIND_TEXT, e.kind) + ' · 앱: ' + (typeof e.appId === 'string' && e.appId ? e.appId : '앱을 확인할 수 없음') + ' · 요약: ' + str(e.summary) + ' '));
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = '상세';
      b.setAttribute('aria-label', e.id + ' 상세');
      b.addEventListener('click', () => { selectedId = e.id; drawDetail(); });
      li.append(b);
      list.append(li);
    }
    if (selectedId && shown.some((e) => e.id === selectedId)) drawDetail();
  }
  root.append(bar, count, list, detail);
  draw();
  return root;
}

// 16단계: 기기·세션·알림·진단 상태 표시 (textContent 만 사용, 자동 재요청 없음)
const RETRY_NOTE = '다시 시도는 위쪽 다시 불러오기 버튼을 직접 누르세요. 자동으로 다시 요청하지 않습니다.';

function failureText(what, part) {
  const e = part && part.error && typeof part.error === 'object' ? part.error : {};
  const msg = typeof e.message === 'string' && e.message ? e.message : '확인 불가';
  const code = typeof e.code === 'string' && e.code ? e.code : '';
  const timeout = /TIMEOUT/i.test(code) || /시간\s*초과|timeout|timed out/i.test(msg);
  return what + (timeout ? '을(를) 불러오는 중 시간 초과가 발생했습니다: ' : '을(를) 불러오지 못했습니다: ') + msg + (code ? ' (' + code + ')' : '');
}

function statusPart(title, part, what, emptyText, renderItems) {
  const box = h('section', null, 'student-status-part');
  box.append(h('h3', title));
  const p = part && typeof part === 'object' ? part : {};
  const ml = modeLine(p.mode);
  if (ml) box.append(h('p', ml));
  if (p.status === 'loading') box.append(h('p', what + ' 불러오는 중'));
  else if (p.status === 'error') {
    box.append(h('p', failureText(what, p), 'student-status-error'));
    box.append(h('p', RETRY_NOTE));
  } else if (p.status === 'ok' && Array.isArray(p.data)) {
    if (p.data.length === 0) box.append(h('p', emptyText));
    else renderItems(box, p.data);
  } else box.append(h('p', what + ' 확인 불가: 받은 값을 해석할 수 없습니다.'));
  return box;
}

function diagLines(d) {
  const x = d && typeof d === 'object' ? d : {};
  const eng = x.engine && typeof x.engine === 'object' ? x.engine : {};
  const pick1 = (v) => (typeof v === 'string' || typeof v === 'number' ? String(v) : '확인 불가');
  return [
    ['requestId', pick1(x.requestId)],
    ['component', pick1(x.component)],
    ['version', pick1(x.version)],
    ['checkedAt', pick1(x.checkedAt)],
    ['engine.mode', pick1(eng.mode)],
    ['engine.code', pick1(eng.code)],
  ];
}

function renderStatusView(input) {
  const { devices, sessions, notifications, diagnostics, mode } = input || {};
  const root = h('div', null, 'student-status');
  const ml = modeLine(mode);
  if (ml) root.append(h('p', ml));
  root.append(statusPart('기기', devices, '기기 목록', '등록된 기기가 없습니다', (box, list) => {
    const ul = h('ul');
    for (const x of list) ul.append(h('li', '기기: ' + str(x && x.label) + ' (' + str(x && x.id) + ') · 상태: ' + pick(DEVICE_TEXT, x && x.status) + ' [' + str(x && x.status) + ']'));
    box.append(ul);
  }));
  root.append(statusPart('세션', sessions, '세션', '현재 연결이 없습니다', (box, list) => {
    box.append(h('p', '세션은 지금 검증된 연결 하나만 표시합니다. 지난 세션 목록이 아닙니다.'));
    const ul = h('ul');
    for (const x of list) ul.append(h('li', '세션: ' + str(x && x.id) + ' · 상태: ' + pick(SESSION_TEXT, x && x.status) + ' [' + str(x && x.status) + ']'));
    box.append(ul);
  }));

  const nbox = h('section', null, 'student-status-part');
  nbox.append(h('h3', '알림'));
  if (!Array.isArray(notifications) || notifications.length === 0) nbox.append(h('p', '주의할 알림이 없습니다(알림 없음)'));
  else {
    const ul = h('ul');
    for (const n of notifications) ul.append(h('li', '자료(resource): ' + str(n && n.resource) + ' · 코드(code): ' + str(n && n.code) + ' · 내용: ' + str(n && n.message)));
    nbox.append(ul);
  }
  root.append(nbox);

  const dbox = h('section', null, 'student-status-part');
  dbox.append(h('h3', '연결 진단'));
  const dg = diagnostics && typeof diagnostics === 'object' ? diagnostics : {};
  let help = '';
  if (dg.status === 'loading') dbox.append(h('p', '진단 정보 불러오는 중'));
  else if (dg.status === 'error') {
    dbox.append(h('p', failureText('진단 정보', dg), 'student-status-error'));
    dbox.append(h('p', RETRY_NOTE));
  } else if (dg.status === 'ok' && dg.data && typeof dg.data === 'object') {
    const lines = diagLines(dg.data);
    const ul = h('ul');
    for (const [k, v] of lines) ul.append(h('li', k + ': ' + v));
    dbox.append(ul);
    help = lines.map(([k, v]) => k + ': ' + v).join('\n');
  } else dbox.append(h('p', '진단 정보 확인 불가'));
  root.append(dbox);

  const hbox = h('section', null, 'student-status-part');
  const note = h('p', '도움정보 복사는 도움을 요청할 때 쓰도록 위의 진단 값(requestId, component, version, checkedAt, engine.mode, engine.code)만 복사합니다. 누를 때만 복사하며 열쇠나 토큰은 포함하지 않습니다.');
  const result = h('p', '');
  result.setAttribute('role', 'status');
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.textContent = '도움정보 복사';
  btn.addEventListener('click', async () => {
    if (!help) { result.textContent = '복사할 진단 정보가 없습니다(확인 불가).'; return; }
    try {
      await navigator.clipboard.writeText(help);
      result.textContent = '도움정보를 복사했습니다.';
    } catch {
      result.textContent = '복사하지 못했습니다. 위의 진단 값을 직접 선택해 복사하세요.';
    }
  });
  hbox.append(note, btn, result);
  root.append(hbox);
  return root;
}

// 17단계: AI 연결 점검 결과 표시와 사건 설명 기본 표시 (textContent 만 사용)
// 매 호출마다 새 root 를 돌려주므로 이전 점검 결과(오류 안내 포함)는 남지 않습니다. 자동 재점검은 하지 않습니다.
const AI_ERROR_RULES = [
  [/CANCEL/i, '취소됨', '점검이 취소되었습니다. 이전 결과는 현재 결과가 아닙니다.'],
  [/NO_?MODEL|MODEL_?(NOT|UNAVAILABLE|EMPTY)|MODEL/i, '쓸 수 있는 모델 없음', '사용할 수 있는 모델이 없습니다. 담당자에게 모델 허용 설정 확인을 요청하세요.'],
  [/PROVISION|PENDING|UNVERIFIED|UNKNOWN|UNAVAILABLE/i, '권한 준비 중 또는 확인 불가', '학생 잘못이 아닙니다. 담당자에게 계정 연결과 앱 권한 확인을 요청하세요.'],
  [/RATE|TIMEOUT|TIMED_?OUT|NETWORK|RETRY/i, '요청 제한·시간 초과·네트워크 문제', '잠시 뒤 사용자가 직접 현재 API 연결 점검 버튼을 다시 누르세요.'],
  [/QUOTA|USAGE|LIMIT|BUDGET/i, '반 사용량·이용 한도', '이용 한도에 도달했을 수 있습니다. 담당자에게 확인하세요.'],
  [/HOUR|WINDOW|SCHEDULE|OUTSIDE|CLOSED/i, '이용 시간 아님', '이용 시간을 확인하세요.'],
  [/LOGIN|AUTH|TOKEN|CREDENTIAL|UNAUTHORIZED|401/i, '인증 실패', '계정 연결을 다시 확인하고, 계속되면 담당자에게 확인하세요.'],
  [/FORBIDDEN|ACCESS|DENIED|403|BLOCK/i, '접근 제한', '접근이 제한되었습니다. 계정 연결을 다시 확인하고 담당자에게 확인하세요.'],
];

function aiErrorGuide(code) {
  const c = typeof code === 'string' ? code : '';
  for (const [re, title, guide] of AI_ERROR_RULES) if (re.test(c)) return [title, guide];
  return ['확인 불가', '원인을 확인할 수 없습니다. 계정 연결을 확인하고 잠시 뒤 직접 다시 점검하세요. 계속되면 담당자에게 확인을 요청하세요.'];
}

function renderAiConnectionView(input) {
  const { status, mode, data, error, checkedAt } = input || {};
  const root = h('div', null, 'student-ai-connection');
  root.dataset.studentAiStatus = String(status);
  const ml = modeLine(mode);
  if (ml) root.append(h('p', ml));
  if (status === 'idle' || status == null) {
    root.append(h('p', 'AI 연결 점검 전'));
    root.append(h('p', '점검은 사용자가 현재 API 연결 점검 버튼을 직접 눌러야 시작합니다. 자동으로 다시 점검하지 않습니다.'));
    return root;
  }
  if (status === 'loading') {
    root.append(h('p', 'AI 연결 점검 중'));
    return root;
  }
  if (status === 'ok' && data && typeof data === 'object') {
    const aud = data.audienceAuthorization;
    const label = aud === 'verified' ? '앱 권한 확인 후 점검(verified)' : aud === 'test' ? '시험 연결 점검(test)' : '점검 종류 확인 불가(unknown)';
    root.append(h('p', '결과: ' + label, 'student-ai-result'));
    root.append(h('p', '응답 모델 수(modelCount): ' + (typeof data.modelCount === 'number' ? String(data.modelCount) : '확인 불가')));
    root.append(h('p', '점검 시각(checkedAt): ' + str(typeof checkedAt === 'string' ? checkedAt : data.checkedAt)));
    root.append(h('p', '연결만 점검했습니다. 사건 설명은 아직 실행하지 않았습니다. 모델 목록 응답은 사건 설명이 아닙니다. 사건 설명은 보안 기록에서 따로 요청합니다.'));
    root.append(h('p', '다시 점검은 사용자가 버튼을 직접 누를 때만 실행됩니다.'));
    return root;
  }
  if (status === 'error') {
    const code = error && typeof error.code === 'string' && error.code ? error.code : '확인 불가';
    const msg = error && typeof error.message === 'string' && error.message ? error.message : '확인 불가';
    const [title, guide] = aiErrorGuide(code);
    root.append(h('p', 'AI 연결 점검 실패: ' + title, 'student-ai-error'));
    root.append(h('p', '오류 코드(code): ' + code));
    root.append(h('p', '메시지: ' + msg));
    root.append(h('p', '안내: ' + guide));
    root.append(h('p', '연결 완료로 표시하지 않습니다. 다시 점검은 사용자가 버튼을 직접 누르세요.'));
    return root;
  }
  root.append(h('p', 'AI 연결 상태 확인 불가: 받은 값을 해석할 수 없습니다. 연결 완료로 표시하지 않습니다.'));
  return root;
}

// 18단계: 근거에 연결된 AI 사건 설명 (textContent 만 사용, 실행 버튼 없음)
// 매 호출마다 새 root 를 돌려주므로 다른 기록·새로고침·실패 때 이전 설명과 성공 속성은 남지 않습니다.
function explError(root, ex) {
  const code = ex && ex.error && typeof ex.error.code === 'string' && ex.error.code ? ex.error.code : '확인 불가';
  const msg = ex && ex.error && typeof ex.error.message === 'string' && ex.error.message ? ex.error.message : '확인 불가';
  root.append(h('p', 'AI 설명 실패: ' + msg, 'student-explanation-error'));
  root.append(h('p', '오류 코드(code): ' + code));
  root.append(h('p', '기록은 그대로입니다. 이 실패는 업무 앱 판정이나 보안 기록 표시와 별개이며 과제 실패가 아닙니다.'));
}

function renderExplanationView(input) {
  const { event, explanation, checkedAt } = input || {};
  const ex = explanation && typeof explanation === 'object' ? explanation : {};
  const root = h('div', null, 'student-explanation');
  const ml = modeLine(ex.mode);
  if (ml && ex.status) root.append(h('p', ml));
  const hasEvent = event && typeof event === 'object' && typeof event.id === 'string' && event.id;

  if (ex.status === 'error') { explError(root, ex); return root; }
  if (!hasEvent) { root.append(h('p', '보안 기록에서 기록을 먼저 고르세요')); return root; }
  if (ex.status === 'loading') { root.append(h('p', '설명 요청 중 · 선택한 기록: ' + event.id)); return root; }
  if (ex.status !== 'ok' || !ex.data || typeof ex.data !== 'object') {
    root.append(h('p', 'AI 설명을 아직 요청하지 않았습니다. 선택한 기록: ' + event.id));
    return root;
  }

  const d = ex.data;
  if (d.executed === true) {
    root.append(h('p', 'AI 설명을 사용할 수 없습니다: 이미 실행했다고 답한 설명은 쓸 수 없습니다.'));
    root.append(h('p', '기록은 그대로입니다.'));
    return root;
  }
  const evidence = Array.isArray(event.evidence) ? event.evidence : [];
  const byId = new Map(evidence.filter((x) => x && typeof x.id === 'string').map((x) => [x.id, x]));
  const cited = Array.isArray(d.evidenceIds) ? d.evidenceIds : [];
  const missing = cited.filter((id) => typeof id !== 'string' || !byId.has(id));
  if (cited.length === 0 || missing.length > 0) {
    root.append(h('p', 'AI 설명을 사용할 수 없습니다: 근거가 맞지 않습니다(근거 부족 또는 선택한 기록에 없는 근거 ID).'));
    if (missing.length > 0) root.append(h('p', '현재 기록 ' + event.id + '에 없는 근거 ID: ' + missing.map((x) => String(x)).join(', ')));
    root.append(h('p', '없는 근거를 지어내지 않으며 기록은 그대로입니다.'));
    return root;
  }

  root.setAttribute('data-student-explanation-event', event.id);
  root.append(h('p', '사건 ID: ' + event.id));
  root.append(h('h4', 'AI 설명(참고용)'));
  root.append(h('p', str(d.summary)));
  root.append(h('p', 'AI 설명은 참고 정보입니다. 설명이나 제안만으로 보안 조치가 실행되지 않습니다.'));
  if (typeof checkedAt === 'string' && checkedAt) root.append(h('p', '확인 시각: ' + checkedAt));

  root.append(h('h4', '인용한 근거'));
  const eul = h('ul');
  for (const id of cited) eul.append(h('li', id + ' — ' + str(byId.get(id).text)));
  root.append(eul);

  root.append(h('h4', '규칙'));
  const rules = Array.isArray(event.rules) ? event.rules : [];
  if (rules.length === 0) root.append(h('p', '규칙 없음'));
  else { const rul = h('ul'); for (const r of rules) rul.append(h('li', str(r && r.id) + ' — ' + str(r && r.text))); root.append(rul); }

  root.append(h('h4', '확인 불가 상태'));
  const st = event.state && typeof event.state === 'object' ? event.state : {};
  const unk = [];
  for (const [k, label] of [['access', '접속'], ['session', '세션'], ['device', '기기']]) {
    const v = st[k];
    if (v === 'unknown' || typeof v !== 'string' || !v) unk.push(label + ': 확인 불가(unknown)');
  }
  if (unk.length === 0) root.append(h('p', '없음'));
  else { const ul = h('ul'); for (const x of unk) ul.append(h('li', x)); root.append(ul); }
  if (unk.length > 0) root.append(h('p', '확인할 수 없는 상태는 정상이나 안전으로 보지 않습니다.'));

  root.append(h('h4', '조치 제안'));
  const props = Array.isArray(d.proposals) ? d.proposals : [];
  if (props.length === 0) {
    const sup = Array.isArray(event.supportedActions) ? event.supportedActions : [];
    root.append(h('p', sup.length === 0 ? '연동 시스템이 지원하는 조치가 없어 제안이 없습니다(정상)' : 'AI가 제안한 조치가 없습니다.'));
  } else {
    const ul = h('ul');
    for (const p of props) ul.append(h('li', '조치(action): ' + str(p && p.action) + ' · 이유: ' + str(p && p.reason) + ' · 사람 확인이 필요하며 실행되지 않았습니다'));
    root.append(ul);
  }
  return root;
}

// 19단계: 조치 제안·사람 확인·서버 접수(ACK)·실제 효과 관측을 구분해 표시 (textContent 만 사용)
// 조치 버튼·POST 요청·확인 번호는 만들지 않습니다. 새 입력이 오면 새 root 로 이전 표시를 모두 버립니다.
const ACTION_STATUS_TEXT = {
  idle: '아직 미실행(idle)',
  loading: '조치 준비 또는 결과 조회 중(loading). 결과가 아직 확인되지 않았습니다.',
  prepared: '준비됨·미실행(prepared). 사람 확인 전에는 실행되지 않습니다.',
  executing: '서버에 전달 중(executing). 결과가 아직 없습니다. 효과는 확인되지 않았습니다.',
  pending: '서버 접수·처리 중(pending). 서버가 받았다는 응답(ACK)이며 효과가 확인된 것이 아닙니다. 아직 끝나지 않았습니다.',
  denied: '연동 시스템이 거절함(denied). 효과는 적용되지 않았습니다.',
  failed: '연동 시스템 처리 실패(failed). 효과는 확인되지 않았습니다.',
  unknown: '결과 불명(unknown). 성공이나 효과 없음으로 판단하지 마세요. 제공 화면의 결과 재조회 버튼으로 연동 시스템 결과만 다시 조회하세요.',
  expired: '확인 기한 지남(expired). 이전 준비는 쓸 수 없으니 다시 준비하세요.',
  error: '요청이 처리되지 않음(error).',
};

function renderActionView(input) {
  const { status, event, actionId, target, receipt, observation, message, confirmationExpiresAt, error } = input || {};
  const root = h('div', null, 'student-action');
  const rc = receipt && typeof receipt === 'object' ? receipt : {};
  const ev = event && typeof event === 'object' && typeof event.id === 'string' && event.id ? event : null;

  // 효과 확인은 succeeded 이면서 observation.effectApplied 가 true 일 때만 인정합니다.
  const confirmed = status === 'succeeded' && observation && typeof observation === 'object' && observation.effectApplied === true;
  let effective = typeof status === 'string' && Object.hasOwn(ACTION_STATUS_TEXT, status) ? status : (status === 'succeeded' ? 'unknown' : 'unknown');
  if (status === 'succeeded' && !confirmed) effective = 'unknown';

  if (confirmed) {
    root.append(h('p', '효과 확인(succeeded)', 'student-action-status'));
    root.append(h('p', '관측 시각(observedAt): ' + str(observation.observedAt)));
    root.append(h('p', 'effectApplied: true'));
    root.append(h('p', 'receiptId: ' + str(rc.receiptId)));
  } else {
    root.append(h('p', '상태: ' + ACTION_STATUS_TEXT[effective], 'student-action-status'));
    if (status === 'succeeded') root.append(h('p', '성공으로 표시하지 않습니다: 연동 시스템의 효과 관측(effectApplied: true)이 없습니다.'));
  }
  if (status === 'idle' || status == null) {
    root.append(h('p', '지금 기록에는 연동 시스템이 지원하는 조치가 없어 조치 준비 버튼이 나오지 않는 것이 정상입니다. 조치는 제공 화면의 버튼으로만 진행합니다.'));
  }
  if (status === 'prepared') root.append(h('p', '확인 기한(confirmationExpiresAt): ' + str(confirmationExpiresAt)));
  if (status === 'error') {
    const code = error && typeof error.code === 'string' && error.code ? error.code : '확인 불가';
    const msg = error && typeof error.message === 'string' && error.message ? error.message : '확인 불가';
    root.append(h('p', '오류 코드(code): ' + code));
    root.append(h('p', '메시지: ' + msg));
  } else if (typeof message === 'string' && message) {
    root.append(h('p', '메시지: ' + message));
  }

  if (ev) {
    root.append(h('p', '사건 ID(event.id): ' + ev.id));
    const evi = Array.isArray(ev.evidence) ? ev.evidence.filter((x) => x && typeof x.id === 'string') : [];
    if (evi.length > 0) root.append(h('p', '근거 ID: ' + evi.map((x) => x.id).join(', ')));
  }
  if (typeof actionId === 'string' && actionId) root.append(h('p', '조치(actionId): ' + actionId));
  if (target && typeof target === 'object') {
    if (target.id != null) root.append(h('p', '실제 대상(target.id): ' + String(target.id)));
    if (target.generation != null) root.append(h('p', '대상 세대(generation): ' + String(target.generation)));
  }
  if (rc.requestId != null) root.append(h('p', 'requestId: ' + String(rc.requestId)));
  if (rc.receiptId != null && !confirmed) root.append(h('p', 'receiptId: ' + String(rc.receiptId)));
  if (rc.version != null) root.append(h('p', 'version: ' + String(rc.version)));
  if (observation && typeof observation === 'object' && !confirmed && observation.observedAt != null) {
    root.append(h('p', '관측 시각(observedAt): ' + String(observation.observedAt) + ' · effectApplied: ' + String(observation.effectApplied)));
  }

  if (ev && typeof status === 'string' && status !== 'idle' && status !== 'error') {
    root.setAttribute('data-student-action-event', ev.id);
    if (rc.requestId != null) root.setAttribute('data-student-action-request', String(rc.requestId));
  }
  return root;
}

// 20단계: 설치 패키지의 정확한 버전과 OSV 조회 결과 표시 (textContent 만 사용)
// 매 호출마다 새 root 를 돌려주므로 조회 중·오류·다시 조회 때 이전 표는 현재 결과로 남지 않습니다.
const VULN_OVERALL_TEXT = {
  complete: '모두 조회(complete)',
  partial: '일부 조회 실패(partial)',
  not_checked: '아직 조회 안 함(not_checked)',
  not_configured: '조회 준비 미완료(not_configured)',
  unverifiable: 'lock 파일 확인 불가(unverifiable)',
};
const VULN_PKG_TEXT = {
  known_vulnerabilities: '알려진 항목 있음(known_vulnerabilities)',
  none_found: '조회 범위에서 알려진 항목 없음(none_found)',
  unverifiable: '조회 확인 불가(unverifiable)',
};

function vulnIdOf(v) { return typeof v === 'string' ? v : v && typeof v === 'object' ? v.id : undefined; }

function renderVulnerabilitiesView(input) {
  const { status, mode, data, error } = input || {};
  const root = h('div', null, 'student-vulnerabilities');
  const ml = modeLine(mode);
  if (ml) root.append(h('p', ml));
  if (status === 'idle' || status == null) { root.append(h('p', '조회 전')); return root; }
  if (status === 'loading') { root.append(h('p', '조회 중')); return root; }
  if (status === 'error') {
    const msg = error && typeof error.message === 'string' && error.message ? error.message : '확인 불가';
    root.append(h('p', '조회 실패: ' + msg, 'student-vulnerabilities-error'));
    root.append(h('p', '조회 실패는 취약점 없음이 아닙니다. 이전 결과는 현재 결과가 아니므로 표시하지 않습니다. 다시 조회는 사용자가 직접 누르세요.'));
    return root;
  }
  if (status !== 'ok' || !data || typeof data !== 'object') {
    root.append(h('p', '조회 결과 확인 불가: 받은 값을 해석할 수 없습니다. 취약점 없음으로 보지 않습니다.'));
    return root;
  }

  const overall = typeof data.status === 'string' && Object.hasOwn(VULN_OVERALL_TEXT, data.status) ? data.status : 'unverifiable';
  root.append(h('p', '전체 조회 상태: ' + VULN_OVERALL_TEXT[overall], 'student-vulnerabilities-overall'));
  if (overall === 'partial') root.append(h('p', '일부 패키지의 조회가 실패했습니다. 이미 받은 취약점 ID는 그대로 표시합니다. 조회하지 못한 패키지는 취약점 없음이 아닙니다.'));
  if (overall === 'not_checked') root.append(h('p', '아직 조회하지 않았습니다. 취약점이 없다는 뜻이 아닙니다.'));
  if (overall === 'not_configured') root.append(h('p', '조회 대상 프로젝트 설정이 준비되지 않았습니다. 취약점이 없다는 뜻이 아닙니다.'));
  if (overall === 'unverifiable') root.append(h('p', 'lock 파일을 확인할 수 없어 조회 결과를 확인할 수 없습니다. 취약점이 없다는 뜻이 아닙니다.'));
  if (data.lockfileVersion != null) root.append(h('p', 'lockfileVersion: ' + String(data.lockfileVersion)));
  if (data.lockfileHash != null) root.append(h('p', 'lockfileHash: ' + String(data.lockfileHash)));
  if (data.checkedAt != null) root.append(h('p', '조회 시각(checkedAt): ' + String(data.checkedAt)));
  root.append(h('p', '설치된 정확한 버전(package-lock.json 기준)을 조회한 결과입니다. OSV는 알려진 취약점 데이터베이스이므로 알려진 항목이 없다는 사실만으로 안전을 보장하지 않습니다.'));

  const pkgs = Array.isArray(data.packages) ? data.packages : [];
  if (pkgs.length === 0) {
    root.append(h('p', '표시할 패키지 조회 결과가 없습니다. 이것은 취약점 없음이 아닙니다.'));
    return root;
  }
  const ul = h('ul', null, 'student-vulnerabilities-packages');
  for (const p of pkgs) {
    const li = document.createElement('li');
    const name = typeof p?.name === 'string' ? p.name : '';
    const version = typeof p?.version === 'string' ? p.version : '';
    li.setAttribute('data-student-package-name', name);
    li.setAttribute('data-student-package-version', version);
    const pst = typeof p?.status === 'string' && Object.hasOwn(VULN_PKG_TEXT, p.status) ? p.status : 'unverifiable';
    const vulns = Array.isArray(p?.vulnerabilities) ? p.vulnerabilities : [];
    li.append(h('p', '패키지: ' + (name || '확인 불가') + ' · 설치 버전: ' + (version || '확인 불가')));
    li.append(h('p', '상태: ' + VULN_PKG_TEXT[pst]));
    li.append(h('p', '출처(source): ' + str(p?.source) + ' · 조회 시각(checkedAt): ' + str(p?.checkedAt)));
    if (pst === 'unverifiable' && vulns.length > 0) li.append(h('p', '일부 확인·전체 조회 확인 불가: 받은 취약점 ID는 아래에 유지합니다.'));
    if (pst === 'unverifiable' && vulns.length === 0) li.append(h('p', '조회를 확인할 수 없습니다. 취약점 없음이 아닙니다.'));
    if (pst === 'none_found') li.append(h('p', '조회 범위에서 알려진 항목이 없다는 뜻이며 안전을 보장하지 않습니다.'));
    if (vulns.length > 0) {
      const vul = h('ul');
      for (const v of vulns) vul.append(h('li', '취약점 ID: ' + str(vulnIdOf(v)) + ' · 수정 시각(modified): ' + str(v && typeof v === 'object' ? v.modified : undefined)));
      li.append(vul);
    }
    ul.append(li);
  }
  root.append(ul);
  return root;
}

export function createStudentView() {
  return {
    renderIdentity(input) { return renderIdentityView(input); },
    renderDecision(input) { return renderDecisionView(input); },
    renderEvents(input) { return renderEventsView(input); },
    renderStatus(input) { return renderStatusView(input); },
    renderVulnerabilities(input) { return renderVulnerabilitiesView(input); },
    renderAiConnection(input) { return renderAiConnectionView(input); },
    renderExplanation(input) { return renderExplanationView(input); },
    renderAction(input) { return renderActionView(input); },
  };
}
