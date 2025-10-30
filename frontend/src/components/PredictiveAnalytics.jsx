import { useState } from 'react';
import axios from 'axios';
import { Zap, DollarSign, Rocket, Target, TrendingUp } from 'lucide-react';
import { getSession } from '../utils/Session';

const PredictiveAnalytics = () => {
  const [predictions, setPredictions] = useState({});
  const [salaryPrediction, setSalaryPrediction] = useState(null);
  const [careerPaths, setCareerPaths] = useState([]);
  const [loading, setLoading] = useState(false);

  const predictSalary = async () => {
    setLoading(true);
    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}/analytics/predict/salary`,
        {
          skills: ['JavaScript', 'React', 'Node.js'],
          experience: 3,
          location: 'New York'
        }
      );
      setSalaryPrediction(response.data.data);
    } catch (error) {
      console.error('Salary prediction failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const getCareerRecommendations = async () => {
    setLoading(true);
    try {
      const token = getSession('token');
      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/analytics/predict/career-path`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setCareerPaths(response.data.careers);
    } catch (error) {
      console.error('Career prediction failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const predictJobSuccess = async (jobId) => {
    try {
      const token = getSession('token');
      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/analytics/predict/job-success/${jobId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setPredictions(prev => ({
        ...prev,
        [jobId]: response.data.data.successProbability
      }));
    } catch (error) {
      console.error('Job success prediction failed:', error);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-white p-3 sm:p-4 lg:p-6">
      <div className="mb-6 sm:mb-8">
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-2 flex items-center gap-3">
          <Zap className="w-8 h-8 text-yellow-400" />
          Predictive Analytics
        </h1>
        <p className="text-neutral-400 text-sm sm:text-base">AI-powered predictions for your career success.</p>
      </div>

      <div className="space-y-6">
        {/* Salary Prediction */}
        <div className="bg-neutral-900 rounded-xl border border-neutral-800 p-4 sm:p-6">
          <h3 className="text-lg sm:text-xl font-semibold mb-4 flex items-center gap-3">
            <DollarSign className="w-5 h-5 text-green-400" />
            Salary Prediction
          </h3>
          <button
            onClick={predictSalary}
            disabled={loading}
            className="bg-green-600 hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg transition-colors"
          >
            {loading ? 'Predicting...' : 'Predict My Salary'}
          </button>
          
          {salaryPrediction && (
            <div className="mt-4 p-4 bg-green-500/10 border border-green-500/20 rounded-lg">
              <h4 className="font-semibold text-green-400 mb-3">Salary Prediction Results:</h4>
              <div className="space-y-2">
                <div className="flex justify-between items-center p-2 bg-neutral-800/50 rounded">
                  <span className="text-neutral-300">Predicted Salary:</span>
                  <span className="font-bold text-green-400">${Math.round(salaryPrediction.predictedSalary || 0).toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center p-2 bg-neutral-800/50 rounded">
                  <span className="text-neutral-300">Market Average:</span>
                  <span className="font-bold text-white">${Math.round(salaryPrediction.avgSalary || 0).toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center p-2 bg-neutral-800/50 rounded">
                  <span className="text-neutral-300">Salary Range:</span>
                  <span className="font-bold text-white">${Math.round(salaryPrediction.minSalary || 0).toLocaleString()} - ${Math.round(salaryPrediction.maxSalary || 0).toLocaleString()}</span>
                </div>
                <p className="text-sm text-neutral-400 mt-2">Based on {salaryPrediction.jobCount || 0} similar positions</p>
              </div>
            </div>
          )}
        </div>

        {/* Career Path Recommendations */}
        <div className="bg-neutral-900 rounded-xl border border-neutral-800 p-4 sm:p-6">
          <h3 className="text-lg sm:text-xl font-semibold mb-4 flex items-center gap-3">
            <Rocket className="w-5 h-5 text-purple-400" />
            Career Path Recommendations
          </h3>
          <button
            onClick={getCareerRecommendations}
            disabled={loading}
            className="bg-purple-600 hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg transition-colors"
          >
            {loading ? 'Analyzing...' : 'Get Career Recommendations'}
          </button>
          
          {careerPaths.length > 0 && (
            <div className="mt-4 space-y-3">
              {careerPaths.slice(0, 5).map((career, index) => (
                <div key={career._id} className="p-4 border border-neutral-700 rounded-lg hover:bg-neutral-800/50 transition-colors">
                  <div className="flex justify-between items-center mb-2">
                    <h4 className="font-semibold text-white">{career._id}</h4>
                    <span className="text-sm bg-purple-500/20 text-purple-400 px-2 py-1 rounded">
                      Score: {Math.round(career.careerScore)}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-neutral-400">
                    <span>Avg Salary: <span className="text-green-400 font-medium">${Math.round(career.avgSalary || 0).toLocaleString()}</span></span>
                    <span>{career.jobCount} openings</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Job Success Predictor */}
        <div className="bg-neutral-900 rounded-xl border border-neutral-800 p-4 sm:p-6">
          <h3 className="text-lg sm:text-xl font-semibold mb-4 flex items-center gap-3">
            <Target className="w-5 h-5 text-orange-400" />
            Job Application Success Predictor
          </h3>
          <p className="text-neutral-400 mb-4">
            Enter a job ID to predict your application success probability:
          </p>
          <div className="flex space-x-2 mb-4">
            <input
              type="text"
              placeholder="Job ID"
              className="flex-1 bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-white placeholder-neutral-400 focus:outline-none focus:border-orange-400"
              onKeyPress={(e) => {
                if (e.key === 'Enter' && e.target.value) {
                  predictJobSuccess(e.target.value);
                }
              }}
            />
            <button
              onClick={() => {
                const input = document.querySelector('input[placeholder="Job ID"]');
                if (input.value) predictJobSuccess(input.value);
              }}
              className="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-lg transition-colors"
            >
              Predict
            </button>
          </div>
          
          {Object.keys(predictions).length > 0 && (
            <div>
              <h4 className="font-semibold mb-3 text-white">Success Predictions:</h4>
              <div className="space-y-2">
                {Object.entries(predictions).map(([jobId, probability]) => (
                  <div key={jobId} className="flex justify-between items-center p-3 bg-neutral-800/50 rounded-lg">
                    <span className="text-neutral-300">Job {jobId}:</span>
                    <span className={`font-bold flex items-center gap-2 ${
                      probability > 70 ? 'text-green-400' : 
                      probability > 40 ? 'text-yellow-400' : 'text-red-400'
                    }`}>
                      <TrendingUp className="w-4 h-4" />
                      {Math.round(probability)}% success chance
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PredictiveAnalytics;