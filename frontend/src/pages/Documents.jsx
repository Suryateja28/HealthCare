import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { Plus, Trash2, FileText, Download, Filter, Upload, File, FileImage, AlertCircle, Calendar } from 'lucide-react';

const Documents = () => {
    const [documents, setDocuments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [file, setFile] = useState(null);
    const [formData, setFormData] = useState({ title: '', type: 'Prescription' });
    const [uploading, setUploading] = useState(false);

    const fetchDocuments = async () => {
        try { const res = await api.get('documents'); setDocuments(res.data); }
        catch (err) { console.error('Failed to fetch documents'); }
        finally { setLoading(false); }
    };

    useEffect(() => { fetchDocuments(); }, []);

    const handleFileChange = (e) => setFile(e.target.files[0]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!file) { alert('Please select a file'); return; }
        const data = new FormData();
        data.append('document', file);
        data.append('title', formData.title);
        data.append('type', formData.type);
        setUploading(true);
        try {
            await api.post('documents', data);
            fetchDocuments();
            setShowModal(false);
            setFile(null);
            setFormData({ title: '', type: 'Prescription' });
        } catch (err) { alert(err.response?.data?.message || 'Upload failed'); }
        finally { setUploading(false); }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this document?')) {
            try { await api.delete(`documents/${id}`); fetchDocuments(); }
            catch (err) { console.error('Delete failed'); }
        }
    };

    const getFileIcon = (fileType) => {
        if (fileType.includes('pdf')) return <FileText className="text-red-400" size={24} />;
        if (fileType.includes('image')) return <FileImage className="text-blue-400" size={24} />;
        return <File className="text-slate-400" size={24} />;
    };

    const inputCls = "w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors";

    return (
        <div className="max-w-7xl mx-auto px-6 py-12">
            {/* Header */}
            <header className="flex justify-between items-center mb-10 animate-reveal-up">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Medical Vault</h1>
                    <p className="text-slate-400 mt-1">Securely store and manage your medical records</p>
                </div>
                <button onClick={() => setShowModal(true)}
                    className="flex items-center gap-2 px-5 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl transition-all hover:-translate-y-0.5 shadow-lg shadow-indigo-500/30">
                    <Upload size={20} /> Upload Document
                </button>
            </header>

            {/* Content */}
            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {[...Array(6)].map((_, i) => <div key={i} className="h-44 rounded-3xl bg-white/5 animate-skeleton-pulse" />)}
                </div>
            ) : documents.length === 0 ? (
                <div className="text-center py-20 text-slate-400">
                    <File size={48} className="mx-auto mb-4 text-slate-500" />
                    <p>Your vault is empty. Upload your first prescription or lab report!</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {documents.map((doc, i) => (
                        <div key={doc._id}
                            className="bg-slate-800/60 border border-white/10 rounded-3xl p-6 hover:-translate-y-1 hover:border-indigo-500/30 transition-all glow-card"
                            style={{ animationDelay: `${i * 0.06}s`, animation: 'revealUp 0.6s ease both' }}>
                            <div className="flex items-start justify-between mb-4">
                                <div className="p-3 bg-white/5 rounded-xl">{getFileIcon(doc.fileType)}</div>
                                <div className="flex gap-2">
                                    <a href={`http://localhost:5000/${doc.filePath}`} target="_blank" rel="noopener noreferrer"
                                        className="p-2 text-slate-400 hover:text-indigo-400 hover:bg-white/5 rounded-lg transition-all" title="Download">
                                        <Download size={18} />
                                    </a>
                                    <button onClick={() => handleDelete(doc._id)}
                                        className="p-2 text-slate-400 hover:text-red-400 hover:bg-white/5 rounded-lg transition-all" title="Delete">
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                            </div>
                            <h3 className="text-lg font-bold mb-2">{doc.title}</h3>
                            <div className="flex items-center gap-4 text-sm text-slate-400 mb-2">
                                <div className="flex items-center gap-1"><Filter size={14} /> {doc.type}</div>
                                <div className="flex items-center gap-1"><Calendar size={14} /> {new Date(doc.uploadDate).toLocaleDateString()}</div>
                            </div>
                            <p className="text-xs text-slate-500 truncate">{doc.fileName}</p>
                        </div>
                    ))}
                </div>
            )}

            {/* Upload Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50">
                    <div className="bg-slate-800 border border-white/10 rounded-2xl p-8 w-full max-w-md shadow-2xl">
                        <h2 className="text-2xl font-bold mb-6">Upload Medical Document</h2>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm text-slate-400 mb-1.5">Document Title</label>
                                <input type="text" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} required placeholder="e.g. Annual Blood Test 2024" className={inputCls} />
                            </div>
                            <div>
                                <label className="block text-sm text-slate-400 mb-1.5">Category</label>
                                <select value={formData.type} onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                                    className="w-full px-4 py-3 bg-slate-700 border border-white/10 rounded-xl text-white focus:outline-none focus:border-indigo-500 transition-colors">
                                    <option>Prescription</option><option>Lab Report</option><option>Scan</option><option>Other</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm text-slate-400 mb-1.5">File (PDF or Image)</label>
                                <input type="file" onChange={handleFileChange} accept=".pdf,.jpg,.jpeg,.png" required
                                    className="w-full text-white file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-indigo-500/20 file:text-indigo-400 hover:file:bg-indigo-500/30 cursor-pointer" />
                                <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                                    <AlertCircle size={12} /> Max size: 5MB. Supports PDF, JPG, PNG.
                                </p>
                            </div>
                            <div className="flex gap-3 pt-2">
                                <button type="button" onClick={() => setShowModal(false)} disabled={uploading}
                                    className="flex-1 py-3 border border-white/10 text-slate-400 rounded-xl hover:bg-white/5 transition-colors font-semibold">Cancel</button>
                                <button type="submit" disabled={uploading}
                                    className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white rounded-xl font-semibold transition-colors">
                                    {uploading ? 'Uploading...' : 'Upload to Vault'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Documents;
