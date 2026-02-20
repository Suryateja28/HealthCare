import React from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Pill, LogOut, LayoutDashboard, User, Calendar, Activity, Folder, Thermometer, BarChart2, Shield, Sparkles, ClipboardList, FlaskConical, ShoppingBag, Users } from 'lucide-react';

const navLinkClass = ({ isActive }) =>
    `flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-all duration-300 ${isActive
        ? 'bg-white/10 text-white'
        : 'text-slate-400 hover:text-white hover:bg-white/5'
    }`;

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav className="sticky top-4 mx-4 z-50 flex justify-between items-center px-6 py-3 bg-slate-800/60 backdrop-blur-2xl border border-white/10 rounded-2xl shadow-2xl animate-reveal-up">
            {/* Brand */}
            <Link to="/" className="flex items-center gap-3 no-underline">
                <Pill size={28} className="text-indigo-400" />
                <span className="text-2xl font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
                    HealthOps
                </span>
            </Link>

            {/* Links */}
            <div className="flex items-center gap-1">
                {user ? (
                    <>
                        <NavLink to="/dashboard" className={navLinkClass}>
                            <LayoutDashboard size={18} /><span>Dashboard</span>
                        </NavLink>
                        <NavLink to="/appointments" className={navLinkClass}>
                            <Calendar size={18} /><span>Appointments</span>
                        </NavLink>
                        <NavLink to="/vitals" className={navLinkClass}>
                            <Activity size={18} /><span>Vitals</span>
                        </NavLink>
                        <NavLink to="/documents" className={navLinkClass}>
                            <Folder size={18} /><span>Vault</span>
                        </NavLink>
                        <NavLink to="/symptoms" className={navLinkClass}>
                            <Thermometer size={18} /><span>Symptoms</span>
                        </NavLink>
                        <NavLink to="/stats" className={navLinkClass}>
                            <BarChart2 size={18} /><span>Analytics</span>
                        </NavLink>
                        <NavLink to="/emergency" className={navLinkClass}>
                            <Shield size={18} /><span>Emergency</span>
                        </NavLink>
                        <NavLink to="/insights" className={navLinkClass}>
                            <Sparkles size={18} /><span>Insights</span>
                        </NavLink>
                        <NavLink to="/lab-results" className={navLinkClass}>
                            <FlaskConical size={18} /><span>Lab Results</span>
                        </NavLink>
                        <NavLink to="/marketplace" className={navLinkClass}>
                            <ShoppingBag size={18} /><span>Market</span>
                        </NavLink>
                        <NavLink to="/community" className={navLinkClass}>
                            <Users size={18} /><span>Circles</span>
                        </NavLink>
                        {user.role === 'doctor' && (
                            <NavLink to="/doctor-portal" className={navLinkClass}>
                                <ClipboardList size={18} /><span>Doctor Portal</span>
                            </NavLink>
                        )}
                        <div className="flex items-center gap-2 text-slate-400 px-3 ml-2 border-l border-white/10">
                            <User size={18} />
                            <span className="text-sm">{user.name}</span>
                        </div>
                        <button
                            onClick={handleLogout}
                            className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm text-slate-400 border border-white/10 hover:text-red-400 hover:border-red-400/30 hover:bg-red-400/5 transition-all"
                        >
                            <LogOut size={18} />
                            <span>Logout</span>
                        </button>
                    </>
                ) : (
                    <>
                        <Link to="/login" className="px-4 py-2 text-sm text-slate-400 hover:text-white transition-colors rounded-xl hover:bg-white/5">
                            Login
                        </Link>
                        <Link to="/register" className="px-4 py-2 text-sm font-semibold text-white bg-gradient-to-r from-indigo-500 to-purple-500 rounded-xl hover:brightness-110 hover:-translate-y-0.5 transition-all shadow-lg shadow-indigo-500/25">
                            Register
                        </Link>
                    </>
                )}
            </div>
        </nav>
    );
};

export default Navbar;
