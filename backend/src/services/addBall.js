const Ball = require("../models/Ball");
const Match = require("../models/Match");
const { broadcast } = require("./wsHub");
const players = require("../config/players");
const {
  MAX_OVERS,
  BALLS_PER_OVER,
  MAX_WICKETS,
} = require("../config/matchConfig");
const { scorePredictions } = require("./scorePrediction");
const { processCommentary } = require("./commentary");

function swapStrike(match) {
  const temp = match.strikerIndex;

  match.strikerIndex = match.nonStrikerIndex;

  match.nonStrikerIndex = temp;
}

exports.addBall = async (matchId, runs, isWicket, extraType = null) => {
  const match = await Match.findById(matchId);
  if (!match) {
    return null;
  }
  if (match.wickets >= MAX_WICKETS || match.currentOver >= MAX_OVERS) {
    if (match.innings === 2) {
      match.innings = 1;
      match.matchCycle += 1;
      match.overStarted = false;
    } else {
      match.innings = 2;
    }
    match.runs = 0;
    match.wickets = 0;
    match.currentOver = 0;
    match.currentBall = 0;
    match.strikerIndex = 0;
    match.nonStrikerIndex = 1;
    match.nextBatterIndex = 2;
  }
  const battingTeam = match.innings === 1 ? match.teamA : match.teamB;

  const bowlingTeam = match.innings === 1 ? match.teamB : match.teamA;

  const battingPlayers = players[battingTeam];
  const bowlingPlayers = players[bowlingTeam];
  const batsman = battingPlayers[match.strikerIndex];
  const bowlers = bowlingPlayers.slice(-5);
  const bowler = bowlers[match.currentOver % bowlers.length];
  const isLegal = extraType === null;
  const batterRuns = isLegal ? runs : 0;
  match.lastSeq += 1;
  match.overStarted = true;
  if (isLegal) {
    match.currentBall += 1;
  }
  match.runs += runs;
  if (isWicket) {
    match.wickets += 1;
  }
  const ball = await Ball.create({
    matchId,
    matchCycle: match.matchCycle,
    runs,
    batterRuns,
    isWicket,
    isLegal,
    extraType,
    seq: match.lastSeq,
    ballinOver: match.currentBall,
    over: match.currentOver,
    label: extraType || (isWicket ? "W" : String(runs)),
    innings: match.innings,
    batsman,
    bowler,
  });
  if (isWicket) {
    if (match.wickets < MAX_WICKETS) {
      match.strikerIndex = match.nextBatterIndex;
      match.nextBatterIndex += 1;
    }
  } else if (batterRuns % 2 !== 0) {
    swapStrike(match);
  }
  if (match.lastSeq > 100) {
    // await Ball.deleteMany({matchId,seq: { $lte: match.lastSeq - 100 },});
  }
  // console.log("Ball",ball)
  if (isLegal && match.currentBall == BALLS_PER_OVER) {
    match.currentOver += 1;
    match.currentBall = 0;
    match.overStarted = false;
    swapStrike(match);
  }
  await match.save();
  broadcast({
    ...ball.toObject(),
    scoreboard: {
      runs: match.runs,
      wickets: match.wickets,
      currentOver: match.currentOver,
      currentBall: match.currentBall,
      overStarted: match.overStarted,
      innings: match.innings,
      matchCycle: match.matchCycle,
      lastSeq: match.lastSeq,
      strikerIndex: match.strikerIndex,
      nonStrikerIndex: match.nonStrikerIndex,
    },
  });

  processCommentary(ball).catch((error) => {
    console.error("Commentary processing failed", error.message);
  });
  if (isLegal && ball.ballinOver === BALLS_PER_OVER) {
    scorePredictions(
      ball.matchId,
      ball.matchCycle,
      ball.innings,
      ball.over,
    ).catch((error) => {
      console.log("Scoring failed", error);
    });
  }
  return ball;
};
