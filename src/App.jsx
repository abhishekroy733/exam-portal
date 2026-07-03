import Login from './pages/login';
import Register from './pages/register';
import Home from './pages/home';
import Dashboard from './pages/dashboard';
import Instruction from './pages/instruction';
import QuestionPage from './pages/question';
import Final from './pages/final';
import { Routes, Route } from "react-router-dom";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/instruction" element={<Instruction />} />
      <Route path="/question" element={<QuestionPage />} />
      <Route path="/final" element={<Final />} />
    </Routes>
  );
}

export default App;