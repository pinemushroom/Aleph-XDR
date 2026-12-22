# 학생 릴리스 및 재현 기록 (나몰빼미 · 22단계)

> 이 문서는 22단계 최종 제출본의 버전 상태, 별도 빈 폴더 재현 결과, 13~21단계 누적 기록, 데이터 보존·백업·복원 계획을 정리한 **학생 작성 문서**입니다.  
> **표기 원칙:** `시연(demo)` / `학생 진술` / `원문 확인` / `실제 실행 검증`을 구분합니다. **22단계 통과는 서버 AI의 원문 검토 기준 수료이며, 실제 운영 인증이나 `v1.0` 자동 인증이 아닙니다.**

## 1. 기준 저장소 · 버전 · 지원 범위

- **보안 Agent 표시명:** `나몰빼미` (제공 서버·문서 기본 표시명: `케셰브`)
- **원격 저장소 URL:** `https://github.com/pinemushroom/Aleph-XDR.git` (포털 제출 입력 시 끝 `.git` 제외: `https://github.com/pinemushroom/Aleph-XDR`)
- **브랜치:** `main`
- **버전 상태:** `0.2.21` — **검증 중인 버전** (`package.json` `version: "0.2.21"`, `private: true`, 외부 npm 의존성 없음)
  - `docs/FINAL_PRODUCT_GUIDE.md` 기준에 따라 19단계 실제 실행 연결(실집행)과 22단계 누적 재현·공식 접수 연결까지 완료·수용된 경우에만 `v1.0`으로 표시합니다.
  - 현재 미완료·미확인 항목이 남아 있으므로 `v1.0`이나 운영 인증으로 표시하지 않습니다.
- **기준 코드·문서 재현 대상 커밋:** `5d706712fd00a04d678d11d004d6d688bd1bc040` (`2026-12-22 14:08:52 +0900`, `21단계 저장점: 실행 설명서·구성도 및 README 요약 추가`)
- **최종 제출 커밋:** 이 문서(`docs/STUDENT_RELEASE_RECORD.md`)와 `README.md`·`docs/STUDENT_RUNBOOK.md` 보완분을 담은 **새 커밋**입니다. 서로 다른 커밋의 통과 결과를 합쳐 최종 버전 전체 성공으로 표시하지 않습니다.

## 2. 별도 빈 폴더 재현 기록 (기준 커밋 `5d706712...`)

| 항목 | 기록 내용 | 구분 |
| --- | --- | --- |
| **재현 대상 커밋 / 버전** | `5d706712fd00a04d678d11d004d6d688bd1bc040` / `0.2.21` (`main` 브랜치) | 원문 확인 |
| **원래 폴더 보존** | 기존 작업 폴더는 수정하지 않음 (`HEAD` 동일, `status` 비어 있음, 커밋 수 `10`, `docs/` 파일 `16`개, `.env` 없음) | 학생 진술 · 명령 출력 |
| **새 복제 폴더** | 원래 폴더 밖의 별도 빈 폴더로 `git clone --branch main` 수행 (`.env`, `package-lock.json`, `node_modules` 모두 미존재 확인) | 학생 진술 · 명령 출력 |
| **환경 버전** | OS `Microsoft Windows NT 10.0.26300.0`, PowerShell `5.1.26100.10248`, Node.js `v26.15.0`(프로젝트 기준 `24.19.0`, 안내 범위 `22~24`), npm `11.21.3`, Git `git version 2.56.1.windows.2` | 명령 출력 |
| **의존성 설치** | 생략 (`package.json`에 `dependencies`/`devDependencies` 없음, 루트 `package-lock.json` 없음) | 원문 확인 |
| **재현 시각** | 시작 `2026-12-22 14:27:07 +09:00` → 종료 `2026-12-22 14:29:39 +09:00` | 명령 출력 |
| **수행 절차** | `npm.cmd run check` → `npm.cmd run demo` → `Ctrl+C`/`y` 종료 → `npm.cmd run demo` 재실행 → `Ctrl+C`/`y` 종료 | 시연(`demo`) · 명령 출력 |
| **관찰 결과** | `docs/STUDENT_RUNBOOK.md` 존재 확인, `.env` 미존재 확인, `check` 오류 없음, `demo` 시작 신호(`케셰브 예제: http://127.0.0.1:5189`) 2회 확인 및 정상 종료 | 시연(`demo`) · 명령 출력 |
| **미확인 사항** | 이번 복제 폴더 재현 중 **브라우저 화면 표시 및 종료 후 새로고침(연결 불가)** 결과(별도 미확인), `tools/start-alekov.ps1` 실행 및 Node `v26.15.0` 버전 검사 동작, `npm.cmd start` / `npm.cmd run package-app` | **미확인** |

## 3. 13~21단계 누적 기록

*포털 공식 통과 시각과 세부 판정 문구는 21단계(`통과`, 사용자 보고) 외 기록을 확보하지 못해 `미확인`으로 남깁니다. Git 커밋 시각과 포털 통과 시각을 혼동하지 않도록 분리 표기합니다.*

| 단계 | 커밋 해시 / 커밋 시각 | 기능 요약 | 결과 · 구분 | 근거 / 미확인 원인 |
| --- | --- | --- | --- | --- |
| **13단계** | `a61158a47e48b0b3fa5df501596f7d3fed46e64b` / `2026-12-21 22:15:42 +0900` | `13단계 저장점` (학생 화면 기본 구성) | 커밋 보존 / 포털 통과 시각 **미확인** | Git 로그 확인; 세부 통과 기록 미확보 |
| **14단계** | `600a0a6af7cc95f174e36b8be552a41d39f5b6cc` / `2026-12-21 22:30:43 +0900` | `14단계 저장점` | 커밋 보존 / 포털 통과 시각 **미확인** | Git 로그 확인; 세부 통과 기록 미확보 |
| **15단계** | `23e8c4a1650fccd6eef28c30d5d00b7ea9aa6a0d` / `2026-12-21 22:51:30 +0900` | `15단계 저장점` | 커밋 보존 / 포털 통과 시각 **미확인** | Git 로그 확인; 세부 통과 기록 미확보 |
| **16단계** | `c75d8dd4b85e1e691a67b10790eb320caa0a22ce` / `2026-12-21 23:00:14 +0900` | `16단계 저장점` | 커밋 보존 / 포털 통과 시각 **미확인** | Git 로그 확인; 세부 통과 기록 미확보 |
| **17단계** | `ffe42d78c23c2428fdf6f623709edbfd327cf966` / `2026-12-21 23:03:22 +0900` | `17단계 저장점` | 커밋 보존 / 포털 통과 시각 **미확인** | Git 로그 확인; 세부 통과 기록 미확보 |
| **18단계** | `66844cc3278931da2064fb77f77ac09b80355d88` / `2026-12-21 23:12:53 +0900`<br>`eeba4899caa3954a5592d3a96fb396e51fac0e2b` / `2026-12-22 09:33:03 +0900` | `18단계 저장점` 및 `근거 0건 거부 및 성공 속성 명시` | 커밋 보존 / 포털 통과 시각 **미확인** | Git 로그 확인; 실제 AI 설명 응답(`ON_AI_PROVISIONING_PENDING`) 미확인 |
| **19단계** | `3163d1b1c58844a56b5b66ca074e5050c1bea2bc` / `2026-12-22 10:33:31 +0900` | `19단계 저장점` (보안 조치 상태 표시) | 커밋 보존 / **실집행 미준비** | 현재 지원 범위상 보안 조치 실제 집행 연결 미준비 |
| **20단계** | `40c066443aea5124ffcd39157d40e9c6e952ea09` / `2026-12-22 11:58:46 +0900` | `20단계 저장점` (취약점 OSV 조회 연동) | 커밋 보존 / 실프로젝트 조회 **미확인** | `PROJECT_NOT_CONFIGURED`, `package-lock.json` 미설정 |
| **21단계** | `5d706712fd00a04d678d11d004d6d688bd1bc040` / `2026-12-22 14:08:52 +0900` | 실행 설명서(`docs/STUDENT_RUNBOOK.md`)·구성도 및 `README.md` 요약 추가 | **통과** (학생 진술, 통과 시각 **미확인**) | `origin/main` push 후 재제출 통과 보고; 브라우저 캡처 미첨부 |

## 4. 데이터 보존 · 백업 · 복원 계획과 제한

### 4.1 저장 대상과 위치 (원문 확인 기준)
- **학생 코드 및 문서:** Git 저장소(`student/`, `README.md`, `docs/STUDENT_RUNBOOK.md`, `docs/STUDENT_RELEASE_RECORD.md`)에 버전 관리합니다.
- **로컬 런타임 설정·비밀값:** `.env`, 인증서, `native-host`·`sdp-host` 설정 파일은 **프로젝트 폴더·Git·제출물 밖**에 둡니다(`.gitignore`로 `.env`, `.env.*`, `*.log` 제외; `.env.example`만 추적).
- **보안 조치 이력(설정 시):** `src/actions/store.mjs`는 외부에서 명시된 기존 SQLite DB(`node:sqlite` `DatabaseSync`)에 `alekov_action_intents`, `alekov_action_state`, `alekov_action_audit` 테이블을 추가합니다. 불변·버전 단조 증가 트리거가 걸려 있으며, **비밀 평문은 저장하지 않습니다**.
- **AI 자격 보관(설정 시):** `src/ai/credential-vault.mjs`가 `tools/app-credentials.ps1`을 통해 Windows `ProtectedData`(`DataProtectionScope::CurrentUser`)로 암호화해 저장합니다.
- **임시 실행 문맥:** `src/connection/native-context.mjs`는 인메모리 `WeakMap`만 사용하므로 프로세스 종료 시 사라집니다.

### 4.2 백업 절차
1. **코드·문서 백업:** 작업 전·제공 틀 업데이트 전에 반드시 `git status`를 확인하고 커밋한 뒤 원격(`origin/main`)에 push합니다.
2. **수료·이관 패키지 생성 시:** `tools/export-student-package.mjs`는 `.git`, `node_modules`, `.local`, `receipts`, `vault`, `registry`, `sessions`, `tokens`, `logs`, `*.db`, `*.sqlite`, `*.dpapi` 및 자격/설정 파일을 자동으로 제외합니다.
3. **자격·SQLite DB 백업(운영 환경):** 자격 보관소는 교체 시 `.alekov-<GUID>.bak` 백업을 생성하며 검증 실패·모호성 발생 시 자동 삭제하지 않고 보존합니다. SQLite DB와 외부 설정 파일 백업은 담당자·운영자가 프로젝트 밖 안전한 저장소에 수행합니다.

### 4.3 복원 및 롤백 절차
- **코드·제공 파일 롤백:** `docs/STARTER_UPDATE.md` 원칙에 따라 학생 원본과 `preserved` 파일은 그대로 두고, `git` 저장점과 `diff`로 이번 업데이트의 제공 파일만 검토한 뒤 필요한 제공 파일만 되돌립니다.
- **재현·이전 환경 복원:** 새 빈 폴더에 원하는 커밋을 `git clone`하고, `.env.example`을 참고해 필요한 비밀 없는 설정만 다시 구성합니다. 기존 폴더의 인증·설정 파일을 무작정 복사하지 않습니다.
- **제한 사항:** Windows DPAPI(`CurrentUser`)로 암호화된 자격 정보는 다른 사용자 계정이나 다른 PC로 파일만 복사해 복원할 수 없습니다. SQLite DB가 설정되지 않은 기본 `demo` 상태에서는 별도 조치 이력이 파일로 남지 않습니다.

### 4.4 SQLite 조치 이력 DB 복원 및 확인 절차
- **복원 담당자:** 담당자·운영자(학생이 직접 운영 DB를 덮어쓰거나 스키마·트리거를 임의 변경하지 않습니다).
- **사전 준비 및 안전 복원 순서:**
  1. 대상 서버·프로세스 중지 후, 현재 사용 중인 DB 경로(`existingDatabasePath` 기준 기존 일반 파일, 심볼릭 링크 아님, `nlink === 1`)의 현상을 프로젝트 밖 격리 폴더에 먼저 보관합니다.
  2. 프로젝트 밖 안전 저장소의 백업본을 **새 복원 대상 파일(또는 별도 검증 경로)**로 복사합니다. 기존 활성 DB를 무작정 덮어쓰지 않고, `src/actions/store.mjs` 계약에 맞는 기존 일반 파일 경로로 연결을 전환합니다.
  3. 불변 트리거(`alekov_action_intents`, `alekov_action_audit` 수정·삭제 금지, `alekov_action_state` 삭제 금지·버전 단조 증가)를 우회하는 SQL 수정·삭제는 수행하지 않습니다.
- **복원 후 확인 절차:**
  1. 파일 속성 확인: 대상 경로가 절대경로의 기존 일반 파일이고 심볼릭 링크·`nlink > 1`이 아닌지 확인합니다.
  2. 무결성·스키마 확인: SQLite 점검(`PRAGMA integrity_check;`, `PRAGMA foreign_keys;`)과 `alekov_action_intents`, `alekov_action_state`, `alekov_action_audit`, 트리거 존재 여부를 확인합니다.
  3. 앱·기록 확인: 지정 경로로 서버를 재기동한 뒤 `GET /api/actions/{requestId}` 또는 `원천 결과만 재조회`로 기존 이력이 읽히는지 확인합니다(`ACTION_STORE_FAILED`·`ACTION_UNSUPPORTED` 발생 시 성공으로 보지 않고 담당자에게 인계).

## 5. 미완료 · 미해결 사항

- **19단계 실집행:** 보안 조치를 실제로 처리하는 연결(`effectApplied: true`)은 아직 준비되지 않았습니다.
- **실제 연동 미확인:** AI 승인·점검·설명 응답(`ON_AI_PROVISIONING_PENDING`), 실제 SDP 연결, 실제 `package-lock.json` 기반 OSV 조회(`PROJECT_NOT_CONFIGURED`), 서로 다른 두 보안 기록 간 전환, OSV 조회 중 취소·네트워크 탭 재조회.
- **실행 도구·런타임 차이:** 이 PC의 Node.js는 `v26.15.0`으로 `package.json` 기준(`24.19.0`) 및 안내 범위(`22~24`)와 다르며, `tools/start-alekov.ps1`, `npm.cmd start`, `npm.cmd run package-app`은 아직 실행하지 않았습니다.
- **포털 공식 기록:** 13~20단계 통과 시각 및 21단계 세부 판정 설명, GitHub 저장소 공개/비공개 설정 자체는 문서 작성 시점 기준 **미확인**입니다.