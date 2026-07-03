import './dashboard.css';
import ExamCard from "../components/examcard";
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

function Dashboard() {
  const navigate = useNavigate();
  const [lastAttempts, setLastAttempts] = useState({});

  const exams = [
    {
      id: 1,
      title: "JEE Mock Test 1",
      status: "LIVE",
      duration: "3 Hours"
    },
    {
      id: 2,
      title: "Physics Weekly Test",
      status: "UPCOMING",
      date: "28 June 2026",
      time: "10:00 AM"
    },
    {
      id: 3,
      title: "Chemistry Quiz",
      status: "UPCOMING",
      date: "30 June 2026",
      time: "3:00 PM"
    }
  ];

  useEffect(() => {
    const email = localStorage.getItem('userEmail');
    if (!email) return;

    fetch(`/last-attempts?email=${encodeURIComponent(email)}`)
      .then((res) => res.json())
      .then((data) => {
        const map = {};
        data.forEach((item) => {
          map[item.exam_name] = item;
        });
        setLastAttempts(map);
      })
      .catch(() => {
        setLastAttempts({});
      });
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('userEmail');
    navigate('/login');
  };

  return (
    <div className="dashboard">

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
        <h1>Student Dashboard</h1>
        <button onClick={handleLogout} style={{ padding: '0.6rem 1rem', borderRadius: '8px', border: 'none', background: '#ef4444', color: '#fff', cursor: 'pointer' }}>
          Logout
        </button>
      </div>

      <h2>Available Exams</h2>

      {exams.map((exam) => (
        <ExamCard
          key={exam.id}
          title={exam.title}
          status={exam.status}
          duration={exam.duration}
          date={exam.date}
          time={exam.time}
          lastAttempt={lastAttempts[exam.title]}
          onStart={() => navigate(`/instruction?exam=${encodeURIComponent(exam.title)}`)}
        />
      ))}

    </div>
  );
}

export default Dashboard;