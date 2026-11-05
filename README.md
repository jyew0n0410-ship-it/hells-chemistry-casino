# HELL’S CHEMISTRY CASINO

고등학교 화학 동아리 축제 부스용 실시간 점수 관리 시스템입니다.
Next.js + Vercel Postgres 기반으로, GitHub에 푸시하고 Vercel에 연결하면 여러 휴대폰·태블릿에서 동시에 사용할 수 있습니다.

## 구성
- `/` : 역할 선택
- `/booth/1` ~ `/booth/4` : GAME 01~04 부스 담당자 점수 입력
- `/admin` : 참가자 등록, QR 발급, 순위, 상품 지급, CSV/백업
- `/player/{참가번호}/{토큰}` : 참가자 전용 읽기 전용 화면

## Vercel 배포
1. Vercel에서 **Add New → Project → GitHub 저장소 Import**
2. **Storage → Create Database → Postgres** 생성 후 프로젝트 연결
3. 환경변수 추가: `ADMIN_PIN`, `BOOTH_PIN_1`~`BOOTH_PIN_4`
4. Redeploy

## 데이터 구조
- `players`: 참가 번호, 접근 토큰
- `scores`: 참가자별 게임별 점수
- `rewards`: 상품 지급 상태
- `audit_log`: 변경 이력

같은 참가자의 GAME 01~04는 별도 행으로 저장되어 동시 입력에도 충돌하지 않습니다.
실시간 동기화는 2~2.5초 폴링으로 구현되어 있습니다.
