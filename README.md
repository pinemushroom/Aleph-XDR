# 내 보안 Agent 시작 틀 0.2.21

이 보안 Agent는 회사 직원이 자기 로그인 상태, 업무 앱 접속 결과, 최근 접속 기록과 보안 경보를 보는 보안 앱입니다. 13단계부터 22단계까지 이 프로젝트 하나로 화면을 채워 가며 완성합니다. 처음이라면 docs/GETTING_STARTED_STUDENT.md부터 읽습니다. 무엇을 왜 만드는지와 단계별 순서가 그 문서에 있습니다.

이 시작 틀을 받은 것만으로 단계를 통과하지 않습니다. 단계마다 docs/STUDENT_PROMPTS.md의 안내를 수업용 AI에 붙여 넣어 student/extension.mjs를 고치고, 화면에서 확인하고, 커밋한 뒤 ALEPH에 제출합니다. 제출하면 서버가 그 커밋의 코드를 받아 AI가 단계 과제 기준으로 읽고 판정합니다. 코드를 실행해서 판정하지 않습니다.

## 켜기

검수 환경은 Node.js 24.19.0이며 외부 npm 의존성이 없습니다. 이 폴더의 PowerShell에서 아래를 실행하고 PC 브라우저로 http://127.0.0.1:5189 를 엽니다. 자세한 켜기·끄기·다시 켜기는 docs/STUDENT_LAUNCH_GUIDE.md에 있습니다.

    powershell -NoProfile -ExecutionPolicy Bypass -File .\tools\start-alekov.ps1

npm start도 같은 서버를 켭니다. 기본 실행은 실제 회사 시스템(기존 엔진)에 연결되지 않은 상태입니다. npm run demo는 예제 자료로 화면을 보여 줄 뿐이며 실제 연결이나 성취가 아닙니다. npm run check는 student/extension.mjs의 문법만 확인합니다.

## 지킬 것

- 기존 1~3차 프로젝트와 학생 파일은 지우거나 덮어쓰지 않습니다. 새 폴더에서 시작하거나, 이미 하던 프로젝트를 이어 씁니다.
- AI 열쇠·비밀번호·토큰을 코드, 커밋, 캡처, 도움정보에 넣지 않습니다. 주소나 열쇠를 직접 입력하는 칸도 만들지 않습니다.
- .env.example에는 비밀 없는 설정만 있습니다.

## 더 읽을 곳

- 단계별 안내와 AI에 붙여 넣을 문장: docs/STUDENT_PROMPTS.md
- 단계별 확인 항목: docs/CURRICULUM.json, docs/IMPLEMENTATION_CONTRACT.md
- 오류 코드별 해결: docs/CONNECTION_TROUBLESHOOT.md
- 시작 틀 업데이트(내 파일 보존): docs/STARTER_UPDATE.md
- 실제 회사 시스템(SDP)·앱 안 AI 연결은 담당자가 따로 안내할 때만 씁니다: docs/SDP_HOST_CONNECTION.md, docs/AI_SETUP_GUIDE.md. 이 연결은 앱을 처음 켜고 13~16단계 화면을 만들거나 공식 AI 코드 판정을 받기 위한 전제 조건은 아닙니다. 다만 17단계 이후의 실제 연결과 새 환경 재현은 해당 단계의 기준에 따라 따로 확인합니다.

## 학생 작성 요약 (나몰빼미 · 13~21단계)

- **목적:** 보안 Agent **‘나몰빼미’**(제공 서버·문서 기본 표시명: `케셰브`)는 직원이 자신의 로그인·기기·세션 상태, 업무 앱 접근 판정, 접속·XDR 기록, AI 연결/사건 설명, 보안 조치 상태, 설치 패키지의 OSV 알려진 취약점 조회 결과를 한 화면에서 확인하는 로컬 보안 앱입니다.
- **기준 저장소 / 버전:** `https://github.com/pinemushroom/Aleph-XDR.git` (포털 제출용: `https://github.com/pinemushroom/Aleph-XDR`) / `0.2.21` (**검증 중인 버전**, 재현 기준 커밋 `5d706712fd00a04d678d11d004d6d688bd1bc040`, 작업 경로 `<프로젝트 폴더>`)
- **기능 및 제공·학생 경계:**
  - **학생 작성(`student/`):** `student/extension.mjs`의 `createStudentView()` 렌더 함수 8개(`renderIdentity`, `renderDecision`, `renderEvents`, `renderStatus`, `renderAiConnection`, `renderExplanation`, `renderAction`, `renderVulnerabilities`)와 `student/engine-adapter.mjs`(`createEngine(host)` 및 기본 `disconnected` export). DOM은 `createElement`와 `textContent`로만 작성하며 직접 `fetch`·`XMLHttpRequest`·`innerHTML`·비밀 입력 칸을 쓰지 않습니다.
  - **제공 영역(수정 금지):** `src/server.mjs` 로컬 HTTP 서버 및 연동 모듈(`src/actions/`, `src/ai/`, `src/connection/`, `src/engine/`, `src/learner-support/`, `src/vulnerabilities/`, `vendor/clco-http.mjs`), `public/` 화면·요청/취소/세대 관리, `tools/` 실행·패키징 도구, 기존 `docs/` 문서 15개.
- **구성:** 브라우저(`http://127.0.0.1:5189`) -> 로컬 앱 서버(`src/server.mjs`) -> 어댑터·SDP 호스트(설정 시 mTLS), AI 게이트웨이(CLCO `https://ai-classroom-gateway-production.up.railway.app`), ALEPH 포털(`https://aleph-omega.vercel.app`), OSV API(`https://api.osv.dev/v1/querybatch`). 상세 Mermaid 구성도와 데이터 흐름표는 `docs/STUDENT_RUNBOOK.md` 4장에 있습니다.
- **지원 환경과 버전:**
  - 프로젝트·문서 검수 기준: Windows PowerShell, Node.js `24.19.0`(`package.json` `engines.node`, `docs/STUDENT_LAUNCH_GUIDE.md` 안내 범위 `22~24`), 외부 npm 의존성 없음(루트 `package-lock.json` 없음).
  - 이 PC 실측값: OS `Microsoft Windows NT 10.0.26300.0`, PowerShell `5.1.26100.10248`, Node.js `v26.15.0`, npm `11.21.3`, Git `git version 2.56.1.windows.2`. (Node.js 실측 버전이 검수 기준과 다르므로 `tools\start-alekov.ps1` 버전 검사 동작은 **미확인**.)
- **실행·점검 및 환경 설정:**
  - `npm.cmd run check`: `node --check student/extension.mjs` (구문 검사 **통과**)
  - `npm.cmd run demo`: `node src/server.mjs --demo` (예제 자료 화면 확인 **완료**, 시작 신호 `케셰브 예제: http://127.0.0.1:5189`, 실제 연결 성취 아님)
  - `npm.cmd start`: `node src/server.mjs` (기본 `disconnected` 실행, **미실행**)
  - `.env` 파일은 없으며 비밀 없는 설정 키 견본(`.env.example`: `ON_PORT`, `ON_ENGINE_ADAPTER`, `ON_AI_MODEL`, `ON_PROJECT_DIRECTORY`, `ON_APPROVED_PUBLIC_PACKAGES`)만 유지합니다. 비밀값·개인 설정 파일은 저장소·문서 밖에 둡니다.
- **장애 안내 및 지원 범위·미확인 항목:**
  - 오류별 확인·복구 순서(`ON_AI_PROVISIONING_PENDING`, `PROJECT_NOT_CONFIGURED`, `LOCKFILE_UNVERIFIABLE`, `INVALID_PORT`, `ACTION_*` 등)와 실제 버튼 목록은 `docs/STUDENT_RUNBOOK.md` 5·7장 및 `docs/CONNECTION_TROUBLESHOOT.md`를 따릅니다.
  - OSV는 알려진 취약점 데이터베이스이며 `none_found`만으로 패키지나 앱 전체 안전을 보장할 수 없습니다. 미조회·실패(`not_configured`, `not_checked`, `unverifiable`, `error`)는 `취약점 없음`이 아닙니다.
  - **미확인 항목:** `tools\start-alekov.ps1` 실행 및 Node `v26.15.0` 동작, `npm.cmd start` / `npm.cmd run package-app`, 실제 AI 승인·설명 응답(`ON_AI_PROVISIONING_PENDING`), 실제 SDP 연결·조치 집행(`effectApplied: true`), 실제 `package-lock.json` 패키지 행 대조(`PROJECT_NOT_CONFIGURED`), 서로 다른 두 기록 간 전환, OSV 조회 중 취소·네트워크 탭 재조회 확인.
- **상세 문서:** [학생용 실행 설명서와 시스템 구성도 (`docs/STUDENT_RUNBOOK.md`)](docs/STUDENT_RUNBOOK.md) · [학생 릴리스 및 재현 기록·데이터 보존 계획 (`docs/STUDENT_RELEASE_RECORD.md`)](docs/STUDENT_RELEASE_RECORD.md)