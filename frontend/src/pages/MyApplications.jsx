import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { applicationsAPI } from '../services/api';

const MyApplications = () => {
  const { user, isJobSeeker } = useAuth();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isJobSeeker) {
      fetchMyApplications();
    }
  }, [isJobSeeker]);

  const fetchMyApplications = async () => {
    try {
      setLoading(true);
      const response = await applicationsAPI.getMyApplications();
      setApplications(response.data.data || []);
    } catch (error) {
      console.error('Error fetching applications:', error);
      setError('Failed to load applications');
    } finally {
      setLoading(false);
    }
  };

  if (!isJobSeeker) {
    return (
      <div style={styles.container}>
        <div style={styles.error}>
          <h2>Access Denied</h2>
          <p>Only job seekers can view applications.</p>
          <Link to="/dashboard" style={styles.backLink}>Go to Dashboard</Link>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div style={styles.container}>
        <div style={styles.loading}>Loading your applications...</div>
      </div>
    );
  }

  const getStatusStyle = (status) => {
    const statusStyles = {
      pending: { backgroundColor: '#fff3cd', color: '#856404' },
      reviewed: { backgroundColor: '#d1ecf1', color: '#0c5460' },
      accepted: { backgroundColor: '#d4edda', color: '#155724' },
      rejected: { backgroundColor: '#f8d7da', color: '#721c24' }
    };
    return statusStyles[status] || statusStyles.pending;
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>My Applications</h1>
        <p style={styles.subtitle}>
          Track your job applications - {applications.length} total
        </p>
      </div>

      {error && (
        <div style={styles.errorMsg}>
          {error}
        </div>
      )}

      <div style={styles.applicationsList}>
        {applications.length === 0 ? (
          <div style={styles.noApplications}>
            <h3>No applications yet</h3>
            <p>Start applying to jobs to see them here!</p>
            <Link to="/jobs" style={styles.primaryBtn}>
              Browse Jobs
            </Link>
          </div>
        ) : (
          applications.map(application => (
            <div key={application._id} style={styles.applicationCard}>
              <div style={styles.applicationHeader}>
                <div style={styles.jobInfo}>
                  <h3 style={styles.jobTitle}>
                    <Link to={`/jobs/${application.job?._id}`} style={styles.jobLink}>
                      {application.job?.title}
                    </Link>
                  </h3>
                  <p style={styles.company}>{application.job?.company}</p>
                  <p style={styles.location}>{application.job?.location}</p>
                </div>
                <div style={styles.applicationMeta}>
                  <span style={{
                    ...styles.status,
                    ...getStatusStyle(application.status)
                  }}>
                    {application.status}
                  </span>
                  <p style={styles.appliedDate}>
                    Applied: {new Date(application.appliedAt).toLocaleDateString()}
                  </p>
                </div>
              </div>

              <div style={styles.applicationDetails}>
                <div style={styles.coverLetter}>
                  <h4>Cover Letter:</h4>
                  <p>{application.coverLetter}</p>
                </div>
                
                <div style={styles.resume}>
                  <h4>Resume:</h4>
                  <p>{application.resume || 'No resume uploaded'}</p>
                </div>
              </div>

              {application.status === 'accepted' && (
                <div style={styles.acceptedNote}>
                  🎉 Congratulations! Your application has been accepted!
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

const styles = {
  container: {
    maxWidth: '1000px',
    margin: '0 auto',
    padding: '2rem',
    minHeight: '80vh'
  },
  header: {
    textAlign: 'center',
    marginBottom: '3rem'
  },
  title: {
    fontSize: '2.5rem',
    color: '#2c3e50',
    marginBottom: '0.5rem'
  },
  subtitle: {
    fontSize: '1.2rem',
    color: '#7f8c8d'
  },
  applicationsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem'
  },
  applicationCard: {
    backgroundColor: 'white',
    padding: '2rem',
    borderRadius: '8px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
    borderLeft: '4px solid #3498db'
  },
  applicationHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '1.5rem'
  },
  jobInfo: {
    flex: 1
  },
  jobTitle: {
    fontSize: '1.5rem',
    color: '#2c3e50',
    margin: '0 0 0.5rem 0'
  },
  jobLink: {
    color: '#2c3e50',
    textDecoration: 'none'
  },
  company: {
    fontSize: '1.2rem',
    color: '#34495e',
    margin: '0 0 0.25rem 0',
    fontWeight: 'bold'
  },
  location: {
    color: '#7f8c8d',
    margin: 0
  },
  applicationMeta: {
    textAlign: 'right'
  },
  status: {
    padding: '6px 12px',
    borderRadius: '20px',
    fontSize: '0.9rem',
    fontWeight: 'bold',
    display: 'inline-block',
    marginBottom: '0.5rem'
  },
  appliedDate: {
    color: '#7f8c8d',
    fontSize: '0.9rem',
    margin: 0
  },
  applicationDetails: {
    borderTop: '1px solid #ecf0f1',
    paddingTop: '1.5rem'
  },
  coverLetter: {
    marginBottom: '1rem'
  },
  resume: {
    marginBottom: '1rem'
  },
  acceptedNote: {
    backgroundColor: '#d4edda',
    color: '#155724',
    padding: '1rem',
    borderRadius: '4px',
    marginTop: '1rem',
    fontWeight: 'bold'
  },
  noApplications: {
    textAlign: 'center',
    padding: '3rem',
    backgroundColor: 'white',
    borderRadius: '8px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
  },
  primaryBtn: {
    backgroundColor: '#3498db',
    color: 'white',
    padding: '12px 24px',
    borderRadius: '4px',
    textDecoration: 'none',
    fontWeight: 'bold',
    display: 'inline-block',
    marginTop: '1rem'
  },
  error: {
    textAlign: 'center',
    padding: '3rem',
    backgroundColor: 'white',
    borderRadius: '8px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
  },
  errorMsg: {
    backgroundColor: '#e74c3c',
    color: 'white',
    padding: '12px',
    borderRadius: '4px',
    marginBottom: '1rem',
    textAlign: 'center'
  },
  loading: {
    textAlign: 'center',
    padding: '3rem',
    fontSize: '1.2rem',
    color: '#7f8c8d'
  },
  backLink: {
    color: '#3498db',
    textDecoration: 'none',
    fontWeight: 'bold'
  }
};

export default MyApplications;