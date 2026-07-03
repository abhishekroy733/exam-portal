import "./final.css";
import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

function Final() {
  const location = useLocation();
  const navigate = useNavigate();
  const [confirmed, setConfirmed] = useState(false);
  const questions = location.state?.questions || [];
  const answers = location.state?.answers || {};
  const examName = location.state?.examName || 'JEE Mock Test 1';
  const normalizeAnswer = (value) => {
    if (!value) return '';
    if (typeof value === 'string' && value.startsWith('option_')) {
      return value.replace('option_', '').toUpperCase();
    }
    return value.toUpperCase();
  };

  const correct = location.state?.correct ?? questions.filter((question) => normalizeAnswer(answers[question.id]) === question.correct_answer).length;
  const unanswered = location.state?.unanswered ?? questions.length - Object.keys(answers).length;

  return (
    <div className="final-container">

      <div className="final-card">

        <h1>Submit Examination</h1>

        <p className="warning">
          Please review your examination summary before submitting.
          Once submitted, you will not be able to modify your answers.
        </p>

        <div className="summary-grid">

          <div className="summary-box attempted">
            <h2>{questions.length - unanswered}</h2>
            <p>Attempted</p>
          </div>

          <div className="summary-box not-attempted">
            <h2>{unanswered}</h2>
            <p>Not Attempted</p>
          </div>

          <div className="summary-box review">
            <h2>{correct}</h2>
            <p>Correct</p>
          </div>

          <div className="summary-box remaining">
            <h2>{questions.length}</h2>
            <p>Total Questions</p>
          </div>

        </div>

        <div className="confirmation">
          <p className="warning-message">
            Please confirm your submission. Once you go to Dashboard, your exam submission is final and cannot be changed.
          </p>

          <div className="confirmation-control">
            <input
              type="checkbox"
              id="confirm"
              checked={confirmed}
              onChange={(e) => setConfirmed(e.target.checked)}
            />
            <label htmlFor="confirm">
              I confirm that I really want to submit this exam and understand it is final.
            </label>
          </div>
        </div>

        <div className="buttons">
          <button
            className="submit-btn"
            disabled={!confirmed}
            onClick={() => navigate('/dashboard')}
          >
            Confirm and Go to Dashboard
          </button>
        </div>

      </div>

    </div>
  );
}

export default Final;