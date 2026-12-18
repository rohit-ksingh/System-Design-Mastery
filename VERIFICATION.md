# Verification record — 18 December 2026

The hosted Java runner now uses Wandbox Java 21. A live singleton boundary submission passed, including its concurrency check. The API returned CORS headers for a GitHub Pages origin. All 26 packaged reference scenarios passed on local JDK 21 through `verify-cloud.cjs`. Live execution of every problem and deployment on GitHub remain unverified.

| Area | Result | Evidence |
|---|---|---|
| Curriculum | Passed | Browser opened all 22 lessons, each with ten panels, direct lecture links and three inspection controls. |
| Video sources | Metadata checked | Titles and educators checked using search results or creator pages. Supporting topic scope is labelled in the lesson. Playback and embedding depend on region and video permissions and were not verified for every link. |
| Java references | Passed locally | `node verify.cjs` compiled all 13 references with JDK 21 and passed 26 basic and boundary runs plus state recovery. See `test-results.json`. |
| Isolated Java | Implemented, execution blocked | Docker Linux engine unavailable and WSL returned access denied. Browser confirmed HTTP failure when unavailable. Container isolation, resource limits and successful execution still require `node verify-sandbox.cjs` on a running engine. |
| HLD labs | Passed browser rendering | All 13 screens rendered topology and telemetry. Payment shard scaling and primary failure changed the metrics as expected. Models are illustrative. |
| Study tools | Passed | Browser exercised five trade-off drills, incident actions, mock pacing and question search, note persistence and study hub. Earlier checks covered roadmap generation, export and mobile layout. |
| Automated application checks | Passed | `node verify-app.cjs` checks content coverage, starters, review intervals, pacing, calculations, escaping and HTTP rejection. See `app-test-results.json`. |
| Production readiness | Partial | Browser-local persistence is the default. No SQLite synchronization backend or production security audit is included. HLD estimates require real load testing. |

The Java runner requires Docker and fails closed when unavailable. The sandbox integration suite includes network, filesystem, deadline and output-limit probes. Its blocked result is recorded in `sandbox-test-results.json`.

Review intervals use the requested initial 1, 3, 7 and 21 days followed by an ease-adjusted schedule. Java stress tests exercise selected schedules and cannot establish correctness for every possible interleaving.
