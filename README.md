# 🏏 Krikbuzz Live

A real-time cricket match centre built with React, Node.js,
MongoDB, WebSockets and Groq-powered LLMs.

Fans can follow live cricket scores, receive ball-by-ball
commentary, predict upcoming overs, compete on a leaderboard,
chat with other fans and ask questions about the ongoing match.

## Live Application

- Frontend: https://krikbuzz-3gxc.onrender.com
- Backend: https://krikbuzz-backend-ym9v.onrender.com
- Health: https://krikbuzz-backend-ym9v.onrender.com/api/health
- Repository: https://github.com/Nabi-d44/Krikbuzz

## Features

### Live Match Centre

- Continuous simulated India vs Australia T10 match.
- Live scores, wickets, overs and current run rate.
- Legal delivery tracking, including wides and no-balls.
- Batter strike rotation and bowler assignment.
- Persistent ball-by-ball history.
- Automatic innings transitions and match looping.

### Real-time Communication

- Native WebSockets using the ws library.
- Match-specific WebSocket rooms.
- Monotonically increasing delivery sequence numbers.
- Automatic reconnection and missed delivery replay.
- Live scoreboard, commentary, chat and leaderboard updates.

### Authentication

- User registration and login.
- Password hashing using bcrypt.
- JWT authentication.
- Bearer token and HTTP-only cookie support.
- Redux Toolkit authentication state.
- Server-side fan and admin authorization.

### Predictions

Fans predict the total runs in an upcoming over.

| Bucket | Runs |
|---|---|
| 0-5 | Zero to five |
| 6-10 | Six to ten |
| 11+ | Eleven or more |

Scoring rules:

- Correct bucket earns 10 points.
- Adjacent bucket earns 3 points.
- Incorrect bucket earns 0 points.

MongoDB compound unique indexes prevent duplicate predictions
for the same user, match cycle, innings and over.

Predictions are evaluated automatically after completed overs.

### Fan Chat

- Real-time chat using WebSockets.
- Persistent message history.
- Latest 50 messages retrieved on connection.
- Sliding window rate limiting of five requests per ten seconds
  per authenticated user.
- AI-powered content moderation.
- Local moderation fallback during provider failures.

### AI Commentary

Groq generates cricket commentary from structured delivery data.

Commentary generation runs asynchronously so the scoreboard
does not wait for an LLM response.

A deterministic fallback provides commentary when the AI
provider is unavailable or the application throttles requests
to respect provider quotas.

### Ask the Match

Fans can ask natural-language questions such as:

- Who is the top scorer?
- What is the current run rate?
- How many sixes have been hit?
- Who is batting?
- What happened on the last ball?

The application uses predefined intent matching and LLM-based
intent classification.

MongoDB queries and JavaScript calculations produce numerical
answers. Unsupported questions receive a refusal.

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite |
| Styling | Tailwind CSS, shadcn/ui |
| State management | Redux Toolkit, React Hooks |
| Backend | Node.js, Express |
| Database | MongoDB, Mongoose |
| Real-time | WebSockets (ws) |
| Authentication | JWT, bcrypt |
| AI provider | Groq |
| Deployment | Render |

## Project Structure

```text
Krikbuzz/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middlewares/
│   │   ├── models/
│   │   ├── routes/
│   │   └── services/
│   ├── tests/
│   ├── app.js
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── apis/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── pages/
│   │   └── redux/
│   └── package.json
├── README.md
└── ARCHITECTURE.md
```

## Local Installation

### Prerequisites

- Node.js 24
- npm
- MongoDB connection URI
- Groq API key

### Clone the repository

```bash
git clone https://github.com/Nabi-d44/Krikbuzz.git
cd Krikbuzz
```

### Backend setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend directory.

```env
PORT=5008
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
GROQ_API_KEY=your_groq_api_key
```

Start the backend:

```bash
npm start
```

The backend automatically creates the demo match if missing
and starts the ball simulator.

### Frontend setup

Open another terminal from the repository root.

```bash
cd frontend
npm install
```

Create `.env.local` if a custom backend URL is required.

```env
VITE_API_URL=http://localhost:5008
```

Start the frontend:

```bash
npm run dev
```

Open http://localhost:5173 in your browser.

## API Reference

| Method | Endpoint | Authentication |
|---|---|---|
| GET | /api/health | Public |
| POST | /api/auth/signup | Public |
| POST | /api/auth/login | Public |
| GET | /api/auth/me | Required |
| POST | /api/auth/logout | Public |
| GET | /api/matches | Public |
| GET | /api/matches/:id | Public |
| GET | /api/matches/:id/balls?since=0 | Public |
| POST | /api/matches/:id/predictions | Required |
| GET | /api/matches/:id/leaderboard | Public |
| GET | /api/matches/:id/chat | Public |
| POST | /api/matches/:id/chat | Required |
| POST | /api/matches/:id/ask | Public |
| POST | /api/matches/:id/simulate | Admin |

Protected endpoints accept a Bearer token.

```http
Authorization: Bearer <token>
```

## WebSocket Connection

```text
wss://krikbuzz-backend-ym9v.onrender.com/ws?matchId=demo&since=0
```

Supported event types:

- ball
- commentary
- leaderboard
- chat

Clients provide their last received sequence number when
reconnecting to recover missed deliveries.

## Performance Testing

Tests were executed against the deployed backend using Node.js
WebSocket clients.

### Concurrent WebSocket Test

```bash
cd backend
node tests/websocket.test.js
```

| Metric | Observed result |
|---|---:|
| Concurrent clients | 50 |
| Measurement duration | 30 seconds |
| Deliveries measured | 11 |
| Expected ball messages | 550 |
| Received ball messages | 550 |
| Delivery success rate | 100% |
| Average estimated latency | 727 ms |
| Maximum estimated latency | 834 ms |
| Maximum delivery spread | 149 ms |
| Duplicate deliveries | 0 |
| Missing deliveries | 0 |

Latency was estimated using the server-generated delivery
timestamp and the last client receipt timestamp. Measurements
depend on clock synchronization and network conditions.

These results represent one observed test run.

### Reconnection Test

```bash
node tests/reconnect.test.js
```

| Metric | Observed result |
|---|---:|
| Simulated offline duration | 12 seconds |
| Last received sequence | 11387 |
| Expected missed deliveries | 5 |
| Recovered deliveries | 5 |
| Recovery rate | 100% |
| Next consecutive sequence | 11393 |

All five missed deliveries were received in sequence.

## Current Limitations

- WebSocket rooms and rate limiting use single-instance memory.
- AI provider quotas require fallback commentary.
- Local moderation fallback has limited contextual understanding.
- The simulator implements simplified cricket rules.
- Multi-instance Redis synchronization is not implemented.

## Architecture

See [ARCHITECTURE.md](./ARCHITECTURE.md) for implementation
details, design decisions and scaling considerations.