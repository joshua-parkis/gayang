# 가냥 — Technical Specification v0.1

기준: README.md, CLAUDE.md, PRD.md, UX-FLOW.md, DESIGN-GUIDE.md
상태: 기술 설계 제안. 구현 및 외부 API 검증 전.

## 1. 기술 구성 후보
- Frontend: Next.js, React, TypeScript.
- Backend: Next.js server routes 또는 별도 서버. 비밀 키와 외부 API 호출은 서버에서 관리.
- AI: 이미지·텍스트 분석 API. 제공자 및 모델은 정확도, 비용, 개인정보 정책 검증 후 선택.
- Places/Maps/Routes: Google Maps Platform 우선 검토.
- Route engine: 서버에서 별도 최적화 로직 구현.
- Storage/DB: Supabase 후보. 초기 익명 사용과 공유 접근 권한 설계 필요.
- Deployment: Vercel 후보. GitHub는 소스 관리에 사용.
모든 기술은 검증 후 확정하며 본 문서만으로 유료 서비스 가입이나 배포를 진행하지 않는다.

## 2. 처리 흐름
자료 등록 → 형식 및 용량 검증 → 문서 파싱/OCR/AI 후보 추출 → 실제 장소 검색 및 사용자 확인 → 여행 조건 입력 → 이동시간 조회 → 제약 기반 일정 계산 → 지도·타임라인 → 저장·공유.
단계별 상태를 보존하고 실패 시 해당 단계만 재시도한다.

## 3. 입력 처리
이미지 다중 업로드와 드래그 앤 드롭을 우선한다. 직접 입력은 선택.
이미지는 MIME 및 실제 형식을 검증한다. PDF는 텍스트 추출 또는 필요한 페이지 OCR, Excel/CSV/TXT는 구조화된 파싱을 우선한다. 지원 형식, 용량, 페이지 수는 테스트 후 확정한다.
URL은 접근 가능한 공개 자료만 처리한다. 로그인·접근 제한은 우회하지 않고 스크린샷 입력을 안내한다. 서버 URL 요청은 사설 IP, 로컬 주소, 위험한 리다이렉트 및 과도한 응답을 차단한다.
문서 및 웹 콘텐츠는 신뢰할 수 없는 데이터로 취급하며 내부 지시문을 실행하지 않는다.

## 4. 장소 추출 및 확인
AI 결과는 구조화된 후보(이름, 지역 힌트, 원본 참조, 불확실성)로 반환한다. 스키마 검증 후 실제 장소 검색으로 확인한다.
장소 ID 기반 중복 제거, 동명 후보 선택, 사용자 수정·삭제를 지원한다.
주소, 좌표, 영업시간, 휴무일, 평점은 제공자 데이터와 조회 시점을 기록한다. 누락 정보는 미확인으로 표시한다. 제공자별 저장·표시·지도 결합 정책을 검토한다.

## 5. 동선 계산
입력: 여행 날짜와 시간대, 출발지/숙소, 일별 시작·종료 시간, 교통수단, 방문 수, 체류시간, 필수 장소, 영업시간.
실제 경로 API에서 이동시간을 조회한다. 대중교통의 다중 경유 및 매트릭스 지원 범위를 검증하고 필요 시 구간별 출발시간 기반 조회를 사용한다.
초기 알고리즘 후보: 날짜별 배분 + 제약 기반 삽입/탐색 + 구간별 시간 검증. 작은 입력부터 정확성과 성능을 확인한다.
필수 제약: 휴무·영업시간, 방문 가능 시간, 이동·체류시간, 일별 시간 한도, 필수 장소. 미확인 영업시간은 별도 경고.
목적함수 후보: 이동시간 최소화, 필수 장소 충족, 사용자 선호 및 여유시간 반영. 최적성 보장은 검증 전 주장하지 않는다.
계산 불가 시 미배정 장소와 충돌 이유를 표시한다. 직선거리나 LLM 추정치를 실제 이동시간으로 표시하지 않는다. 변경 시 기존 사용자 고정 조건을 유지하고 재계산한다.

## 6. 데이터 모델 (초안)
Trip: id, destination, dates, timezone, owner/session.
Source: id, tripId, type, status, storageRef, expiry.
Candidate: id, sourceId, name, regionHint, evidence, status.
Place: id, providerId, name, address, coordinates, hoursStatus, source, fetchedAt.
Preference: tripId, transport, start/end, dailyLimit, stayDuration, mustVisit, lockedStops.
Itinerary: id, tripId, version, days, unassigned, warnings.
Leg: origin, destination, departure, arrival, duration, mode, provider, status.
Share: id, itineraryId, accessScope, expiry, revokedAt.
스키마와 제공자 데이터 보관 가능 범위는 검증 후 확정한다.

## 7. API 계약 후보
POST /api/sources — 자료 등록 및 검증
POST /api/extract — 장소 후보 추출
POST /api/places/search — 실제 장소 검색
POST /api/itineraries/generate — 조건 기반 일정 계산
POST /api/itineraries/recalculate — 수정 조건 재계산
POST /api/itineraries — 일정 저장
GET /api/itineraries/:id — 권한 확인 후 조회
POST /api/shares — 공유 생성
DELETE /api/shares/:id — 공유 취소
입력 스키마, 권한, 오류 코드, 요청 제한, 중복 요청 처리 및 시간 제한을 구현 전에 정의한다. 위 경로는 아직 존재하지 않는다.

## 8. 보안·개인정보·비용
비밀 키는 서버 환경 변수에만 저장한다. 공개 지도 키가 필요하면 도메인/API 제한을 설정한다.
원본 자료는 기본적으로 공유하지 않는다. 외부 AI 전송 고지, 최소 수집, 보관 기간, 삭제 정책, 익명 세션과 공유 권한을 정의한다. 공유 ID는 추측하기 어렵게 생성하고 취소 기능을 제공한다.
업로드 검증, 요청 제한, 비용 상한, 오류 로그의 개인정보 제거를 적용한다. 외부 API 가격과 약관은 실제 연동 전 공식 문서에서 확인한다.

## 9. 기술 검증 순서
1. 실제 여행 스크린샷으로 장소 추출 정밀도·재현율 측정.
2. 동명 장소, 중복, 해외 장소의 실제 ID 확인.
3. 대중교통 구간별 이동시간과 영업시간을 이용한 소규모 일정 계산.
4. API 비용, 지연, 실패 복구 및 개인정보 정책 검증.
각 검증 결과를 기록하고 사용자 확인 후 다음 작업으로 넘어간다.

## 10. 완료 기준
실제 데이터 기반 전체 흐름을 모바일·데스크톱 브라우저에서 확인한다. 단위 테스트와 통합 테스트, 실제 UI 동작 검증을 구분한다. 오류 및 불가능한 일정, 이전 단계 입력 보존, 공유 권한을 검증한다. 미구현·미검증 항목은 완료 처리하지 않는다.

## 11. 미확정
AI 제공자, 지도 API 지원 범위와 비용, 최적화 알고리즘, 파일 제한, DB/인증/공유 방식, 배포 환경, 개인정보 보관 정책. 현재 기술 명세만 등록하며 실제 API 호출, 코드 구현, 성능 검증, 배포는 수행하지 않는다.
