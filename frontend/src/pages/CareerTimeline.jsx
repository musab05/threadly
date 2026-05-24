import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import { getSession } from '../utils/Session';
import {
  Briefcase, GraduationCap, Award, Star, Rocket, Plus,
  Calendar, Loader2, X, Trash2, ChevronDown,
} from 'lucide-react';

const iconMap = {
  briefcase: Briefcase, graduation: GraduationCap, award: Award,
  star: Star, rocket: Rocket, milestone: Star,
};

const CareerTimeline = () => {
  const { username } = useParams();
  const navigate = useNavigate();
  const [timeline, setTimeline] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newMilestone, setNewMilestone] = useState({
    title: '', description: '', date: '', icon: 'star', color: '#ec4899',
  });

  const currentUser = getSession('user');
  const token = getSession('token');
  const baseURL = import.meta.env.VITE_API_URL;
  const isOwnProfile = currentUser?.username === username;

  useEffect(() => { fetchTimeline(); }, [username]);

  const fetchTimeline = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${baseURL}/timeline/${username}`);
      if (res.data.success) setTimeline(res.data.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const addMilestone = async () => {
    if (!newMilestone.title) return;
    try {
      await axios.post(`${baseURL}/timeline/milestone`, newMilestone, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setShowAddForm(false);
      setNewMilestone({ title: '', description: '', date: '', icon: 'star', color: '#ec4899' });
      fetchTimeline();
    } catch (err) { console.error(err); }
  };

  const deleteMilestone = async (idx) => {
    try {
      await axios.delete(`${baseURL}/timeline/milestone/${idx}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchTimeline();
    } catch (err) { console.error(err); }
  };

  const formatDate = (d) => {
    if (!d) return '';
    const date = new Date(d);
    return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  };

  const getYearFromDate = (d) => d ? new Date(d).getFullYear() : '';

  const typeStyles = {
    experience: { bg: 'bg-green-500/10', border: 'border-green-500/20', dot: 'bg-green-500', text: 'text-green-400' },
    education: { bg: 'bg-blue-500/10', border: 'border-blue-500/20', dot: 'bg-blue-500', text: 'text-blue-400' },
    certification: { bg: 'bg-amber-500/10', border: 'border-amber-500/20', dot: 'bg-amber-500', text: 'text-amber-400' },
    custom: { bg: 'bg-pink-500/10', border: 'border-pink-500/20', dot: 'bg-pink-500', text: 'text-pink-400' },
    milestone: { bg: 'bg-violet-500/10', border: 'border-violet-500/20', dot: 'bg-violet-500', text: 'text-violet-400' },
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-white/50" />
      </div>
    );
  }

  if (!timeline) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <p className="text-white/50">Timeline not found</p>
      </div>
    );
  }

  // Group events by year
  const eventsByYear = {};
  timeline.events.forEach((e) => {
    const year = getYearFromDate(e.date) || 'Unknown';
    if (!eventsByYear[year]) eventsByYear[year] = [];
    eventsByYear[year].push(e);
  });
  const years = Object.keys(eventsByYear).sort((a, b) => b - a);

  const colorOptions = [
    '#ec4899', '#8b5cf6', '#3b82f6', '#22c55e', '#f59e0b', '#ef4444',
    '#06b6d4', '#f97316',
  ];
  const iconOptions = ['star', 'rocket', 'award', 'briefcase', 'graduation'];

  return (
    <div className="min-h-screen bg-black text-white p-3 sm:p-4 lg:p-8">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <img src={timeline.user.profilePicture} alt={timeline.user.name}
              className="w-14 h-14 rounded-full object-cover border-2 border-white/10 cursor-pointer"
              onClick={() => navigate(`/profile/${username}`)} />
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-white to-white/60 bg-clip-text text-transparent">
                {timeline.user.name}'s Journey
              </h1>
              <p className="text-white/40 text-sm">{timeline.user.headline || 'Career Timeline'}</p>
            </div>
          </div>
          {isOwnProfile && (
            <button onClick={() => setShowAddForm(!showAddForm)}
              className="px-4 py-2.5 bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-500 hover:to-rose-500 rounded-xl text-sm font-medium transition-all flex items-center gap-2 shadow-lg shadow-pink-500/20">
              {showAddForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              {showAddForm ? 'Cancel' : 'Add Milestone'}
            </button>
          )}
        </div>

        {/* Add Milestone Form */}
        {showAddForm && (
          <div className="bg-white/5 rounded-2xl border border-white/10 p-6 mb-8 animate-in fade-in duration-300">
            <h3 className="text-lg font-semibold mb-4">Add a Career Milestone</h3>
            <div className="space-y-3">
              <input placeholder="Milestone title *" value={newMilestone.title}
                onChange={e => setNewMilestone({...newMilestone, title: e.target.value})}
                className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-pink-500/50" />
              <input placeholder="Description (optional)" value={newMilestone.description}
                onChange={e => setNewMilestone({...newMilestone, description: e.target.value})}
                className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-pink-500/50" />
              <div className="flex gap-3 flex-wrap">
                <input type="date" value={newMilestone.date}
                  onChange={e => setNewMilestone({...newMilestone, date: e.target.value})}
                  className="px-3 py-2.5 bg-white/5 border border-white/10 rounded-lg text-sm focus:outline-none focus:border-pink-500/50" />
                <div className="flex items-center gap-1.5">
                  <span className="text-xs text-white/40">Icon:</span>
                  {iconOptions.map(ic => {
                    const Icon = iconMap[ic] || Star;
                    return (
                      <button key={ic} onClick={() => setNewMilestone({...newMilestone, icon: ic})}
                        className={`p-1.5 rounded-lg transition-all ${newMilestone.icon === ic ? 'bg-white/15 ring-1 ring-pink-500' : 'bg-white/5 hover:bg-white/10'}`}>
                        <Icon className="w-4 h-4" />
                      </button>
                    );
                  })}
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-xs text-white/40">Color:</span>
                  {colorOptions.map(c => (
                    <button key={c} onClick={() => setNewMilestone({...newMilestone, color: c})}
                      className={`w-5 h-5 rounded-full transition-all ${newMilestone.color === c ? 'ring-2 ring-white ring-offset-2 ring-offset-black' : ''}`}
                      style={{ backgroundColor: c }} />
                  ))}
                </div>
              </div>
              <button onClick={addMilestone} disabled={!newMilestone.title}
                className="px-5 py-2.5 bg-pink-600 hover:bg-pink-500 disabled:opacity-40 rounded-lg text-sm font-medium transition-all">
                Add Milestone
              </button>
            </div>
          </div>
        )}

        {/* Legend */}
        <div className="flex flex-wrap gap-3 mb-6">
          {Object.entries(typeStyles).filter(([k]) => k !== 'milestone').map(([key, style]) => (
            <div key={key} className="flex items-center gap-1.5 text-xs text-white/50">
              <div className={`w-2.5 h-2.5 rounded-full ${style.dot}`} />
              <span className="capitalize">{key}</span>
            </div>
          ))}
        </div>

        {/* Timeline */}
        <div className="relative">
          {/* Center line */}
          <div className="absolute left-6 sm:left-8 top-0 bottom-0 w-px bg-gradient-to-b from-white/20 via-white/10 to-transparent" />

          {years.map((year) => (
            <div key={year} className="mb-8">
              {/* Year badge */}
              <div className="flex items-center gap-3 mb-4 relative">
                <div className="w-12 sm:w-16 h-8 bg-white/10 border border-white/20 rounded-full flex items-center justify-center z-10">
                  <span className="text-xs sm:text-sm font-bold text-white/80">{year}</span>
                </div>
                <div className="h-px flex-1 bg-white/5" />
              </div>

              {/* Events */}
              <div className="space-y-4 ml-3 sm:ml-5">
                {eventsByYear[year].map((event, i) => {
                  const style = typeStyles[event.type] || typeStyles.milestone;
                  const Icon = iconMap[event.icon] || Star;
                  const customIdx = event.type === 'custom'
                    ? timeline.events.filter(e => e.type === 'custom').indexOf(event)
                    : -1;

                  return (
                    <div key={event.id} className="relative flex gap-4 group">
                      {/* Dot */}
                      <div className={`w-6 h-6 rounded-full ${style.dot} flex items-center justify-center flex-shrink-0 z-10 ring-4 ring-black shadow-lg`}
                        style={event.color ? { backgroundColor: event.color } : {}}>
                        <Icon className="w-3 h-3 text-white" />
                      </div>

                      {/* Card */}
                      <div className={`flex-1 ${style.bg} border ${style.border} rounded-xl p-4 hover:scale-[1.01] transition-all duration-200`}>
                        <div className="flex items-start justify-between">
                          <div>
                            <h4 className="font-semibold text-sm sm:text-base">{event.title}</h4>
                            {event.subtitle && (
                              <p className={`text-sm ${style.text} opacity-80`}>{event.subtitle}</p>
                            )}
                            {event.description && (
                              <p className="text-xs text-white/40 mt-1 line-clamp-2">{event.description}</p>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-white/30 whitespace-nowrap flex items-center gap-1">
                              <Calendar className="w-3 h-3" />
                              {formatDate(event.date)}
                            </span>
                            {isOwnProfile && event.type === 'custom' && customIdx >= 0 && (
                              <button onClick={() => deleteMilestone(customIdx)}
                                className="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-500/20 rounded transition-all">
                                <Trash2 className="w-3.5 h-3.5 text-red-400" />
                              </button>
                            )}
                          </div>
                        </div>
                        {event.endDate && (
                          <span className="text-xs text-white/20 mt-1 block">
                            → {formatDate(event.endDate)}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Empty state */}
        {timeline.events.length === 0 && (
          <div className="text-center py-16">
            <Rocket className="w-12 h-12 text-white/20 mx-auto mb-3" />
            <p className="text-white/50">No career events yet</p>
            {isOwnProfile && (
              <p className="text-white/30 text-sm mt-1">Add your first milestone above or update your profile with experience & education.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default CareerTimeline;
