import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { getSession } from '../utils/Session';
import {
  Target,
  Search,
  CheckCircle,
  XCircle,
  Sparkles,
  TrendingUp,
  ExternalLink,
  Briefcase,
  Zap,
  ChevronRight,
  Loader2,
  Star,
} from 'lucide-react';

const SkillGapAnalyzer = () => {
  const [targetRole, setTargetRole] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [popularRoles, setPopularRoles] = useState([]);
  const [error, setError] = useState('');
  const canvasRef = useRef(null);

  const token = getSession('token');
  const baseURL = import.meta.env.VITE_API_URL;

  useEffect(() => {
    fetchPopularRoles();
  }, []);

  useEffect(() => {
    if (analysis) drawRadarChart();
  }, [analysis]);

  const fetchPopularRoles = async () => {
    try {
      const res = await axios.get(`${baseURL}/skill-gap/popular-roles`);
      if (res.data.success) setPopularRoles(res.data.data);
    } catch (err) {
      console.error('Failed to fetch popular roles:', err);
    }
  };

  const analyzeGap = async (role) => {
    const searchRole = role || targetRole;
    if (!searchRole.trim()) return;

    setLoading(true);
    setError('');
    setAnalysis(null);

    try {
      const res = await axios.get(`${baseURL}/skill-gap/analyze`, {
        headers: { Authorization: `Bearer ${token}` },
        params: { targetRole: searchRole },
      });

      if (res.data.success) {
        setAnalysis(res.data.data);
      }
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to analyze. Try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const drawRadarChart = () => {
    const canvas = canvasRef.current;
    if (!canvas || !analysis) return;

    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const size = 300;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    canvas.style.width = size + 'px';
    canvas.style.height = size + 'px';
    ctx.scale(dpr, dpr);

    const cx = size / 2;
    const cy = size / 2;
    const maxR = 120;

    // All skills (matched + missing), take top 8
    const allSkills = [
      ...analysis.matchedSkills.map((s) => ({ ...s, value: 1 })),
      ...analysis.missingSkills.map((s) => ({ ...s, value: 0 })),
    ].slice(0, 8);

    if (allSkills.length < 3) return;

    const n = allSkills.length;
    const step = (Math.PI * 2) / n;

    ctx.clearRect(0, 0, size, size);

    // Draw grid rings
    for (let ring = 1; ring <= 4; ring++) {
      const r = (maxR / 4) * ring;
      ctx.beginPath();
      for (let i = 0; i <= n; i++) {
        const angle = step * i - Math.PI / 2;
        const x = cx + Math.cos(angle) * r;
        const y = cy + Math.sin(angle) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = 'rgba(255,255,255,0.08)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // Draw axis lines
    for (let i = 0; i < n; i++) {
      const angle = step * i - Math.PI / 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(angle) * maxR, cy + Math.sin(angle) * maxR);
      ctx.strokeStyle = 'rgba(255,255,255,0.06)';
      ctx.stroke();
    }

    // Draw demand shape (background)
    ctx.beginPath();
    for (let i = 0; i <= n; i++) {
      const idx = i % n;
      const angle = step * idx - Math.PI / 2;
      const r = maxR * 0.9;
      const x = cx + Math.cos(angle) * r;
      const y = cy + Math.sin(angle) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.fillStyle = 'rgba(139, 92, 246, 0.08)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(139, 92, 246, 0.3)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Draw user skills shape
    ctx.beginPath();
    for (let i = 0; i <= n; i++) {
      const idx = i % n;
      const angle = step * idx - Math.PI / 2;
      const val = allSkills[idx].value;
      const r = maxR * (val ? 0.85 : 0.1);
      const x = cx + Math.cos(angle) * r;
      const y = cy + Math.sin(angle) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, maxR);
    grad.addColorStop(0, 'rgba(34, 197, 94, 0.3)');
    grad.addColorStop(1, 'rgba(34, 197, 94, 0.05)');
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(34, 197, 94, 0.8)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Draw dots and labels
    for (let i = 0; i < n; i++) {
      const angle = step * i - Math.PI / 2;
      const val = allSkills[i].value;
      const r = maxR * (val ? 0.85 : 0.1);
      const x = cx + Math.cos(angle) * r;
      const y = cy + Math.sin(angle) * r;

      // Dot
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fillStyle = val ? '#22c55e' : '#ef4444';
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.3)';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Label
      const lx = cx + Math.cos(angle) * (maxR + 16);
      const ly = cy + Math.sin(angle) * (maxR + 16);
      ctx.font = '10px Inter, system-ui, sans-serif';
      ctx.fillStyle = val ? 'rgba(255,255,255,0.8)' : 'rgba(239,68,68,0.8)';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      const label =
        allSkills[i].name.length > 12
          ? allSkills[i].name.slice(0, 11) + '…'
          : allSkills[i].name;
      ctx.fillText(label, lx, ly);
    }
  };

  const getReadinessGradient = (level) => {
    switch (level) {
      case 'Excellent':
        return 'from-green-500/20 to-emerald-500/10 border-green-500/30';
      case 'Strong':
        return 'from-blue-500/20 to-cyan-500/10 border-blue-500/30';
      case 'Growing':
        return 'from-yellow-500/20 to-amber-500/10 border-yellow-500/30';
      case 'Developing':
        return 'from-orange-500/20 to-red-500/10 border-orange-500/30';
      default:
        return 'from-red-500/20 to-pink-500/10 border-red-500/30';
    }
  };

  return (
    <div className="min-h-screen bg-black text-white p-3 sm:p-4 lg:p-8">
      {/* Header */}
      <div className="max-w-5xl mx-auto mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2.5 bg-gradient-to-br from-violet-500/20 to-purple-600/20 rounded-xl border border-violet-500/20">
            <Target className="w-6 h-6 text-violet-400" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-white to-white/60 bg-clip-text text-transparent">
              Skill Gap Analyzer
            </h1>
            <p className="text-white/40 text-sm">
              See how your skills stack up against your dream role
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto">
        {/* Search */}
        <div className="relative mb-6">
          <div className="flex gap-2">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/30" />
              <input
                type="text"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && analyzeGap()}
                placeholder="Enter your target role (e.g. Frontend Developer, Data Scientist...)"
                className="w-full pl-12 pr-4 py-3.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/30 focus:outline-none focus:border-violet-500/50 focus:bg-white/8 transition-all"
              />
            </div>
            <button
              onClick={() => analyzeGap()}
              disabled={loading || !targetRole.trim()}
              className="px-6 py-3.5 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-xl font-medium transition-all flex items-center gap-2 shadow-lg shadow-violet-500/20"
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Zap className="w-5 h-5" />
              )}
              Analyze
            </button>
          </div>
        </div>

        {/* Popular Roles */}
        {!analysis && popularRoles.length > 0 && (
          <div className="mb-8">
            <p className="text-white/40 text-sm mb-3">Popular roles:</p>
            <div className="flex flex-wrap gap-2">
              {popularRoles.map((role) => (
                <button
                  key={role.title}
                  onClick={() => {
                    setTargetRole(role.title);
                    analyzeGap(role.title);
                  }}
                  className="px-3 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 rounded-lg text-sm text-white/60 hover:text-white transition-all flex items-center gap-1.5"
                >
                  <Briefcase className="w-3 h-3" />
                  {role.title}
                  <span className="text-white/30 text-xs">({role.count})</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm mb-6">
            {error}
          </div>
        )}

        {/* Loading skeleton */}
        {loading && (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-24 bg-white/5 rounded-xl animate-pulse" />
            ))}
          </div>
        )}

        {/* Results */}
        {analysis && !loading && (
          <div className="space-y-6 animate-in fade-in duration-500">
            {/* Readiness Score */}
            <div
              className={`bg-gradient-to-r ${getReadinessGradient(
                analysis.readinessLevel.level
              )} p-6 rounded-2xl border`}
            >
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-3xl">{analysis.readinessLevel.emoji}</span>
                    <div>
                      <h2 className="text-xl font-bold">{analysis.readinessLevel.level} Match</h2>
                      <p className="text-white/50 text-sm">
                        for {analysis.targetRole} • {analysis.totalJobsAnalyzed} job
                        {analysis.totalJobsAnalyzed !== 1 ? 's' : ''} analyzed
                      </p>
                    </div>
                  </div>
                </div>

                {/* Circular progress */}
                <div className="relative w-24 h-24 flex-shrink-0">
                  <svg className="w-24 h-24 -rotate-90" viewBox="0 0 100 100">
                    <circle
                      cx="50"
                      cy="50"
                      r="42"
                      fill="none"
                      stroke="rgba(255,255,255,0.05)"
                      strokeWidth="8"
                    />
                    <circle
                      cx="50"
                      cy="50"
                      r="42"
                      fill="none"
                      stroke={analysis.readinessLevel.color}
                      strokeWidth="8"
                      strokeLinecap="round"
                      strokeDasharray={`${analysis.matchPercentage * 2.64} 264`}
                      className="transition-all duration-1000 ease-out"
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-2xl font-bold">{analysis.matchPercentage}%</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Radar Chart */}
              {(analysis.matchedSkills.length + analysis.missingSkills.length) >= 3 && (
                <div className="bg-white/5 rounded-2xl border border-white/10 p-6 flex flex-col items-center">
                  <h3 className="text-lg font-semibold mb-4 flex items-center gap-2 self-start">
                    <TrendingUp className="w-5 h-5 text-violet-400" />
                    Skill Radar
                  </h3>
                  <canvas ref={canvasRef} className="max-w-[300px]" />
                  <div className="flex gap-6 mt-4 text-xs text-white/50">
                    <div className="flex items-center gap-1.5">
                      <div className="w-2.5 h-2.5 rounded-full bg-green-500" />
                      Your Skills
                    </div>
                    <div className="flex items-center gap-1.5">
                      <div className="w-2.5 h-2.5 rounded-full bg-violet-500 opacity-50" />
                      Role Demand
                    </div>
                  </div>
                </div>
              )}

              {/* Skills Breakdown */}
              <div className="space-y-4">
                {/* Matched Skills */}
                {analysis.matchedSkills.length > 0 && (
                  <div className="bg-white/5 rounded-2xl border border-white/10 p-5">
                    <h3 className="text-sm font-semibold mb-3 flex items-center gap-2 text-green-400">
                      <CheckCircle className="w-4 h-4" />
                      Skills You Have ({analysis.matchedSkills.length})
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {analysis.matchedSkills.map((s) => (
                        <div
                          key={s.name}
                          className="px-3 py-1.5 bg-green-500/10 border border-green-500/20 rounded-lg text-sm text-green-400 flex items-center gap-1.5"
                        >
                          <CheckCircle className="w-3 h-3" />
                          {s.name}
                          <span className="text-green-400/40 text-xs ml-1">
                            {s.demandScore}x
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Missing Skills */}
                {analysis.missingSkills.length > 0 && (
                  <div className="bg-white/5 rounded-2xl border border-white/10 p-5">
                    <h3 className="text-sm font-semibold mb-3 flex items-center gap-2 text-red-400">
                      <XCircle className="w-4 h-4" />
                      Skills to Learn ({analysis.missingSkills.length})
                    </h3>
                    <div className="space-y-2">
                      {analysis.missingSkills.map((s) => (
                        <div
                          key={s.name}
                          className="group p-3 bg-red-500/5 hover:bg-red-500/10 border border-red-500/10 hover:border-red-500/20 rounded-xl transition-all"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <XCircle className="w-3.5 h-3.5 text-red-400/60" />
                              <span className="text-sm font-medium text-white/80">{s.name}</span>
                              <span className="text-xs text-red-400/40">
                                needed in {s.demandScore} job{s.demandScore > 1 ? 's' : ''}
                              </span>
                            </div>
                          </div>
                          {s.suggestedResources && s.suggestedResources.length > 0 && (
                            <div className="mt-2 flex flex-wrap gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                              {s.suggestedResources.map((r, i) => (
                                <a
                                  key={i}
                                  href={r.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-xs px-2 py-1 bg-white/5 hover:bg-white/10 rounded-md text-violet-400 hover:text-violet-300 flex items-center gap-1 transition-colors"
                                >
                                  <ExternalLink className="w-2.5 h-2.5" />
                                  {r.title}
                                </a>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Bonus Skills */}
                {analysis.bonusSkills.length > 0 && (
                  <div className="bg-white/5 rounded-2xl border border-white/10 p-5">
                    <h3 className="text-sm font-semibold mb-3 flex items-center gap-2 text-amber-400">
                      <Sparkles className="w-4 h-4" />
                      Bonus Skills ({analysis.bonusSkills.length})
                    </h3>
                    <p className="text-xs text-white/30 mb-2">
                      Skills you have that aren't typical for this role — they set you apart!
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {analysis.bonusSkills.map((s) => (
                        <div
                          key={s.name}
                          className="px-3 py-1.5 bg-amber-500/10 border border-amber-500/15 rounded-lg text-sm text-amber-400/80 flex items-center gap-1.5"
                        >
                          <Star className="w-3 h-3" />
                          {s.name}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* No jobs found */}
            {analysis.totalJobsAnalyzed === 0 && (
              <div className="text-center py-12 bg-white/5 rounded-2xl border border-white/10">
                <Briefcase className="w-12 h-12 text-white/20 mx-auto mb-3" />
                <p className="text-white/50">
                  No jobs found matching "{analysis.targetRole}"
                </p>
                <p className="text-white/30 text-sm mt-1">
                  Try a different role title or wait for more job listings
                </p>
              </div>
            )}
          </div>
        )}

        {/* Empty state */}
        {!analysis && !loading && !error && (
          <div className="text-center py-16">
            <div className="w-20 h-20 bg-gradient-to-br from-violet-500/10 to-purple-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-violet-500/10">
              <Target className="w-10 h-10 text-violet-400/50" />
            </div>
            <h3 className="text-lg font-medium text-white/60 mb-2">
              Discover your skill gaps
            </h3>
            <p className="text-white/30 text-sm max-w-md mx-auto">
              Enter a job title above to see how your current skills compare to what employers are looking for.
              LinkedIn doesn't show you this — Threadly does.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SkillGapAnalyzer;
