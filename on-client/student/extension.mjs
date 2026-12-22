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

export function createStudentView() {
  return {
    renderIdentity(input) { return renderIdentityView(input); },
    renderDecision(input) { return renderDecisionView(input); },
    renderEvents(input) { return renderEventsView(input); },
    renderStatus(input) { return renderStatusView(input); },
    renderVulnerabilities() { return '학생 구현 대기: 정확한 설치 버전·OSV 출처·조회 시각·부분 결과·조회 실패를 구분하세요.'; },
    renderAiConnection() { return '학생 구현 대기: 모델 응답 점검과 실제 사건 설명을 구분하고 AI 오류·취소·수동 복구를 안내하세요.'; },
    renderExplanation() { return '학생 구현 대기: 선택한 사건의 근거·규칙·현재 상태와 AI 설명을 연결하세요. 제안은 자동 실행하지 않습니다.'; },
    renderAction() { return '학생 구현 대기: 현재 사건·조치·실제 대상·사람 확인·ACK와 원천 효과·unknown을 구분하세요.'; },
  };
}
