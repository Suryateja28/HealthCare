import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { Sparkles, Activity, Zap, Pill, TrendingUp, CheckCircle, ArrowRight, Lightbulb } from 'lucide-react';

const Insights = () => {
    const [insights, setInsights] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchInsights = async () => {
            try { const res = await api.get('insights'); setInsights(res.data); }
            catch (err) { console.error('Failed to fetch insights'); }
            finally { setLoading(false); }
        };
        fetchInsights();
    }, []);

    const getIcon = (iconName) => {
        switch (iconName) {
            case 'Activity': return <Activity className="text-blue-400" size={24} />;
            case 'Zap': return <Zap className="text-yellow-400" size={24} />;
            case 'Pill': return <Pill className="text-purple-400" size={24} />;
            case 'TrendingUp': return <TrendingUp className="text-green-400" size={24} />;
            case 'CheckCircle': return <CheckCircle className="text-green-500" size={24} />;
            default: return <Sparkles className="text-indigo-400" size={24} />;
        }
    };

    const getTypeStyles = (type) => {
        switch (type) {
            case 'warning': return 'border-l-4 border-yellow-500 bg-yellow-500/10';
            case 'caution': return 'border-l-4 border-red-500 bg-red-500/10';
            case 'success': return 'border-l-4 border-green-500 bg-green-500/10';
            default: return 'border-l-4 border-blue-500 bg-blue-500/10';
        }
    };

    return (
        <div className="max-w-7xl mx-auto px-6 py-12">
            <header className="mb-10 animate-reveal-up">
                <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
                    <Sparkles className="text-indigo-400" /> AI Health Insights
                </h1>
                <p className="text-slate-400 mt-1">Personalized analysis based on your recent health patterns</p>
            </header>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                {[
                    { icon: <Lightbulb className="text-indigo-400" size={24} />, bg: 'bg-indigo-500/20', label: 'Analysis Quality', value: 'Pro' },
                    { icon: <CheckCircle className="text-green-400" size={24} />, bg: 'bg-green-500/20', label: 'Data Sources', value: '4 Active' },
                    { icon: <Activity className="text-blue-400" size={24} />, bg: 'bg-blue-500/20', label: 'Scanning Cycle', value: 'Last 30 Days' },
                ].map((card, i) => (
                    <div key={i} className="bg-slate-800/60 p-6 rounded-2xl border border-white/10 flex items-center gap-4 glow-card"
                        style={{ animationDelay: `${i * 0.1}s`, animation: 'revealUp 0.6s ease both' }}>
                        <div className={`p-3 ${card.bg} rounded-xl`}>{card.icon}</div>
                        <div>
                            <p className="text-sm text-slate-400">{card.label}</p>
                            <h3 className="text-xl font-bold">{card.value}</h3>
                        </div>
                    </div>
                ))}
            </div>

            {/* Insights List */}
            {loading ? (
                <div className="flex justify-center py-20">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
                </div>
            ) : (
                <div className="space-y-4">
                    <h2 className="text-xl font-bold mb-4">Your Health Pulse</h2>
                    {insights.map((insight, i) => (
                        <div key={insight.id}
                            className={`p-6 rounded-2xl flex items-start gap-4 transition-all hover:translate-x-1 ${getTypeStyles(insight.type)}`}
                            style={{ animationDelay: `${i * 0.08}s`, animation: 'revealUp 0.5s ease both' }}>
                            <div className="p-2 bg-white/5 rounded-lg shrink-0">{getIcon(insight.icon)}</div>
                            <div className="flex-1">
                                <h4 className="font-bold text-lg mb-1">{insight.title}</h4>
                                <p className="text-slate-400 leading-relaxed">{insight.message}</p>
                            </div>
                            <button className="p-2 hover:bg-white/10 rounded-full transition-colors">
                                <ArrowRight size={20} className="text-slate-400" />
                            </button>
                        </div>
                    ))}
                </div>
            )}

            {/* CTA Section */}
            <section className="mt-12 bg-indigo-600/10 border border-indigo-500/20 p-8 rounded-3xl relative overflow-hidden">
                <div className="relative z-10">
                    <h3 className="text-2xl font-bold mb-2">Want deeper insights?</h3>
                    <p className="text-slate-400 mb-6 max-w-xl">
                        The more consistently you log your symptoms and medications,
                        the more accurately our engine can spot life-saving trends and correlations.
                    </p>
                    <div className="flex gap-4">
                        <button className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl transition-all">Connect Devices</button>
                        <button className="px-6 py-3 border border-white/10 text-slate-400 hover:bg-white/5 rounded-xl transition-all font-semibold">View Full Reports</button>
                    </div>
                </div>
                <Sparkles size={120} className="absolute -right-10 -bottom-10 text-indigo-500/10 rotate-12" />
            </section>
        </div>
    );
};

export default Insights;
