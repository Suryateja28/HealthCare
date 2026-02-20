import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import { Users, AlertCircle, Heart, Activity, ArrowRight, Search, Clipboard, Shield } from 'lucide-react';

const DoctorPortal = () => {
    const [patients, setPatients] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        const fetchPatients = async () => {
            try { const res = await api.get('/doctor/patients'); setPatients(res.data); }
            catch (err) { console.error('Failed to fetch patients'); }
            finally { setLoading(false); }
        };
        fetchPatients();
    }, []);

    const filteredPatients = patients.filter(p =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const statCards = [
        { icon: <Users className="text-blue-400" size={24} />, value: patients.length, label: 'Active Patients' },
        { icon: <AlertCircle className="text-red-400" size={24} />, value: 2, label: 'High Risk Flags' },
        { icon: <Activity className="text-green-400" size={24} />, value: '85%', label: 'Population Adherence' },
        { icon: <Heart className="text-purple-400" size={24} />, value: '+12%', label: 'Engagement Trend' },
    ];

    return (
        <div className="max-w-7xl mx-auto px-6 py-12">
            {/* Header */}
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-10 animate-reveal-up">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
                        <Shield className="text-blue-400" /> Clinical Command Center
                    </h1>
                    <p className="text-slate-400 mt-1">Physician-level monitoring and patient management</p>
                </div>
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input type="text" placeholder="Search patients..."
                        className="pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:border-blue-500 transition-colors outline-none text-white placeholder-slate-500"
                        value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                </div>
            </header>

            {/* Stat Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                {statCards.map((card, i) => (
                    <div key={i} className="bg-slate-800/60 p-6 rounded-2xl border border-white/10 glow-card"
                        style={{ animationDelay: `${i * 0.1}s`, animation: 'revealUp 0.6s ease both' }}>
                        <div className="mb-2">{card.icon}</div>
                        <h3 className="text-2xl font-bold">{card.value}</h3>
                        <p className="text-xs text-slate-400">{card.label}</p>
                    </div>
                ))}
            </div>

            {/* Patient Table */}
            <div className="bg-slate-800/60 rounded-3xl border border-white/10 overflow-hidden">
                <div className="p-6 border-b border-white/10 bg-white/5">
                    <h2 className="text-xl font-bold flex items-center gap-2">
                        <Clipboard size={20} className="text-blue-400" /> Patient List
                    </h2>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-white/5 text-slate-400 text-xs uppercase">
                                <th className="p-4 font-medium">Patient Name</th>
                                <th className="p-4 font-medium">Email Address</th>
                                <th className="p-4 font-medium">Status</th>
                                <th className="p-4 font-medium text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan="4" className="p-10 text-center text-slate-400">Loading clinical data...</td></tr>
                            ) : filteredPatients.length === 0 ? (
                                <tr><td colSpan="4" className="p-10 text-center text-slate-400">No patient records found.</td></tr>
                            ) : (
                                filteredPatients.map((patient, i) => (
                                    <tr key={patient._id} className="border-b border-white/5 hover:bg-white/5 transition-colors group"
                                        style={{ animationDelay: `${i * 0.05}s`, animation: 'revealUp 0.5s ease both' }}>
                                        <td className="p-4"><span className="font-bold text-lg">{patient.name}</span></td>
                                        <td className="p-4 text-slate-400">{patient.email}</td>
                                        <td className="p-4">
                                            <span className="px-2 py-1 bg-green-500/10 text-green-400 text-xs rounded-full border border-green-500/20">Active</span>
                                        </td>
                                        <td className="p-4 text-right">
                                            <Link to={`/patient/${patient._id}`}
                                                className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600/20 text-blue-400 rounded-xl hover:bg-blue-600 hover:text-white border border-blue-500/30 transition-all text-sm font-semibold">
                                                Clinical Summary <ArrowRight size={16} />
                                            </Link>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default DoctorPortal;
