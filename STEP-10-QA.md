# STEP 10 — 첫 번째 여행 자료 등록 화면

2026-12-08. 기준 main: 60ea5b72dbdbc0b675834c90996ac2c65ac3e568.

## 범위
README, CLAUDE, PRD, UX-FLOW, DESIGN-GUIDE, TECH-SPEC, QA-CHECKLIST 전체 확인.
저장소에 STEP 10 번호 정의는 없으므로 사용자가 지정한 첫 자료 등록 화면으로 한정.
기존 코드가 없는 상태에서 빌드 도구 없이 실행하는 HTML/CSS/JS로 구현. 기술 스택 후보를 확정하지 않음.
AI, 지도, 서버 업로드, 다음 단계, 배포는 구현하지 않음.

## 구현
다중 파일 선택 및 드롭 이벤트 처리, 목록/이미지 미리보기/삭제, URL·메모 등록, 입력 검증, 빈 상태, 처리 중 상태, 등록 마침 안내.
프런트엔드 등록 범위: PNG/JPEG/WEBP/PDF/XLS/XLSX/CSV/TXT, 파일당 10MiB, 자료 20개.
이미지는 시그니처와 브라우저 디코딩 검사. PDF/Excel은 헤더 검사만 수행하며 문서 파싱·유효성 전체 검증을 의미하지 않음.
현재 탭 메모리에만 보관하고 새로고침하면 초기화. 링크를 가져오거나 파일을 외부 전송하지 않음.
Google Fonts 웹폰트 요청은 발생하며 자료 내용은 전송하지 않음.

## 1차 검수 — 요구사항·코드
PASS: 자료 등록 한 화면, 업로드 우선/직접 입력 보조, 다음 화면 미구현, API 미연동 고지.
PASS: 원본 index.html 소스 확인. 컬러 토큰·32/24/16px 곡률·카드 그림자·728ms 등장 모션 계승.
PASS: 원본 몸체/꼬리 PNG, 눈 SVG polygon 및 동공 좌표, 3.6초 꼬리, 시선 추적 계산 재사용.
PASS: 모션 감소 시 지속 모션/추적 중단, 일반 UI 안내, 장식 aria-hidden, 키보드 조작 요소/포커스, 파일명·메모 textContent 렌더링.
PASS: node --check app.js, file 명령으로 PNG 형식/크기 확인.
NOT TESTED: 원본과 실제 렌더 화면 나란히 비교, 대비 측정.

## 2차 검수 — 실행
PASS: node --test tests/registration.test.cjs, 4/4 테스트 통과.
테스트: 초기 비활성→메모 등록→중복 방지→완료→삭제, 빈 입력·위험 URL 거부·정상 URL·HTML 문자열 안전 표시, 파일 등록·빈 파일·10MiB 초과·미지원·시그니처 불일치·중복·재시도, 20개 상한.
테스트 환경: macOS / Node.js. DOM 대역을 사용한 기능 로직 실행이며 실제 브라우저 검증과 구분.
NOT TESTED: 데스크톱/모바일 렌더링, 네이티브 파일 선택, 실제 drag/drop, 이미지 디코딩/미리보기, 키보드 전체 흐름, 콘솔 오류, 모션 시각 비교.
차단 사유: 로컬 HTTP 서버 bind PermissionError, Playwright Chrome 프로세스 SIGABRT/EPERM, CUA Chrome 연결 timeout.
실제 작동 2회 검수 완료를 선언하지 않음. 실제 브라우저 QA가 남아 있음.

## 로컬 확인
index.html을 브라우저에서 직접 열 수 있음. 서버 및 패키지 설치 불필요.
원본 디자인 소스: https://github.com/joshua-parkis/ux-insight/blob/main/index.html (67b0fa267f018c0806f50ca1c0b479948f567305).

## 수정 — 단일 HTML 전달
사용자가 디자인이 표시되지 않는다고 보고함. 상대경로 CSS/JS/PNG 의존성을 제거해 index.html 하나에 모두 포함. screen.html은 편집용 원본이며 build-standalone.py로 재생성.
1차 정적 검수: 외부 CSS/JS/PNG 상대경로 없음, 스타일 토큰/원본 고양이 2개 base64 PNG 포함, HTML 파싱과 포함 스크립트 구문 검사 통과.
2차 기능 로직 회귀: Node 테스트 4/4 통과. 실제 브라우저 렌더링 검수는 여전히 미완료. Chrome 실행 EPERM/SIGABRT 및 인앱 브라우저 file URL 정책 차단으로 화면 검증 불가. 브라우저 정책을 우회하지 않음.
