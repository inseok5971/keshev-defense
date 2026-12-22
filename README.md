# keshev-defense: 정인석 보안 Agent

ALEPH 방어전(13~22단계)에서 만든 보안 Agent 프로젝트입니다. 앱 코드는 `on-client` 폴더에 있습니다.

- 목적: 내 로그인 사용자·기기·세션, 업무 앱 접근 판정, 접속 기록과 XDR 경보, AI 연결 점검과 사건 설명, 조치 요청 상태, 설치 패키지의 알려진 취약점을 보여 주는 로컬 웹 앱
- 지원 환경: Windows PC + PowerShell, Node.js 22~24(수업 기준 24.19.0). 그 밖의 환경은 확인하지 않았습니다.
- 시작 틀 버전: 0.2.22 (`on-client/package.json`)
- 학생이 작성한 부분: `on-client/student/extension.mjs`의 표시 함수 8개와 `on-client/docs/STUDENT_RUNBOOK.md`
- 제공된 부분: `on-client/src`, `on-client/public`, `on-client/tools` 등 (수정하지 않음)

## 실행 요약

`on-client` 폴더에서 PowerShell을 열고 실행합니다.

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\tools\start-alekov.ps1
```

브라우저에서 `http://127.0.0.1:5189/`를 엽니다. 종료는 `Ctrl+C`입니다.
자세한 절차, 구성도, 오류별 확인 순서, 확인한 것과 미확인 항목은 [on-client/docs/STUDENT_RUNBOOK.md](on-client/docs/STUDENT_RUNBOOK.md)를 봅니다.

최종 인수인계 기록(재현 기록, 13~21단계 결과 표, 데이터 보존 계획)은 [on-client/docs/STUDENT_FINAL_HANDOVER.md](on-client/docs/STUDENT_FINAL_HANDOVER.md)를 봅니다.

비밀값(키·토큰·비밀번호)은 저장소에 넣지 않습니다.
