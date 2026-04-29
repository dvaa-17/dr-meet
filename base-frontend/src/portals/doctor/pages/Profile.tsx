import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    User,
    Camera,
    ArrowLeft,
    Save,
    CheckCircle2,
    Stethoscope,
    ShieldAlert
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { api } from '../../../shared/lib/api';

const DoctorProfile: React.FC = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState<any>(null);
    const [isSaving, setIsSaving] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [imgError, setImgError] = useState(false);
    const fileInputRef = React.useRef<HTMLInputElement>(null);

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            const profileData = await api.getProfile();
            // High-fidelity identity pulse sync from authorized archive
            const profilePicUrl = `http://localhost:5000/uploads/profile_pics/${profileData.id}.jpg?t=${Date.now()}`;

            const updatedUser = {
                ...profileData,
                profile_pic: profilePicUrl
            };

            setUser(updatedUser);
            localStorage.setItem('dr_meet_user', JSON.stringify(updatedUser));
        } catch (err) {
            console.error('Identity Pulse Error:', err);
            const storedUser = localStorage.getItem('dr_meet_user');
            if (storedUser) setUser(JSON.parse(storedUser));
        }
    };

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setIsUploading(true);
        const formData = new FormData();
        formData.append('image', file);

        try {
            const profilePicUrl = await api.uploadProfilePic(formData);
            const cacheBustedUrl = `${profilePicUrl}?t=${Date.now()}`;
            const updatedUser = { ...user, profile_pic: cacheBustedUrl };
            setUser(updatedUser);
            setImgError(false);
            localStorage.setItem('dr_meet_user', JSON.stringify(updatedUser));

            window.dispatchEvent(new Event('user-profile-updated'));

            toast.success('Professional Identity Synchronized');
        } catch (error: any) {
            toast.error('Identity Upload Failed');
        } finally {
            setIsUploading(false);
        }
    };

    const handleSave = async () => {
        setIsSaving(true);
        try {
            // High-fidelity synchronization for clinical credentials
            const updatedUser = await api.updateProfile({
                name: user.name,
                designation: user.designation,
                specialization: user.specialization
            });
            setUser(updatedUser);
            localStorage.setItem('dr_meet_user', JSON.stringify(updatedUser));

            window.dispatchEvent(new Event('user-profile-updated'));

            toast.success('Clinical Status Synchronized');
        } catch (error: any) {
            toast.error('Identity Pulse Failed');
        } finally {
            setIsSaving(false);
        }
    };

    if (!user) return null;

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-8 space-y-12 pb-20 max-w-2xl mx-auto"
        >
            {/* Header Section */}
            <div className="flex items-center justify-between px-2">
                <div className="flex items-center gap-6">
                    <button
                        onClick={() => navigate('/doctor')}
                        className="w-12 h-12 rounded-[1.25rem] bg-white border border-gray-100 flex items-center justify-center text-gray-400 hover:text-brand-primary transition-all shadow-sm group"
                    >
                        <ArrowLeft size={20} className="group-hover:-translate-x-0.5 transition-all" />
                    </button>
                    <div>
                        <h1 className="text-3xl font-medium text-gray-900 leading-tight">Doctor Profile</h1>
                        <p className="text-[10px] text-gray-400 font-bold uppercase  mt-1.5 font-medium">Professional Clinical Identity</p>
                    </div>
                </div>
            </div>

            {/* Profile Content Card */}
            <div className="bg-white border border-gray-100 rounded-[2.5rem] p-6 sm:p-10 shadow-[0_20px_50px_-15px_rgba(0,0,0,0.03)] relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-brand-primary/5 rounded-full -mr-32 -mt-32 blur-3xl opacity-50" />

                <div className="relative z-10 space-y-12">
                    {/* Avatar Upload Section */}
                    <div className="flex flex-col items-center gap-6">
                        <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handleFileChange}
                            accept="image/*"
                            className="hidden"
                        />
                        <div
                            onClick={() => fileInputRef.current?.click()}
                            className="relative group cursor-pointer"
                        >
                            <div className={`w-36 h-36 rounded-[3rem] bg-slate-50 border-2 border-gray-100 flex items-center justify-center overflow-hidden shadow-inner group-hover:border-brand-primary/30 transition-all ${isUploading ? 'opacity-50' : ''}`}>
                                {user.profile_pic && !imgError ? (
                                    <img
                                        src={user.profile_pic}
                                        key={user.profile_pic}
                                        onError={() => setImgError(true)}
                                        alt="Doctor Avatar"
                                        className="w-full h-full object-cover transition-transform group-hover:scale-110"
                                    />
                                ) : (
                                    <User size={60} className="text-gray-200 group-hover:text-brand-primary/40 transition-colors" />
                                )}
                                {isUploading && (
                                    <div className="absolute inset-0 flex items-center justify-center bg-white/40 shadow-sm rounded-full">
                                        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1 }} className="w-6 h-6 border-2 border-brand-primary border-t-transparent rounded-full" />
                                    </div>
                                )}
                            </div>
                            <div className="absolute -bottom-2 -right-2 w-11 h-11 bg-gray-900 border-4 border-white rounded-[1.25rem] flex items-center justify-center text-white shadow-xl group-hover:scale-110 transition-all">
                                <Camera size={18} />
                            </div>
                        </div>
                        <p className="text-[9px] text-gray-400 font-bold uppercase  leading-none text-center">Update Identity Picture</p>
                    </div>

                    {/* Form Fields */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                        {/* Name Section */}
                        <div className="space-y-3 sm:col-span-2">
                            <label className="text-[11px] font-bold text-gray-400 uppercase px-1  flex items-center gap-2">
                                <User size={12} className="text-brand-primary" /> Professional Name
                            </label>
                            <input
                                type="text"
                                value={user.name || ''}
                                onChange={(e) => setUser({ ...user, name: e.target.value })}
                                className="w-full bg-slate-50 border border-slate-100 p-5 rounded-[1.5rem] outline-none focus:border-brand-primary focus:bg-white transition-all font-medium text-sm text-gray-900"
                                placeholder="Enter full name"
                            />
                        </div>

                        {/* Specialization */}
                        <div className="space-y-3">
                            <label className="text-[11px] font-bold text-gray-400 uppercase px-1  flex items-center gap-2">
                                <Stethoscope size={12} className="text-brand-primary" /> Specialization
                            </label>
                            <input
                                type="text"
                                value={user.specialization || ''}
                                onChange={(e) => setUser({ ...user, specialization: e.target.value })}
                                className="w-full bg-slate-50 border border-slate-100 p-5 rounded-[1.5rem] outline-none focus:border-brand-primary focus:bg-white transition-all font-medium text-sm text-gray-900 shadow-sm"
                                placeholder="e.g. Cardiologist"
                            />
                        </div>
                    </div>

                    {/* Registry Footer */}
                    <div className="bg-brand-primary/5 p-6 rounded-[2rem] border border-brand-primary/10 flex items-start gap-4">
                        <div className="w-10 h-10 rounded-xl bg-brand-primary/10 flex items-center justify-center text-brand-primary shrink-0">
                            <ShieldAlert size={20} />
                        </div>
                        <div>
                            <p className="text-[11px] font-bold text-gray-900 uppercase ">Authorized Credential Registry</p>
                            <p className="text-[10px] text-gray-500 mt-1 leading-relaxed">Updating clinical identity will synchronize your credentials across all medical registries. Ensure licensing data matches your archival registry.</p>
                        </div>
                    </div>

                    {/* Save Button */}
                    <div className="pt-6 border-t border-gray-50">
                        <button
                            onClick={handleSave}
                            disabled={isSaving || isUploading}
                            className={`w-full py-5 rounded-[1.5rem] font-bold text-[11px] uppercase  transition-all flex items-center justify-center gap-3 shadow-xl ${isSaving || isUploading
                                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                : 'bg-gray-900 text-white hover:bg-brand-primary shadow-gray-200 shadow-lg active:scale-[0.98]'
                                }`}
                        >
                            {isSaving ? (
                                <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1 }} className="w-4 h-4 border-2 border-gray-300 border-t-gray-500 rounded-full" />
                            ) : (
                                <>
                                    <Save size={16} /> Update Professional Identity
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>

            {/* Footer Identity Pulse */}
            <div className="flex items-center justify-center gap-3 opacity-30 mt-8 mb-12">
                <CheckCircle2 size={14} />
                <p className="text-[9px] font-bold uppercase  leading-none">High-Fidelity Clinical Synchronization Active</p>
            </div>
        </motion.div>
    );
};

export default DoctorProfile;
