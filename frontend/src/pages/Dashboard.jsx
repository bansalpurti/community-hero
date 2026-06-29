import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { 
  Trophy, 
  Star, 
  Award, 
  Shield, 
  BarChart3, 
  Clock, 
  AlertCircle, 
  CheckCircle2, 
  Plus, 
  ChevronRight,
  MapPin,
  TrendingUp
} from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

const Dashboard = () => {
  const { user } = useAuth();
  const [issues, setIssues] = useState([]);
  const [userPoints, setUserPoints] = useState(0);
  const [loading, setLoading] = useState(true);
  const location = useLocation();

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch both issues and leaderboard data in parallel
        const [issueRes, leaderRes] = await Promise.all([
          api.get("/issues"),
          api.get("/issues/community/leaderboard")
        ]);
        
        setIssues(issueRes.data);
        
        // Find current user's points from the leaderboard list
        const currentUserData = leaderRes.data.find(l => l.id === user.uid);
        setUserPoints(currentUserData ? currentUserData.points : 0);
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [location, user.uid]);

  // Helper to determine Hero Status based on points
  const getHeroStatus = (pts) => {
    if (pts >= 500) return { name: 'Hero Legend', icon: Shield, color: 'text-purple-600', bg: 'bg-purple-50', border: 'border-purple-100' };
    if (pts >= 200) return { name: 'Gold Citizen', icon: Trophy, color: 'text-amber-600', bg: 'bg-amber-50', border: 'border-amber-100' };
    if (pts >= 50) return { name: 'Active Hero', icon: Award, color: 'text-primary-600', bg: 'bg-primary-50', border: 'border-primary-100' };
    return { name: 'New Recruit', icon: Star, color: 'text-gray-500', bg: 'bg-gray-50', border: 'border-gray-100' };
  };

  const status = getHeroStatus(userPoints);

  // Calculate Issue Stats
  const stats = [
    { label: 'Total Issues', value: issues.length, icon: BarChart3, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Pending', value: issues.filter(i => i.status === 'Reported').length, icon: Clock, color: 'text-orange-600', bg: 'bg-orange-50' },
    { label: 'In Progress', value: issues.filter(i => i.status === 'In Progress').length, icon: AlertCircle, color: 'text-purple-600', bg: 'bg-purple-50' },
    { label: 'Resolved', value: issues.filter(i => i.status === 'Resolved').length, icon: CheckCircle2, color: 'text-green-600', bg: 'bg-green-50' },
  ];

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="flex flex-col items-center gap-2">
        <div className="w-12 h-12 border-4 border-primary-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-gray-500 font-medium">Loading your Hero Profile...</p>
      </div>
    </div>
  );

  return (
    <div className="pt-24 pb-12 px-4 max-w-7xl mx-auto">
      
      {/* Hero Profile Section */}
      <div className="bg-white rounded-3xl p-6 md:p-8 mb-8 border border-gray-100 shadow-sm flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="flex items-center gap-6 w-full">
          <div className={`${status.bg} p-5 rounded-2xl border ${status.border} shadow-inner`}>
            <status.icon className={`w-10 h-10 ${status.color}`} />
          </div>
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-gray-900">Welcome back, {user.email.split('@')[0]}</h1>
            <div className="flex items-center flex-wrap gap-3 mt-1">
              <span className={`px-3 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider ${status.bg} ${status.color} border ${status.border}`}>
                {status.name}
              </span>
              <span className="text-gray-300 hidden sm:block">•</span>
              <div className="flex items-center gap-1.5 text-gray-600 font-semibold">
                <TrendingUp className="w-4 h-4 text-green-500" />
                <span>{userPoints} Hero Points</span>
              </div>
            </div>
          </div>
        </div>
        <div className="w-full md:w-auto">
          <Link 
            to="/report" 
            className="flex items-center justify-center gap-2 bg-primary-600 text-white px-8 py-4 rounded-2xl font-bold hover:bg-primary-700 transition shadow-lg shadow-primary-200 active:scale-95 w-full whitespace-nowrap"
          >
            <Plus className="w-5 h-5" /> Report New Issue
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {stats.map((stat, idx) => (
          <div key={idx} className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex items-center gap-4 hover:shadow-md transition-shadow">
            <div className={`${stat.bg} ${stat.color} p-4 rounded-2xl`}>
              <stat.icon className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-gray-500 font-semibold uppercase tracking-tight">{stat.label}</p>
              <p className="text-3xl font-black text-gray-900">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Issues List */}
      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100 flex flex-col sm:flex-row justify-between items-center gap-4">
          <h2 className="text-xl font-bold text-gray-900">Neighborhood Reports</h2>
          <div className="flex gap-4">
             <Link to="/leaderboard" className="text-amber-600 text-sm font-bold flex items-center gap-1 hover:underline">
               <Trophy className="w-4 h-4" /> Rankings
             </Link>
             <Link to="/map" className="text-primary-600 text-sm font-bold flex items-center gap-1 hover:underline">
               <MapPin className="w-4 h-4" /> View Map
             </Link>
          </div>
        </div>

        <div className="divide-y divide-gray-100">
          {issues.length === 0 ? (
            <div className="p-16 text-center">
              <div className="bg-gray-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                <MapPin className="w-10 h-10 text-gray-300" />
              </div>
              <h3 className="text-lg font-bold text-gray-900">No issues reported yet</h3>
              <p className="text-gray-500 mt-1 max-w-xs mx-auto">Be the first hero in your area to report a civic problem!</p>
              <Link to="/report" className="text-primary-600 font-bold mt-4 inline-block hover:underline">Report Now</Link>
            </div>
          ) : (
            issues.map((issue) => (
              <div key={issue.id} className="p-6 hover:bg-gray-50/50 transition flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-5 w-full">
                  {issue.imageURL ? (
                    <img src={issue.imageURL} alt="" className="w-20 h-20 rounded-2xl object-cover shadow-sm" />
                  ) : (
                    <div className="w-20 h-20 bg-gray-100 rounded-2xl flex items-center justify-center text-gray-400">
                      <MapPin className="w-8 h-8" />
                    </div>
                  )}
                  <div className="flex-1">
                    <h3 className="font-bold text-gray-900 text-lg leading-tight">{issue.title}</h3>
                    <div className="flex items-center flex-wrap gap-2 mt-2">
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-black uppercase tracking-tighter ${
                        issue.priority === 'High' ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-600'
                      }`}>
                        {issue.category}
                      </span>
                      <span className="text-gray-300">•</span>
                      <span className="text-xs text-gray-500 font-medium">{new Date(issue.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
                  <span className={`text-xs px-4 py-1.5 rounded-full font-bold border ${
                    issue.status === 'Resolved' 
                      ? 'bg-green-50 border-green-100 text-green-700' 
                      : issue.status === 'In Progress'
                      ? 'bg-purple-50 border-purple-100 text-purple-700'
                      : 'bg-gray-50 border-gray-100 text-gray-600'
                  }`}>
                    {issue.status}
                  </span>
                  <Link 
                    to={`/issue/${issue.id}`} 
                    className="p-3 bg-gray-50 hover:bg-primary-50 hover:text-primary-600 rounded-xl transition"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;