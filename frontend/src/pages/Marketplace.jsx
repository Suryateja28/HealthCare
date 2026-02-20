import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { ShoppingBag, ShieldCheck, ArrowRight, Sparkles, Tag, Zap } from 'lucide-react';

const Marketplace = () => {
    const [recommendations, setRecommendations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [category, setCategory] = useState('All');

    useEffect(() => {
        const fetchMarketplace = async () => {
            try { const res = await api.get('marketplace/recommendations'); setRecommendations(res.data); }
            catch (err) { console.error('Failed to fetch marketplace'); }
            finally { setLoading(false); }
        };
        fetchMarketplace();
    }, []);

    const categories = ['All', 'Specialist', 'Lab Test', 'Program', 'Wellness'];
    const filteredResults = category === 'All' ? recommendations : recommendations.filter(r => r.category === category);

    return (
        <div className="max-w-7xl mx-auto px-6 py-12">
            {/* Header */}
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-10 animate-reveal-up">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
                        <ShoppingBag className="text-pink-400" /> Health Marketplace
                    </h1>
                    <p className="text-slate-400 mt-1">Curated services and products tailored to your health profile</p>
                </div>
                <div className="flex gap-1 bg-white/5 p-1 rounded-2xl border border-white/10">
                    {categories.map(cat => (
                        <button key={cat} onClick={() => setCategory(cat)}
                            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${category === cat ? 'bg-pink-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}>
                            {cat}
                        </button>
                    ))}
                </div>
            </header>

            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {[...Array(6)].map((_, i) => <div key={i} className="h-64 rounded-3xl bg-white/5 animate-skeleton-pulse" />)}
                </div>
            ) : (
                <div className="space-y-12">
                    {/* Hero Section */}
                    <section className="bg-gradient-to-br from-indigo-900/40 via-purple-900/20 to-pink-900/40 p-10 rounded-3xl border border-white/10 relative overflow-hidden">
                        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
                            <div className="max-w-xl">
                                <span className="px-3 py-1 bg-white/10 rounded-full text-xs font-bold tracking-widest text-pink-400 uppercase mb-4 inline-flex items-center gap-1">
                                    <Sparkles size={12} /> AI-Tailored for You
                                </span>
                                <h2 className="text-4xl font-black mb-4">
                                    Precision Wellness <br />
                                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-400 to-indigo-400">At Your Fingertips</span>
                                </h2>
                                <p className="text-lg text-slate-400 leading-relaxed mb-8">
                                    We've analyzed your latest vitals and lab results to curate a marketplace that helps you close the loop on your health goals.
                                </p>
                                <button className="px-8 py-4 bg-white text-black font-bold rounded-2xl hover:scale-105 transition-transform flex items-center gap-2">
                                    Explore All Labs <ArrowRight size={20} />
                                </button>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="p-6 bg-white/5 rounded-3xl border border-white/10 backdrop-blur-xl animate-float">
                                    <Zap className="text-yellow-400 mb-2" />
                                    <p className="font-bold">Fast Results</p>
                                    <p className="text-xs text-slate-400">24h Lab Turnaround</p>
                                </div>
                                <div className="p-6 bg-white/5 rounded-3xl border border-white/10 backdrop-blur-xl animate-float" style={{ animationDelay: '1s' }}>
                                    <ShieldCheck className="text-green-400 mb-2" />
                                    <p className="font-bold">Verified</p>
                                    <p className="text-xs text-slate-400">A-Level Clinics Only</p>
                                </div>
                            </div>
                        </div>
                        <div className="absolute top-0 right-0 w-96 h-96 bg-pink-500/10 blur-[100px] rounded-full -mr-20 -mt-20"></div>
                        <div className="absolute bottom-0 left-0 w-80 h-80 bg-indigo-500/10 blur-[100px] rounded-full -ml-20 -mb-20"></div>
                    </section>

                    {/* Product Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                        {filteredResults.map((item, i) => (
                            <div key={item.id}
                                className="group bg-slate-800/60 rounded-3xl border border-white/10 hover:border-pink-500/30 transition-all hover:-translate-y-1 p-7 overflow-hidden glow-card"
                                style={{ animationDelay: `${i * 0.08}s`, animation: 'revealUp 0.6s ease both' }}>
                                <div className="flex justify-between items-start mb-6">
                                    <div className="p-3 bg-white/5 rounded-xl border border-white/10">
                                        <Tag className="text-pink-400" size={20} />
                                    </div>
                                    <div className="text-right">
                                        <span className="text-2xl font-black text-white">{item.price}</span>
                                        <p className="text-xs text-slate-500 uppercase tracking-widest">{item.category}</p>
                                    </div>
                                </div>

                                <h3 className="text-xl font-bold mb-2 group-hover:text-pink-400 transition-colors">{item.title}</h3>
                                <p className="text-sm text-slate-400 mb-6">{item.provider}</p>

                                <div className="bg-pink-500/5 p-4 rounded-xl border border-pink-500/10 mb-6">
                                    <div className="flex items-center gap-2 mb-2">
                                        <Sparkles size={14} className="text-pink-400" />
                                        <p className="text-xs font-bold text-pink-400 uppercase tracking-widest">Why this?</p>
                                    </div>
                                    <p className="text-xs italic leading-relaxed text-pink-200/80">"{item.reason}"</p>
                                </div>

                                <button className="w-full py-3.5 bg-white/5 group-hover:bg-white group-hover:text-black transition-all rounded-xl font-bold border border-white/10 group-hover:border-transparent flex items-center justify-center gap-2">
                                    Book Consultation <ArrowRight size={18} />
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default Marketplace;
