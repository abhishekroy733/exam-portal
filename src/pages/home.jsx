import './home.css';
import { useNavigate } from "react-router-dom";
import logo from '../assets/logo.png';

function Home() {
  const navigate = useNavigate();

  function goToRegister() {
    navigate("/register");
  }

  function goToLogin() {
    navigate("/login");
  }

  return (
    <div className="container">
      <div className="header">
        <img src={logo} alt="Logo" className="logo" />
        <h2 className="brand-name">JEE-JOY</h2>
      </div>

      <div className="heading">
        <h1>
          Welcome To
          <br />
          the exam
          <br />
          portal
        </h1>
      </div>

      <div className="button-row">
        <button className="action-btn" onClick={goToLogin}>
          Login
        </button>
        <button className="action-btn" onClick={goToRegister}>
          Register
        </button>
      </div>

    </div>
  );
}

export default Home;