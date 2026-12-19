# 부업 정산 계산기

크몽·쿠팡 파트너스·크티(CTEE)·미리캔버스 기여자·3.3% 원천징수의 2026년 수수료와 실수령액을 로그인·설치 없이 브라우저에서 계산하는 무료 도구입니다. 모든 계산은 브라우저 안에서만 이뤄지고 입력한 금액은 서버로 전송·저장되지 않습니다.

- 라이브 사이트: https://free3736.github.io/sidejob-calc/
- 정적 HTML/CSS/JS 사이트(외부 의존성 없음), GitHub Pages로 배포

## 구성

계산기 7종(기본 5종 + 배달 시급 + 2027 세율 비교) · 가이드 10편. 계산기 결과 영역과 가이드 하단에는 운영자가 크티(CTEE)에서 직접 판매하는 상품 2종(5,500원 정산 엑셀 장부 · 6,900원 블로그·스레드 프롬프트 30종)으로 가는 추천 박스가 있습니다.

| 경로 | 내용 |
|---|---|
| `index.html` | 계산기 5종(3.3% 원천징수·크몽·쿠팡 파트너스·크티·미리캔버스) + 추가 계산기 2종 링크 + 가이드 10편 목록 + 추천 상품 박스 |
| `delivery-hourly-calc.html` | 배달파트너 시급·순수익 계산기 — 건수·운행시간·유류비·보험료 제외 실제 시급(2026년 3.3% / 2027년 2.2%) |
| `tax-2027-compare.html` | 2026년 3.3% vs 2027년 2.2% 원천징수·실수령액·5월 종합소득세 환급 비교 계산기 |
| `guides/coupang-partners.html` | 쿠팡 파트너스 가입·최종 승인·정산 총정리 |
| `guides/kmong-fees.html` | 크몽 전자책·템플릿 판매 수수료와 실수령액 |
| `guides/miricanvas-contributor.html` | 미리캔버스 디자인허브 기여자 가입·AI 정책·정산 |
| `guides/ctee-fees.html` | 크티(CTEE) 수수료·정산 |
| `guides/baemin-delivery-net-pay.html` | 배민·쿠팡이츠 배달파트너 실수령액 — 3.3%·산재·고용보험 공제 |
| `guides/withholding-tax-3-3.html` | 3.3% 원천징수 계산법과 5월 종합소득세 환급 기준 |
| `guides/platform-insurance.html` | 배달라이더 산재보험·고용보험 공제 기준 |
| `guides/njob-tax-filing.html` | 직장인 N잡 부업 세금 — 연말정산과 5월 합산 신고 |
| `guides/digital-asset-royalty.html` | 미리캔버스·디지털 파일 로열티 수익 정산과 세금 기초 |
| `guides/free-web-monetization-guide.html` | 0원으로 시작하는 무료 웹 도구·제휴·광고 수익 구조 |
| `about.html` / `privacy.html` | 사이트 소개 / 개인정보처리방침 |
| `css/style.css`, `js/calc.js` | 스타일, 계산 로직 |
| `sitemap.xml`, `robots.txt`, `ads.txt` | 검색엔진·광고 설정 |

수수료·정책 확인 기준일: 2026-12-19. 세무·법률 자문이 아니며 수수료와 정책은 각 사 사정에 따라 바뀔 수 있습니다.
