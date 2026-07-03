import "./instruction.css";
import { useNavigate, useSearchParams } from 'react-router-dom';

function Instruction() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const examName = searchParams.get('exam') || 'JEE Mock Test 1';

  return (
    <div className="instruction-container">
      <div className="instruction-card">

        <h1>Exam Instructions</h1>

        <hr />

        <h3>General Instructions</h3>

        <ul>
          <li>The examination consists of <strong>60 Multiple Choice Questions.</strong></li>

          <li>Each subject includes <strong>10 numerical-type questions</strong>, and you must answer only <strong>5 out of 10</strong> in each subject.</li>

          <li>Total duration of the examination is <strong>3 Hours (180 Minutes).</strong></li>

          <li>Each correct answer carries <strong>4 Marks.</strong></li>

          <li>Each incorrect answer in multiple choice question answer carries <strong>-1 Mark.</strong></li>

          <li>No marks will be deducted for unanswered questions.</li>

          <li>You may navigate between questions using the <strong>Previous</strong> and <strong>Next</strong> buttons.</li>

          <li>You can mark questions for review and revisit them later.</li>

          <li>Do not refresh or close your browser during the examination.</li>

          <li>Your exam may be submitted automatically if the timer expires.</li>

          <li>Click the <strong>Submit Exam</strong> button only after reviewing all your answers.</li>
        </ul>

        <div className="exam-info">

          <div className="info-box">
            <h4>Exam Name</h4>
            <p>{examName}</p>
          </div>

          <div className="info-box">
            <h4>Duration</h4>
            <p>180 Minutes</p>
          </div>

          <div className="info-box">
            <h4>Total Questions</h4>
            <p>90</p>
          </div>

          <div className="info-box">
            <h4>Total Marks</h4>
            <p>300</p>
          </div>

        </div>

        <button className="start-btn" onClick={() => navigate(`/question?exam=${encodeURIComponent(examName)}`)}>
          Start Exam
        </button>

      </div>
    </div>
  );
}

export default Instruction;