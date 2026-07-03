import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';

function QuestionPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const examName = searchParams.get('exam') || 'JEE Mock Test 1';
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [reviewMarks, setReviewMarks] = useState({});
  const [secondsLeft, setSecondsLeft] = useState(180 * 60);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadQuestions = async () => {
      try {
        const response = await fetch(`/questions?exam=${encodeURIComponent(examName)}`);
        if (!response.ok) {
          throw new Error('Failed to load questions');
        }

        const data = await response.json();
        setQuestions(data);
      } catch (err) {
        setError(err.message || 'Failed to load questions');
      } finally {
        setLoading(false);
      }
    };

    loadQuestions();
  }, [examName]);

  useEffect(() => {
    const currentUser = localStorage.getItem('userEmail');
    if (!currentUser) {
      navigate('/login');
    }
  }, [navigate]);

  useEffect(() => {
    const storageKey = `examTimer:${examName}`;
    const storedStart = Number(localStorage.getItem(`${storageKey}:start`) || 0);
    const storedRemaining = Number(localStorage.getItem(`${storageKey}:remaining`) || 0);

    if (storedStart && storedRemaining > 0) {
      const elapsed = Math.floor((Date.now() - storedStart) / 1000);
      const remaining = Math.max(storedRemaining - elapsed, 0);
      setSecondsLeft(remaining);
    } else {
      const initialSeconds = 180 * 60;
      localStorage.setItem(`${storageKey}:start`, Date.now().toString());
      localStorage.setItem(`${storageKey}:remaining`, initialSeconds.toString());
      setSecondsLeft(initialSeconds);
    }
  }, [examName]);

  useEffect(() => {
    const storageKey = `examTimer:${examName}`;
    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        const next = prev <= 1 ? 0 : prev - 1;
        localStorage.setItem(`${storageKey}:remaining`, next.toString());
        if (next <= 0) {
          clearInterval(interval);
          handleSubmit();
        }
        return next;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [examName]);

  const currentQuestion = questions[currentIndex];

  const handleOptionSelect = (optionKey) => {
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: optionKey,
    }));
  };

  const handleToggleReview = () => {
    setReviewMarks((prev) => ({
      ...prev,
      [currentQuestion.id]: !prev[currentQuestion.id],
    }));
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const getAttemptCounts = () => {
    const attempted = Object.keys(answers).length;
    const total = questions.length;
    const review = Object.values(reviewMarks).filter(Boolean).length;
    return {
      attempted,
      notAttempted: total - attempted,
      review,
    };
  };

  const formatTime = (seconds) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs
      .toString()
      .padStart(2, '0')}`;
  };

  const handleSubmit = async () => {
    const userEmail = localStorage.getItem('userEmail');
    if (!userEmail) {
      navigate('/login');
      return;
    }

    try {
      const response = await fetch('/submit-attempt', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: userEmail,
          examName,
          answers,
        }),
      });

      const text = await response.text();
      let data = {};
      try {
        data = JSON.parse(text);
      } catch {
        data = { message: text };
      }

      if (!response.ok) {
        throw new Error(data.message || 'Submission failed.');
      }

      navigate('/final', {
        state: {
          examName,
          questions,
          answers,
          ...data,
        },
      });
    } catch (err) {
      setError(err.message || 'Submission failed.');
    }
  };

  if (loading) {
    return <div style={{ padding: '2rem', fontSize: '1.1rem' }}>Loading questions...</div>;
  }

  if (error) {
    return <div style={{ padding: '2rem', color: 'crimson' }}>{error}</div>;
  }

  if (!currentQuestion) {
    return <div style={{ padding: '2rem' }}>No questions available for this exam.</div>;
  }

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(180deg, #0f172a 0%, #111827 100%)', padding: '2rem 1rem' }}>
      <div style={{ maxWidth: '900px', margin: '0 auto', padding: '2rem', background: 'rgba(15, 23, 42, 0.92)', borderRadius: '24px', boxShadow: '0 30px 80px rgba(15, 23, 42, 0.5)', border: '1px solid rgba(148, 163, 184, 0.16)', backdropFilter: 'blur(16px)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.2rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h2 style={{ margin: 0, color: '#7dd3fc' }}>{examName}</h2>
            <p style={{ margin: '0.35rem 0 0', color: '#cbd5e1' }}>
              Question {currentIndex + 1} of {questions.length}
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <div style={{ background: 'rgba(56, 189, 248, 0.15)', color: '#38bdf8', padding: '0.55rem 1rem', borderRadius: '999px', fontWeight: 700 }}>
              Time left: {formatTime(secondsLeft)}
            </div>
            <div style={{ background: 'rgba(16, 185, 129, 0.12)', color: '#4ade80', padding: '0.55rem 1rem', borderRadius: '999px', fontWeight: 700 }}>
              {getAttemptCounts().attempted} attempted
            </div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1rem', marginBottom: '1rem', padding: '1rem', background: 'rgba(255,255,255,0.04)', borderRadius: '18px', border: '1px solid rgba(148, 163, 184, 0.12)' }}>
          <div style={{ color: '#cbd5e1' }}>Reviewed: <strong>{getAttemptCounts().review}</strong></div>
          <div style={{ color: '#cbd5e1' }}>Not attempted: <strong>{getAttemptCounts().notAttempted}</strong></div>
          <button onClick={handleToggleReview} style={{ alignSelf: 'start', padding: '0.75rem 1rem', borderRadius: '14px', background: reviewMarks[currentQuestion.id] ? 'rgba(248, 113, 113, 0.16)' : 'rgba(59, 130, 246, 0.16)', border: '1px solid rgba(148, 163, 184, 0.18)', color: '#e2e8f0', cursor: 'pointer' }}>
            {reviewMarks[currentQuestion.id] ? 'Remove Review Mark' : 'Mark for Review'}
          </button>
        </div>

        <div style={{ background: 'rgba(148, 163, 184, 0.08)', border: '1px solid rgba(148, 163, 184, 0.12)', borderRadius: '20px', padding: '1.6rem', marginBottom: '1.4rem' }}>
          <h3 style={{ margin: '0 0 0.85rem', color: '#e2e8f0', lineHeight: 1.6 }}>{currentQuestion.question_text}</h3>
          <p style={{ margin: 0, color: '#cbd5e1', fontSize: '0.98rem' }}>Choose the best answer from the options below.</p>
        </div>

        <div style={{ display: 'grid', gap: '0.95rem' }}>
          {['option_a', 'option_b', 'option_c', 'option_d'].map((key) => (
            <button
              key={key}
              onClick={() => handleOptionSelect(key)}
              style={{
                padding: '1.05rem 1.1rem',
                textAlign: 'left',
                border: answers[currentQuestion.id] === key ? '2px solid #38bdf8' : '1px solid rgba(148, 163, 184, 0.3)',
                borderRadius: '16px',
                background: answers[currentQuestion.id] === key ? 'rgba(56, 189, 248, 0.12)' : 'rgba(15, 23, 42, 0.85)',
                color: '#e2e8f0',
                cursor: 'pointer',
                boxShadow: answers[currentQuestion.id] === key ? '0 14px 30px rgba(56, 189, 248, 0.12)' : '0 10px 20px rgba(15, 23, 42, 0.15)',
                transition: 'all 0.2s ease',
              }}
            >
              <span style={{ fontWeight: 700, marginRight: '0.7rem', color: '#93c5fd' }}>{key.toUpperCase().replace('_', '')}.</span>
              {currentQuestion[key]}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1.6rem', gap: '0.8rem', flexWrap: 'wrap' }}>
          <button onClick={handlePrevious} disabled={currentIndex === 0} style={{ padding: '0.9rem 1.3rem', borderRadius: '14px', border: '1px solid rgba(148, 163, 184, 0.25)', background: currentIndex === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.08)', color: currentIndex === 0 ? '#64748b' : '#f8fafc', cursor: currentIndex === 0 ? 'not-allowed' : 'pointer' }}>
            Previous
          </button>

          {currentIndex < questions.length - 1 ? (
            <button onClick={handleNext} style={{ padding: '0.9rem 1.3rem', borderRadius: '14px', border: 'none', background: 'linear-gradient(135deg, #38bdf8 0%, #0ea5e9 100%)', color: '#0f172a', cursor: 'pointer' }}>
              Next
            </button>
          ) : (
            <button onClick={handleSubmit} style={{ padding: '0.9rem 1.3rem', borderRadius: '14px', border: 'none', background: 'linear-gradient(135deg, #22c55e 0%, #16a34a 100%)', color: '#f8fafc', cursor: 'pointer' }}>
              Submit Exam
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default QuestionPage;
