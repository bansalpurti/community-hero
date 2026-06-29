import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import { Trophy, Medal, Star, ShieldCheck, Zap, Award } from 'lucide-react';

const Leaderboard = () => {
  const [leaders, setLeaders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const res = await api.get('/issues/community/leaderboard');
        setLeaders(res.data);
      } catch (err) {
        console.error("Leaderboard error", err);
      } finally {
        setLoading(false);
      }
    };
    fetchLeaderboard();
  }, []);

  const getBadge = (points) => {
    if (points >= 500) return { name: 'Legend', color: 'text-purple-600', bg: 'bg-purple-100', icon: Zap };
    if (points >= 300) return { name: 'Gold Hero', color: 'text-amber-600', bg: 'bg-amber-100', icon: Trophy };
    if (points >= 150) return { name: 'Silver Hero', color: 'text-slate-500', bg: 'bg-slate-100', icon: Medal };
    if (points >= 50) return { name: 'Bronze Hero', color: 'text-orange-600', bg: 'bg-orange-100', icon: Award };
    return { name: 'Active Citizen', color: 'text-blue-600', bg: 'bg-blue-50', icon: Star };
  };

  if (loading) return <div className="pt-32 text-center">Loading rankings...</div>;
  

  return (
    <div className="pt-24 pb-12 px-4 max-w-4xl mx-auto">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-extrabold text-gray-900">Community Heroes</h1>
        <p className="text-gray-500 mt-2">The most active citizens making our city better</p>
      </div>

      {/* Top 3 Spotlight */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12 items-end">
        {leaders.slice(0, 3).map((hero, index) => {
          const badge = getBadge(hero.points);
          const rankStyles = [
            "h-48 bg-gradient-to-b from-amber-400 to-amber-600 text-white order-1 md:order-2", // 1st
            "h-40 bg-white border-2 border-slate-200 order-2 md:order-1", // 2nd
            "h-36 bg-white border-2 border-orange-100 order-3" // 3rd
          ];
          
          return (
            <div key={hero.id} className={`${rankStyles[index]} rounded-3xl p-6 flex flex-col items-center justify-center shadow-xl relative`}>
              <div className="absolute -top-6 bg-white p-3 rounded-2xl shadow-lg">
                {index === 0 ? <Trophy className="w-8 h-8 text-amber-500" /> : <Star className="w-6 h-6 text-primary-500" />}
              </div>
              <p className={`text-xs font-bold uppercase tracking-widest ${index === 0 ? 'opacity-80' : 'text-gray-400'}`}>Rank {index + 1}</p>
              <h3 className={`font-bold text-lg truncate w-full text-center mt-1 ${index === 0 ? 'text-white' : 'text-gray-900'}`}>
                {hero.email.split('@')[0]}
              </h3>
              <p className={`text-2xl font-black mt-2 ${index === 0 ? 'text-white' : 'text-primary-600'}`}>{hero.points}</p>
              <span className={`mt-2 text-[10px] px-3 py-1 rounded-full font-bold bg-white/20 ${index === 0 ? 'text-white' : 'text-gray-500 bg-gray-100'}`}>
                {badge.name}
              </span>
            </div>
          );
        })}
      </div>

      {/* Rankings Table */}
      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100 bg-gray-50 flex justify-between text-xs font-bold text-gray-400 uppercase tracking-widest">
          <span>Rank & Citizen</span>
          <span>Hero Status & Points</span>
        </div>
        <div className="divide-y divide-gray-100">
          {leaders.map((hero, index) => {
            const badge = getBadge(hero.points);
            return (
              <div key={hero.id} className="p-6 flex items-center justify-between hover:bg-gray-50 transition">
                <div className="flex items-center gap-4">
                  <span className="text-lg font-black text-gray-300 w-6">#{index + 1}</span>
                  <div className="w-10 h-10 bg-primary-100 text-primary-600 rounded-xl flex items-center justify-center font-bold">
                    {hero.email[0].toUpperCase()}
                  </div>
                  <div>
                    <p className="font-bold text-gray-900">{hero.email}</p>
                    <p className="text-xs text-gray-400">Active since {new Date(hero.lastUpdated).toLocaleDateString()}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-6">
                  <div className={`flex items-center gap-2 px-3 py-1.5 rounded-xl ${badge.bg} ${badge.color}`}>
                    <badge.icon className="w-4 h-4" />
                    <span className="text-xs font-bold whitespace-nowrap">{badge.name}</span>
                  </div>
                  <div className="text-right min-w-[60px]">
                    <p className="text-lg font-black text-gray-900">{hero.points}</p>
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-tighter">Points</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Leaderboard;