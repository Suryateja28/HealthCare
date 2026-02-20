import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { Activity, TrendingUp, Thermometer } from 'lucide-react';

const Stats = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try { const res = await api.get('stats/summary'); setStats(res.data); }
            catch (err) { console.error('Failed to fetch health stats'); }
            finally { setLoading(false); }
        };
        fetchStats();
    }, []);

    if (loading) return (
        <div className="max-w-7xl mx-auto px-6 py-12">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[...Array(3)].map((_, i) => <div key={i} className="h-64 rounded-3xl bg-white/5 animate-skeleton-pulse" />)}
            </div>
        </div>
    );

    if (!stats) return (
        <div className="max-w-7xl mx-auto px-6 py-12 text-center text-slate-400 py-20">No data available yet.</div>
    );

    const totalLogs = stats.totalLogs.vitals + stats.totalLogs.symptoms + stats.totalLogs.meds;

    const progressData = [
        { label: 'Vitals', value: stats.totalLogs.vitals, color: 'bg-blue-500' },
        { label: 'Symptoms', value: stats.totalLogs.symptoms, color: 'bg-red-500' },
        { label: 'Medication', value: stats.totalLogs.meds, color: 'bg-green-500' },
    ];

    return (
        <div className="max-w-7xl mx-auto px-6 py-12">
            <header className="mb-10 animate-reveal-up">
                <h1 className="text-3xl font-bold tracking-tight">Health Analytics</h1>
                <p className="text-slate-400 mt-1">Insights and trends from your last 30 days</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Overall Activity */}
                <div className="bg-slate-800/60 border border-white/10 rounded-3xl p-6 glow-card animate-reveal-up">
                    <h3 className="font-bold text-lg mb-4">Overall Activity</h3>
                    <div className="text-center mb-6">
                        <span className="text-5xl font-bold text-indigo-400">{totalLogs}</span>
                        <p className="text-slate-400 text-sm mt-1">Total Logs</p>
                    </div>
                    <div className="space-y-3">
                        {progressData.map(p => (
                            <div key={p.label} className="flex items-center gap-3">
                                <span className="text-sm text-slate-400 w-20">{p.label}</span>
                                <div className="flex-1 h-2 bg-white/5 rounded-full overflow-hidden">
                                    <div className={`h-full ${p.color} rounded-full transition-all`}
                                        style={{ width: totalLogs > 0 ? `${(p.value / totalLogs) * 100}%` : '0%' }} />
                                </div>
                                <span className="text-sm font-bold w-8 text-right">{p.value}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Vitals Distribution */}
                <div className="bg-slate-800/60 border border-white/10 rounded-3xl p-6 glow-card animate-reveal-up" style={{ animationDelay: '0.1s' }}>
                    <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                        <Activity size={20} className="text-blue-400" /> Vitals Distribution
                    </h3>
                    <div className="space-y-3">
                        {Object.entries(stats.vitals).length > 0 ? (
                            Object.entries(stats.vitals).map(([type, data]) => (
                                <div key={type} className="flex items-center justify-between p-3 rounded-xl hover:bg-white/5 transition-colors">
                                    <div>
                                        <p className="text-sm font-semibold">{type} Avg</p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-lg font-bold text-white">{(data.sum / data.count).toFixed(1)}</span>
                                        <TrendingUp size={16} className="text-green-500" />
                                    </div>
                                </div>
                            ))
                        ) : (
                            <p className="text-slate-400 text-sm">Not enough vital data for averages.</p>
                        )}
                    </div>
                </div>

                {/* Symptom Heatmap */}
                <div className="bg-slate-800/60 border border-white/10 rounded-3xl p-6 glow-card animate-reveal-up" style={{ animationDelay: '0.2s' }}>
                    <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                        <Thermometer size={20} className="text-red-400" /> Symptom Heatmap
                    </h3>
                    <div className="flex flex-wrap gap-2">
                        {Object.entries(stats.symptomFrequency).length > 0 ? (
                            Object.entries(stats.symptomFrequency).map(([name, count]) => (
                                <div key={name}
                                    className="flex items-center gap-1.5 px-3 py-1.5 bg-white/5 border border-white/10 rounded-full text-sm transition-all hover:bg-white/10"
                                    style={{ opacity: Math.min(1, 0.4 + count / 10) }}>
                                    <span>{name}</span>
                                    <span className="bg-indigo-500/20 text-indigo-400 text-xs px-1.5 py-0.5 rounded-full font-bold">{count}</span>
                                </div>
                            ))
                        ) : (
                            <p className="text-slate-400 text-sm">No symptoms logged in the last 30 days.</p>
                        )}
                    </div>
                </div>
            </div>

            {/* Medication Adherence */}
            <div className="mt-8 bg-slate-800/60 border border-white/10 rounded-3xl p-8 glow-card animate-reveal-up" style={{ animationDelay: '0.3s' }}>
                <h3 className="font-bold text-lg mb-4">Medication Adherence (Last 30 Days)</h3>
                <div className="flex items-baseline gap-2">
                    <span className="text-5xl font-bold text-green-400">{stats.adherenceScore}</span>
                    <span className="text-slate-400">Total Intakes</span>
                </div>
                <p className="text-sm mt-2 text-slate-400">You are maintaining a consistent streak. Keep it up!</p>
            </div>
        </div>
    );
};

export default Stats;
