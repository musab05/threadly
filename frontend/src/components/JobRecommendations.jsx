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
        <p className="text-gray-500">No recommendations available</p>
      ) : (
        <div className="space-y-3">
          {recommendations.map((job) => (
            <div key={job._id} className="border rounded p-3 hover:bg-gray-50">
              <h4 className="font-medium">{job.title}</h4>
              <p className="text-sm text-gray-600">{job.companyInfo?.[0]?.name}</p>
              <div className="flex items-center justify-between mt-2">
                <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                  {Math.round(job.recommendationScore * 100)}% match
                </span>
                <span className="text-xs text-gray-500">{job.location}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default JobRecommendations;