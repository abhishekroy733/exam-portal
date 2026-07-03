function ExamCard({ title, status, duration, date, time, lastAttempt, onStart }) {
  return (
    <div className="exam-card">
      <h2>{title}</h2>

      <p>
        <strong>Status:</strong> {status}
      </p>

      {duration && (
        <p>
          <strong>Duration:</strong> {duration}
        </p>
      )}

      {date && (
        <p>
          <strong>Date:</strong> {date}
        </p>
      )}

      {time && (
        <p>
          <strong>Time:</strong> {time}
        </p>
      )}

      {lastAttempt ? (
        <p className="last-attempt">
          <strong>Last Score:</strong> {lastAttempt.score} • Correct: {lastAttempt.correct_count} • Wrong: {lastAttempt.wrong_count}
        </p>
      ) : (
        <p className="last-attempt">No attempts yet</p>
      )}

      {status === "LIVE" ? (
        <button onClick={onStart}>Start Exam</button>
      ) : (
        <button>View Details</button>
      )}
    </div>
  );
}

export default ExamCard;