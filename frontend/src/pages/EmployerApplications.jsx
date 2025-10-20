import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { applicationsAPI } from '../services/api';

const EmployerApplications = () => {
  const { user, isEmployer } = useAuth();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updating, setUpdating] = useState(null);

  useEffect(() => {
    if (isEmployer) {
      fetchApplications();
    }
  }, [isEmployer]);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      const response = await applicationsAPI.getEmployerApplications();
      setApplications(response.data.data || []);
    } catch (error) {
      console.error('Error fetching applications:', error);
      setError('Failed to load applications');
    } finally {
      setLoading(false);
    }
  };

  const updateApplicationStatus = async (applicationId, newStatus) => {
    try {
      setUpdating(applicationId);
      await applicationsAPI.updateStatus(applicationId, newStatus);
      
      // Update local state
      setApplications(prev => prev.map(app => 
        app._id === applicationId ? { ...app, status: newStatus } : app
      ));
    } catch (error) {
      console.error('Error updating application:', error);
      setError('Failed to update application status');
    } finally {
      setUpdating(null);
    }
  };

  if (!isEmployer) {
    return (
      <div style={styles.container}>
        <div style={styles.error}>
          <h2>Access Denied</h2>
          <p>Only employers can view applications.</p>
          <Link to="/dashboard" style={styles.backLink}>Go to Dashboard</Link>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div style={styles.container}>
        <div style={styles.loading}>Loading applications...</div>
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

  const applicationsByJob = applications.reduce((acc, application) => {
    const jobTitle = application.job?.title || 'Unknown Job';
    if (!acc[jobTitle]) {
      acc[jobTitle] = [];
    }
    acc[jobTitle].push(application);
    return acc;
  }, {});

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>Applications for Your Jobs</h1>
        <p style={styles.subtitle}>
          Manage applications received for your job postings
        </p>
      </div>

      {error && (
        <div style={styles.errorMsg}>
          {error}
        </div>
      )}

      <div style={styles.applicationsSection}>
        {Object.keys(applicationsByJob).length === 0 ? (
          <div style={styles.noApplications}>
            <h3>No applications yet</h3>
            <p>Applications will appear here when candidates apply to your jobs.</p>
            <Link to="/post-job" style={styles.primaryBtn}>
              Post a Job
            </Link>
          </div>
        ) : (
          Object.entries(applicationsByJob).map(([jobTitle, jobApplications]) => (
            <div key={jobTitle} style={styles.jobSection}>
              <h2 style={styles.jobTitle}>{jobTitle}</h2>
              <div style={styles.applicationsList}>
                {jobApplications.map(application => (
                  <div key={application._id} style={styles.applicationCard}>
                    <div style={styles.applicationHeader}>
                      <div style={styles.applicantInfo}>
                        <h3 style={styles.applicantName}>
                          {application.applicant?.name}
                        </h3>
                        <p style={styles.applicantEmail}>
                          {application.applicant?.email}
                        </p>
                        {application.applicant?.profile?.skills && (
                          <div style={styles.skills}>
                            <strong>Skills: </strong>
                            {application.applicant.profile.skills.join(', ')}
                          </div>
                        )}
                      </div>
                      
                      <div style={styles.applicationActions}>
                        <span style={{
                          ...styles.status,
                          ...getStatusStyle(application.status)
                        }}>
                          {application.status}
                        </span>
                        
                        <div style={styles.statusButtons}>
                          <button
                            onClick={() => updateApplicationStatus(application._id, 'reviewed')}
                            disabled={updating === application._id || application.status === 'reviewed'}
                            style={styles.statusBtn}
                          >
                            Mark Reviewed
                          </button>
                          <button
                            onClick={() => updateApplicationStatus(application._id, 'accepted')}
                            disabled={updating === application._id || application.status === 'accepted'}
                            style={{...styles.statusBtn, ...styles.acceptBtn}}
                          >
                            Accept
                          </button>
                          <button
                            onClick={() => updateApplicationStatus(application._id, 'rejected')}
                            disabled={updating === application._id || application.status === 'rejected'}
                            style={{...styles.statusBtn, ...styles.rejectBtn}}
                          >
                            Reject
                          </button>
                        </div>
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
                      
                      <p style={styles.appliedDate}>
                        Applied: {new Date(application.appliedAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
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
  applicationsSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2rem'
  },
  jobSection: {
    backgroundColor: 'white',
    padding: '2rem',
    borderRadius: '8px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
  },
  jobTitle: {
    fontSize: '1.8rem',
    color: '#2c3e50',
    marginBottom: '1.5rem',
    paddingBottom: '0.5rem',
    borderBottom: '2px solid #3498db'
  },
  applicationsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem'
  },
  applicationCard: {
    backgroundColor: '#f8f9fa',
    padding: '1.5rem',
    borderRadius: '8px',
    border: '1px solid #e9ecef'
  },
  applicationHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '1rem'
  },
  applicantInfo: {
    flex: 1
  },
  applicantName: {
    fontSize: '1.3rem',
    color: '#2c3e50',
    margin: '0 0 0.5rem 0'
  },
  applicantEmail: {
    color: '#7f8c8d',
    margin: '0 0 0.5rem 0'
  },
  skills: {
    color: '#34495e',
    fontSize: '0.9rem'
  },
  applicationActions: {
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
  statusButtons: {
    display: 'flex',
    gap: '0.5rem',
    flexWrap: 'wrap'
  },
  statusBtn: {
    padding: '6px 12px',
    border: '1px solid #bdc3c7',
    borderRadius: '4px',
    backgroundColor: 'white',
    cursor: 'pointer',
    fontSize: '0.8rem'
  },
  acceptBtn: {
    backgroundColor: '#27ae60',
    color: 'white',
    border: 'none'
  },
  rejectBtn: {
    backgroundColor: '#e74c3c',
    color: 'white',
    border: 'none'
  },
  applicationDetails: {
    borderTop: '1px solid #dee2e6',
    paddingTop: '1rem'
  },
  coverLetter: {
    marginBottom: '1rem'
  },
  resume: {
    marginBottom: '0.5rem'
  },
  appliedDate: {
    color: '#7f8c8d',
    fontSize: '0.9rem',
    margin: 0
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

export default EmployerApplications;