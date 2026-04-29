import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    User,
    Camera,
    Award,
    ArrowLeft,
    Save,
    CheckCircle2,
    Trash2
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { api } from '../../../shared/lib/api';

const EditProfile: React.FC = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState<any>(null);
    const [isSaving, setIsSaving] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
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
            const updatedUser = { ...user, profile_pic: profilePicUrl };
            setUser(updatedUser);
            setImgError(false);
            localStorage.setItem('dr_meet_user', JSON.stringify(updatedUser));

            window.dispatchEvent(new Event('user-profile-updated'));

            toast.success('Identity Picture Synchronized');
        } catch (error: any) {
            toast.error('Identity Upload Pulsed Offline');
        } finally {
            setIsUploading(false);
        }
    };

    const handleDeletePic = async (e: React.MouseEvent) => {
        e.stopPropagation();
        if (isDeleting) return;

        setIsDeleting(true);
        try {
            // High-fidelity archival pulse: Update profile with null pic
            const updatedUser = await api.updateProfile({
                name: user.name,
                designation: user.designation,
                profile_pic: null
            });

            setUser(updatedUser);
            localStorage.setItem('dr_meet_user', JSON.stringify(updatedUser));
            window.dispatchEvent(new Event('user-profile-updated'));
            toast.success('Identity Picture Purged');
        } catch (error: any) {
            toast.error('Identity Removal Pulse Failed');
        } finally {
            setIsDeleting(false);
        }
    };

    const handleSave = async () => {
        setIsSaving(true);
        try {
            const updatedUser = await api.updateProfile({
                name: user.name,
                designation: user.designation
            });
            setUser(updatedUser);
            localStorage.setItem('dr_meet_user', JSON.stringify(updatedUser));

            window.dispatchEvent(new Event('user-profile-updated'));

            toast.success('Clinical Credentials Synchronized');
        } catch (error: any) {
            toast.error('Identity Synchronization Failed');
        } finally {
            setIsSaving(false);
        }
    };

    if (!user) return null;

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-12 pb-20 max-w-2xl mx-auto"
        >
            {/* Header Section */}
            <div className="flex items-center justify-between px-2">
                <div className="flex items-center gap-6">
                    <button
                        onClick={() => navigate('/reception')}
                        className="w-12 h-12 rounded-[1.25rem] bg-white border border-gray-100 flex items-center justify-center text-gray-400 hover:text-brand-primary transition-all shadow-sm group"
                    >
                        <ArrowLeft size={20} className="group-hover:-translate-x-0.5 transition-all" />
                    </button>
                    <div>
                        <h1 className="text-3xl font-medium text-gray-900 leading-tight">Edit Profile</h1>
                        <p className="text-[10px] text-gray-400 font-bold uppercase  mt-1.5 font-medium">Manage Clinical Identity</p>
                    </div>
                </div>
            </div>

            {/* Profile Content Card */}
            <div className="bg-white border border-gray-100 rounded-[2.5rem] p-6 sm:p-10 shadow-[0_20px_50px_-15px_rgba(0,0,0,0.03)] relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-brand-primary/5 rounded-full -mr-32 -mt-32 blur-3xl opacity-50" />

                <div className="relative z-10 space-y-12">
                    {/* Avatar Upload Section - SECTION 1 */}
                    <div className="flex flex-col items-center gap-6">
                        <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handleFileChange}
                            accept="image/*"
                            className="hidden"
                        />
                        <div
                            className="relative group cursor-pointer"
                        >
                            <div
                                onClick={() => fileInputRef.current?.click()}
                                className={`w-36 h-36 rounded-[3rem] bg-slate-50 border-2 border-gray-100 flex items-center justify-center overflow-hidden shadow-inner group-hover:border-brand-primary/30 transition-all ${isUploading || isDeleting ? 'opacity-50' : ''}`}
                            >
                                {user.profile_pic && !imgError && !user.profile_pic.includes('null') ? (
                                    <img
                                        src={user.profile_pic}
                                        key={user.profile_pic}
                                        onError={() => setImgError(true)}
                                        alt="Clinical Avatar"
                                        className="w-full h-full object-cover transition-transform group-hover:scale-110"
                                    />
                                ) : (
                                    <User size={60} className="text-gray-200 group-hover:text-brand-primary/40 transition-colors" />
                                )}
                                {(isUploading || isDeleting) && (
                                    <div className="absolute inset-0 flex items-center justify-center bg-white/40">
                                        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1 }} className="w-6 h-6 border-2 border-brand-primary border-t-transparent rounded-full" />
                                    </div>
                                )}
                            </div>

                            {user.profile_pic && !imgError && !user.profile_pic.includes('null') && (
                                <button
                                    onClick={handleDeletePic}
                                    title="Delete Picture"
                                    className="absolute -top-2 -right-2 w-10 h-10 bg-red-500 border-4 border-white rounded-[1.25rem] flex items-center justify-center text-white shadow-xl opacity-0 group-hover:opacity-100 group-hover:translate-y-1 transition-all z-20 hover:bg-red-600 active:scale-90"
                                >
                                    <Trash2 size={16} />
                                </button>
                            )}

                            <div
                                onClick={() => fileInputRef.current?.click()}
                                className="absolute -bottom-2 -right-2 w-11 h-11 bg-gray-900 border-4 border-white rounded-[1.25rem] flex items-center justify-center text-white shadow-xl group-hover:scale-110 transition-all z-10"
                            >
                                <Camera size={18} />
                            </div>
                        </div>
                        <p className="text-[9px] text-gray-400 font-bold uppercase  leading-none">Identity Picture</p>
                    </div>

                    {/* Form Fields - SECTION 2 & 3 */}
                    <div className="space-y-8">
                        {/* Name Section */}
                        <div className="space-y-3">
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

                        {/* Designation Section */}
                        <div className="space-y-3">
                            <label className="text-[11px] font-bold text-gray-400 uppercase px-1  flex items-center gap-2">
                                <Award size={12} className="text-brand-primary" /> Clinical Designation
                            </label>
                            <input
                                type="text"
                                value={user.designation || ''}
                                onChange={(e) => setUser({ ...user, designation: e.target.value })}
                                className="w-full bg-slate-50 border border-slate-100 p-5 rounded-[1.5rem] outline-none focus:border-brand-primary focus:bg-white transition-all font-medium text-sm text-gray-900"
                                placeholder="e.g. Senior Receptionist, Front Desk Lead"
                            />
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
                                    <Save size={16} /> Update Clinical Identity
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>

            {/* Footer Status */}
            <div className="flex items-center justify-center gap-3 opacity-30 mt-8">
                <CheckCircle2 size={14} />
                <p className="text-[9px] font-bold uppercase ">Authorized Synchronization Module</p>
            </div>
        </motion.div>
    );
};

export default EditProfile;
