import { useState, useEffect } from 'react';
import { MapPin, Briefcase, Clock, Filter, ArrowLeft } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { getSession } from '../utils/Session';
import axios from 'axios';

const AllJobs = () => {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [filter, setFilter] = useState('All');
  const user = getSession('user');

  useEffect(() => {
    fetchJobs(1, true);
  }, [filter]);

  const fetchJobs = async (pageNum = 1, reset = false) => {
    try {
      setLoading(true);
      const response = await axios.get(`${import.meta.env.VITE_API_URL}/jobs`);
      const data = response.data;
      
      const filteredData = filter === 'All' ? data : data.filter(job => job.type === filter);
      const itemsPerPage = 10;
      const startIndex = (pageNum - 1) * itemsPerPage;
      const endIndex = startIndex + itemsPerPage;
      const paginatedData = filteredData.slice(startIndex, endIndex);
      
      if (reset) {
        setJobs(paginatedData);
      } else {
        setJobs(prev => [...prev, ...paginatedData]);
      }
      
      setHasMore(endIndex < filteredData.length);
      setPage(pageNum);
    } catch (error) {
      console.error('Failed to fetch jobs:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadMore = () => {
    if (!loading && hasMore) {
      fetchJobs(page + 1, false);
    }
  };

  const formatTimeAgo = (dateString) => {
    const now = new Date();
    const jobDate = new Date(dateString);
    const diffInHours = Math.floor((now - jobDate) / (1000 * 60 * 60));
    
    if (diffInHours < 24) {
      return `${diffInHours} hours ago`;
    } else {
      const diffInDays = Math.floor(diffInHours / 24);
      return `${diffInDays} days ago`;
    }
  };

  return (
    <main className="flex-1 p-3 lg:p-6 bg-black text-white">

      <button
        onClick={() => navigate('/open-roles')}
        className="flex items-center space-x-2 text-white/50 hover:text-white mb-4 lg:mb-6 transition-colors"
      >
        <ArrowLeft size={18} className="lg:w-5 lg:h-5" />
        <span className="text-sm lg:text-base">Back to Open Roles</span>
      </button>


      <div className="mb-4 lg:mb-6">
        <h1 className="text-2xl lg:text-3xl font-bold mb-2">All Job Opportunities</h1>
        <p className="text-white/50 text-sm lg:text-base">
          Browse through all available positions and find your perfect match
        </p>
      </div>


      <div className="mb-4 lg:mb-6 flex flex-col sm:flex-row sm:items-center gap-3 lg:gap-4">
        <div className="flex items-center gap-2">
          <Filter size={16} className="lg:w-[18px] lg:h-[18px]" />
          <span className="text-xs lg:text-sm font-medium">Filter by type:</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {['All', 'Full-time', 'Part-time', 'Internship', 'Contract'].map(type => (
            <button
              key={type}
              onClick={() => setFilter(type)}
              className={`px-2 lg:px-3 py-1 rounded-lg text-xs lg:text-sm transition ${
                filter === type
                  ? 'bg-white text-black'
                  : 'bg-white/10 hover:bg-white/15'
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>


      <div className="space-y-3 lg:space-y-4">
        {jobs.map(job => (
          <Link
            key={job._id}
            to={`/open-roles/job/${job._id}`}
            className="block bg-white/5 p-4 lg:p-6 rounded-xl border border-white/10 hover:bg-white/10 transition"
          >
            <div className="flex flex-col lg:flex-row lg:justify-between lg:items-start gap-3">
              <div className="flex gap-3 lg:gap-4 flex-1">
                <div className="w-10 h-10 lg:w-12 lg:h-12 bg-white/15 rounded-lg flex items-center justify-center flex-shrink-0">
                  <span className="text-xs lg:text-sm font-bold text-white">
                    {job.company.charAt(0)}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-lg lg:text-xl font-semibold mb-1">{job.title}</h3>
                  <p className="text-white/50 mb-2 text-sm lg:text-base">{job.company}</p>
                  <div className="flex flex-wrap items-center gap-2 lg:gap-4 text-xs lg:text-sm text-white/40 mb-2 lg:mb-3">
                    <div className="flex items-center gap-1">
                      <MapPin size={12} className="lg:w-[14px] lg:h-[14px]" />
                      {job.location}
                    </div>
                    <div className="flex items-center gap-1">
                      <Briefcase size={12} className="lg:w-[14px] lg:h-[14px]" />
                      {job.type}
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock size={12} className="lg:w-[14px] lg:h-[14px]" />
                      {formatTimeAgo(job.createdAt)}
                    </div>
                    {job.applyMethod !== 'external' && (
                      <span className="inline-flex items-center text-purple-400 bg-purple-400/10 px-1.5 py-0.5 rounded text-[10px] font-semibold ml-2">
                        <svg viewBox="0 0 24 24" fill="currentColor" className="w-3 h-3 mr-0.5"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg> Easy Apply
                      </span>
                    )}
                  </div>
                  <p className="text-white/60 line-clamp-2 text-sm lg:text-base">
                    {job.whatYouDo || job.description || 'No description available'}
                  </p>
                  {job.skillsRequired && job.skillsRequired.length > 0 && (
                    <div className="flex flex-wrap gap-1 lg:gap-2 mt-2 lg:mt-3">
                      {job.skillsRequired.slice(0, 4).map((skill, index) => (
                        <span
                          key={index}
                          className="px-2 py-1 bg-white/10 rounded text-xs"
                        >
                          {skill}
                        </span>
                      ))}
                      {job.skillsRequired.length > 4 && (
                        <span className="px-2 py-1 bg-white/15 rounded text-xs">
                          +{job.skillsRequired.length - 4} more
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>
              <div className="text-left lg:text-right">
                <span className="px-2 lg:px-3 py-1 bg-white/10 text-green-400 rounded-lg font-medium text-xs lg:text-sm">
                  {job.salary || 'Negotiable'}
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>


      {hasMore && (
        <div className="text-center mt-6 lg:mt-8">
          <button
            onClick={loadMore}
            disabled={loading}
            className="px-4 lg:px-6 py-2 lg:py-3 bg-white/10 hover:bg-white/15 disabled:bg-white/5 disabled:cursor-not-allowed rounded-lg transition text-sm lg:text-base"
          >
            {loading ? 'Loading...' : 'Load More Jobs'}
          </button>
        </div>
      )}


      {!hasMore && jobs.length > 0 && (
        <div className="text-center mt-6 lg:mt-8 text-white/40 text-sm lg:text-base">
          You've reached the end of all job listings
        </div>
      )}


      {!loading && jobs.length === 0 && (
        <div className="text-center mt-8 lg:mt-12">
          <Briefcase size={36} className="lg:w-12 lg:h-12 mx-auto text-white/30 mb-4" />
          <h3 className="text-lg lg:text-xl font-semibold mb-2">No jobs found</h3>
          <p className="text-white/50 text-sm lg:text-base">
            {filter === 'All' 
              ? 'No job postings are available at the moment.'
              : `No ${filter.toLowerCase()} jobs are available at the moment.`
            }
          </p>
        </div>
      )}
    </main>
  );
};

export default AllJobs;