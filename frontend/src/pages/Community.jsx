import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { Users, Search, MessageSquare, Rocket, ShieldCheck, Trophy } from 'lucide-react';

const Community = () => {
    const { user } = useAuth();
    const [groups, setGroups] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');

    const fetchGroups = async () => {
        try { const res = await api.get('groups'); setGroups(res.data); }
        catch (err) { console.error('Failed to fetch groups'); }
        finally { setLoading(false); }
    };

    useEffect(() => { fetchGroups(); }, []);

    const handleJoin = async (id) => {
        try { await api.post(`groups/${id}/join`); fetchGroups(); }
        catch (err) { console.error('Join failed'); }
    };

    const filteredGroups = groups.filter(g =>
        g.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        g.category.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="max-w-7xl mx-auto px-6 py-12">
            {/* Header */}
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-10 animate-reveal-up">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
                        <Users className="text-teal-400" /> Health Circles
                    </h1>
                    <p className="text-slate-400 mt-1">Connect with peers on similar health journeys</p>
                </div>
                <div className="relative w-full max-w-md">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input type="text" placeholder="Search groups or conditions..."
                        className="w-full pl-12 pr-4 py-3 bg-white/5 border border-white/10 rounded-2xl focus:border-teal-500 transition-all outline-none text-white placeholder-slate-500"
                        value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
                </div>
            </header>

            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {[...Array(6)].map((_, i) => <div key={i} className="h-64 rounded-3xl bg-white/5 animate-skeleton-pulse" />)}
                </div>
            ) : (
                <div className="space-y-12">
                    {/* Hero Banner */}
                    <div className="bg-gradient-to-r from-teal-900/30 to-blue-900/30 p-8 rounded-3xl border border-white/10 flex flex-col md:flex-row items-center gap-8 justify-between">
                        <div className="max-w-xl text-center md:text-left">
                            <h2 className="text-3xl font-black mb-3">You're Not Alone.</h2>
                            <p className="text-slate-400 tracking-wide leading-relaxed">
                                People who manage chronic conditions in peer groups are 40% more likely to stick to their goals. Join a circle and start your journey today.
                            </p>
                        </div>
                        <div className="flex -space-x-4">
                            {[1, 2, 3, 4, 5].map(i => (
                                <div key={i} className="w-14 h-14 rounded-full border-4 border-slate-900 bg-teal-600/20 flex items-center justify-center">
                                    <Users size={24} className="text-teal-400/50" />
                                </div>
                            ))}
                            <div className="w-14 h-14 rounded-full border-4 border-slate-900 bg-teal-500 flex items-center justify-center font-bold text-white shadow-lg text-sm">
                                +{groups.reduce((acc, g) => acc + g.members.length, 0)}
                            </div>
                        </div>
                    </div>

                    {/* Groups Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                        {filteredGroups.map((group, i) => {
                            const isMember = user && group.members.includes(user.id);
                            return (
                                <div key={group._id}
                                    className="bg-slate-800/60 rounded-3xl border border-white/10 p-8 transition-all hover:border-teal-500/30 hover:-translate-y-1 relative overflow-hidden glow-card"
                                    style={{ animationDelay: `${i * 0.08}s`, animation: 'revealUp 0.6s ease both' }}>
                                    <div className="absolute -top-10 -right-10 w-40 h-40 bg-teal-500/5 blur-[60px] rounded-full"></div>

                                    <div className="flex justify-between items-start mb-6">
                                        <span className="px-3 py-1 bg-teal-500/10 rounded-full text-xs font-bold tracking-widest text-teal-400 uppercase">{group.category}</span>
                                        <div className="flex items-center gap-1 text-slate-400">
                                            <Users size={14} /><span className="text-xs font-bold">{group.members.length}</span>
                                        </div>
                                    </div>

                                    <h3 className="text-2xl font-bold mb-3">{group.name}</h3>
                                    <p className="text-sm text-slate-400 leading-relaxed mb-6 line-clamp-3">{group.description}</p>

                                    <div className="space-y-3">
                                        <div className="flex items-center gap-3 p-3 bg-white/5 rounded-xl border border-white/5">
                                            <Trophy size={16} className="text-yellow-400" />
                                            <p className="text-xs font-medium">Daily Goal Streak: <span className="text-teal-400">8 Days Avg</span></p>
                                        </div>

                                        {isMember ? (
                                            <div className="flex gap-2">
                                                <button className="flex-1 py-3 bg-teal-600/20 text-teal-400 font-bold rounded-xl border border-teal-500/30 flex items-center justify-center gap-2 hover:bg-teal-600/30 transition-all">
                                                    <MessageSquare size={18} /> Circle Feed
                                                </button>
                                                <div className="p-3 bg-green-500/10 rounded-xl text-green-400 border border-green-500/20 flex items-center justify-center">
                                                    <ShieldCheck size={20} />
                                                </div>
                                            </div>
                                        ) : (
                                            <button onClick={() => handleJoin(group._id)}
                                                className="w-full py-3 bg-white text-black font-black rounded-xl hover:scale-105 transition-all flex items-center justify-center gap-2">
                                                Join Circle <Rocket size={18} />
                                            </button>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
};

export default Community;
