import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import Login from './components/Login';
import PsychometricTest from './components/PsychometricTest';
import Home from './components/Home';
import Register from './components/Register';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/psychometric-test" element={<PsychometricTest />} />
        <Route path="/home" element={<Home />} />
      </Routes>
    </Router>
  );
}

export default App;