# Workshop 21 Performance Test Results

## Test environment

- Date: November 30, 2026 (America/Chicago, CST).
- Target: https://inkwell-staging-nuo9.onrender.com
- Workload endpoint: `GET /api/posts` on staging.
- Load generator: Docker Desktop on the developer's Mac, running k6 v2.4.0 (Linux/ARM64).
- k6 image: `grafana/k6@sha256:3d8e5c7f1d53ec59408c2ffbd9943602a0985ffcbd4a2430ec00f3ffca89796e`.
- Test-script revision: `34475cfdb75b5837d6227597d6f5863da22a7172`.
- Scripts: `load-tests/feed.k6.js` and `load-tests/feed-stress.k6.js`, unchanged from the Workshop 21 implementation.
- Both scripts use a one-second pause between requests from each virtual user.

The staging health endpoint returned HTTP 200 with `{"status":"ok","service":"inkwell-api"}` before testing. The tests ran sequentially against staging; production was not targeted. A post-stress health check also returned HTTP 200 with the same healthy JSON response.

## Load test: expected traffic

- Local run window: 8:45:15 PM-8:45:47 PM CST.
- UTC run window: December 1, 2026, 02:45:15-02:45:47 UTC.
- Workload: 20 virtual users for 30 seconds.
- Warm-up: the script requested `/api/health` before the timed workload.

| Measurement | Observed result |
| --- | --- |
| Feed checks | 536 passed, 0 failed (100.00% succeeded) |
| Total HTTP requests | 537: 536 feed requests and 1 warm-up health request |
| HTTP status codes | 537 responses with status 200 |
| HTTP request failure rate | 0.00% (0/537) |
| Mean request duration | 140.04 ms |
| Median request duration | 112.58 ms |
| P95 request duration | 267.09 ms |
| Maximum request duration | 804.13 ms |
| Overall HTTP request rate | 17.21 requests/second |
| Interrupted iterations | 0 |
| Configured `p(95)<500` threshold | Passed |
| k6 process exit code | 0 |

The threshold and duration values above are the k6 overall-summary values. That summary includes the warm-up request; its health request does not have a `status is 200` check, explaining the difference between 537 requests and 536 checks. Calculating P95 from only the 536 feed-request samples gives 267.17 ms.

The load test met the workshop's configured P95 goal for this run. A maximum response above 500 ms does not by itself fail a P95 threshold.

## Stress test: increasing traffic

- Local run window: 8:46:06 PM-8:48:07 PM CST.
- UTC run window: December 1, 2026, 02:46:06-02:48:07 UTC.
- Workload: four 30-second ramps with targets of 20, 100, 300, then 0 virtual users.
- Peak observed active virtual users: 300.
- The stress script has no warm-up or passing threshold. It followed the load test, so staging was already awake.

| Measurement | Observed result |
| --- | --- |
| Feed requests and checks | 6,851 |
| Checks succeeded | 100.00% (6,851/6,851) |
| HTTP status codes | 6,851 responses with status 200 |
| HTTP request failure rate | 0.00% (0/6,851) |
| Mean request duration | 876.21 ms |
| Median request duration | 207.89 ms |
| P95 request duration | 2,998.95 ms |
| Maximum request duration | 4,192.50 ms |
| Overall HTTP request rate | 56.89 requests/second |
| Interrupted iterations | 0 |
| Configured stress-test threshold | None |
| k6 process exit code | 0 |

### Latency during each stress stage

The following values were calculated from the timestamped JSON samples, grouping requests by completion time into approximate 30-second windows. The timing origin is the first request's start, reconstructed from its completion timestamp, request duration, and blocked time. These are observational stage statistics, not additional k6 thresholds.

| Approximate elapsed time | Scheduled VU target | Completed requests | Non-200 responses | P95 duration | Maximum duration |
| --- | --- | --- | --- | --- | --- |
| 0-30 seconds | Initial users -> 20 | 275 | 0 | 148.21 ms | 340.83 ms |
| 30-60 seconds | 20 -> 100 | 1,464 | 0 | 695.65 ms | 1,702.97 ms |
| 60-90 seconds | 100 -> 300 | 2,627 | 0 | 3,089.14 ms | 4,192.50 ms |
| 90-120 seconds | 300 -> 0 | 2,485 | 0 | 3,133.76 ms | 3,798.43 ms |

### First errors and observed limit

- First HTTP error: none observed.
- First failed HTTP-200 check: none observed.
- Virtual-user count at first error: not applicable; no error occurred during this ramp, which reached 300 active users.
- First 30-second window whose P95 exceeded the load test's 500 ms benchmark: 30-60 seconds, while the scheduled target increased from 20 to 100 users. This identifies a range, not a precise concurrent-user limit.
- Latency increased substantially during the 100-to-300-user ramp and remained elevated during ramp-down.

No HTTP-error breaking point was found in this run. That does not establish that 300 users can be sustained indefinitely: the script ramps through its peak instead of holding it for a long steady period. It also does not mean the stress run met the load test's latency goal. The stress script defines no pass/fail threshold; exit code 0 means it completed successfully, while the measured P95 still shows degraded responsiveness.

These measurements include the path from the Mac's Docker load generator to Render. Without server CPU, memory, connection-pool, or database measurements, this run cannot identify the specific bottleneck.

## Reproduction and measurement capture

From the repository root, with Docker Desktop running:

```bash
docker run --rm -i -e BASE_URL=https://inkwell-staging-nuo9.onrender.com grafana/k6:latest run - < load-tests/feed.k6.js
docker run --rm -i -e BASE_URL=https://inkwell-staging-nuo9.onrender.com grafana/k6:latest run - < load-tests/feed-stress.k6.js
```

The recorded execution additionally used `--summary-mode=full`, `--summary-export` and `--out=json=...` to capture the console summary, aggregate JSON, and timestamped metrics. A writable Docker results mount and host-user mapping were added for those output files. These output options did not change the scripts, target, user counts, stage durations, pause, or thresholds. Stage P95 values use linear interpolation over sorted request durations.

The numbers in this report are observed measurements from this run, not the workshop's illustrative capacity example. Render conditions, the load generator, network conditions, and future application changes can produce different results.
