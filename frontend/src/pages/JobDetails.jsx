import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { jobsAPI, applicationsAPI } from '../services/api';

const JobDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, isJobSeeker } = useAuth();
  
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showApplyForm, setShowApplyForm] = useState(false);
  const [applicationData, setApplicationData] = useState({
    coverLetter: '',
    resume: ''
  });
  const [applying, setApplying] = useState(false);

  useEffect(() => {
    fetchJobDetails();
  }, [id]);

  const fetchJobDetails = async () => {
    try {
      setLoading(true);
      const response = await jobsAPI.getById(id);
      setJob(response.data.data);
    } catch (error) {
      console.error('Error fetching job:', error);
      setError('Job not found');
    } finally {
      setLoading(false);
    }
  };

  const handleApplyClick = () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (!isJobSeeker) {
      setError('Only job seekers can apply for jobs');
      return;
    }
    setShowApplyForm(true);
  };

  const handleApplicationSubmit = async (e) => {
    e.preventDefault();
    setApplying(true);
    setError('');

    try {
      const application = {
        jobId: id,
        coverLetter: applicationData.coverLetter,
        resume: applicationData.resume || `resume_${user.id}.pdf` // Temporary
      };

      const response = await applicationsAPI.apply(application);
      
      if (response.data.success) {
        setShowApplyForm(false);
        setApplicationData({ coverLetter: '', resume: '' });
        alert('Application submitted successfully!');
        navigate('/dashboard');
      }
    } catch (error) {
      console.error('Error applying:', error);
      setError(error.response?.data?.message || 'Failed to submit application');
    } finally {
      setApplying(false);
    }
  };

  if (loading) {
    return (
      <div style={styles.container}>
        <div style={styles.loading}>Loading job details...</div>
      </div>
    );
  }

  if (error && !job) {
    return (
      <div style={styles.container}>
        <div style={styles.error}>
          <h2>Job Not Found</h2>
          <p>{error}</p>
          <Link to="/jobs" style={styles.backLink}>Back to Jobs</Link>
        </div>
      </div>
    );
  }

  if (!job) {
    return (
      <div style={styles.container}>
        <div style={styles.error}>
          <h2>Job Not Found</h2>
          <Link to="/jobs" style={styles.backLink}>Back to Jobs</Link>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      {/* Back Navigation */}
      <div style={styles.backNav}>
        <Link to="/jobs" style={styles.backLink}>← Back to Jobs</Link>
      </div>

      {/* Job Header */}
      <div style={styles.jobHeader}>
        <div style={styles.jobTitleSection}>
          <h1 style={styles.jobTitle}>{job.title}</h1>
          <div style={styles.companyInfo}>
            <h2 style={styles.companyName}>{job.company}</h2>
            <span style={styles.location}>{job.location}</span>
          </div>
        </div>
        
        <div style={styles.jobActions}>
          <div style={styles.salary}>${job.salary?.toLocaleString()}/year</div>
          {isAuthenticated && isJobSeeker && !showApplyForm && (
            <button onClick={handleApplyClick} style={styles.applyBtn}>
              Apply Now
            </button>
          )}
        </div>
      </div>

      {/* Job Meta Info */}
      <div style={styles.jobMeta}>
        <span style={styles.jobType}>{job.employmentType}</span>
        <span style={styles.category}>{job.category}</span>
        <span style={styles.postedDate}>
          Posted {new Date(job.createdAt).toLocaleDateString()}
        </span>
        <span style={styles.deadline}>
          Apply before {new Date(job.applicationDeadline).toLocaleDateString()}
        </span>
      </div>

      {/* Application Form */}
      {showApplyForm && (
        <div style={styles.applyForm}>
          <h3 style={styles.formTitle}>Apply for {job.title}</h3>
          
          {error && <div style={styles.errorMsg}>{error}</div>}

          <form onSubmit={handleApplicationSubmit} style={styles.form}>
            <div style={styles.formGroup}>
              <label style={styles.label}>Cover Letter *</label>
              <textarea
                value={applicationData.coverLetter}
                onChange={(e) => setApplicationData(prev => ({
                  ...prev,
                  coverLetter: e.target.value
                }))}
                required
                style={styles.textarea}
                placeholder="Why are you interested in this position? What makes you a good fit?"
                rows="6"
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Resume</label>
              <input
                type="text"
                value={applicationData.resume}
                onChange={(e) => setApplicationData(prev => ({
                  ...prev,
                  resume: e.target.value
                }))}
                style={styles.input}
                placeholder="Resume file name (upload feature coming soon)"
              />
              <small style={styles.helpText}>
                File upload feature will be added soon
              </small>
            </div>

            <div style={styles.formActions}>
              <button 
                type="button" 
                onClick={() => setShowApplyForm(false)}
                style={styles.cancelBtn}
              >
                Cancel
              </button>
              <button 
                type="submit" 
                disabled={applying}
                style={{
                  ...styles.submitBtn,
                  ...(applying && styles.loadingBtn)
                }}
              >
                {applying ? 'Submitting...' : 'Submit Application'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Job Details */}
      <div style={styles.contentGrid}>
        <div style={styles.mainContent}>
          <section style={styles.section}>
            <h3 style={styles.sectionTitle}>Job Description</h3>
            <div style={styles.description}>
              {job.description}
            </div>
          </section>

          {job.requirements && job.requirements.length > 0 && (
            <section style={styles.section}>
              <h3 style={styles.sectionTitle}>Requirements</h3>
              <ul style={styles.list}>
                {job.requirements.map((req, index) => (
                  <li key={index} style={styles.listItem}>{req}</li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <div style={styles.sidebar}>
          <div style={styles.sidebarCard}>
            <h4 style={styles.sidebarTitle}>Job Overview</h4>
            <div style={styles.overviewItem}>
              <strong>Company:</strong> {job.company}
            </div>
            <div style={styles.overviewItem}>
              <strong>Location:</strong> {job.location}
            </div>
            <div style={styles.overviewItem}>
              <strong>Type:</strong> {job.employmentType}
            </div>
            <div style={styles.overviewItem}>
              <strong>Category:</strong> {job.category}
            </div>
            <div style={styles.overviewItem}>
              <strong>Salary:</strong> ${job.salary?.toLocaleString()}/year
            </div>
          </div>

          {job.skillsRequired && job.skillsRequired.length > 0 && (
            <div style={styles.sidebarCard}>
              <h4 style={styles.sidebarTitle}>Required Skills</h4>
              <div style={styles.skills}>
                {job.skillsRequired.map((skill, index) => (
                  <span key={index} style={styles.skillTag}>{skill}</span>
                ))}
              </div>
            </div>
          )}
        </div>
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
  backNav: {
    marginBottom: '2rem'
  },
  backLink: {
    color: '#3498db',
    textDecoration: 'none',
    fontWeight: 'bold'
  },
  jobHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '1.5rem',
    paddingBottom: '1.5rem',
    borderBottom: '2px solid #ecf0f1'
  },
  jobTitleSection: {
    flex: 1
  },
  jobTitle: {
    fontSize: '2.5rem',
    color: '#2c3e50',
    marginBottom: '0.5rem',
    marginTop: 0
  },
  companyInfo: {
    marginBottom: '1rem'
  },
  companyName: {
    fontSize: '1.5rem',
    color: '#34495e',
    margin: '0 0 0.5rem 0'
  },
  location: {
    color: '#7f8c8d',
    fontSize: '1.1rem'
  },
  jobActions: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-end',
    gap: '1rem'
  },
  salary: {
    backgroundColor: '#27ae60',
    color: 'white',
    padding: '8px 16px',
    borderRadius: '20px',
    fontSize: '1.1rem',
    fontWeight: 'bold'
  },
  applyBtn: {
    backgroundColor: '#3498db',
    color: 'white',
    border: 'none',
    padding: '12px 24px',
    borderRadius: '4px',
    fontSize: '1.1rem',
    cursor: 'pointer',
    fontWeight: 'bold'
  },
  jobMeta: {
    display: 'flex',
    gap: '1rem',
    flexWrap: 'wrap',
    marginBottom: '2rem'
  },
  jobType: {
    backgroundColor: '#3498db',
    color: 'white',
    padding: '6px 12px',
    borderRadius: '20px',
    fontSize: '0.9rem'
  },
  category: {
    backgroundColor: '#9b59b6',
    color: 'white',
    padding: '6px 12px',
    borderRadius: '20px',
    fontSize: '0.9rem'
  },
  postedDate: {
    color: '#7f8c8d',
    padding: '6px 12px'
  },
  deadline: {
    color: '#e74c3c',
    padding: '6px 12px',
    fontWeight: 'bold'
  },
  applyForm: {
    backgroundColor: 'white',
    padding: '2rem',
    borderRadius: '8px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
    marginBottom: '2rem'
  },
  formTitle: {
    marginBottom: '1.5rem',
    color: '#2c3e50'
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem'
  },
  formGroup: {
    display: 'flex',
    flexDirection: 'column'
  },
  label: {
    marginBottom: '0.5rem',
    fontWeight: 'bold',
    color: '#34495e'
  },
  textarea: {
    padding: '12px',
    border: '1px solid #bdc3c7',
    borderRadius: '4px',
    fontSize: '16px',
    resize: 'vertical',
    fontFamily: 'inherit'
  },
  input: {
    padding: '12px',
    border: '1px solid #bdc3c7',
    borderRadius: '4px',
    fontSize: '16px'
  },
  helpText: {
    color: '#7f8c8d',
    fontSize: '0.8rem',
    marginTop: '0.25rem'
  },
  formActions: {
    display: 'flex',
    gap: '1rem',
    justifyContent: 'flex-end'
  },
  cancelBtn: {
    backgroundColor: '#95a5a6',
    color: 'white',
    border: 'none',
    padding: '10px 20px',
    borderRadius: '4px',
    cursor: 'pointer'
  },
  submitBtn: {
    backgroundColor: '#27ae60',
    color: 'white',
    border: 'none',
    padding: '10px 20px',
    borderRadius: '4px',
    cursor: 'pointer',
    fontWeight: 'bold'
  },
  loadingBtn: {
    backgroundColor: '#7f8c8d',
    cursor: 'not-allowed'
  },
  contentGrid: {
    display: 'grid',
    gridTemplateColumns: '2fr 1fr',
    gap: '2rem'
  },
  mainContent: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2rem'
  },
  sidebar: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem'
  },
  section: {
    backgroundColor: 'white',
    padding: '2rem',
    borderRadius: '8px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
  },
  sectionTitle: {
    fontSize: '1.5rem',
    color: '#2c3e50',
    marginBottom: '1rem',
    paddingBottom: '0.5rem',
    borderBottom: '2px solid #3498db'
  },
  description: {
    lineHeight: '1.8',
    color: '#34495e',
    fontSize: '1.1rem'
  },
  list: {
    paddingLeft: '1.5rem',
    lineHeight: '1.8'
  },
  listItem: {
    marginBottom: '0.5rem',
    color: '#34495e'
  },
  sidebarCard: {
    backgroundColor: 'white',
    padding: '1.5rem',
    borderRadius: '8px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
  },
  sidebarTitle: {
    fontSize: '1.2rem',
    color: '#2c3e50',
    marginBottom: '1rem',
    paddingBottom: '0.5rem',
    borderBottom: '1px solid #ecf0f1'
  },
  overviewItem: {
    marginBottom: '0.75rem',
    color: '#34495e'
  },
  skills: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '0.5rem'
  },
  skillTag: {
    backgroundColor: '#ecf0f1',
    color: '#2c3e50',
    padding: '4px 8px',
    borderRadius: '4px',
    fontSize: '0.8rem'
  },
  loading: {
    textAlign: 'center',
    padding: '3rem',
    fontSize: '1.2rem',
    color: '#7f8c8d'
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
  }
};

export default JobDetails;