import { Crosshair } from "lucide-react"
import { useState } from "react";
import { useSelector } from "react-redux";
import { submitPrediction } from "../apis/predictionApi";

const Prediction = ({ match,nextOver,onLogin }) => {
  const { user } = useSelector((state) => state.auth);

  const [selectedBucket, setSelectedBucket] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const buckets = ["0-5", "6-10", "11+"];

  const handlePrediction = async () => {
    if (!selectedBucket || submitting) return;

    try {
      setSubmitting(true);
      setError("");

      await submitPrediction(match._id,match.innings,nextOver,selectedBucket);

      setSuccess(`Prediction submitted: ${selectedBucket} runs`);
    } catch (error) {
      setError(error.response?.data?.message || "Prediction failed");
    } finally {
      setSubmitting(false);
    }
  };

  const closed = nextOver >= 10 || match.wickets >= 10
  return <section className="panel pad predict">
    <h2><Crosshair/>Predict the over</h2>
    {closed ? <p>Predictions are closed for this innings.</p> : <>
      <p>How many runs in <strong>over {nextOver + 1}</strong>?</p>
      <div className="choices">
        {buckets.map(bucket => <button key={bucket} aria-pressed={selectedBucket === bucket}
          disabled={submitting || !!success} onClick={() => setSelectedBucket(bucket)}>{bucket}</button>)}
      </div>
      {success ? <p role="status">{success}</p> :
        <button className="primary w-full" onClick={user ? handlePrediction : onLogin}
          disabled={submitting || (!!user && !selectedBucket)}>
          {!user ? "Sign in to predict" : submitting ? "Submitting..." : "Submit prediction"}
        </button>}
      {error && <p role="alert">{error}</p>}
      <small>Exact +10 pts &middot; Adjacent +3 pts</small>
    </>}
  </section>
}
export default Prediction
