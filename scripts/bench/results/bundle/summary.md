# 번들 최적화 전후 기록

기준: `before`. 크기는 gzip KB(원본 바이트는 각 JSON에), 시간은 ms, Lighthouse는 페이지당 5회 중앙값.

## First Load JS (gzip KB)

| 단계 | 커밋 | 공통 | /privacy | / | /hunter/inscription/price | /fisher/calculator |
|---|---|---|---|---|---|---|
| before | b2678f2* | 436 | 436 | 500 | 580 | 501 |
| sentry-replay-off | b2678f2* | 397 (-39) | 397 (-39) | 461 (-39) | 541 (-39) | 462 (-39) |

## Lighthouse /privacy

| 단계 | 점수 | FCP | LCP | TBT | CLS | SI |
|---|---|---|---|---|---|---|
| before | 88 | 2000 | 2000 | 407 | 0.001 | 2858 |
| sentry-replay-off | 93 (+5) | 1220 (-780) | 1220 (-780) | 304 (-103) | 0.008 (+0.007) | 1645 (-1212) |

## Lighthouse /

| 단계 | 점수 | FCP | LCP | TBT | CLS | SI |
|---|---|---|---|---|---|---|
| before | 80 | 1364 | 4214 | 266 | 0.001 | 2996 |
| sentry-replay-off | 81 (+1) | 1363 (-1) | 4213 (-1) | 250 (-16) | 0.000 (-0.001) | 1983 (-1012) |

## Lighthouse /hunter/inscription/price

| 단계 | 점수 | FCP | LCP | TBT | CLS | SI |
|---|---|---|---|---|---|---|
| before | 72 | 1362 | 1362 | 1173 | 0.006 | 4020 |
| sentry-replay-off | 84 (+12) | 1363 (+1) | 1363 (+1) | 454 (-720) | 0.102 (+0.096) | 3747 (-273) |

## Lighthouse /fisher/calculator

| 단계 | 점수 | FCP | LCP | TBT | CLS | SI |
|---|---|---|---|---|---|---|
| before | 90 | 1364 | 1364 | 338 | 0.001 | 3868 |
| sentry-replay-off | 91 (+1) | 1362 (-2) | 1362 (-2) | 320 (-18) | 0.000 (-0.001) | 3078 (-790) |
