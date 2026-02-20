import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../utils/api';
import { ArrowLeft, User, Activity, AlertTriangle, Phone, FileText, ChartBar } from 'lucide-react';
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';

const PatientDetail = () => {
    const { id } = useParams();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchSummary = async () => {
            try { const res = await api.get(`/doctor/patient/${id}/summary`); setData(res.data); }
            catch (err) { console.error('Failed to fetch patient summary'); }
            finally { setLoading(false); }
        };
        fetchSummary();
    }, [id]);

    if (loading) return (
        <div className="max-w-7xl mx-auto px-6 py-12">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {[...Array(3)].map((_, i) => <div key={i} className="h-64 rounded-3xl bg-white/5 animate-skeleton-pulse" />)}
            </div>
        </div>
    );

    if (!data) return <div className="max-w-7xl mx-auto px-6 py-20 text-center text-red-400">Error loading medical summary. Access denied.</div>;

    const { patient, vitals, symptoms, emergency } = data;

    const bpData = vitals.filter(v => v.type === 'Blood Pressure').map(v => {
        const [sys, dia] = v.value.split('/').map(Number);
        return { date: new Date(v.date).toLocaleDateString([], { month: 'short', day: 'numeric' }), systolic: sys, diastolic: dia };
    }).reverse();

    return (
        <div className="max-w-7xl mx-auto px-6 py-12">
            <Link to="/doctor-portal" className="flex items-center gap-2 text-slate-400 hover:text-white mb-6 transition-colors text-sm font-semibold">
                <ArrowLeft size={18} /> Back to Patient List
            </Link>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-reveal-up">
                {/* Left Column */}
                <div className="space-y-6">
                    <section className="bg-slate-800/60 p-8 rounded-3xl border border-white/10 text-center glow-card">
                        <div className="w-24 h-24 bg-blue-500/20 rounded-full flex items-center justify-center mx-auto mb-4 border-4 border-blue-500/30">
                            <User size={40} className="text-blue-400" />
                        </div>
                        <h2 className="text-2xl font-bold">{patient.name}</h2>
                        <p className="text-slate-400 mb-4">{patient.email}</p>
                        <span className="px-3 py-1 bg-white/5 rounded-full text-xs text-slate-400">Patient ID: {patient._id.slice(-6)}</span>
                    </section>

                    {emergency && (
                        <section className="bg-red-600/10 border-2 border-red-500/30 p-6 rounded-3xl">
                            <h3 className="text-red-400 font-bold mb-4 flex items-center gap-2">
                                <AlertTriangle size={20} /> Emergency Health Card
                            </h3>
                            <div className="space-y-3">
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="bg-black/20 p-3 rounded-xl">
                                        <p className="text-xs uppercase text-slate-500">Blood Type</p>
                                        <p className="text-xl font-bold text-red-400">{emergency.bloodType}</p>
                                    </div>
                                    <div className="bg-black/20 p-3 rounded-xl">
                                        <p className="text-xs uppercase text-slate-500">Status</p>
                                        <p className="text-xl font-bold text-green-400">Stable</p>
                                    </div>
                                </div>
                                <div className="bg-black/20 p-4 rounded-xl">
                                    <p className="text-xs uppercase text-slate-500 mb-2">Primary Conditions</p>
                                    <p className="text-sm leading-relaxed">{emergency.conditions}</p>
                                </div>
                                <div className="bg-black/20 p-4 rounded-xl">
                                    <p className="text-xs uppercase text-slate-500 mb-2">Severe Allergies</p>
                                    <p className="text-sm text-red-300 font-medium">{emergency.allergies}</p>
                                </div>
                                <div className="bg-black/20 p-4 rounded-xl">
                                    <p className="text-xs uppercase text-slate-500 mb-2">Emergency Contact</p>
                                    <p className="text-sm font-bold">{emergency.emergencyContactName}</p>
                                    <p className="text-slate-400 text-xs flex items-center gap-1 mt-1">
                                        <Phone size={12} /> {emergency.emergencyContactPhone}
                                    </p>
                                </div>
                            </div>
                        </section>
                    )}
                </div>

                {/* Right Column */}
                <div className="lg:col-span-2 space-y-6">
                    <section className="bg-slate-800/60 p-8 rounded-3xl border border-white/10 glow-card">
                        <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                            <ChartBar className="text-blue-400" size={20} /> Blood Pressure Trends (30 Days)
                        </h3>
                        <div className="h-64 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={bpData}>
                                    <defs>
                                        <linearGradient id="colorSys" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                                            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                                    <XAxis dataKey="date" stroke="#666" />
                                    <YAxis stroke="#666" domain={[60, 180]} />
                                    <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }} itemStyle={{ color: '#fff' }} />
                                    <Area type="monotone" dataKey="systolic" stroke="#3b82f6" fillOpacity={1} fill="url(#colorSys)" />
                                    <Area type="monotone" dataKey="diastolic" stroke="#60a5fa" fillOpacity={0} />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </section>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <section className="bg-slate-800/60 p-6 rounded-3xl border border-white/10 glow-card">
                            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                                <Activity className="text-indigo-400" size={18} /> Recent Symptoms
                            </h3>
                            <div className="space-y-3">
                                {symptoms.slice(0, 5).map((s) => (
                                    <div key={s._id} className="p-3 bg-white/5 rounded-xl flex justify-between items-center">
                                        <div>
                                            <p className="text-sm font-bold">{s.symptomName}</p>
                                            <p className="text-xs text-slate-500">{new Date(s.date).toLocaleDateString()}</p>
                                        </div>
                                        <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${s.severity === 'Severe' ? 'bg-red-500/15 text-red-400' :
                                                s.severity === 'Moderate' ? 'bg-yellow-500/15 text-yellow-400' :
                                                    'bg-blue-500/15 text-blue-400'
                                            }`}>{s.severity}</span>
                                    </div>
                                ))}
                            </div>
                        </section>

                        <section className="bg-slate-800/60 p-6 rounded-3xl border border-white/10 glow-card">
                            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                                <FileText className="text-green-400" size={18} /> Clinical Observations
                            </h3>
                            <div className="space-y-2">
                                {vitals.filter(v => v.notes).slice(0, 3).map((v) => (
                                    <div key={v._id} className="p-3 bg-white/5 rounded-xl">
                                        <p className="text-xs text-slate-500 mb-1">{v.type} - {new Date(v.date).toLocaleDateString()}</p>
                                        <p className="text-sm italic">"{v.notes}"</p>
                                    </div>
                                ))}
                            </div>
                        </section>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PatientDetail;
