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

export function createStudentView() {
  return {
    renderIdentity(input) { return renderIdentityView(input); },
    renderDecision() { return '학생 구현 대기: 서버의 판정과 이유를 연결하세요.'; },
    renderEvents() { return '학생 구현 대기: 본인 접속·XDR 기록을 연결하세요.'; },
    renderStatus() { return '학생 구현 대기: 기기·세션·알림과 연결 점검 상태를 구분하세요.'; },
    renderVulnerabilities() { return '학생 구현 대기: 정확한 설치 버전·OSV 출처·조회 시각·부분 결과·조회 실패를 구분하세요.'; },
    renderAiConnection() { return '학생 구현 대기: 모델 응답 점검과 실제 사건 설명을 구분하고 AI 오류·취소·수동 복구를 안내하세요.'; },
    renderExplanation() { return '학생 구현 대기: 선택한 사건의 근거·규칙·현재 상태와 AI 설명을 연결하세요. 제안은 자동 실행하지 않습니다.'; },
    renderAction() { return '학생 구현 대기: 현재 사건·조치·실제 대상·사람 확인·ACK와 원천 효과·unknown을 구분하세요.'; },
  };
}
