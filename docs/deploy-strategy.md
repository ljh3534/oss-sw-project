# 배포 전략

| 대상 | 트리거 | 용도 |
|---|---|---|
| GitHub Pages | main push (`ci.yml`) | 기존 운영 URL |
| Vercel | Git 연동: PR마다 프리뷰, main은 production | PR 프리뷰 · 서버리스 `/api/health` |
| GHCR 이미지 | main push (`docker.yml`) | 이식 가능한 컨테이너 산출물 |

## Docker 파이프라인
1. 멀티 스테이지 빌드: Node로 빌드하고 결과물만 nginx 이미지에 담는다.
2. PR에서는 빌드 + 스모크 테스트(`/healthz`, `/`)만, main에서만 푸시한다.
3. 태그는 `latest`와 커밋 SHA 7자리. 롤백은 이전 SHA 태그를 다시 실행한다.

## 로컬 검증
```bash
docker build -t adprice . && docker run --rm -p 8080:80 adprice
```
`http://localhost:8080` 과 `/healthz` 를 확인한다.

## 모니터링
- 컨테이너: Dockerfile `HEALTHCHECK`
- 라이브: `healthcheck.yml`이 30분마다 `/api/health`를 확인하고 실패 시 이슈 생성
