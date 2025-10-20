import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { userAPI, jobsAPI, applicationsAPI } from '../services/api';

const Dashboard = () => {
  const { user, isEmployer, isJobSeeker } = useAuth();
  const [stats, setStats] = useState(null);
  const [recentData, setRecentData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      if (isEmployer) {
        // Employer dashboard data
        const [jobsResponse, applicationsResponse] = await Promise.all([
          jobsAPI.getAll(),
          applicationsAPI.getEmployerApplications()
        ]);
        
        const jobs = jobsResponse.data.data || [];
        const applications = applicationsResponse.data.data || [];
        
        setStats({
          totalJobs: jobs.length,
          totalApplications: applications.length,
          pendingApplications: applications.filter(app => app.status === 'pending').length
        });
        
        setRecentData({
          recentJobs: jobs.slice(0, 5),
          recentApplications: applications.slice(0, 5)
        });
        
      } else if (isJobSeeker) {
        // Job Seeker dashboard data
        const [jobsResponse, applicationsResponse] = await Promise.all([
          jobsAPI.getAll(),
          applicationsAPI.getMyApplications()
        ]);
        
        const jobs = jobsResponse.data.data || [];
        const applications = applicationsResponse.data.data || [];
        
        setStats({
          totalApplications: applications.length,
          pendingApplications: applications.filter(app => app.status === 'pending').length,
          acceptedApplications: applications.filter(app => app.status === 'accepted').length
        });
        
        setRecentData({
          recentJobs: jobs.slice(0, 5),
          recentApplications: applications.slice(0, 5)
        });
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={styles.container}>
        <div style={styles.loading}>Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>
          Welcome back, {user?.name}!
        </h1>
        <p style={styles.subtitle}>
          {isEmployer ? 'Employer Dashboard' : 'Job Seeker Dashboard'}
        </p>
      </div>

      {/* Statistics Cards */}
      <div style={styles.statsGrid}>
        {isEmployer ? (
          <>
            <div style={styles.statCard}>
              <h3 style={styles.statNumber}>{stats?.totalJobs || 0}</h3>
              <p style={styles.statLabel}>Total Jobs Posted</p>
            </div>
            <div style={styles.statCard}>
              <h3 style={styles.statNumber}>{stats?.totalApplications || 0}</h3>
              <p style={styles.statLabel}>Total Applications</p>
            </div>
            <div style={styles.statCard}>
              <h3 style={styles.statNumber}>{stats?.pendingApplications || 0}</h3>
              <p style={styles.statLabel}>Pending Reviews</p>
            </div>
          </>
        ) : (
          <>
            <div style={styles.statCard}>
              <h3 style={styles.statNumber}>{stats?.totalApplications || 0}</h3>
              <p style={styles.statLabel}>Applications Sent</p>
            </div>
            <div style={styles.statCard}>
              <h3 style={styles.statNumber}>{stats?.pendingApplications || 0}</h3>
              <p style={styles.statLabel}>Under Review</p>
            </div>
            <div style={styles.statCard}>
              <h3 style={styles.statNumber}>{stats?.acceptedApplications || 0}</h3>
              <p style={styles.statLabel}>Accepted</p>
            </div>
          </>
        )}
      </div>

      {/* Quick Actions */}
      <div style={styles.actionsSection}>
        <h2 style={styles.sectionTitle}>Quick Actions</h2>
        <div style={styles.actionsGrid}>
          {isEmployer ? (
            <>
                <Link to="/my-applications" style={styles.actionCard}>
                <h3>My Applications</h3>
                <p>Track your job applications</p>
                </Link>

                // For employers:
                <Link to="/employer-applications" style={styles.actionCard}>
                <h3>View Applications</h3>
                <p>Review candidate applications</p>
                </Link>
              <Link to="/jobs" style={styles.actionCard}>
                <h3>Browse Jobs</h3>
                <p>See what others are posting</p>
              </Link>
              <Link to="/post-job" style={styles.actionCard}>
                <h3>Post New Job</h3>
                <p>Create a new job listing</p>
              </Link>
              <Link to="/applications" style={styles.actionCard}>
                <h3>View Applications</h3>
                <p>Review candidate applications</p>
              </Link>
            </>
          ) : (
            <>
              <Link to="/jobs" style={styles.actionCard}>
                <h3>Browse Jobs</h3>
                <p>Find your next opportunity</p>
              </Link>
              <Link to="/my-applications" style={styles.actionCard}>
                <h3>My Applications</h3>
                <p>Track your job applications</p>
              </Link>
              <div style={styles.actionCard}>
                <h3>Profile</h3>
                <p>Update your resume and skills</p>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Recent Activity */}
      <div style={styles.activitySection}>
        <h2 style={styles.sectionTitle}>Recent Activity</h2>
        {isEmployer ? (
          <div style={styles.activityList}>
            {recentData?.recentApplications?.length > 0 ? (
              recentData.recentApplications.map((application, index) => (
                <div key={index} style={styles.activityItem}>
                  <span style={styles.activityText}>
                    <strong>{application.applicant?.name}</strong> applied for <strong>{application.job?.title}</strong>
                  </span>
                  <span style={{
                    ...styles.status,
                    ...styles[application.status]
                  }}>
                    {application.status}
                  </span>
                </div>
              ))
            ) : (
              <p style={styles.noData}>No recent applications</p>
            )}
          </div>
        ) : (
          <div style={styles.activityList}>
            {recentData?.recentApplications?.length > 0 ? (
              recentData.recentApplications.map((application, index) => (
                <div key={index} style={styles.activityItem}>
                  <span style={styles.activityText}>
                    You applied for <strong>{application.job?.title}</strong> at <strong>{application.job?.company}</strong>
                  </span>
                  <span style={{
                    ...styles.status,
                    ...styles[application.status]
                  }}>
                    {application.status}
                  </span>
                </div>
              ))
            ) : (
              <p style={styles.noData}>No recent applications</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

const styles = {
  container: {
    maxWidth: '1200px',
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
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '1.5rem',
    marginBottom: '3rem'
  },
  statCard: {
    backgroundColor: 'white',
    padding: '2rem',
    borderRadius: '8px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
    textAlign: 'center',
    borderLeft: '4px solid #3498db'
  },
  statNumber: {
    fontSize: '3rem',
    color: '#2c3e50',
    margin: '0 0 0.5rem 0'
  },
  statLabel: {
    color: '#7f8c8d',
    margin: 0,
    fontSize: '1.1rem'
  },
  actionsSection: {
    marginBottom: '3rem'
  },
  sectionTitle: {
    fontSize: '1.8rem',
    color: '#2c3e50',
    marginBottom: '1.5rem'
  },
  actionsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
    gap: '1.5rem'
  },
  actionCard: {
    backgroundColor: 'white',
    padding: '2rem',
    borderRadius: '8px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
    textDecoration: 'none',
    color: 'inherit',
    border: '2px solid transparent',
    transition: 'all 0.3s ease',
    cursor: 'pointer'
  },
  activitySection: {
    marginBottom: '3rem'
  },
  activityList: {
    backgroundColor: 'white',
    borderRadius: '8px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
    padding: '1.5rem'
  },
  activityItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '1rem',
    borderBottom: '1px solid #ecf0f1'
  },
  activityText: {
    flex: 1
  },
  status: {
    padding: '0.25rem 0.75rem',
    borderRadius: '20px',
    fontSize: '0.8rem',
    fontWeight: 'bold'
  },
  pending: {
    backgroundColor: '#fff3cd',
    color: '#856404'
  },
  reviewed: {
    backgroundColor: '#d1ecf1',
    color: '#0c5460'
  },
  accepted: {
    backgroundColor: '#d4edda',
    color: '#155724'
  },
  rejected: {
    backgroundColor: '#f8d7da',
    color: '#721c24'
  },
  noData: {
    textAlign: 'center',
    color: '#7f8c8d',
    padding: '2rem'
  },
  loading: {
    textAlign: 'center',
    padding: '3rem',
    fontSize: '1.2rem',
    color: '#7f8c8d'
  }
};

export default Dashboard;