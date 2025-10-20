import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Home = () => {
  const { isAuthenticated, user } = useAuth();

  return (
    <div style={styles.container}>
      <section style={styles.hero}>
        <h1 style={styles.title}>Find Your Dream Job</h1>
        <p style={styles.subtitle}>Discover thousands of job opportunities from top companies</p>
        <div style={styles.ctaButtons}>
          <Link to="/jobs" style={styles.primaryBtn}>Browse Jobs</Link>
          {isAuthenticated && user?.userType === 'employer' && (
            <Link to="/post-job" style={styles.secondaryBtn}>Post a Job</Link>
          )}
        </div>
      </section>
    </div>
  );
};

const styles = {
  container: {
    minHeight: '80vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  hero: {
    textAlign: 'center',
    padding: '2rem',
  },
  title: {
    fontSize: '3rem',
    marginBottom: '1rem',
    color: '#2c3e50',
  },
  subtitle: {
    fontSize: '1.2rem',
    marginBottom: '2rem',
    color: '#7f8c8d',
  },
  ctaButtons: {
    display: 'flex',
    gap: '1rem',
    justifyContent: 'center',
  },
  primaryBtn: {
    backgroundColor: '#3498db',
    color: 'white',
    padding: '12px 24px',
    textDecoration: 'none',
    borderRadius: '5px',
    fontWeight: 'bold',
  },
  secondaryBtn: {
    backgroundColor: 'transparent',
    color: '#3498db',
    padding: '12px 24px',
    textDecoration: 'none',
    border: '2px solid #3498db',
    borderRadius: '5px',
    fontWeight: 'bold',
  }
};

export default Home;