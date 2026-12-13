# 이아 (EIA) — 작가 홈페이지

이아(EIA) 작가의 공식 홈페이지입니다. 정적 HTML/CSS/JS 한 벌로 되어 있어
GitHub Pages(`eia-gleam.github.io`)에 그대로 올리면 바로 열립니다.

- 주소: <https://eia-gleam.github.io/>
- 톤: 화이트 큐브 갤러리 (순백 배경 · 얇은 선 · 넉넉한 여백 · 작품 중심)
- 모든 경로는 상대 경로(`./`)라 하위 폴더에 올려도 그대로 동작합니다.

## 구성

| 경로 | 내용 |
| --- | --- |
| `index.html` | 전체 페이지 (Hero · Works 14점 · Statement · CV · Contact) |
| `assets/css/style.css` | 화이트 큐브 스타일 · 반응형 · 라이트박스 |
| `assets/js/site.js` | 연도 필터 · 라이트박스 · 스크롤 상태 (의존성 없음) |
| `assets/img/` | 작품 이미지 14점 (`-800.jpg` 썸네일 + 원본 크기), 히어로 컷, 파비콘 |
| `_build/build_assets.py` | 원본 포트폴리오 이미지 → 웹용 자산 생성 |
| `_build/build_site.py` | 미니앱 카탈로그 · 작가노트 · CV → `index.html` 생성 |

## 수정 방법

1. **작품 정보**(제목·연도·재료·규격·작가노트)는 `mini-apps/eia-catalog/index.html`의
   `WORKS` 배열이 원본입니다. 카탈로그를 고친 뒤 아래를 실행하면 홈페이지에 반영됩니다.
2. 작가노트는 `artist/statements/2027-화랑미술제-ZOOM-IN-작가노트.md`를 읽습니다.
   화랑미술제 ZOOM-IN 신청서 맥락 문단("이번 ZOOM-IN에 출품하는 …")은 홈페이지에서만 빼고 싣습니다
   (`build_site.py`의 `HOME_EXCLUDE`). 원본 md는 신청서용으로 그대로 둡니다.
3. 이력(CV)은 `_build/build_site.py` 안의 `CV` 표에 있습니다(`artist/cv.md`와 맞춰 관리).

```bash
cd artist/website
python3 _build/build_assets.py   # 이미지가 바뀌었을 때만
python3 _build/build_site.py     # index.html 다시 만들기
python3 -m http.server 8811      # http://127.0.0.1:8811 에서 확인
```

> `_build/` 폴더는 배포본에 올리지 않습니다(생성 도구 · 원본 대조용).

## 배포

`main` 브랜치 루트가 그대로 GitHub Pages로 서빙됩니다.
`.nojekyll` 파일이 있어 Jekyll 처리를 건너뜁니다.

## 저작권

작품 이미지와 글의 저작권은 이아(EIA)에게 있습니다.
