import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { getSession } from '../utils/Session';
import { DollarSign, Search, TrendingUp, Users, MapPin, BarChart3, Send, Loader2, Star, Briefcase } from 'lucide-react';

const SalaryInsights = () => {
  const [searchRole, setSearchRole] = useState('');
  const [salaryData, setSalaryData] = useState(null);
  const [trending, setTrending] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showSubmit, setShowSubmit] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState('');
  const [form, setForm] = useState({
    jobTitle: '', salary: '', experienceYears: '', location: '',
    currency: 'USD', employmentType: 'Full-time', satisfactionRating: 3,
    isRemote: false, includesBenefits: false, industry: '',
  });

  const token = getSession('token');
  const baseURL = import.meta.env.VITE_API_URL;

  useEffect(() => { fetchTrending(); }, []);

  const fetchTrending = async () => {
    try {
      const res = await axios.get(`${baseURL}/salary-insights/trending`);
      if (res.data.success) setTrending(res.data.data);
    } catch (err) { console.error(err); }
  };

  const searchSalary = async (role) => {
    const q = role || searchRole;
    if (!q.trim()) return;
    setLoading(true); setSalaryData(null);
    try {
      const res = await axios.get(`${baseURL}/salary-insights/by-role`, { params: { jobTitle: q } });
      if (res.data.success) setSalaryData(res.data.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const submitSalary = async () => {
    if (!form.jobTitle || !form.salary || !form.experienceYears) return;
    try {
      const res = await axios.post(`${baseURL}/salary-insights`, {
        ...form, salary: Number(form.salary), experienceYears: Number(form.experienceYears),
      }, { headers: { Authorization: `Bearer ${token}` } });
      if (res.data.success) {
        setSubmitSuccess('Submitted anonymously! Thank you.');
        setTimeout(() => { setSubmitSuccess(''); setShowSubmit(false); }, 2000);
        fetchTrending();
      }
    } catch (err) { setSubmitSuccess(err.response?.data?.message || 'Failed'); }
  };

  const formatCurrency = (val, currency = 'USD') => {
    const symbols = { USD: '$', EUR: '€', GBP: '£', INR: '₹', CAD: 'C$', AUD: 'A$' };
    return `${symbols[currency] || '$'}${Number(val).toLocaleString()}`;
  };

  const maxBarVal = salaryData?.byExperience?.reduce((m, b) => Math.max(m, b.avgSalary), 0) || 1;

  return (
    <div className="min-h-screen bg-black text-white p-3 sm:p-4 lg:p-8">
      <div className="max-w-5xl mx-auto mb-8">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-gradient-to-br from-emerald-500/20 to-green-600/20 rounded-xl border border-emerald-500/20">
              <DollarSign className="w-6 h-6 text-emerald-400" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-white to-white/60 bg-clip-text text-transparent">
                Peer Salary Insights
              </h1>
              <p className="text-white/40 text-sm">Anonymous, community-driven salary data — free forever</p>
            </div>
          </div>
          <button onClick={() => setShowSubmit(!showSubmit)}
            className="px-4 py-2.5 bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-500 hover:to-green-500 rounded-xl text-sm font-medium transition-all flex items-center gap-2 shadow-lg shadow-emerald-500/20">
            <Send className="w-4 h-4" /> Share Your Salary
          </button>
        </div>
      </div>

      <div className="max-w-5xl mx-auto">
        {/* Submit Form */}
        {showSubmit && (
          <div className="bg-white/5 rounded-2xl border border-white/10 p-6 mb-6 animate-in fade-in duration-300">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Send className="w-5 h-5 text-emerald-400" /> Share Anonymously
            </h3>
            <p className="text-white/40 text-sm mb-4">Your identity is never shown. Help the community make better decisions.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <input placeholder="Job Title *" value={form.jobTitle} onChange={e => setForm({...form, jobTitle: e.target.value})}
                className="px-3 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-emerald-500/50" />
              <input placeholder="Annual Salary *" type="number" value={form.salary} onChange={e => setForm({...form, salary: e.target.value})}
                className="px-3 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-emerald-500/50" />
              <input placeholder="Years of Experience *" type="number" value={form.experienceYears} onChange={e => setForm({...form, experienceYears: e.target.value})}
                className="px-3 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-emerald-500/50" />
              <input placeholder="Location" value={form.location} onChange={e => setForm({...form, location: e.target.value})}
                className="px-3 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-emerald-500/50" />
              <input placeholder="Industry" value={form.industry} onChange={e => setForm({...form, industry: e.target.value})}
                className="px-3 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-emerald-500/50" />
              <select value={form.currency} onChange={e => setForm({...form, currency: e.target.value})}
                className="px-3 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-emerald-500/50">
                {['USD','EUR','GBP','INR','CAD','AUD'].map(c => <option key={c} value={c} className="bg-black">{c}</option>)}
              </select>
              <select value={form.employmentType} onChange={e => setForm({...form, employmentType: e.target.value})}
                className="px-3 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-emerald-500/50">
                {['Full-time','Part-time','Contract','Freelance','Internship'].map(t => <option key={t} value={t} className="bg-black">{t}</option>)}
              </select>
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-2 text-sm text-white/60 cursor-pointer">
                  <input type="checkbox" checked={form.isRemote} onChange={e => setForm({...form, isRemote: e.target.checked})} className="accent-emerald-500" /> Remote
                </label>
                <label className="flex items-center gap-2 text-sm text-white/60 cursor-pointer">
                  <input type="checkbox" checked={form.includesBenefits} onChange={e => setForm({...form, includesBenefits: e.target.checked})} className="accent-emerald-500" /> +Benefits
                </label>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-white/40">Satisfaction:</span>
                {[1,2,3,4,5].map(n => (
                  <button key={n} onClick={() => setForm({...form, satisfactionRating: n})}
                    className={`transition-all ${n <= form.satisfactionRating ? 'text-yellow-400' : 'text-white/15'}`}>
                    <Star className="w-4 h-4" fill={n <= form.satisfactionRating ? 'currentColor' : 'none'} />
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-4 flex items-center gap-3">
              <button onClick={submitSalary} disabled={!form.jobTitle || !form.salary || !form.experienceYears}
                className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 rounded-lg text-sm font-medium transition-all">
                Submit Anonymously
              </button>
              {submitSuccess && <span className="text-sm text-emerald-400">{submitSuccess}</span>}
            </div>
          </div>
        )}

        {/* Search */}
        <div className="flex gap-2 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/30" />
            <input type="text" value={searchRole} onChange={e => setSearchRole(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && searchSalary()}
              placeholder="Search salary data for any role..."
              className="w-full pl-12 pr-4 py-3.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/30 focus:outline-none focus:border-emerald-500/50 transition-all" />
          </div>
          <button onClick={() => searchSalary()} disabled={loading || !searchRole.trim()}
            className="px-6 py-3.5 bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-500 hover:to-green-500 disabled:opacity-40 rounded-xl font-medium transition-all flex items-center gap-2">
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <BarChart3 className="w-5 h-5" />} Search
          </button>
        </div>

        {/* Results */}
        {salaryData && !loading && (
          <div className="space-y-6 animate-in fade-in duration-500">
            {salaryData.totalResponses === 0 ? (
              <div className="text-center py-12 bg-white/5 rounded-2xl border border-white/10">
                <DollarSign className="w-12 h-12 text-white/20 mx-auto mb-3" />
                <p className="text-white/50">No salary data yet for this role</p>
                <p className="text-white/30 text-sm mt-1">Be the first to contribute!</p>
              </div>
            ) : (
              <>
                {/* Summary Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { label: 'Average', value: formatCurrency(salaryData.avgSalary), icon: TrendingUp, color: 'text-emerald-400' },
                    { label: 'Median', value: formatCurrency(salaryData.medianSalary), icon: BarChart3, color: 'text-blue-400' },
                    { label: 'Range', value: `${formatCurrency(salaryData.minSalary)} - ${formatCurrency(salaryData.maxSalary)}`, icon: DollarSign, color: 'text-purple-400', small: true },
                    { label: 'Responses', value: salaryData.totalResponses, icon: Users, color: 'text-amber-400' },
                  ].map((card, i) => (
                    <div key={i} className="bg-white/5 rounded-xl border border-white/10 p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <card.icon className={`w-4 h-4 ${card.color}`} />
                        <span className="text-xs text-white/40">{card.label}</span>
                      </div>
                      <p className={`${card.small ? 'text-sm' : 'text-xl'} font-bold`}>{card.value}</p>
                    </div>
                  ))}
                </div>

                {/* Experience Bar Chart */}
                {salaryData.byExperience?.length > 0 && (
                  <div className="bg-white/5 rounded-2xl border border-white/10 p-6">
                    <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                      <TrendingUp className="w-5 h-5 text-emerald-400" /> Salary by Experience
                    </h3>
                    <div className="space-y-3">
                      {salaryData.byExperience.map((band, i) => (
                        <div key={i} className="flex items-center gap-3">
                          <span className="text-xs text-white/50 w-20 flex-shrink-0">{band.label}</span>
                          <div className="flex-1 h-8 bg-white/5 rounded-lg overflow-hidden relative">
                            <div className="h-full rounded-lg transition-all duration-700 ease-out"
                              style={{
                                width: `${(band.avgSalary / maxBarVal) * 100}%`,
                                background: `linear-gradient(90deg, rgba(16,185,129,0.6) 0%, rgba(52,211,153,0.3) 100%)`,
                              }} />
                            <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs font-medium text-white/70">
                              {formatCurrency(band.avgSalary)}
                            </span>
                          </div>
                          <span className="text-xs text-white/30 w-8 text-right">{band.count}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Location Breakdown */}
                {salaryData.byLocation?.length > 0 && (
                  <div className="bg-white/5 rounded-2xl border border-white/10 p-6">
                    <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                      <MapPin className="w-5 h-5 text-blue-400" /> Salary by Location
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {salaryData.byLocation.map((loc, i) => (
                        <div key={i} className="flex items-center justify-between p-3 bg-white/5 rounded-lg border border-white/5">
                          <div className="flex items-center gap-2">
                            <MapPin className="w-3.5 h-3.5 text-blue-400/60" />
                            <span className="text-sm">{loc.location}</span>
                          </div>
                          <div className="text-right">
                            <span className="text-sm font-medium">{formatCurrency(loc.avgSalary)}</span>
                            <span className="text-xs text-white/30 ml-2">({loc.count})</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* Trending Roles */}
        {!salaryData && !loading && trending.length > 0 && (
          <div>
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-emerald-400" /> Trending Roles
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {trending.map((t, i) => (
                <button key={i} onClick={() => { setSearchRole(t.jobTitle); searchSalary(t.jobTitle); }}
                  className="text-left p-4 bg-white/5 hover:bg-white/8 border border-white/10 hover:border-white/20 rounded-xl transition-all group">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium text-sm group-hover:text-emerald-400 transition-colors">{t.jobTitle}</span>
                    <Briefcase className="w-4 h-4 text-white/20 group-hover:text-emerald-400/50 transition-colors" />
                  </div>
                  <div className="flex items-center gap-3 text-xs text-white/40">
                    <span>{formatCurrency(t.avgSalary)} avg</span>
                    <span>{t.responses} response{t.responses !== 1 ? 's' : ''}</span>
                    {t.avgSatisfaction && <span className="flex items-center gap-0.5"><Star className="w-3 h-3 text-yellow-400" fill="currentColor" />{t.avgSatisfaction}</span>}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Empty state */}
        {!salaryData && !loading && trending.length === 0 && (
          <div className="text-center py-16">
            <div className="w-20 h-20 bg-gradient-to-br from-emerald-500/10 to-green-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-emerald-500/10">
              <DollarSign className="w-10 h-10 text-emerald-400/50" />
            </div>
            <h3 className="text-lg font-medium text-white/60 mb-2">No salary data yet</h3>
            <p className="text-white/30 text-sm max-w-md mx-auto">Be the first to share and help the community!</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SalaryInsights;
