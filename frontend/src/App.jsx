import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Header from './components/common/Header';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import JobListing from './pages/JobListing';
import Dashboard from './pages/Dashboard';
import './App.css';
import PostJob from './pages/PostJob';
import JobDetails from './pages/JobDetails';
import MyApplications from './pages/MyApplications';
import EmployerApplications from './pages/EmployerApplications';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Header />
          <main>
            <Routes>
              <Route path="/post-job" element={<PostJob />} />
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/jobs" element={<JobListing />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/jobs/:id" element={<JobDetails />} />
              <Route path="/my-applications" element={<MyApplications />} />
              <Route path="/employer-applications" element={<EmployerApplications />} />
            </Routes>
          </main>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;