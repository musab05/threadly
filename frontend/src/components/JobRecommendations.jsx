import { useState, useEffect } from 'react';
import axios from 'axios';

const JobRecommendations = () => {
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRecommendations();
  }, []);

  const fetchRecommendations = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/recommendations/jobs`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setRecommendations(response.data.recommendations);
    } catch (error) {
      console.error('Failed to fetch recommendations:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="animate-pulse">Loading recommendations...</div>;

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-lg font-semibold mb-4">🎯 Recommended Jobs</h3>
      {recommendations.length === 0 ? (
        <p className="text-white/40">No recommendations available</p>
      ) : (
        <div className="space-y-3">
          {recommendations.map((job) => (
            <div key={job._id} className="border rounded p-3 hover:bg-white/5">
              <h4 className="font-medium">{job.title}</h4>
              <p className="text-sm text-white/30">{job.companyInfo?.[0]?.name}</p>
              <div className="flex items-center justify-between mt-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs bg-purple-900/30 text-purple-300 px-2 py-1 rounded">
                    {Math.round(job.recommendationScore * 100)}% match
                  </span>
                  {job.applyMethod !== 'external' && (
                    <span className="inline-flex items-center text-purple-400 bg-purple-400/10 px-1.5 py-0.5 rounded text-[10px] font-semibold">
                      <svg viewBox="0 0 24 24" fill="currentColor" className="w-3 h-3 mr-0.5"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg> Easy Apply
                    </span>
                  )}
                </div>
                <span className="text-xs text-white/40">{job.location}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default JobRecommendations;