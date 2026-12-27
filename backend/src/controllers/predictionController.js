const { MAX_OVERS, MAX_WICKETS } = require("../config/matchConfig");
const Match = require("../models/Match");
const Prediction = require("../models/Prediction");
const { fetchLeaderboard } = require("../services/leaderboard");

exports.postPrediction = async (req, res) => {
  try {
    const { innings, over, bucket } = req.body || {};
    const match = await Match.findById(req.params.id);
    if (!match) return res.status(404).json({ message: "Match not found" });
    const nextOver =
      match.overStarted || match.currentBall > 0
        ? match.currentOver + 1
        : match.currentOver;
    if (
      Number(innings) != match.innings ||
      Number(over) != nextOver ||
      nextOver >= MAX_OVERS ||
      match.wickets >= MAX_WICKETS
    ) {
      return res
        .status(400)
        .json({ message: "Predictions are closed for this over" });
    }
    const prediction = await Prediction.create({
      userId: req.userId,
      matchId: match._id,
      matchCycle: match.matchCycle,
      innings,
      over,
      bucket,
    });
    res.status(201).json(prediction);
  } catch (error) {
    if (error.code === 11000)
      return res
        .status(409)
        .json({ message: "You already predicted this over" });
    if (error.name === "ValidationError")
      return res.status(400).json({ message: "Invalid bucket" });
    console.log(error);
    res.status(500).json({ message: "Could not save prediction" });
  }
};

exports.getLeaderboard = async (req, res) => {
  try {
    const match = await Match.findById(req.params.id);
    if (!match) {
      return res.status(404).json({ message: "Match not found" });
    }
    const leaderboard = await fetchLeaderboard(match._id, match.matchCycle);
    res.status(200).json(leaderboard);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Couldn't fetch leaderboard" });
  }
};
