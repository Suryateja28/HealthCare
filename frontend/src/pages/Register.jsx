import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, User, ArrowRight } from 'lucide-react';

const Register = () => {
    const [formData, setFormData] = useState({ name: '', email: '', password: '', role: 'patient' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { register } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            await register(formData.name, formData.email, formData.password, formData.role);
            navigate('/dashboard');
        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex items-center justify-center min-h-[calc(100vh-80px)] px-6">
            <div className="w-full max-w-md bg-slate-800/60 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl animate-reveal-up">
                <h2 className="text-3xl font-bold mb-2">Create Account</h2>
                <p className="text-slate-400 mb-8">Join HealthOps to manage your health easily</p>

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="relative">
                        <User size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input type="text" placeholder="Full Name" value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })} required
                            className="w-full pl-12 pr-4 py-3.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
                        />
                    </div>
                    <div className="relative">
                        <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input type="email" placeholder="Email Address" value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })} required
                            className="w-full pl-12 pr-4 py-3.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
                        />
                    </div>
                    <div className="relative">
                        <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input type="password" placeholder="Password" value={formData.password}
                            onChange={(e) => setFormData({ ...formData, password: e.target.value })} required
                            className="w-full pl-12 pr-4 py-3.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
                        />
                    </div>

                    {/* Role Selection */}
                    <div className="grid grid-cols-2 gap-3">
                        <label className={`flex items-center justify-center gap-2 py-3 rounded-xl border cursor-pointer transition-all font-semibold text-sm ${formData.role === 'patient' ? 'bg-indigo-500/20 border-indigo-500/40 text-indigo-400' : 'bg-white/5 border-white/10 text-slate-400 hover:bg-white/8'}`}>
                            <input type="radio" name="role" value="patient" checked={formData.role === 'patient'} onChange={(e) => setFormData({ ...formData, role: e.target.value })} className="hidden" />
                            Patient
                        </label>
                        <label className={`flex items-center justify-center gap-2 py-3 rounded-xl border cursor-pointer transition-all font-semibold text-sm ${formData.role === 'doctor' ? 'bg-indigo-500/20 border-indigo-500/40 text-indigo-400' : 'bg-white/5 border-white/10 text-slate-400 hover:bg-white/8'}`}>
                            <input type="radio" name="role" value="doctor" checked={formData.role === 'doctor'} onChange={(e) => setFormData({ ...formData, role: e.target.value })} className="hidden" />
                            Doctor
                        </label>
                    </div>

                    {error && (
                        <div className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-xl text-sm">{error}</div>
                    )}

                    <button type="submit" disabled={loading}
                        className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold rounded-xl flex items-center justify-center gap-2 transition-all hover:-translate-y-0.5 shadow-lg shadow-indigo-500/25"
                    >
                        {loading ? 'Registering...' : 'Sign Up'}
                        {!loading && <ArrowRight size={18} />}
                    </button>
                </form>

                <p className="text-center text-slate-400 mt-6 text-sm">
                    Already have an account?{' '}
                    <Link to="/login" className="text-indigo-400 font-semibold hover:text-indigo-300 transition-colors">Login</Link>
                </p>
            </div>
        </div>
    );
};

export default Register;
