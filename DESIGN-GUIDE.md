# 가냥 — Design Guide v0.1

기준 소스: https://github.com/joshua-parkis/ux-insight/blob/main/index.html
참조 서비스: https://joshua-parkis.github.io/ux-insight/
2026-12-08 원본 소스 확인. 기존 룩앤필 계승을 위한 명세이며 실제 구현은 아직 하지 않았다.

## 1. Color tokens (원본)
| Token | Value |
|---|---|
| app | #EFF1F5 |
| surface | #FFFFFF |
| subtle | #F4F6F9 |
| muted | #E6E9EF |
| ink / dark | #1A1D27 |
| text | #2B2F3C |
| alt | #6B7080 |
| assist | #9499A6 |
| line | #E3E5EA |
| accent | #2E70EA |
| accent-soft | #E8F0FE |

원본의 24px 간격 도트 및 그리드 배경을 계승한다. 경고·오류 등 신규 상태 색상은 접근성 검증 후 정의한다.

## 2. Typography
Inter, Noto Sans KR, system-ui, sans-serif. 원본 웹폰트 굵기 400/500/600/700.
본문 기본 15px / 1.5. 주요 제목 clamp(34px, 3.6vw, 48px), 700, line-height 1.08, letter-spacing -0.025em.
카드 제목 20px/700/1.3, 본문 14.5px/1.6.
캐릭터 손글씨는 Nanum Pen Script. 필수 안내는 일반 UI 텍스트로도 제공한다.

## 3. Shape & elevation
- Radius: 32px, 24px, 16px. 버튼·칩은 pill 형태.
- Card: 흰색, padding 24px, gap 14px, radius 32px.
- Card shadow: 0 1px 2px rgba(22,24,31,.04), 0 12px 32px rgba(22,24,31,.06).
- Lift: 0 2px 4px rgba(22,24,31,.04), 0 20px 48px rgba(22,24,31,.12).
- Ring: 0 0 0 2px #2E70EA, 0 10px 28px rgba(20,22,30,.14).
- Dark card: #1A1D27. 선택 상태: accent-soft 및 accent.
- 포인터 위치에 반응하는 카드 테두리 및 은은한 radial glow를 원본 기준으로 재사용한다.

## 4. Motion & interaction (원본 기준)
- 기본 easing: cubic-bezier(.2,0,0,1).
- 카드 등장: 728ms, cubic-bezier(0,0,0,1), opacity 0→1, translateY 24px→0, scale .96→1, blur 8px→0. 순차 등장.
- 카드 hover shadow: 250ms.
- Sheet 등장: 원본 rise 400ms, translateY 24px 및 opacity 전환. 배경 wrap scale .7, blur 8px. 드래그 닫기 및 전체 화면 전환은 원본 동작을 참조한다.
- 가냥의 단계 전환은 위 모션 언어를 사용하되 세부 시간 및 레이아웃은 프로토타입에서 검증한다.
- prefers-reduced-motion 지원. 터치 환경에서 hover에만 의존하지 않는다.

## 5. Character
기존 고양이를 임시 사용하고 추후 수정한다. 새 캐릭터를 임의 제작하지 않는다.
- 원본 자산: images/mcat-body.png, images/mcat-tail.png.
- 몸체·꼬리·SVG 눈 레이어 구조 유지. SVG viewBox: 0 0 794 628.
- 꼬리: transform-origin 90.3% 64%; 3.6s ease-in-out infinite; 원본 회전 키프레임 -3°, 5°, 1°, 6°, -3°.
- 눈: 원본 SVG 클리핑과 동공 위치 유지. 포인터 방향에 따라 k=min(1,d/65), x=dx/d*13*k, y=dy/d*4*k. 동공 transition 50ms linear.
- 손글씨 및 화살표, 카드 주변에서 등장하는 연출을 계승한다.
- 가냥의 안내 문구와 등장 위치는 신규 UX에 맞춰 제안 후 확정한다. 주요 조작을 가리거나 진행을 지연시키지 않는다.
- 장식 요소는 보조 기술에서 제외하고 모션 감소 설정에서 지속 애니메이션과 시선 추적을 중지하도록 구현한다.

## 6. 가냥 신규 컴포넌트 (제안)
업로드 드롭존, 파일 목록, 장소 확인 카드, 조건 입력, 단계 표시, 날짜 탭, 지도 및 타임라인, 저장·공유 버튼.
기존 토큰과 카드·버튼·칩 스타일을 재사용한다. 한 화면 한 목적, 직접 입력은 보조, 이전 단계 데이터 유지. Loading/Empty/Error/Disabled/Focus 상태를 정의한다.
구체적인 크기와 화면별 배치는 후속 화면 설계에서 결정한다.

## 7. 검증
원본과 나란히 비교하여 컬러·폰트·형태·모션·고양이 외형을 확인한다. 모바일 및 데스크톱 실제 브라우저에서 버튼, 키보드, 터치, 화면 전환, 모션 감소, 대비와 가독성을 검증한다. 원본 자산 재사용 권한 및 배포 경로를 확인한다.
현재 문서는 디자인 명세만 등록하며 자산 복사, 화면 구현, 시각 비교 및 실행 테스트는 아직 수행하지 않았다.

## 8. Apple HIG 기반 디자인 검수 원칙
Apple Human Interface Guidelines(HIG)는 구현 스타일을 Apple처럼 바꾸기 위한 규칙이 아니라, 사용자가 이해하고 조작하기 쉬운지 판단하는 검수 기준으로 사용한다. UX Insight의 회색 도트 배경, 흰색 라운드 카드, 파란 액센트, 고양이 캐릭터와 손글씨 인터랙션은 유지하되 다음 항목을 화면별로 확인한다.

- **명확성**: 한 화면의 대표 목적과 다음 행동이 즉시 이해되는가. 제목·설명·보조 문구가 같은 내용을 반복하지 않는가.
- **위계와 집중**: 가장 중요한 행동이 시각적으로 우선되는가. 장식, 캐릭터, 파일 아이콘, 상태 문구가 주요 행동보다 튀지 않는가.
- **일관성**: 동일한 의미의 버튼·카드·상태·간격·정렬이 화면마다 같은 규칙을 사용하는가.
- **직접 조작과 피드백**: 사용자의 입력 직후 선택·저장·오류·삭제 결과가 명확히 보이는가. 터치·키보드·마우스 어느 입력에서도 동일하게 이해되는가.
- **공간과 그리드**: 카드 안팎의 여백, 좌우 열, 기준선, 콘텐츠 최대 폭이 의도적으로 정렬되는가. 요소가 떠 있거나 서로 걸쳐 보일 때 시각적 이유가 있는가.
- **콘텐츠 우선**: 아이콘·파일명·설명·액션이 중복되지 않고 하나의 정보 묶음으로 읽히는가. 파일 등록과 장소 확인처럼 반복되는 목록은 밀도와 스캔성이 적절한가.
- **접근성**: 텍스트 대비, 최소 터치 영역, 포커스 표시, 오류 문구, 모션 감소, 색상만으로 상태를 전달하지 않는지 확인한다.
- **캐릭터 안전 영역**: 고양이는 콘텐츠와 관계가 분명한 보조 요소로 배치한다. 카드와 겹칠 경우 바디·꼬리·그림자 레이어가 의도적으로 보이며, 입력·버튼·읽기를 가리지 않아야 한다.

검수 결과는 `PASS / REVISE / NOT TESTED`로 기록하고, 단순 작동 여부와 별도로 시각적 결함(중복, 불균형, 과밀, 모호한 위계)을 최소 1회 독립 검토한다.

## 9. Grid system 기반 레이아웃 원칙
Apple HIG는 고정된 8px 그리드를 강제하지 않으므로, 가냥은 **soft 8pt grid**를 별도 레이아웃 시스템으로 사용한다. 8pt를 기본 단위로 삼고 아이콘·텍스트 내부의 미세 조정에만 4pt half-step을 허용한다.

- **Spacing tokens**: 4, 8, 12, 16, 24, 32, 40, 48px. 임의의 5·7·13·19px 간격은 특별한 시각적 이유와 기록이 없으면 사용하지 않는다.
- **Layout grid**: 화면 폭에 따라 콘텐츠 최대 폭, 좌우 margin, column 수, gutter를 명시한다. 데스크톱·좁은 화면에서 같은 기준선으로 제목·카드·버튼을 정렬한다.
- **Vertical rhythm**: 섹션 간격, 카드 내부 padding, 필드 간격, line-height가 같은 간격 체계 안에서 반복되도록 한다.
- **Responsive behavior**: 열을 억지로 축소하지 않고 breakpoint에서 2열→1열처럼 구조적으로 전환한다. 가로 스크롤과 콘텐츠 잘림은 결함으로 본다.
- **Optical correction**: 캐릭터, 그림자, 아이콘처럼 시각적 무게가 다른 요소는 수학적 정렬에서 1~4px 보정할 수 있지만, 보정 이유를 설명할 수 있어야 한다.
- **Review output**: 각 화면 검수 시 container width, column count, margin, gutter, 주요 spacing token을 함께 확인하고 `PASS / REVISE / NOT TESTED`로 기록한다.

