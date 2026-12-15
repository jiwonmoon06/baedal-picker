# 오늘 뭐 시키지?

몇 가지 질문에 답하면 지금 상황에 맞는 **배달 메뉴 3개**를 추천해 주는 결정 도우미 웹 서비스입니다.
배달 앱을 켜고도 메뉴를 못 정해 오래 고민하는 "결정 피로"를 줄이는 것이 목표입니다.

- 🔗 **배포 주소(Vercel):** [https://baedal-picker.vercel.app](https://baedal-picker.vercel.app)
- 💻 **GitHub:** [https://github.com/jiwonmoon06/baedal-picker](https://github.com/jiwonmoon06/baedal-picker)
- 📄 **문서:** `docs/PRD_and_AI_Report.pdf` (PRD + AI 개발 리포트)
- 과목: Data Literacy Foundations 2026 Fall, 과제

## 주요 기능

| 기능 | 설명 |
|---|---|
| 조건 추천 | 인원·예산·맛·음식 종류·기분·배달 시간으로 메뉴를 필터링하고 점수순으로 3개 추천 |
| 결과 카드 + 다시 뽑기 | 이름, 설명, 가격대, 태그를 보여 주고 다음 후보 3개로 교체 |
| 메뉴 룰렛 | 종류별 후보 8개를 룰렛에 올려 랜덤으로 결정 |
| 최근 먹은 메뉴 제외 | `이걸로 결정`을 누른 메뉴는 기록되어 최근 5개가 추천에서 빠짐 (localStorage) |
| 즐겨찾기 | 카드의 ★로 저장하고 `메뉴·룰렛 > 즐겨찾기` 탭에서 확인 |
| 배달앱 바로가기 | 배민·쿠팡이츠 링크 이동 + 메뉴 이름 자동 복사 |
| 실시간 배달 시간 추정 | 시간대 혼잡도와 현재 날씨(Open-Meteo)를 반영해 10초마다 계산, 홈에 하루 곡선 표시 |
| 홈 "한 끼 뽑기" | 조건 없이 바로 한 메뉴를 뽑는 빠른 체험 |

## 페이지 구성

| 파일 | 내용 |
|---|---|
| `index.html` | 서비스 소개, 한 끼 뽑기, 이용 흐름 |
| `recommend.html` | 조건 선택, 추천 결과, 최근 먹은 메뉴 기록 |
| `menu.html` | 전체 메뉴 탐색(탭), 룰렛, 즐겨찾기 |
| `about.html` | 사용법, 만든 이유, FAQ |

## 프로젝트 구조

```
├── index.html / recommend.html / menu.html / about.html
├── style.css      # 공통 스타일 (배달 앱 느낌의 민트 테마)
├── menus.js       # 메뉴 데이터 (36개)
├── script.js      # 추천 로직, 룰렛, localStorage, 페이지별 초기화
└── docs/          # PRD·AI 리포트 PDF 및 원본 HTML, 스크린샷
```

## 로컬 실행 방법

빌드 과정이 없는 순수 HTML/CSS/JavaScript 프로젝트입니다.

```bash
git clone https://github.com/jiwonmoon06/baedal-picker.git
cd baedal-picker
# 방법 1: index.html을 브라우저로 열기
# 방법 2: 로컬 서버 실행
python3 -m http.server 8000   # http://localhost:8000
```

## 배포 방법 (Vercel)

1. GitHub에 저장소를 올린다.
2. [vercel.com](https://vercel.com)에서 `Add New > Project`로 저장소를 가져온다.
3. Framework Preset은 `Other`, 빌드 명령과 출력 디렉터리는 비워 두고 `Deploy`를 누른다.

## 기술 스택

HTML5, CSS3(CSS 변수, Grid/Flex), JavaScript(ES6), localStorage, Canvas API, Google Fonts(Do Hyeon, Noto Sans KR)

## 참고 사항

- 디자인은 배달 앱(배달의민족) 스타일에서 영감을 받았으며, 로고·캐릭터 등 상표 자산은 사용하지 않았습니다.
- **가격:** 한국소비자원 참가격 통계가 있는 6개 메뉴(김밥, 김치찌개, 비빔밥, 짜장면, 칼국수, 삼계탕)는 "통계" 배지로 표시합니다. 이 값은 식당 **매장 가격**이며 배달앱 가격과 다를 수 있습니다. 나머지 메뉴는 "예시" 가격입니다.
- **배달 시간:** 배달앱이 실시간 배달 시간을 공개하지 않아 `평소 시간 × 시간대 계수 × 날씨 계수`로 계산한 **추정치**입니다. 계수는 실측이 아닌 가정값입니다. 날씨는 Open-Meteo API(서울)를 사용하며 실패하면 시간대만 반영합니다.
- 백엔드와 DB는 없고 기록과 즐겨찾기는 사용자 브라우저에만 저장됩니다.
- AI 도구(Claude)의 도움을 받아 개발했으며, 자세한 내용은 `docs/PRD_and_AI_Report.pdf`의 AI 개발 리포트에 있습니다.
