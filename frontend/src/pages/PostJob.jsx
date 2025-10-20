import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { jobsAPI } from '../services/api';

const PostJob = () => {
  const { user, isEmployer } = useAuth();
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    company: '',
    location: '',
    salary: '',
    employmentType: 'full-time',
    requirements: '',
    skillsRequired: '',
    category: '',
    applicationDeadline: ''
  });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    console.log('useEffect running - isEmployer:', isEmployer);
    if (!isEmployer) {
      console.log('Redirecting to dashboard - user is not employer');
      navigate('/dashboard');
    }
  }, [isEmployer, navigate]);

  if (!isEmployer) {
    console.log('Returning null - not employer');
    return <div>Redirecting...</div>;
  }

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleArrayInput = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value.split(',').map(item => item.trim()).filter(item => item)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const jobData = {
        ...formData,
        salary: parseInt(formData.salary),
        applicationDeadline: new Date(formData.applicationDeadline).toISOString(),
        company: formData.company || user.company?.name || user.name
      };

      const response = await jobsAPI.create(jobData);
      
      if (response.data.success) {
        setSuccess('Job posted successfully!');
        setFormData({
          title: '',
          description: '',
          company: '',
          location: '',
          salary: '',
          employmentType: 'full-time',
          requirements: '',
          skillsRequired: '',
          category: '',
          applicationDeadline: ''
        });
        
        setTimeout(() => {
          navigate('/jobs');
        }, 2000);
      }
    } catch (error) {
      console.error('Error posting job:', error);
      setError(error.response?.data?.message || 'Failed to post job. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const today = new Date().toISOString().split('T')[0];

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1 style={styles.title}>Post a New Job</h1>
        <p style={styles.subtitle}>Fill in the details to create your job listing</p>

        {error && <div style={styles.error}>{error}</div>}
        {success && <div style={styles.success}>{success}</div>}

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.formSection}>
            <h3 style={styles.sectionTitle}>Basic Information</h3>
            
            <div style={styles.formGroup}>
              <label style={styles.label}>Job Title *</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
                style={styles.input}
                placeholder="e.g., Senior React Developer"
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Company *</label>
              <input
                type="text"
                name="company"
                value={formData.company}
                onChange={handleChange}
                required
                style={styles.input}
                placeholder="Your company name"
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Location *</label>
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleChange}
                required
                style={styles.input}
                placeholder="e.g., Remote, New York, etc."
              />
            </div>
          </div>

          <div style={styles.formSection}>
            <h3 style={styles.sectionTitle}>Job Details</h3>
            
            <div style={styles.formGroup}>
              <label style={styles.label}>Employment Type *</label>
              <select
                name="employmentType"
                value={formData.employmentType}
                onChange={handleChange}
                required
                style={styles.select}
              >
                <option value="full-time">Full Time</option>
                <option value="part-time">Part Time</option>
                <option value="contract">Contract</option>
                <option value="internship">Internship</option>
                <option value="remote">Remote</option>
              </select>
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Salary (per year) *</label>
              <input
                type="number"
                name="salary"
                value={formData.salary}
                onChange={handleChange}
                required
                style={styles.input}
                placeholder="e.g., 75000"
                min="0"
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Category *</label>
              <input
                type="text"
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
                style={styles.input}
                placeholder="e.g., IT/Software, Marketing, Design"
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Application Deadline *</label>
              <input
                type="date"
                name="applicationDeadline"
                value={formData.applicationDeadline}
                onChange={handleChange}
                required
                style={styles.input}
                min={today}
              />
            </div>
          </div>

          <div style={styles.formSection}>
            <h3 style={styles.sectionTitle}>Requirements & Skills</h3>
            
            <div style={styles.formGroup}>
              <label style={styles.label}>Job Description *</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                required
                style={styles.textarea}
                placeholder="Describe the job responsibilities, requirements, and what you're looking for in a candidate..."
                rows="5"
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Requirements (comma-separated)</label>
              <input
                type="text"
                name="requirements"
                value={formData.requirements}
                onChange={handleArrayInput}
                style={styles.input}
                placeholder="e.g., 3+ years experience, Bachelor's degree, Portfolio required"
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Skills Required (comma-separated)</label>
              <input
                type="text"
                name="skillsRequired"
                value={formData.skillsRequired}
                onChange={handleArrayInput}
                style={styles.input}
                placeholder="e.g., React, Node.js, MongoDB, AWS"
              />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            style={{
              ...styles.submitBtn,
              ...(loading && styles.loadingBtn)
            }}
          >
            {loading ? 'Posting Job...' : 'Post Job'}
          </button>
        </form>
      </div>
    </div>
  );
};

const styles = {
  container: {
    minHeight: '80vh',
    padding: '2rem',
    backgroundColor: '#f8f9fa'
  },
  card: {
    maxWidth: '800px',
    margin: '0 auto',
    backgroundColor: 'white',
    padding: '2rem',
    borderRadius: '8px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
  },
  title: {
    fontSize: '2rem',
    color: '#2c3e50',
    marginBottom: '0.5rem',
    textAlign: 'center'
  },
  subtitle: {
    textAlign: 'center',
    color: '#7f8c8d',
    marginBottom: '2rem'
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2rem'
  },
  formSection: {
    padding: '1.5rem',
    border: '1px solid #ecf0f1',
    borderRadius: '8px',
    backgroundColor: '#f8f9fa'
  },
  sectionTitle: {
    fontSize: '1.3rem',
    color: '#2c3e50',
    marginBottom: '1rem',
    paddingBottom: '0.5rem',
    borderBottom: '2px solid #3498db'
  },
  formGroup: {
    display: 'flex',
    flexDirection: 'column',
    marginBottom: '1.5rem'
  },
  label: {
    marginBottom: '0.5rem',
    fontWeight: 'bold',
    color: '#34495e'
  },
  input: {
    padding: '12px',
    border: '1px solid #bdc3c7',
    borderRadius: '4px',
    fontSize: '16px'
  },
  select: {
    padding: '12px',
    border: '1px solid #bdc3c7',
    borderRadius: '4px',
    fontSize: '16px',
    backgroundColor: 'white'
  },
  textarea: {
    padding: '12px',
    border: '1px solid #bdc3c7',
    borderRadius: '4px',
    fontSize: '16px',
    resize: 'vertical',
    fontFamily: 'inherit'
  },
  submitBtn: {
    backgroundColor: '#27ae60',
    color: 'white',
    padding: '15px',
    border: 'none',
    borderRadius: '4px',
    fontSize: '16px',
    cursor: 'pointer',
    fontWeight: 'bold',
    marginTop: '1rem'
  },
  loadingBtn: {
    backgroundColor: '#7f8c8d',
    cursor: 'not-allowed'
  },
  error: {
    backgroundColor: '#e74c3c',
    color: 'white',
    padding: '12px',
    borderRadius: '4px',
    marginBottom: '1rem',
    textAlign: 'center'
  },
  success: {
    backgroundColor: '#27ae60',
    color: 'white',
    padding: '12px',
    borderRadius: '4px',
    marginBottom: '1rem',
    textAlign: 'center'
  }
};

export default PostJob;