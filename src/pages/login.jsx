import './login.css';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

function Login() {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [status, setStatus] = useState({ loading: false, error: '', success: '' });
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setStatus({ loading: false, error: '', success: '' });

    if (!formData.email || !formData.password) {
      setStatus({ loading: false, error: 'Please enter email and password.', success: '' });
      return;
    }

    setStatus({ loading: true, error: '', success: '' });

    try {
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password
        })
      });

      const text = await response.text();
      let data = {};
      try {
        data = text ? JSON.parse(text) : {};
      } catch {
        data = {};
      }

      if (!response.ok) {
        throw new Error(data.message || response.statusText || 'Login failed.');
      }

      localStorage.setItem('isLoggedIn', 'true');
      localStorage.setItem('userEmail', formData.email);

      setStatus({ loading: false, error: '', success: data.message || 'Login successful!' });
      setFormData({ email: '', password: '' });
      navigate('/dashboard');
    } catch (err) {
      setStatus({ loading: false, error: err.message || 'Network error.', success: '' });
    }
  };

  return (
    <div className="login-container">
      <h1>Welcome Back</h1>
      <h2>Login to Your Account</h2>

      <form onSubmit={handleSubmit} className="login-form">
        <div className="form-group">
          <label htmlFor="email">Email Address</label>
          <input
            type="email"
            id="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="Enter your email"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="password">Password</label>
          <input
            type="password"
            id="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="Enter your password"
            required
          />
        </div>

        {status.error && <p className="form-error">{status.error}</p>}
        {status.success && <p className="form-success">{status.success}</p>}

        <button type="submit" className="submit-btn" disabled={status.loading}>
          {status.loading ? 'Logging in...' : 'Login'}
        </button>
      </form>

      <p className="signup-link">
        Don't have an account? <Link to="/register">Sign up here</Link>
      </p>
    </div>
  );
}

export default Login;