import React from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import MainPage from './components/MainPage/MainPage';
import RegisterPage from './components/RegisterPage/RegisterPage';
import LoginPage from './components/LoginPage/LoginPage';
import DetailsPage from './components/DetailsPage/DetailsPage';
import Profile from './components/Profile/Profile';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';
import Navbar from './components/Navbar/Navbar';

function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="container text-center mt-5 py-5">
      <h1 className="display-4 fw-bold">Welcome to GiftLink</h1>

      <p className="lead mt-3">
        Give your unused household items a new home.
        Share, reuse and make a difference.
      </p>

      <button
        className="btn btn-primary btn-lg mt-4"
        onClick={() => navigate('/app')}
      >
        Get Started
      </button>
    </div>
  );
}

function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/app" element={<MainPage />} />
        <Route path="/app/register" element={<RegisterPage />} />
        <Route path="/app/login" element={<LoginPage />} />
        <Route path="/app/product/:productId" element={<DetailsPage />} />
        <Route path="/app/profile" element={<Profile />} />
      </Routes>
    </>
  );
}

export default App;
