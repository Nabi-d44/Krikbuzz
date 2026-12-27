const Match = require("../models/Match");
const Ball = require("../models/Ball");
const players = require("../config/players");

const {
  BALLS_PER_OVER,
  MAX_OVERS,
  MAX_WICKETS,
} = require("../config/matchConfig");

const { identifyIntent, getTopScorer } = require("../services/askMatch");

exports.askMatch = async (req, res) => {
  try {
    const { question } = req.body || {};
    if (
      typeof question !== "string" ||
      !question.trim() ||
      question.length > 300
    ) {
      return res.status(400).json({ message: "Invalid question" });
    }
    let intent;
    try {
      intent = await identifyIntent(question);
    } catch (error) {
      return res.status(503).json({ answer: "AI is temporarily unavailable." });
    }
    const match = await Match.findById(req.params.id);

    if (!match) {
      return res.status(404).json({ message: "Match not found" });
    }
    const filter = {
      matchId: match._id,
      matchCycle: match.matchCycle,
      innings: match.innings,
      seq: { $lte: match.lastSeq },
    };
    let answer;
    switch (intent) {
      case "SCORE":
        answer = `The current score is ${match.runs}/${match.wickets}.`;
        break;

      case "WICKETS":
        answer = `${match.wickets} wickets have fallen.`;
        break;

      case "OVERS":
        answer = `${match.currentOver}.${match.currentBall} overs completed.`;
        break;

      case "TOP_SCORER": {
        const player = await getTopScorer(match);

        answer = player
          ? `${player._id} leads the scoring with ${player.runs} runs.`
          : "No batting data available yet.";

        break;
      }

      case "SIXES": {
        const sixes = await Ball.countDocuments({
          ...filter,
          runs: 6,
        });

        answer = `${sixes} sixes have been hit in this innings.`;
        break;
      }

      case "FOURS": {
        const fours = await Ball.countDocuments({
          ...filter,
          runs: 4,
        });

        answer = `${fours} fours have been hit in this innings.`;
        break;
      }

      case "RUN_RATE": {
        const totalBalls =
          match.currentOver * BALLS_PER_OVER + match.currentBall;

        const runRate =
          totalBalls > 0
            ? ((match.runs * BALLS_PER_OVER) / totalBalls).toFixed(2)
            : "0.00";

        answer = `The current run rate is ${runRate}.`;
        break;
      }

      case "LAST_BALL": {
        const ball = await Ball.findOne(filter).sort({ seq: -1 }).lean();

        if (!ball) {
          answer = "No deliveries recorded yet.";
        } else if (ball.extraType === "WD") {
          answer = "The last delivery was a wide.";
        } else if (ball.extraType === "NB") {
          answer = "The last delivery was a no-ball.";
        } else if (ball.isWicket) {
          answer = "A wicket fell on the last delivery.";
        } else {
          answer = `The last delivery produced ${ball.runs} runs.`;
        }

        break;
      }

      case "CURRENT_BATSMEN": {
        if (match.wickets >= MAX_WICKETS || match.currentOver >= MAX_OVERS) {
          answer = "The innings has ended.";
          break;
        }

        const team = match.innings === 1 ? match.teamA : match.teamB;

        const striker = players[team][match.strikerIndex];

        const nonStriker = players[team][match.nonStrikerIndex];

        answer = `${striker} and ${nonStriker} are batting. ${striker} is on strike.`;

        break;
      }

      default:
        answer = "I cannot answer that from the available match data.";
    }
    return res.status(200).json({ answer });
  } catch (error) {
    console.error(error.message);

    return res
      .status(500)
      .json({ answer: "Could not retrieve match information." });
  }
};
