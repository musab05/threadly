import { useState, useEffect } from 'react';
import axios from 'axios';
import { BarChart3, TrendingUp, Users, Activity, Clock, Target } from 'lucide-react';
import { getSession } from '../utils/Session';

const AnalyticsDashboard = () => {
  const [analytics, setAnalytics] = useState({
    engagement: {},
    posts: {},
    network: {},
    applications: {},
    interests: {},
    activityPatterns: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const token = getSession('token');
      const headers = { Authorization: `Bearer ${token}` };
      const baseURL = import.meta.env.VITE_API_URL;

      const [engagement, posts, network, applications, interests, activity] = await Promise.all([
        axios.get(`${baseURL}/analytics/dashboard/engagement`, { headers }),
        axios.get(`${baseURL}/analytics/dashboard/posts`, { headers }),
        axios.get(`${baseURL}/analytics/dashboard/network`, { headers }),
        axios.get(`${baseURL}/analytics/dashboard/applications`, { headers }),
        axios.get(`${baseURL}/analytics/profile/interests`, { headers }),
        axios.get(`${baseURL}/analytics/timeseries/activity`, { headers })
      ]);

      setAnalytics({
        engagement: engagement.data.data,
        posts: posts.data.data,
        network: network.data.data,
        applications: applications.data.data,
        interests: interests.data.data,
        activityPatterns: activity.data.data
      });
    } catch (error) {
      console.error('Analytics fetch failed:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-950 text-white p-6 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p>Loading analytics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-950 text-white p-3 sm:p-4 lg:p-6">
      <div className="mb-6 sm:mb-8">
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-2 flex items-center gap-3">
          <BarChart3 className="w-8 h-8 text-blue-400" />
          Analytics Dashboard
        </h1>
        <p className="text-neutral-400 text-sm sm:text-base">Deep insights into your professional network performance.</p>
      </div>
      
      {/* Real-time Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6 mb-6 sm:mb-8">
        <div className="bg-neutral-900 p-3 sm:p-4 rounded-xl border border-neutral-800">
          <div className="flex items-center gap-2 sm:gap-3 mb-2">
            <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 text-blue-400" />
            <span className="text-xs sm:text-sm text-neutral-400">Engagement Score</span>
          </div>
          <p className="text-lg sm:text-xl lg:text-2xl font-bold text-blue-400">
            {Math.round(analytics.engagement.engagementScore || 0)}
          </p>
        </div>
        
        <div className="bg-neutral-900 p-3 sm:p-4 rounded-xl border border-neutral-800">
          <div className="flex items-center gap-2 sm:gap-3 mb-2">
            <Users className="w-4 h-4 sm:w-5 sm:h-5 text-green-400" />
            <span className="text-xs sm:text-sm text-neutral-400">Network Size</span>
          </div>
          <p className="text-lg sm:text-xl lg:text-2xl font-bold text-green-400">
            {analytics.network.networkSize || 0}
          </p>
        </div>
        
        <div className="bg-neutral-900 p-3 sm:p-4 rounded-xl border border-neutral-800">
          <div className="flex items-center gap-2 sm:gap-3 mb-2">
            <Activity className="w-4 h-4 sm:w-5 sm:h-5 text-purple-400" />
            <span className="text-xs sm:text-sm text-neutral-400">Total Posts</span>
          </div>
          <p className="text-lg sm:text-xl lg:text-2xl font-bold text-purple-400">
            {analytics.posts.totalPosts || 0}
          </p>
        </div>
        
        <div className="bg-neutral-900 p-3 sm:p-4 rounded-xl border border-neutral-800">
          <div className="flex items-center gap-2 sm:gap-3 mb-2">
            <Target className="w-4 h-4 sm:w-5 sm:h-5 text-orange-400" />
            <span className="text-xs sm:text-sm text-neutral-400">Applications</span>
          </div>
          <p className="text-lg sm:text-xl lg:text-2xl font-bold text-orange-400">
            {analytics.applications.totalApplications || 0}
          </p>
        </div>
      </div>

      {/* Performance Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 lg:gap-8 mb-6 sm:mb-8">
        <div className="bg-neutral-900 rounded-xl border border-neutral-800 p-4 sm:p-6">
          <h3 className="text-lg sm:text-xl font-semibold mb-4 flex items-center gap-3">
            <TrendingUp className="w-5 h-5 text-purple-400" />
            Post Performance
          </h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center p-3 rounded-lg bg-neutral-800/50">
              <span className="text-neutral-300">Avg Engagement:</span>
              <span className="font-semibold text-white">{Math.round(analytics.posts.avgEngagement || 0)}</span>
            </div>
            <div className="flex justify-between items-center p-3 rounded-lg bg-neutral-800/50">
              <span className="text-neutral-300">Recent Posts:</span>
              <span className="font-semibold text-white">{analytics.posts.recentPosts || 0}</span>
            </div>
            <div className="flex justify-between items-center p-3 rounded-lg bg-neutral-800/50">
              <span className="text-neutral-300">Max Engagement:</span>
              <span className="font-semibold text-white">{analytics.posts.maxEngagement || 0}</span>
            </div>
          </div>
        </div>

        <div className="bg-neutral-900 rounded-xl border border-neutral-800 p-4 sm:p-6">
          <h3 className="text-lg sm:text-xl font-semibold mb-4 flex items-center gap-3">
            <Users className="w-5 h-5 text-green-400" />
            Network Growth
          </h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center p-3 rounded-lg bg-neutral-800/50">
              <span className="text-neutral-300">Weekly Growth:</span>
              <span className="font-semibold text-white">{Math.round(analytics.network.weeklyGrowthRate || 0)}</span>
            </div>
            <div className="flex justify-between items-center p-3 rounded-lg bg-neutral-800/50">
              <span className="text-neutral-300">Account Age:</span>
              <span className="font-semibold text-white">{Math.round(analytics.network.accountAge || 0)} days</span>
            </div>
            <div className="flex justify-between items-center p-3 rounded-lg bg-neutral-800/50">
              <span className="text-neutral-300">Success Rate:</span>
              <span className="font-semibold text-white">{Math.round(analytics.applications.successRate || 0)}%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Activity Patterns & Interest Profile */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 lg:gap-8">
        <div className="bg-neutral-900 rounded-xl border border-neutral-800 p-4 sm:p-6">
          <h3 className="text-lg sm:text-xl font-semibold mb-4 flex items-center gap-3">
            <Clock className="w-5 h-5 text-blue-400" />
            Activity Patterns
          </h3>
          <div className="grid grid-cols-7 gap-2">
            {analytics.activityPatterns.slice(0, 7).map((pattern, index) => (
              <div key={index} className="text-center p-2 bg-neutral-800/50 rounded-lg">
                <div className="text-xs text-neutral-400 mb-1">
                  {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][pattern._id?.dayOfWeek - 1] || 'N/A'}
                </div>
                <div className="font-semibold text-white">{pattern.postCount || 0}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-neutral-900 rounded-xl border border-neutral-800 p-4 sm:p-6">
          <h3 className="text-lg sm:text-xl font-semibold mb-4 flex items-center gap-3">
            <Target className="w-5 h-5 text-yellow-400" />
            Interest Profile
          </h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center p-3 rounded-lg bg-neutral-800/50">
              <span className="text-neutral-300">Avg Content Length:</span>
              <span className="font-semibold text-white">{Math.round(analytics.interests.avgContentLength || 0)} chars</span>
            </div>
            <div className="flex justify-between items-center p-3 rounded-lg bg-neutral-800/50">
              <span className="text-neutral-300">Total Interactions:</span>
              <span className="font-semibold text-white">{analytics.interests.totalInteractions || 0}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsDashboard;