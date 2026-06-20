import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import MoodFinder from './pages/MoodFinder';
import WatchParty from './pages/WatchParty';
import Quiz from './pages/Quiz';
import Login from './pages/Login';
import Leaderboard from './pages/Leaderboard';
import Profile from './pages/Profile';
import Discover from './pages/Discover';
import { AuthProvider } from './AuthContext';

import { Toaster } from 'react-hot-toast';

function App() {
  return (
    <Router>
      <Toaster position="bottom-right" toastOptions={{ style: { background: 'var(--glass-bg)', color: '#fff', border: '1px solid var(--glass-border)' } }} />
      <Navbar />
      <main className="container animate-fade-in">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/mood" element={<MoodFinder />} />
          <Route path="/party" element={<WatchParty />} />
          <Route path="/quiz" element={<Quiz />} />
          <Route path="/login" element={<Login />} />
          <Route path="/leaderboard" element={<Leaderboard />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/discover" element={<Discover />} />
        </Routes>
      </main>
    </Router>
  );
}

export default App;
