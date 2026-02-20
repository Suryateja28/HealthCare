import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { Shield, Plus, Trash2, Phone, User, AlertCircle, Heart, Activity, Clipboard } from 'lucide-react';

const Emergency = () => {
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({
        bloodType: 'A+', allergies: [], chronicConditions: [], currentMedications: [],
        emergencyContacts: [{ name: '', relation: '', phone: '' }], notes: ''
    });

    const fetchProfile = async () => {
        try { const res = await api.get('/emergency'); if (res.data) { setProfile(res.data); setFormData(res.data); } }
        catch (err) { console.error('Failed to fetch emergency profile'); }
        finally { setLoading(false); }
    };

    useEffect(() => { fetchProfile(); }, []);

    const handleAddContact = () => setFormData({ ...formData, emergencyContacts: [...formData.emergencyContacts, { name: '', relation: '', phone: '' }] });
    const handleRemoveContact = (index) => setFormData({ ...formData, emergencyContacts: formData.emergencyContacts.filter((_, i) => i !== index) });
    const handleContactChange = (index, field, value) => { const u = [...formData.emergencyContacts]; u[index][field] = value; setFormData({ ...formData, emergencyContacts: u }); };
    const handleArrayInput = (field, value) => setFormData({ ...formData, [field]: value.split(',').map(i => i.trim()).filter(i => i) });

    const handleSubmit = async (e) => {
        e.preventDefault();
        try { const res = await api.post('/emergency', formData); setProfile(res.data); setIsEditing(false); }
        catch (err) { alert('Failed to save emergency profile'); }
    };

    const inputCls = "w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors";

    if (loading) return (
        <div className="max-w-7xl mx-auto px-6 py-12">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {[...Array(3)].map((_, i) => <div key={i} className="h-64 rounded-3xl bg-white/5 animate-skeleton-pulse" />)}
            </div>
        </div>
    );

    return (
        <div className="max-w-7xl mx-auto px-6 py-12">
            {/* Header */}
            <header className="flex justify-between items-center mb-10 animate-reveal-up">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Emergency Health Profile</h1>
                    <p className="text-slate-400 mt-1">Critical information for first responders and paramedics</p>
                </div>
                {!isEditing && (
                    <button onClick={() => setIsEditing(true)}
                        className="flex items-center gap-2 px-5 py-3 bg-red-600 hover:bg-red-500 text-white font-semibold rounded-xl transition-all hover:-translate-y-0.5 shadow-lg shadow-red-500/30">
                        <Shield size={20} /> {profile ? 'Edit Profile' : 'Create Profile'}
                    </button>
                )}
            </header>

            {isEditing ? (
                /* Edit Form */
                <div className="max-w-3xl mx-auto bg-slate-800/60 border border-white/10 rounded-3xl p-8 animate-reveal-up">
                    <h2 className="text-2xl font-bold mb-6">Update Critical Information</h2>
                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div>
                            <label className="block text-sm text-slate-400 mb-1.5">Blood Type</label>
                            <select value={formData.bloodType} onChange={(e) => setFormData({ ...formData, bloodType: e.target.value })}
                                className="w-full px-4 py-3 bg-slate-700 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500 transition-colors">
                                {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(t => <option key={t} value={t}>{t}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm text-slate-400 mb-1.5">Allergies (comma separated)</label>
                            <textarea value={formData.allergies.join(', ')} onChange={(e) => handleArrayInput('allergies', e.target.value)} placeholder="e.g. Penicillin, Peanuts, Latex" rows={2} className={inputCls + ' resize-none'} />
                        </div>
                        <div>
                            <label className="block text-sm text-slate-400 mb-1.5">Chronic Conditions (comma separated)</label>
                            <textarea value={formData.chronicConditions.join(', ')} onChange={(e) => handleArrayInput('chronicConditions', e.target.value)} placeholder="e.g. Diabetes Type 1, Asthma" rows={2} className={inputCls + ' resize-none'} />
                        </div>
                        <div>
                            <label className="block text-sm text-slate-400 mb-1.5">Current Medications (comma separated)</label>
                            <textarea value={formData.currentMedications.join(', ')} onChange={(e) => handleArrayInput('currentMedications', e.target.value)} placeholder="e.g. Insulin, Albuterol" rows={2} className={inputCls + ' resize-none'} />
                        </div>

                        {/* Emergency Contacts */}
                        <div>
                            <div className="flex justify-between items-center mb-3">
                                <label className="text-sm text-slate-400 font-semibold">Emergency Contacts</label>
                                <button type="button" onClick={handleAddContact} className="text-indigo-400 hover:text-indigo-300 flex items-center gap-1 text-sm font-semibold transition-colors">
                                    <Plus size={16} /> Add Contact
                                </button>
                            </div>
                            {formData.emergencyContacts.map((contact, index) => (
                                <div key={index} className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3 p-4 border border-white/10 border-dashed rounded-xl">
                                    <input type="text" placeholder="Name" value={contact.name} onChange={(e) => handleContactChange(index, 'name', e.target.value)} required className={inputCls} />
                                    <input type="text" placeholder="Relation" value={contact.relation} onChange={(e) => handleContactChange(index, 'relation', e.target.value)} required className={inputCls} />
                                    <div className="flex gap-2">
                                        <input type="text" placeholder="Phone" value={contact.phone} onChange={(e) => handleContactChange(index, 'phone', e.target.value)} required className={inputCls + ' flex-1'} />
                                        {formData.emergencyContacts.length > 1 && (
                                            <button type="button" onClick={() => handleRemoveContact(index)} className="p-3 text-red-400 hover:bg-red-500/10 rounded-xl transition-colors">
                                                <Trash2 size={18} />
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div>
                            <label className="block text-sm text-slate-400 mb-1.5">Additional Medical Notes</label>
                            <textarea value={formData.notes} onChange={(e) => setFormData({ ...formData, notes: e.target.value })} placeholder="Any other info that might save your life..." rows={3} className={inputCls + ' resize-none'} />
                        </div>

                        <div className="flex gap-3 pt-2">
                            <button type="button" onClick={() => setIsEditing(false)} className="flex-1 py-3 border border-white/10 text-slate-400 rounded-xl hover:bg-white/5 transition-colors font-semibold">Cancel</button>
                            <button type="submit" className="flex-1 py-3 bg-red-600 hover:bg-red-500 text-white rounded-xl font-semibold transition-colors">Save Emergency Profile</button>
                        </div>
                    </form>
                </div>
            ) : !profile ? (
                /* Empty State */
                <div className="text-center py-20 bg-slate-800/40 border-2 border-dashed border-white/10 rounded-3xl">
                    <AlertCircle size={64} className="mx-auto mb-4 text-slate-500" />
                    <h2 className="text-2xl font-bold mb-2">No Emergency Profile Found</h2>
                    <p className="text-slate-400 max-w-md mx-auto mb-8">Set up your emergency profile now. This information can be critical for first responders.</p>
                    <button onClick={() => setIsEditing(true)} className="px-6 py-3 bg-red-600 hover:bg-red-500 text-white font-semibold rounded-xl transition-all">Set Up Now</button>
                </div>
            ) : (
                /* View Profile */
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Emergency Card */}
                    <div className="space-y-6">
                        <div className="p-8 rounded-3xl bg-gradient-to-br from-red-600 to-red-700 text-white shadow-2xl relative overflow-hidden glow-card">
                            <div className="absolute -top-5 -right-5 opacity-10"><Heart size={200} fill="white" /></div>
                            <div className="relative z-10">
                                <div className="flex justify-between items-start mb-8">
                                    <div className="bg-white text-red-600 p-2 rounded-xl"><Shield size={32} /></div>
                                    <div className="text-right">
                                        <span className="text-xs uppercase tracking-widest opacity-80">Blood Type</span>
                                        <div className="text-4xl font-black">{profile.bloodType}</div>
                                    </div>
                                </div>
                                <div className="mb-6">
                                    <div className="text-xs uppercase tracking-widest opacity-80 mb-1">Critical Conditions</div>
                                    <div className="font-bold text-xl">{profile.chronicConditions.length > 0 ? profile.chronicConditions.join(', ') : 'None Reported'}</div>
                                </div>
                                <div className="mb-6">
                                    <div className="text-xs uppercase tracking-widest opacity-80 mb-1">Severe Allergies</div>
                                    <div className="font-bold text-xl">{profile.allergies.length > 0 ? profile.allergies.join(', ') : 'No Known Allergies'}</div>
                                </div>
                                <div className="pt-6 border-t border-white/20">
                                    <p className="text-xs italic opacity-80">This information is for use by medical professionals only in emergency situations.</p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-slate-800/60 p-6 rounded-2xl border border-white/10">
                            <h4 className="flex items-center gap-2 mb-4 font-semibold"><Clipboard size={18} className="text-indigo-400" /> Paramedic Guidelines</h4>
                            <ul className="text-xs space-y-2 text-slate-400">
                                <li>• Check for medical ID bracelet/necklace.</li>
                                <li>• Review chronic conditions before administering meds.</li>
                                <li>• Contact designated emergency lines immediately.</li>
                            </ul>
                        </div>
                    </div>

                    {/* Detailed Info */}
                    <div className="lg:col-span-2 space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="bg-slate-800/60 p-6 rounded-2xl border border-white/10 glow-card">
                                <h3 className="flex items-center gap-2 mb-4 text-red-400 font-semibold"><Activity size={20} /> Allergies</h3>
                                <div className="flex flex-wrap gap-2">
                                    {profile.allergies.length > 0 ? profile.allergies.map(a => (
                                        <span key={a} className="bg-red-500/15 text-red-400 px-3 py-1 rounded-full text-sm border border-red-500/20">{a}</span>
                                    )) : <span className="text-slate-400 text-sm">No allergies listed</span>}
                                </div>
                            </div>
                            <div className="bg-slate-800/60 p-6 rounded-2xl border border-white/10 glow-card">
                                <h3 className="flex items-center gap-2 mb-4 text-blue-400 font-semibold"><Heart size={20} /> Chronic Conditions</h3>
                                <div className="flex flex-wrap gap-2">
                                    {profile.chronicConditions.length > 0 ? profile.chronicConditions.map(c => (
                                        <span key={c} className="bg-blue-500/15 text-blue-400 px-3 py-1 rounded-full text-sm border border-blue-500/20">{c}</span>
                                    )) : <span className="text-slate-400 text-sm">No conditions listed</span>}
                                </div>
                            </div>
                        </div>

                        <div className="bg-slate-800/60 p-6 rounded-2xl border border-white/10">
                            <h3 className="flex items-center gap-2 mb-6 font-semibold"><Phone size={20} className="text-indigo-400" /> Emergency Contacts</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {profile.emergencyContacts.map((contact, idx) => (
                                    <div key={idx} className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/5">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 rounded-full bg-indigo-500/20 flex items-center justify-center text-indigo-400"><User size={20} /></div>
                                            <div>
                                                <div className="font-bold">{contact.name}</div>
                                                <div className="text-xs text-slate-400">{contact.relation}</div>
                                            </div>
                                        </div>
                                        <a href={`tel:${contact.phone}`} className="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center text-green-400 hover:bg-green-500 hover:text-white transition-all">
                                            <Phone size={18} />
                                        </a>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {profile.notes && (
                            <div className="bg-slate-800/60 p-6 rounded-2xl border border-white/10">
                                <h3 className="mb-4 text-slate-400 uppercase text-xs tracking-widest font-semibold">Medical Notes</h3>
                                <p className="text-sm leading-relaxed">{profile.notes}</p>
                            </div>
                        )}

                        <div className="text-xs text-slate-500 text-right">Last updated: {new Date(profile.updatedAt).toLocaleString()}</div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Emergency;
