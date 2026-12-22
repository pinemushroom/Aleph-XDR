# 나몰빼미 (alekov-client-starter 0.2.21) 학생용 실행 설명서와 시스템 구성도

이 문서는 13~21단계에서 구현한 보안 Agent **‘나몰빼미’**(시작 틀·제공 서버 기본 표시명: `케셰브`)를 Windows PowerShell 환경에서 확인·실행·종료·재실행하고, 모듈 경계와 오류 대응 절차를 추적하기 위한 학생용 실행 설명서입니다.

- **작성 기준일:** 2026-12-22
- **기준 커밋:** `40c0664` (`20단계 저장점`, `origin/main`)
- **원격 저장소:** `https://github.com/pinemushroom/Aleph-XDR.git`
- **Git 최상위 경로 / 앱 작업 폴더:** `<프로젝트 폴더>`
- **제공 문서 보존 안내:** 기존 `docs/` 내 제공 문서 15개와 `README.md` 본문은 수정하지 않고 보존했습니다. 이 문서는 실제 확인한 사실과 코드 원문을 바탕으로 작성했으며, 실행하지 않은 절차는 **미확인**으로 구분합니다.

---

## 1. 필요 프로그램 및 버전

| 항목 | 프로젝트·문서 기준 | 이 PC 실측값 | 비고 |
| --- | --- | --- | --- |
| 운영체제 | Windows (PowerShell 기준) | `Microsoft Windows NT 10.0.26300.0` | `System.Environment.OSVersion` |
| PowerShell | Windows PowerShell | `5.1.26100.10248` | `$PSVersionTable.PSVersion` |
| Node.js | `24.19.0` (`package.json` `engines.node`, `README.md` / `STUDENT_LAUNCH_GUIDE.md` 범위 `22~24`) | `v26.15.0` | 실측 버전과 기준이 다름. `tools/start-alekov.ps1` 버전 검사 동작은 **미확인** |
| npm | Node.js 동봉 npm | `11.21.3` | `npm.cmd -v` |
| Git | Git | `git version 2.56.1.windows.2` | `git --version` |
| 외부 npm 의존성 | 없음 (`dependencies`: `null`, `devDependencies`: `null`) | 루트 `package-lock.json` 없음 | OSV 조회는 `ON_PROJECT_DIRECTORY` 대상 프로젝트의 `package-lock.json`을 읽음 |

---

## 2. 폴더 구조와 환경 설정 키

`node_modules/`, `.git/`을 제외한 주요 프로젝트 구조입니다.

```text
<프로젝트 폴더>\
|-- .env.example                 # 비밀 없는 런타임 설정 견본 (키 이름만 제공)
|-- .gitignore                   # node_modules/, .env, .env.*, !.env.example 등 제외
|-- .on-starter-manifest.json    # 제공 시작 틀 매니페스트
|-- package.json                 # name: alekov-client-starter, version: 0.2.21, type: module
|-- README.md                    # 제공 개요 문서 (학생 요약 섹션 추가)
|-- docs/                        # 제공 문서 15개 + STUDENT_RUNBOOK.md (학생 작성)
|-- student/
|   |-- extension.mjs            # 13~20단계 렌더 함수 8개 구현
|   \-- engine-adapter.mjs       # SDP 호스트 연결 시 본인 범위 조회·판정 위임 어댑터
|-- public/                      # 제공 프런트엔드 (index.html, app.js, ai-connect.mjs, vulnerabilities-view.mjs, pc-status-view.mjs, student-appearance.mjs, style.css, assets/alekov/)
|-- src/                         # 제공 로컬 HTTP 서버 (server.mjs, engine.mjs, pc-status.mjs, actions/, ai/, connection/, engine/, learner-support/, vulnerabilities/)
|-- tools/                       # 실행·연결·패키징 도구 (start-alekov.ps1, prepare-native-host.ps1, package-app.mjs 등)
|-- vendor/                      # clco-http.mjs, NOTICE.md
\-- examples/pc-saas/            # 제공 참고 예시 (README.md, student-extension.mjs)
```

### 환경 설정 파일 현황 (`.env` 미존재, 비밀값 미기재)

- `.env` 파일은 현재 없습니다(`.gitignore`: `.env`, `.env.*` 제외, `!.env.example` 추적 허용).
- `.env.example`의 설정 키 5개(값은 별도 관리하며 문서·커밋·캡처에 적지 않음):
  - `ON_PORT` (기본값 `5189`, 허용 정수 `1024~65535` — `src/server.mjs:822-823`)
  - `ON_ENGINE_ADAPTER` (미지정 시 `--sdp-host-config`가 있으면 `student/engine-adapter.mjs` — `src/server.mjs:831`)
  - `ON_AI_MODEL` (AI 모델 설정; 원격 앱 정책 허용 목록 확인 필요)
  - `ON_PROJECT_DIRECTORY` (OSV 조회 대상 절대 경로; 미설정 시 `PROJECT_NOT_CONFIGURED`)
  - `ON_APPROVED_PUBLIC_PACKAGES` (공개 조회 승인 패키지 JSON 배열; 파싱 실패 시 `INVALID_PUBLIC_PACKAGE_LIST`)

---

## 3. 실행·종료·재실행 절차

### 3.1 PowerShell 여는 위치
```powershell
Set-Location -LiteralPath "<프로젝트 폴더>"
```

### 3.2 `package.json` 스크립트와 실행 명령

| 명령 | 실제 실행 내용 | 용도 및 이 PC 확인 상태 |
| --- | --- | --- |
| `npm.cmd run check` | `node --check student/extension.mjs` | 학생 확장 구문 검사 (**통과 확인**) |
| `npm.cmd run demo` | `node src/server.mjs --demo` | 예제 자료 화면 확인 (**실제 브라우저 확인 완료**; 실제 연결 아님) |
| `npm.cmd start` | `node src/server.mjs` | 기본 로컬 서버 (`disconnected`, **미실행**) |
| `npm.cmd run package-app` | `node tools/package-app.mjs` | 앱 패키징 (**미실행**) |

- **정상 시작 신호 (`src/server.mjs:840`):**
  - `demo` 모드: `케셰브 예제: http://127.0.0.1:5189`
  - 기본 실행: `케셰브 연결 확인: http://127.0.0.1:5189`
- **브라우저 주소:** `http://127.0.0.1:5189` (허용 `Host`: `127.0.0.1:${port}`, `localhost:${port}` — `src/server.mjs:435`)
- **제공 실행 도구 (`tools\start-alekov.ps1`, 문서 기준 · 이 PC 미실행):**
  `powershell -NoProfile -ExecutionPolicy Bypass -File .\tools\start-alekov.ps1`
  옵션: `-Port` (`5189`), `-Demo`, `-Background`, `-NativeHostConfig`, `-NoNativeHost`, `-SdpHostConfig`, `-WaitSeconds` (`20`). `--demo`와 `--sdp-host-config` 동시 지정 불가(`SDP_HOST_DEMO_CONFLICT`). `--alekov-actions`는 `--alekov-actions-config`·`--native-host-config`·`--sdp-host-config`와 함께 사용해야 하며 `demo`와 병용 불가(`src/server.mjs:808-818`).
- **종료:** 실행 중인 PowerShell 창에서 `Ctrl+C` (브라우저에서 `http://127.0.0.1:5189`가 열리지 않으면 종료 완료). `-Background` 사용 시 안내된 Node PID를 작업 관리자에서 종료(문서 기준, 미실행).
- **재실행:** 같은 폴더에서 `npm.cmd run demo` 또는 `npm.cmd start`를 다시 실행.

---

## 4. 시스템 구성도 (Mermaid 및 글 설명)

### 4.1 Mermaid 구성도

```mermaid
flowchart LR
  subgraph Client["브라우저 (http://127.0.0.1:5189)"]
    UI["제공 화면<br/>public/index.html · app.js<br/>ai-connect.mjs · vulnerabilities-view.mjs<br/>pc-status-view.mjs · student-appearance.mjs"]
    EXT["학생 확장 UI<br/>student/extension.mjs<br/>renderIdentity · renderDecision · renderEvents<br/>renderStatus · renderAiConnection<br/>renderExplanation · renderAction · renderVulnerabilities"]
    UI -->|"상태·데이터 전달"| EXT
  end

  subgraph Local["로컬 앱 서버 (Node.js · 127.0.0.1:5189)"]
    SRV["src/server.mjs<br/>HTTP 라우팅 · 입력 검증 · 정적 파일"]
    ADAPT["student/engine-adapter.mjs<br/>본인 범위 조회·판정 위임 (기본 disconnected)"]
    SDPMOD["src/engine/sdp-host.mjs<br/>sdp-host-config.mjs · trusted-app-assembly.mjs"]
    ACTMOD["src/actions/service.mjs<br/>sdp-action-engine.mjs · store.mjs"]
    AIMOD["src/ai/service.mjs · vault-service.mjs<br/>app-authorization.mjs · connection.mjs<br/>src/connection/manager.mjs · native-context.mjs"]
    VULNMOD["src/vulnerabilities/project-scan.mjs<br/>osv.mjs"]
    PCMOD["src/pc-status.mjs"]

    SRV --> ADAPT
    ADAPT -.->|"SDP 설정 시"| SDPMOD
    SRV --> ACTMOD
    SRV --> AIMOD
    SRV --> VULNMOD
    SRV --> PCMOD
  end

  subgraph External["외부·연동 시스템 (공개 주소만 기재)"]
    SDP["접근 제어·XDR 시스템 (SDP 호스트)<br/>mTLS HTTPS · /alekov/*<br/>(별도 개인 설정 파일 필요)"]
    CLCO["AI 게이트웨이 (CLCO)<br/>https://ai-classroom-gateway-production.up.railway.app<br/>/api/apps/aleph-on/v1 · vendor/clco-http.mjs"]
    ALEPH["ALEPH 포털<br/>https://aleph-omega.vercel.app<br/>계정 승인·과제 제출"]
    OSV["OSV 취약점 API<br/>https://api.osv.dev/v1/querybatch<br/>(ON_PROJECT_DIRECTORY + 승인 목록 필요)"]
  end

  UI -->|"GET /api/me, apps, events, devices, sessions, vulnerabilities, pc/status, diagnostics<br/>POST /api/access, ai/*, actions/*, native-login/*"| SRV
  SDPMOD -.->|"설정 시 mTLS"| SDP
  ACTMOD -.->|"설정 시 확인 후 집행·재조회"| SDP
  AIMOD -->|"권한·승인·점검·설명"| CLCO
  AIMOD -->|"계정 연결·승인 안내"| ALEPH
  VULNMOD -->|"승인된 공개 패키지 정확한 버전"| OSV
```

### 4.2 데이터 흐름 설명 (글 요약)

| 출발지 | 도착지 | 경로·프로토콜 | 전달 내용 및 제약 |
| --- | --- | --- | --- |
| 브라우저 (`public/app.js`, `ai-connect.mjs`, `pc-status-view.mjs`) | 로컬 앱 서버 (`src/server.mjs`) | `http://127.0.0.1:5189/api/*` | 학생 확장 GET 허용 목록: `/api/me`, `/api/apps`, `/api/events`, `/api/devices`, `/api/sessions`, `/api/vulnerabilities`, `/api/pc/status`. 제공 화면 추가 호출: `GET /api/diagnostics`, `POST /api/access`, `/api/ai/check`, `/api/ai/explain`, `/api/actions/prepare`, `/api/actions/{phase}`, `/api/ai/connect/{start,finish,status,cancel}`, `/api/native-login/{start,status,redeem,current,cancel}` (`aiDeadlinePath`에 `/api/learner-support/gpt` 포함). `sec-fetch-site: cross-site` 요청은 `ORIGIN_REJECTED`로 거절 |
| `public/app.js` | `student/extension.mjs` | 브라우저 ES 모듈 `createStudentView()` | 학생 코드는 DOM(`createElement` + `textContent`)만 반환. 직접 `fetch`·`XMLHttpRequest`·`innerHTML`·비밀 입력 칸·실행 버튼 없음 |
| 로컬 앱 서버 | 접근 제어·XDR 시스템 (SDP 호스트) | mTLS HTTPS (`/alekov/*`, `/alekov/actions/*`, 선택적 `/alekov/receipts/own/{begin,finish}`) | `--sdp-host-config` 지정 시에만 연결. 토큰·인증서·개인키는 저장소 밖 별도 파일에 두며 브라우저나 `student/engine-adapter.mjs`로 전달하지 않음 |
| 로컬 앱 서버 | AI 게이트웨이 (CLCO) | HTTPS (`https://ai-classroom-gateway-production.up.railway.app`) | `/api/apps/aleph-on/v1`, `/api/apps/aleph-on/connect/`, `/api/apps/aleph-on/native-login/`, `/api/apps/aleph-on/native-receipt/`, `/learner-support` (`vendor/clco-http.mjs`). 자격은 로컬 보관소 경계(`src/ai/credential-vault.mjs`) 내부에서만 다룸 |
| 로컬 앱 서버 | ALEPH 포털 | HTTPS (`https://aleph-omega.vercel.app`) | 계정 연결·승인 안내 및 과제 제출 포털 |
| 로컬 앱 서버 | OSV 취약점 API | HTTPS (`https://api.osv.dev/v1/querybatch`) | `ON_PROJECT_DIRECTORY`가 절대 경로이고 `ON_APPROVED_PUBLIC_PACKAGES`에 승인된 공개 패키지가 있을 때만 정확한 설치 버전으로 조회 |
| 로컬 앱 서버 | 로컬 OS·디스크 | `src/pc-status.mjs` (`GET /api/pc/status`) | 내 PC 상태 실측 (읽기 전용) |

---

## 5. 구현 함수·제공 코드 경계표

### 5.1 학생 작성 영역 vs 제공 코드 영역

| 구분 | 파일 | 핵심 함수·역할 | 수정 가능 여부 |
| --- | --- | --- | --- |
| 학생 작성 (UI) | `student/extension.mjs` | `createStudentView()` 반환 렌더 함수 8개: `renderIdentity` (`#student-identity`), `renderDecision` (`#student-decision`), `renderEvents` (`#student-events`), `renderStatus` (`#student-status`), `renderAiConnection` (`#student-ai-connection`), `renderExplanation` (`#student-explanation`), `renderAction` (`#student-action`), `renderVulnerabilities` (`#student-vulnerabilities`) | 학생 구현 영역 |
| 학생 어댑터 | `student/engine-adapter.mjs` | `createEngine(host)` (`evidenceMode: 'connected'`, 본인 범위 조회·판정 위임), 기본 export `{ evidenceMode: 'disconnected' }` | 학생 구현 영역 (제공 계약 준수) |
| 학생 문서 | `docs/STUDENT_RUNBOOK.md`, `README.md` 하단 학생 요약 섹션 | 실행 절차, 구성도, 경계표, 오류 대응, 미확인 항목 | 학생 작성 영역 |
| 제공 프런트엔드 | `public/index.html`, `public/app.js`, `public/ai-connect.mjs`, `public/vulnerabilities-view.mjs`, `public/pc-status-view.mjs`, `public/student-appearance.mjs`, `public/style.css` | 탭 전환, API 요청·취소·세대(`generation`) 관리, 사람 확인 버튼, 도움정보 복사, 보안 경계 | 수정 금지 |
| 제공 서버·모듈 | `src/server.mjs`, `src/engine.mjs`, `src/pc-status.mjs`, `src/actions/*`, `src/ai/*`, `src/connection/*`, `src/engine/*`, `src/learner-support/*`, `src/vulnerabilities/*`, `vendor/clco-http.mjs` | HTTP 서버, SDP/native/vault/AI/조치/OSV 연동, 타임아웃(`requestTimeout: 15000`, `headersTimeout: 10000`) | 수정 금지 |
| 제공 도구·문서 | `tools/*`, 기존 `docs/*` 15개, `.on-starter-manifest.json`, `examples/pc-saas/*` | 실행 스크립트, 자격 준비 도우미, 패키징·내보내기 도구, 과제 안내 문서 | 수정 금지 |

### 5.2 제공 화면의 실제 탭·버튼 이름 (`public/index.html` 원문 기준)

| 화면 영역 | 정확한 버튼 이름 |
| --- | --- |
| 상단 공통 / 탭 | `다시 불러오기`, `보호 현황`, `업무 앱`, `보안 기록` |
| 보호 현황 · 도움정보 | `도움정보 불러오기`, `확인했으며 복사합니다` |
| 보호 현황 · 계정 연결 확인 | `계정 연결 시작`, `로그인 확인 완료`, `현재 로그인 확인`, `계정 연결 취소` |
| 보호 현황 · AI 연결 승인 | `AI 연결 시작`, `승인했으며 연결 확인`, `상태 다시 확인`, `연결 취소`, `현재 API 연결 점검`(기본 `hidden`), `연결 도움정보 보기`, `확인했으며 복사합니다` |
| 보호 현황 · AI 연결 점검 | `AI 연결 점검`, `AI 연결 점검 취소` |
| 보호 현황 · 설치 패키지와 취약점 정보 | `설치 패키지 조회`, `패키지 조회 취소` |
| 보안 기록 · 학생 AI 사건 설명 | `AI 설명 취소` |
| 보안 기록 · 조치 준비와 원천 결과 | `대상과 조치를 확인했으며 집행합니다`, `원천 결과만 재조회`, `조치 화면 취소` |

---

## 6. 확인한 기능과 미확인 항목

| 기능 / 항목 | 확인 수준 | 실제 확인 내용 또는 미확인 사유 |
| --- | --- | --- |
| `student/extension.mjs` 구문 검사 | 구문 검사 통과 | `npm.cmd run check` (`node --check student/extension.mjs`) 통과 (19·20단계 출력 기준) |
| 13~18단계 함수 구현·저장점 커밋 | 코드 존재·Git 기록 확인 | `student/extension.mjs`에 6개 함수 존재 (`40c0664`, `eeba489`, `66844cc`, `ffe42d7`). 개별 실시간 화면 검증 기록은 이 문서에서 별도 **미확인** |
| 19단계 `renderAction` 모의 점검 | 모의 데이터 점검 통과 | 임시 Node 스크립트 `MOCK_19_PASS` (11개 상태, `effectApplied !== true` 시 `unknown` 강등, 식별자 불일치 거부, `replayed: true`, 초기화, 버튼/`fetch`/`innerHTML` 미사용 확인; 스크립트 미포함) |
| 19단계 `renderAction` 실제 화면 | 실제 화면 확인 (`demo`) | `아직 미실행(idle)`, `조치 화면 취소` 비되돌림 안내, 조치 준비 버튼 미표시·버튼 3개 비활성, 선택 해제·다시 불러오기 뒤 `renderExplanation` 오류 제거 및 이전 값 미잔존 확인 |
| 20단계 `renderVulnerabilities` 모의 점검 | 모의 데이터 점검 통과 | 임시 Node 스크립트 `MOCK_20_PASS` (`idle`/`loading`/`error` 이전 표 제거, 5가지 `data.status`, 정확한 버전 속성 및 `^1.2.0` 범위 차단, `partial`/`unverifiable` 기존 취약점 ID 유지, 비밀값 마스킹; 스크립트 미포함) |
| 20단계 `renderVulnerabilities` 실제 화면 | 실제 화면 확인 (`demo`, 부분) | 제공 영역 `PROJECT_NOT_CONFIGURED`와 학생 영역 `조회 준비 미완료·프로젝트 설정 없음(not_configured)`·`checkedAt` 동기화·재조회 시각 갱신(`02:54:17.537Z` -> `02:56:37.703Z`)·빈 목록 시 `‘취약점 없음’이 아닙니다` 확인 |
| `renderAiConnection` · `renderExplanation` 권한 대기 | 실제 화면 확인 (`demo`) | `ON_AI_PROVISIONING_PENDING` 표시, `event-01` 기록 유지, `학생 잘못이 아닙니다.` 안내 확인 |
| `tools\start-alekov.ps1` 실행 | **미실행 (미확인)** | 이 PC에서 미실행. 실측 Node.js(`v26.15.0`)와 검수 기준(`24.19.0`) 간 버전 검사 동작 미확인 |
| `npm.cmd start` / `npm.cmd run package-app` | **미실행 (미확인)** | 기본 `disconnected` 실행 및 패키징 명령 미실행 |
| 실제 AI 앱 승인·점검·사건 설명 응답 | **미확인 (외부 준비 대기)** | `ON_AI_PROVISIONING_PENDING` 상태이므로 유료 AI 호출을 반복하지 않음 |
| 실제 SDP 연결·업무 앱 판정·조치 집행·`effectApplied: true` | **미확인 (`UNV`)** | 개인 `--sdp-host-config`·`--alekov-actions` 연동 미구성 |
| 실제 `package-lock.json` 패키지 행 대조 및 `complete`/`partial`/`not_checked`/`unverifiable` 화면 | **미확인** | `PROJECT_NOT_CONFIGURED`로 패키지 행 없음. 의존성 하향·설정 임의 변경 금지 |
| 서로 다른 두 보안 기록 간 실제 화면 전환 | **미확인** | `demo` 데이터가 `event-01` 1건뿐임 |
| OSV 조회 중 취소·늦은 응답 차단·오류 뒤 재요청 네트워크 탭 | **미확인** | 코드 구조(`vulnerabilitiesGeneration`, `vulnerabilitiesController.abort()`)만 확인 |
| 새 PowerShell 창 재현(21단계 확인 1) | 콘솔 출력 확인 완료 (`demo`) | `npm.cmd run check` 오류 없음, `npm.cmd run demo` 시작 신호(`케셰브 예제: http://127.0.0.1:5189`), `Ctrl+C`/`y` 종료, 재실행, 재종료 확인(브라우저 화면 확인은 직전 사용자 확인, 신규 캡처 미첨부; `tools\start-alekov.ps1` 미실행) |
| 문서-실제 프로젝트 대조(21단계 확인 2) | 대조 완료 (누락·불일치 0건) | 주요 경로 44건, `.env`/`package-lock.json` 미존재, `docs` 16개, `package.json` 스크립트 4건, `.env.example` 키 5건, 학생 슬롯·렌더 함수 각 8개, `public/index.html` 고유 버튼 24건, `README.md` 링크, `src/server.mjs` 오류 코드 7건 모두 일치 확인 |

---

## 7. 오류 코드별 확인 순서와 복구 안내

### 7.1 공통 원칙
1. 자동 재요청을 반복하지 않고, **키·토큰·비밀번호·인증서·개인 설정 파일 원문**을 채팅·커밋·문서에 붙이지 않습니다.
2. 보호 현황 **도움정보** 카드의 `도움정보 불러오기` -> 내용 확인 -> `확인했으며 복사합니다` 순서로 안전한 진단 정보를 복사합니다. AI 연결 문제는 `연결 도움정보 보기`를 같은 방식으로 사용합니다.
3. 상세 해결표는 제공 문서 `docs/CONNECTION_TROUBLESHOOT.md` 5장을 따릅니다.

### 7.2 주요 오류 코드 표 (실제 코드 확인 기준)

| 영역 | 오류 코드 | 코드상 의미 | 확인·복구 순서 |
| --- | --- | --- | --- |
| 서버 시작 (`src/server.mjs:805-833`) | `INVALID_PORT` | `ON_PORT`가 `1024~65535` 정수가 아님 | 포트 번호를 `1024~65535` 정수로 지정(기본 `5189`) |
| 서버 시작 | `UNKNOWN_ARGUMENT` / `SDP_HOST_DEMO_CONFLICT` / `ACTION_STARTUP_INCOMPLETE` / `ACTION_STARTUP_CONFLICT` | 미지원 인자 또는 `--demo`·조치 옵션 조합 충돌 | `--demo`와 `--sdp-host-config` 분리, `--alekov-actions`와 `--alekov-actions-config` 동시 지정 확인 |
| 서버 시작 | `INVALID_PUBLIC_PACKAGE_LIST` | `ON_APPROVED_PUBLIC_PACKAGES`가 JSON 배열이 아님 | 운영자 설정 JSON 배열 형식 확인(학생 임의 변경 금지) |
| 실행 도구 안내 (`docs/STUDENT_LAUNCH_GUIDE.md`) | 포트 `5189` 사용 중 / Node 버전 불일치 / 폴더·링크 오류 | 포트 충돌 또는 Node 버전·폴더 조건 불일치 | 기존 프로그램을 끄지 말고 `-Port 5190` 사용, Node.js `24.19.0`(안내 범위 `22~24`) 확인, `on-client` 실제 폴더에서 실행 |
| AI 연결·설명 (`public/app.js:164-186`) | `ON_AI_PROVISIONING_PENDING` | 학생 앱 이용 권한 발급·연결 준비 중 | 학생 오류 아님. 반복 요청하지 말고 담당자에게 계정 연결·권한 반영 상태 확인 |
| AI 연결·설명 | `MODEL_NOT_CONFIGURED` / `ON_AI_MODEL_LIST_EMPTY` | 허용 AI 모델 미설정 또는 사용 가능한 모델 없음 | 담당자·서버 모델 허용 설정 확인 |
| AI 연결·설명 | `WB_CLCO_AUTH_REQUIRED` / `WB_CLCO_ACCESS_BLOCKED` / `ON_AI_AUTHORIZATION_CHANGED` | 앱 전용 인증 필요, 이용 제한, 점검 중 권한 변경 | Workbench 열쇠 복사 금지. 담당자에게 현재 권한 확인 |
| AI 연결·설명 | `WB_CLCO_COHORT_BUDGET_EXHAUSTED` / `WB_CLCO_RATE_LIMITED` / `WB_CLCO_LIMIT_REACHED` / `WB_CLCO_SESSION_CLOSED` | 반 사용량 소진, 일시 제한, 한도 도달, 이용 시간 외 | 담당자 안내·이용 시간 확인 후 직접 재요청 |
| AI 연결·설명 | `WB_CLCO_TIMEOUT` / `REQUEST_TIMEOUT` / `ENGINE_TIMEOUT` / `TIMEOUT` | 응답 시간 초과 | 기존 기록 유지 확인 후 필요할 때만 직접 재요청 |
| AI 연결·설명 | `WB_CLCO_CANCELLED` / `CANCELLED` / `REQUEST_CANCELLED` | 사용자 요청 취소 | 이전 응답은 현재 결과 아님 |
| AI 연결·설명 | `SUBJECT_SCOPE_UNVERIFIED` / `ON_AI_INVALID_INPUT` / `ON_AI_INVALID_OUTPUT` / `AI_REQUEST_UNVERIFIED` | 계정-사건-프로젝트 연결, 근거·규칙, 응답 형식 확인 불가 | 기존 기록·근거 확인 후 `도움정보 불러오기` 결과로 담당자 확인 |
| 보안 조치 (`public/app.js:1180-1193`) | `ACTION_UNSUPPORTED` / `ACTION_DENIED` | 현재 원천 미지원 또는 정책 거절 | 연동 권한·정책 확인, 강제 실행 금지 |
| 보안 조치 | `ACTION_CONFIRMATION_EXPIRED` / `ACTION_CONFIRMATION_INVALID` / `ACTION_SCOPE_CHANGED` / `ACTION_SNAPSHOT_CHANGED` | 확인 기한 만료, 확인 정보 무효, 사용자·사건 변경 | 현재 사건에서 다시 준비하고 대상·기한 재확인 |
| 보안 조치 | `ACTION_TIMEOUT` / `ACTION_STORE_FAILED` / `ACTION_RESULT_UNVERIFIED` | 결과 불명(`unknown`) 또는 기록 확인 불가 | 성공·효과 없음으로 단정하지 말고 `원천 결과만 재조회`로 결과만 직접 조회 |
| OSV 취약점 조회 (`src/vulnerabilities/project-scan.mjs`, `public/vulnerabilities-view.mjs`) | `PROJECT_NOT_CONFIGURED` (`not_configured`) | `ON_PROJECT_DIRECTORY` 미설정 | **취약점 없음 아님.** 운영자가 프로젝트 경로·허용 목록 준비 시까지 정상 대기 |
| OSV 취약점 조회 | `LOCKFILE_UNVERIFIABLE` (`unverifiable`) | `package-lock.json`·설치 메타데이터 확인 불가 | **취약점 없음 아님.** 대상 프로젝트의 lockfile과 설치 메타데이터 확인 |

---

## 8. 지원 범위·제약 및 보안 주의사항

- **OSV 한계:** OSV는 알려진 취약점 데이터베이스입니다. `none_found`는 조회 범위 기준이며 패키지·앱 전체의 안전을 보장하지 않습니다. 미조회·실패(`not_configured`, `not_checked`, `unverifiable`, `error`)는 `취약점 없음`이 아닙니다.
- **실행 환경 구분:** `npm.cmd run demo`는 예제 자료 확인용이며 실제 SDP·AI·OSV 연결 성취를 뜻하지 않습니다.
- **비밀값 보호:** 키·토큰·비밀번호·개인 설정 파일(`.env`, `native.json`, `sdp-host.json`, 인증서·개인키)은 저장소·문서 밖에 보관하고 커밋·캡처·채팅에 포함하지 않습니다.
- **판정 범위:** 21단계 공식 판정은 서버 AI가 제출된 커밋의 README·학생 문서·글로 쓴 구성도·코드·설정 견본의 일치 여부를 읽고 판정합니다. 서버가 문서 명령을 직접 실행하지는 않습니다.
- **21단계 제출 방식:** 워크벤치 `포털 제출 준비`(13~20단계용) 대신 과제 화면에 저장소 주소와 40자리 커밋을 직접 입력합니다. 비공개 저장소는 과제 화면의 「비공개 저장소 원문 준비 방법」 안내에 따라 프로젝트 밖 폴더에서 `student-source-cli.mjs`로 JSON 원문 묶음을 생성해 제출합니다.

> **22단계 릴리스·재현 기록 및 데이터 보존 계획:** [학생 릴리스 및 재현 기록 (`docs/STUDENT_RELEASE_RECORD.md`)](STUDENT_RELEASE_RECORD.md) — 버전 상태(`0.2.21` 검증 중인 버전), 별도 빈 폴더 재현 결과, 13~21단계 누적 표, 데이터 보존·백업·복원 절차와 제한을 함께 확인하세요.
