# 최종 인수인계 기록 (학생 작성, 22단계)

현재 버전 상태: **검증 중인 버전**입니다. 실제 접근 제어 서버 연결, 실제 조치 집행, Windows 학원 PC 실행은 확인하지 못했습니다. 22단계 통과는 원문 검토 기준이며 실제 운영 인증이 아닙니다.

## 1. 대상 저장소와 커밋

| 항목 | 값 |
|---|---|
| 저장소 | https://github.com/inseok5971/keshev-defense |
| 브랜치 | main |
| 재현한 커밋 | `b0491b1af14151b8b642ba730391a8554a72641b` (21단계 제출 커밋) |
| 22단계 제출 커밋 | 위 커밋에 이 문서(`on-client/docs/STUDENT_FINAL_HANDOVER.md`)와 README 링크만 더한 커밋입니다. 코드 변경은 없습니다. 자기 자신의 해시를 문서에 적을 수 없으므로 해시는 제출 화면에 입력한 값을 기준으로 합니다. |
| 시작 틀 버전 | 0.2.22 (`on-client/package.json`) |

원래 작업 폴더(시작 틀을 받아 고친 폴더)는 그대로 두었고 지우거나 덮어쓰지 않았습니다.

## 2. 재현 기록 (학생 진술)

이 기록은 내가 직접 한 것을 적은 학생 진술입니다. 서버의 AI 검토는 이 기록이 코드와 맞는지 읽는 것이며, 서버가 새 환경에서 실행했다는 뜻이 아닙니다.

**환경**: macOS, Node.js v26.15.0, `curl`, `unzip`. 이 환경은 지원 범위(Windows, Node.js 22~24)와 다릅니다. 그래서 아래 결과는 지원 환경에서의 재현이 아니라 참고용 관찰입니다.

**절차와 관찰 결과**

| 번호 | 절차 | 관찰 결과 |
|---|---|---|
| 1 | 빈 새 폴더에 위 커밋의 GitHub 압축 파일(`codeload.github.com/inseok5971/keshev-defense/zip/<커밋>`)을 받아 풂 (git이 없는 환경이라 `git clone` 대신 사용) | `README.md`와 `on-client/`가 풀림. 파일 78개 |
| 2 | `on-client`에서 `npm run check` 실행 (`node --check student/extension.mjs`) | 오류 없이 종료 |
| 3 | `ON_PORT=5199 node src/server.mjs --demo`로 예제 실행 (`tools/start-alekov.ps1`은 PowerShell 도구라 실행하지 못함) | `케셰브 예제: http://127.0.0.1:5199` 출력 |
| 4 | `GET /` 확인 | HTTP 200 |
| 5 | `GET /api/me`, `/api/apps`, `/api/events`, `/api/devices`, `/api/sessions`, `/api/vulnerabilities`, `/api/diagnostics` 확인 | 모두 HTTP 200. 응답의 `meta.mode`는 `demo`(예제 자료). `/api/vulnerabilities`는 `not_configured`, 진단의 `engine.code`는 `DEMO_ONLY` |
| 6 | `GET /student/extension.mjs` 확인 | HTTP 200, 학생 파일이 제공됨 |
| 7 | 종료 | 이 환경에서 프로세스 종료 권한이 없어 종료를 확인하지 못함(미확인) |

위 7개 항목의 결과는 모두 **예제(demo) 자료**입니다. 실제 시스템 연결 성공이 아닙니다.

**미확인 사항**: 브라우저 화면에서의 학생 영역 표시, `tools/start-alekov.ps1` 실행, 계정 연결, AI 연결 점검, 실제 접근 제어·XDR 서버 연결, 조치 집행, Windows와 Node.js 22~24에서의 실행, 종료 후 재실행.

## 3. 13~21단계 결과 표

각 단계는 서로 다른 커밋으로 제출했고, ALEPH가 그 커밋의 코드를 읽은 판정입니다. 서로 다른 커밋의 통과를 합쳐 최종 버전 전체가 성공했다고 표시하지 않습니다. 관찰 시각은 2026-12-22(한국 시간)입니다.

| 단계 | 기능 | 제출 커밋 | ALEPH 원문 검토 결과 | 실제 시스템 연결 확인 | 미확인 원인 |
|---|---|---|---|---|---|
| 13 | `renderIdentity` 사용자·기기·세션 | `72d868209062c04e54873bdee8a0abe21ec9be9f` | 필수 항목 5개 통과 | 미확인 | 앱을 브라우저에서 실행하지 못함 |
| 14 | `renderDecision` 접근 판정 | `d25ac95868db01b0035941f095e0a3fc537abdb8` | 필수 항목 5개 통과 | 미확인 | 같음 |
| 15 | `renderEvents` 기록 목록·필터·상세 | `7c7a102941d1438829a81598ca32f8e9294a7542` | 필수 항목 7개 통과 | 미확인 | 같음 |
| 16 | `renderStatus`, 미지원 조치 안내 | `75acaea7051ec8c28b145133205e4e2cc7b36b93` | 필수 항목 7개 통과 | 미확인 | 같음 |
| 17 | `renderAiConnection`, `renderExplanation` 기초 | `efe8073a766cbf35740911fd1f4ed5e0b2b9b446` | 필수 항목 9개 통과 | 미확인 | 계정·AI 연결을 하지 못함 |
| 18 | `renderExplanation` 근거 연결 | `c929cf3a609455a48d757c80dc1cceafab6672da` | 필수 항목 8개 통과 | 미확인 | AI 설명을 실제로 호출하지 못함 |
| 19 | `renderAction` 제안·접수·효과 구분 | `ae63b319a6bc5b860fabec45d0e3230395b9d47b` | 필수 항목 8개 통과 | 미확인·미지원 | 실제 조치 집행 연결이 준비되지 않음 |
| 20 | `renderVulnerabilities` OSV 조회 표시 | `350cf30e9f7dedcf82055f652934ff206f7a8180` | 필수 항목 9개 통과 | 미확인 | 예제 실행에서 `not_configured`만 관찰 |
| 21 | 실행 설명서 `STUDENT_RUNBOOK.md` | `b0491b1af14151b8b642ba730391a8554a72641b` | 필수 항목 6개 통과 | 해당 없음 | 문서의 실행 절차를 Windows에서 따라 하지 못함 |

모의 데이터 점검(가짜 DOM으로 각 표시 함수를 호출해 문구 확인)은 내가 직접 했고, 실제 시스템 연결 성공과 구분합니다.

## 4. 누적 일관성과 이동 가능한 구성

- 실행 진입점: `on-client/tools/start-alekov.ps1`, 대체 `npm start`/`npm run demo` (`on-client/package.json`).
- 의존성: `package.json`에 npm 패키지 의존성이 없어 설치 단계가 없습니다. 필요한 것은 Node.js뿐입니다.
- 설정 예시: `on-client/.env.example` (`ON_PORT=5189`, `ON_ENGINE_ADAPTER`, `ON_AI_MODEL`, `ON_PROJECT_DIRECTORY`, `ON_APPROVED_PUBLIC_PACKAGES`). 비밀값이 없고 로컬 절대경로도 없습니다.
- 다른 환경으로 옮길 때: 저장소를 받고(`git clone` 또는 GitHub 압축 파일), `on-client`에서 `docs/STUDENT_RUNBOOK.md`의 4장을 따릅니다. 계정 연결 설정은 프로젝트 밖의 사용자 폴더에 프로젝트별로 만들어지므로 다른 PC에서는 다시 연결해야 합니다. 기존 PC의 인증·설정 파일을 복사하지 않습니다.
- 앞 단계의 기능은 모두 `student/extension.mjs` 한 파일에 누적되어 있으며, 각 단계에서 이전 함수를 지우지 않았습니다. 최종 파일에는 표시 함수 8개가 모두 있습니다.

## 5. 데이터 보존·백업·복원 계획

| 항목 | 내용 |
|---|---|
| 보존 대상 | 학생 코드(`on-client/student/`), 문서(`on-client/docs/STUDENT_*.md`), `README.md`. 앱은 별도 데이터베이스를 쓰지 않습니다. |
| 보존하지 않는 것 | 키·토큰·비밀번호·인증서와 계정 연결 설정은 저장소에 넣지 않습니다. 비밀 설정은 `.env`처럼 제출에서 빠지는 파일이나 프로젝트 밖 사용자 폴더에 있습니다. |
| 백업 | GitHub 저장소(https://github.com/inseok5971/keshev-defense)가 코드와 문서의 백업입니다. 추가로 `on-client/tools/export-student-package.mjs`로 누적 프로젝트를 새 폴더에 내보낼 수 있습니다(실행해 보지 않음, 미확인). |
| 복원 | 새 폴더에 저장소를 받고 `docs/STUDENT_RUNBOOK.md`대로 실행합니다. 계정 연결과 AI 승인은 다시 해야 합니다. |
| 제한 | 저장소를 공개로 두었으므로 비밀값을 절대 커밋하지 않습니다. 계정 연결·승인 기록은 백업되지 않으며, 수업용 AI와 학원 계정은 수료 후 쓸 수 없을 수 있습니다. |

## 6. 구분 표

| 구분 | 이 프로젝트에서의 해당 내용 |
|---|---|
| 시연(demo) | 예제 실행(`--demo`) 응답. 2장 4~6번 항목 |
| 학생 진술 | 2장의 재현 기록, 모의 데이터 점검 |
| 원문 확인 | ALEPH가 각 단계 제출 커밋의 원문을 AI가 읽은 판정 (3장) |
| 실제 실행 검증 | Windows 학원 PC에서의 실행, 계정·AI 연결, 접근 제어·XDR 연결, 조치 집행은 **하지 못함(미확인)** |

AI 원문 검토 통과를 실행 성공의 증명으로 표현하지 않습니다.

## 7. 버전과 지원 범위, 누락·미해결

- 시작 틀 0.2.22, 학생 표시 함수 8개 구현.
- 지원 범위: Windows PC, PowerShell, Node.js 22~24. macOS·Linux·Node.js 26은 지원 범위 밖이며 예제 실행 관찰만 했습니다.
- 미해결: 실제 접근 제어·XDR 연결, 19단계의 실제 조치 집행 연결(준비되지 않음), 실제 브라우저에서의 화면 동작 확인, 종료·재실행 확인.
