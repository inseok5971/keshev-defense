# 정인석 보안 Agent 실행 설명서 (학생 작성)

이 문서는 학생(정인석)이 직접 작성한 실행 설명서입니다. 제공 문서(`docs/STUDENT_LAUNCH_GUIDE.md` 등)는 수정하지 않았습니다.
**작성 기준**: 시작 틀 0.2.22의 `package.json`, `.env.example`, `tools/start-alekov.ps1`, `src/server.mjs`, `student/extension.mjs`를 읽고 쓴 내용입니다. 실제로 실행해 확인한 항목과 읽기만 한 항목은 8장 표에서 구분합니다. 확인하지 않은 항목은 미확인으로 적었습니다.

## 1. 이 앱이 하는 일

내 보안 Agent(이름: 정인석)는 내 PC에서 도는 로컬 웹 앱입니다. 현재 로그인한 사용자·기기·세션, 업무 앱 접근 판정, 내 접속 기록과 XDR 경보, 알림·진단, AI 연결 점검과 사건 설명, 조치 요청 상태, 설치 패키지의 알려진 취약점을 화면에 보여 줍니다.

지원하지 않는 것(확인했다고 쓰지 않습니다):
- 악성코드 검사나 치료, 보안 설정 변경은 하지 않습니다.
- 모든 직원의 전체 로그나 실시간 전체 위협 탐지는 하지 않습니다. 내 최근 기록 최대 40건만 봅니다.
- 이 PC에는 접근 제어 서버(SDP)의 개인 인증서가 없어, 기본 실행에서는 "서버 연결 안 함" 또는 확인 불가로 표시될 수 있습니다. 이것은 정상 표시이며 실제 조치 집행 경로는 열리지 않습니다.
- Windows 외의 환경(macOS, Linux)에서 실행하는 방법은 확인하지 않았습니다. 실행 도구가 PowerShell 스크립트(`.ps1`)입니다.

## 2. 필요한 프로그램과 버전

| 항목 | 값 | 근거 |
|---|---|---|
| Windows PC, PowerShell | 학원 PC 기준 | `tools/start-alekov.ps1` 사용 |
| Node.js | 22~24 허용, 수업 기준 24.19.0 | `package.json`의 `engines.node`, `docs/STUDENT_LAUNCH_GUIDE.md` |
| 브라우저 | 최신 Chrome 계열 (1280px 이상 화면 권장) | 단계 안내의 화면 확인 조건 |
| 외부 패키지 | 설치할 npm 패키지 없음 | `package.json`에 dependencies 항목이 없음 |

실제로 확인한 Node.js 버전: 미확인(이 문서를 쓴 환경에서는 Windows 학원 PC로 앱을 실행하지 못했습니다).

## 3. 폴더 구조

```text
프로젝트 폴더/                  <- Git 저장소의 최상위
  README.md
  on-client/                  <- 앱 폴더 (여기서 명령을 실행)
    package.json              <- scripts: start, demo, check, package-app
    .env.example              <- 비밀 없는 설정 견본 (ON_PORT=5189 등)
    src/                      <- 제공 서버 코드 (수정하지 않음)
    public/                   <- 제공 화면 코드: index.html, app.js, style.css (수정하지 않음)
    student/
      extension.mjs           <- 학생이 작성한 8개 표시 함수 (수정 대상)
      engine-adapter.mjs      <- 제공 어댑터 (수정하지 않음)
    tools/start-alekov.ps1    <- 실행 도구
    docs/                     <- 제공 문서 + 이 문서(STUDENT_RUNBOOK.md)
```

## 4. 실행 절차

1. 파일 탐색기에서 프로젝트 폴더 안의 `on-client` 폴더를 엽니다.
2. 주소 표시줄에 `powershell`을 입력하고 Enter를 누릅니다. `on-client` 폴더에서 PowerShell이 열립니다. (작업 위치는 반드시 `on-client`입니다.)
3. 아래 명령을 실행합니다.

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\tools\start-alekov.ps1
```

4. 정상 시작 신호: 창에 `…가 켜졌습니다. 브라우저에서 http://127.0.0.1:5189/ 을 여세요.`와 `서버가 응답한 것만 확인했습니다.`가 나옵니다(문구는 `tools/start-alekov.ps1`과 제공 안내 기준).
5. 브라우저에서 `http://127.0.0.1:5189/`를 엽니다. 「보호 현황」 화면이 보이면 서버가 응답한 것입니다. 이것만으로 AI 연결이나 계정 연결이 된 것은 아닙니다.
6. 포트 5189를 다른 프로그램이 쓰고 있으면 `-Port 5190`을 명령 끝에 붙이고 주소도 `:5190`으로 엽니다.
7. 종료: 실행한 PowerShell 창에서 `Ctrl+C`. 재실행: 같은 폴더에서 3번 명령을 다시 실행합니다. 종료와 재실행은 내 파일을 바꾸지 않습니다.
8. 코드 문법 검사(선택): `on-client`에서 `npm run check` (`node --check student/extension.mjs`).

예제 화면은 명령 끝에 `-Demo`를 붙입니다. 예제 자료는 실제 연결이 아니므로 화면에도 "예제 자료"로 표시됩니다.

`npm start`(`node src/server.mjs`)로 켜면 계정 연결 기능이 꺼진 채로 뜹니다. 계정 연결·AI 연결을 쓰려면 위 실행 도구를 씁니다.

## 5. 시스템 구성도 (글로 작성)

```mermaid
flowchart LR
  B["브라우저<br/>http://127.0.0.1:5189/"] -->|"GET /api/me, /api/apps, /api/events, /api/devices, /api/sessions<br/>POST /api/access"| S["로컬 앱 서버<br/>on-client/src/server.mjs (127.0.0.1만 수신)"]
  S -->|"engine adapter<br/>student/engine-adapter.mjs"| X["접근 제어·XDR 시스템(SDP)<br/>연결 설정이 있을 때만"]
  S -->|"POST /api/ai/check, /api/ai/explain"| G["AI 게이트웨이(CLCO)<br/>앱 전용 연결이 승인된 뒤"]
  S -->|"GET /api/vulnerabilities"| O["OSV 공개 조회<br/>승인된 공개 패키지만"]
  B --- E["student/extension.mjs<br/>학생 표시 함수 8개"]
```

같은 내용을 ASCII와 표로도 적습니다.

```text
브라우저 --HTTP(127.0.0.1:5189)--> 로컬 앱 서버 --어댑터--> 접근 제어·XDR 시스템(SDP)
                                      |--------> AI 게이트웨이(CLCO)
                                      '--------> OSV (승인된 공개 패키지만)
```

| 구간 | 방향 | 내용 | 비고 |
|---|---|---|---|
| 브라우저 → 로컬 앱 서버 | 요청 | 사용자·앱·기록·기기·세션 조회, 접근 요청 | 로컬 주소 `127.0.0.1`만 사용 |
| 로컬 앱 서버 → 접근 제어·XDR 시스템 | 요청 | 서버가 판정·기록을 읽음 | 연결 설정이 없으면 연결 없음/확인 불가 |
| 로컬 앱 서버 → AI 게이트웨이 | 요청 | 연결 점검, 사건 설명 | 브라우저는 AI 열쇠를 알지 못함 |
| 로컬 앱 서버 → OSV | 요청 | 설치 버전 취약점 조회 | 허용 목록이 비면 외부 조회를 하지 않음 |

비밀값(키·토큰·인증서)은 이 문서와 저장소에 쓰지 않습니다. `.env`처럼 제출에서 빠지는 파일에만 둡니다.

## 6. 제공 코드와 학생 코드의 경계

| 구분 | 파일/함수 | 내용 |
|---|---|---|
| 제공 | `src/*`, `public/app.js`, `public/index.html`, `tools/*` | 서버, 화면 뼈대, 실행 도구. 수정하지 않았습니다. |
| 학생 | `student/extension.mjs` → `renderIdentity` | 13단계: 로그인 사용자·기기·세션 표시 |
| 학생 | `renderDecision` | 14단계: 업무 앱 접근 판정(allow/deny/challenge/unknown)과 요청 실패 구분 |
| 학생 | `renderEvents` | 15·16단계: 최신순 목록, 필터 3개, 상세 보기, 미지원 조치 비활성 안내 |
| 학생 | `renderStatus` | 16단계: 기기·세션·알림·진단, 도움정보 복사 버튼 |
| 학생 | `renderAiConnection`, `renderExplanation` | 17·18단계: AI 연결 점검 결과와 근거에 연결된 사건 설명 |
| 학생 | `renderAction` | 19단계: 제안·준비·서버 접수(ACK)·효과 관측 구분 |
| 학생 | `renderVulnerabilities` | 20단계: 정확한 설치 버전과 OSV 조회 결과, 미조회·일부 실패 구분 |

학생 함수는 `createElement`와 `textContent`만 사용하고, 조치 버튼·POST 요청·확인 번호 생성을 하지 않습니다.

## 7. 문제가 생겼을 때 확인 순서

| 증상 | 확인 순서 |
|---|---|
| 앱이 안 켜짐 | 1) `on-client` 폴더에서 실행했는지 2) `node --version`이 22~24인지 3) 포트 5189 충돌이면 `-Port 5190` |
| `NATIVE_HOST_DISABLED` | `npm start`나 `-Demo`·`-NoNativeHost`로 켰는지 확인 → 실행 도구로 다시 켬 |
| `ON_AI_LOGIN_REQUIRED` | 앱에서 포털 계정 연결을 먼저 합니다(내 잘못이 아님). |
| `ON_AI_PROVISIONING_PENDING` | 계정은 연결했지만 AI 앱 승인이 끝나지 않은 상태입니다. 담당자 확인을 요청합니다. |
| 모델 응답 수 0 또는 권한 오류 | 계정 연결을 다시 확인하고 담당자에게 모델 허용 설정을 문의합니다. |
| 기록·판정이 "확인 불가" | 외부 서버 연결이 없는 기본 실행에서는 정상입니다. 성공으로 바꿔 읽지 않습니다. |
| 도움 요청 | 「도움정보 복사」 버튼으로 진단 값(requestId, component, version, checkedAt, engine.mode, engine.code)만 복사해 전달합니다. |

자세한 오류 코드는 `docs/CONNECTION_TROUBLESHOOT.md`를 봅니다.

## 8. 확인한 것과 확인하지 않은 것

| 항목 | 상태 | 방법 |
|---|---|---|
| `student/extension.mjs` 문법 | 확인함 | `node --check` 실행 |
| 8개 표시 함수의 상태별 문구 | 모의 입력으로 확인함 | 가짜 DOM과 모의 데이터로 loading/ok/error/빈 값 등을 호출해 출력 확인 |
| ALEPH 단계 13~20 코드 판정 | 확인함 | 포털에서 각 단계 필수 확인 항목이 통과로 표시됨 (서버 AI가 코드를 읽은 판정이며 실행 인증이 아님) |
| 실제 브라우저에서 화면 동작(메뉴 이동, 필터, 버튼) | 미확인 | 실제 앱을 실행해 보지 못함 |
| `start-alekov.ps1` 실행과 시작 신호 문구 | 미확인 | 이 문서는 스크립트와 제공 안내를 읽고 작성함 |
| 계정 연결·AI 연결·연결 점검 | 미확인 | 실제 계정 연결을 하지 못함 |
| 실제 접근 제어·XDR 서버 연결과 조치 집행 | 미확인·지원하지 않음 | 연결 설정과 개인 인증서가 없음 |
| macOS·Linux 실행 | 미확인 | 지원 범위 밖 |
