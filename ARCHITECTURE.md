# Krikbuzz Live — Architecture

## 1. System Overview

```mermaid
flowchart TD
    A[React Frontend] --> B[Express REST API]
    A <-->|Real-time events| C[WebSocket Hub]
    B --> D[MongoDB]
    B --> E[Groq LLM]
    F[Ball Simulator] --> G[Ball Processing Service]
    G --> D
    G --> C
    G --> H[Prediction Engine]
    G --> I[AI Commentary]
    H --> C
    I --> E
    I --> C
```

The frontend uses React, Redux Toolkit and custom hooks.
Express handles REST requests, while a WebSocket hub delivers
live events through a shared HTTP server.

MongoDB provides persistent storage for users, matches,
deliveries, predictions and chat messages.

## 2. Live Match Processing

The simulator continuously generates deliveries approximately
every two seconds.

Each delivery receives an increasing sequence number.
Only legal deliveries increment the ball count. Wides and
no-balls contribute extras without increasing legal deliveries.

The updated scoreboard is broadcast immediately after persistence.
Commentary generation and prediction evaluation run asynchronously.

A matchCycle field separates repeated demo matches while
sequence numbers continue increasing across cycles.

## 3. WebSocket Reconnection and Replay

Clients maintain their last received sequence number.

When reconnecting, they provide it through:

```text
/ws?matchId=demo&since=11387
```

The server retrieves missed deliveries using:

```js
Ball.find({
    matchId,
    seq: { $gt: lastSeq }
}).sort({ seq: 1 })
```

Incoming live deliveries are temporarily queued during replay.
Once replay finishes, newer queued deliveries are sent before
normal live streaming resumes.

The frontend ignores duplicate sequence numbers.

Testing recovered all five missed deliveries during a simulated
12-second offline interval.

## 4. Predictions and Leaderboard

Users predict runs for an upcoming over using three buckets.

- Correct prediction earns 10 points.
- Adjacent prediction earns 3 points.
- Incorrect prediction earns 0 points.

A compound unique MongoDB index prevents duplicate predictions
per user, match cycle, innings and over.

Predictions are evaluated after six legal deliveries.
MongoDB aggregation calculates rankings, which are broadcast
through WebSockets.

## 5. AI Integration and Guardrails

### Commentary

Groq generates commentary using structured delivery data.
Generation runs asynchronously to avoid delaying live scores.

Provider request throttling and deterministic fallback commentary
maintain availability during rate limits and API failures.

### Ask the Match

The LLM classifies natural-language questions into predefined
intents. Common questions are matched locally.

MongoDB queries and JavaScript calculations produce the actual
statistics.

For example:

```text
Who is the top scorer?
        ↓
TOP_SCORER
        ↓
MongoDB aggregation
        ↓
Formatted factual answer
```

The backend never directly uses LLM-generated numerical answers.
Unsupported intents receive a refusal.

### Chat Moderation

Messages are classified as ALLOW or BLOCK before persistence.

Abusive messages return HTTP 422. A local moderation filter
provides fallback protection during AI service failures.

## 6. Authentication and Rate Limiting

Passwords are hashed using bcrypt.

JWT-based authentication supports Bearer tokens and HTTP-only
cookies. Server-side middleware enforces fan and admin roles.

Chat uses an in-memory sliding window rate limiter allowing
five requests per authenticated user per ten seconds.
Excess requests return HTTP 429.

## 7. Performance Results

| Metric | Observed Result |
|---|---:|
| Concurrent WebSocket clients | 50 |
| Messages received | 550/550 |
| Average estimated latency | 727 ms |
| Maximum estimated latency | 834 ms |
| Missing deliveries | 0 |
| Duplicate deliveries | 0 |
| Missed-ball recovery | 5/5 |

Results represent one deployed test run. End-to-end latency
estimates depend on clock synchronization.

## 8. Scaling to 100,000 Fans

The current implementation runs on a single Node.js instance.

Expected bottlenecks include WebSocket connection capacity,
network bandwidth, event-loop workload and database load.

Proposed improvements:

- Load balancing across multiple WebSocket instances.
- Redis Pub/Sub for cross-instance event distribution.
- A single simulator worker per match.
- Redis sorted sets for leaderboard caching.
- Distributed rate limiting.
- Background job queues for AI processing.
- Database transactions for consistent delivery persistence.
- WebSocket backpressure handling for slow clients.

MongoDB would remain the durable source for missed-ball replay.

## 9. Current Limitations

- WebSocket rooms and rate limiting are process-local.
- Ball and match updates are separate database writes.
- AI provider quotas require fallback commentary.
- The simulator implements simplified cricket rules.