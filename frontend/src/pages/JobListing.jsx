import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { jobsAPI, utilsAPI } from '../services/api';

const JobListing = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    location: '',
    employmentType: '',
    category: ''
  });
  const [categories, setCategories] = useState([]);
  const [locations, setLocations] = useState([]);

  useEffect(() => {
    fetchJobs();
    fetchFilterData();
  }, []);

  const fetchJobs = async (searchFilters = {}) => {
    try {
      setLoading(true);
      const response = await jobsAPI.getAll(searchFilters);
      setJobs(response.data.data || []);
    } catch (error) {
      console.error('Error fetching jobs:', error);
      setJobs([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchFilterData = async () => {
    try {
      const [categoriesRes, locationsRes] = await Promise.all([
        utilsAPI.getCategories(),
        utilsAPI.getLocations()
      ]);
      setCategories(categoriesRes.data.data || []);
      setLocations(locationsRes.data.data || []);
    } catch (error) {
      console.error('Error fetching filter data:', error);
    }
  };

  const handleFilterChange = (key, value) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    fetchJobs(newFilters);
  };

  const clearFilters = () => {
    const resetFilters = {
      search: '',
      location: '',
      employmentType: '',
      category: ''
    };
    setFilters(resetFilters);
    fetchJobs(resetFilters);
  };

  if (loading) {
    return (
      <div style={styles.container}>
        <div style={styles.loading}>Loading jobs...</div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>Find Your Dream Job</h1>
        <p style={styles.subtitle}>
          Discover {jobs.length} job opportunities from top companies
        </p>
      </div>

      {/* Search and Filters */}
      <div style={styles.filtersSection}>
        <div style={styles.searchBox}>
          <input
            type="text"
            placeholder="Search jobs by title, company, or description..."
            value={filters.search}
            onChange={(e) => handleFilterChange('search', e.target.value)}
            style={styles.searchInput}
          />
        </div>

        <div style={styles.filterGrid}>
          <select
            value={filters.location}
            onChange={(e) => handleFilterChange('location', e.target.value)}
            style={styles.filterSelect}
          >
            <option value="">All Locations</option>
            {locations.map(location => (
              <option key={location} value={location}>{location}</option>
            ))}
          </select>

          <select
            value={filters.employmentType}
            onChange={(e) => handleFilterChange('employmentType', e.target.value)}
            style={styles.filterSelect}
          >
            <option value="">All Employment Types</option>
            <option value="full-time">Full Time</option>
            <option value="part-time">Part Time</option>
            <option value="contract">Contract</option>
            <option value="internship">Internship</option>
            <option value="remote">Remote</option>
          </select>

          <select
            value={filters.category}
            onChange={(e) => handleFilterChange('category', e.target.value)}
            style={styles.filterSelect}
          >
            <option value="">All Categories</option>
            {categories.map(category => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>

          <button onClick={clearFilters} style={styles.clearBtn}>
            Clear Filters
          </button>
        </div>
      </div>

      {/* Jobs List */}
      <div style={styles.jobsList}>
        {jobs.length === 0 ? (
          <div style={styles.noJobs}>
            <h3>No jobs found</h3>
            <p>Try adjusting your search filters or check back later.</p>
          </div>
        ) : (
          jobs.map(job => (
            <div key={job._id} style={styles.jobCard}>
              <div style={styles.jobHeader}>
                <h3 style={styles.jobTitle}>{job.title}</h3>
                <span style={styles.salary}>${job.salary.toLocaleString()}/year</span>
              </div>
              
              <div style={styles.companyInfo}>
                <strong>{job.company}</strong> • {job.location}
              </div>

              <div style={styles.jobDetails}>
                <span style={styles.jobType}>{job.employmentType}</span>
                <span style={styles.category}>{job.category}</span>
              </div>

              <p style={styles.description}>
                {job.description.length > 150 
                  ? `${job.description.substring(0, 150)}...` 
                  : job.description
                }
              </p>

              <div style={styles.skills}>
                {job.skillsRequired?.slice(0, 3).map(skill => (
                  <span key={skill} style={styles.skillTag}>{skill}</span>
                ))}
                {job.skillsRequired?.length > 3 && (
                  <span style={styles.moreSkills}>+{job.skillsRequired.length - 3} more</span>
                )}
              </div>

              <div style={styles.jobFooter}>
                <span style={styles.postedDate}>
                  Posted {new Date(job.createdAt).toLocaleDateString()}
                </span>
                <Link to={`/jobs/${job._id}`} style={styles.viewBtn}>
                View Details
                </Link>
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
  filtersSection: {
    backgroundColor: 'white',
    padding: '2rem',
    borderRadius: '8px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
    marginBottom: '2rem'
  },
  searchBox: {
    marginBottom: '1.5rem'
  },
  searchInput: {
    width: '100%',
    padding: '12px 16px',
    border: '1px solid #bdc3c7',
    borderRadius: '8px',
    fontSize: '16px'
  },
  filterGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '1rem',
    alignItems: 'end'
  },
  filterSelect: {
    padding: '10px',
    border: '1px solid #bdc3c7',
    borderRadius: '4px',
    fontSize: '14px'
  },
  clearBtn: {
    padding: '10px 16px',
    backgroundColor: '#95a5a6',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer'
  },
  jobsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem'
  },
  jobCard: {
    backgroundColor: 'white',
    padding: '2rem',
    borderRadius: '8px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
    borderLeft: '4px solid #3498db'
  },
  jobHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '0.5rem'
  },
  jobTitle: {
    fontSize: '1.5rem',
    color: '#2c3e50',
    margin: 0
  },
  salary: {
    backgroundColor: '#27ae60',
    color: 'white',
    padding: '4px 12px',
    borderRadius: '20px',
    fontSize: '0.9rem',
    fontWeight: 'bold'
  },
  companyInfo: {
    color: '#7f8c8d',
    marginBottom: '1rem',
    fontSize: '1.1rem'
  },
  jobDetails: {
    display: 'flex',
    gap: '1rem',
    marginBottom: '1rem'
  },
  jobType: {
    backgroundColor: '#3498db',
    color: 'white',
    padding: '4px 12px',
    borderRadius: '20px',
    fontSize: '0.8rem'
  },
  category: {
    backgroundColor: '#9b59b6',
    color: 'white',
    padding: '4px 12px',
    borderRadius: '20px',
    fontSize: '0.8rem'
  },
  description: {
    color: '#34495e',
    lineHeight: '1.6',
    marginBottom: '1rem'
  },
  skills: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '0.5rem',
    marginBottom: '1.5rem'
  },
  skillTag: {
    backgroundColor: '#ecf0f1',
    color: '#2c3e50',
    padding: '4px 8px',
    borderRadius: '4px',
    fontSize: '0.8rem'
  },
  moreSkills: {
    color: '#7f8c8d',
    fontSize: '0.8rem'
  },
  jobFooter: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  postedDate: {
    color: '#7f8c8d',
    fontSize: '0.9rem'
  },
  viewBtn: {
    backgroundColor: '#3498db',
    color: 'white',
    padding: '8px 16px',
    borderRadius: '4px',
    textDecoration: 'none',
    fontWeight: 'bold'
  },
  noJobs: {
    textAlign: 'center',
    padding: '3rem',
    backgroundColor: 'white',
    borderRadius: '8px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
  },
  loading: {
    textAlign: 'center',
    padding: '3rem',
    fontSize: '1.2rem',
    color: '#7f8c8d'
  }
};

export default JobListing;