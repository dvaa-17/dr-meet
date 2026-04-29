import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../../shared/lib/api';
import {
  Mail,
  Phone,
  Calendar,
  Camera,
  Heart,
  ShieldCheck,
  ChevronRight,
  LogOut,
  Bell,
  Lock,
  LifeBuoy,
  Edit2,
  Check,
  User,
  Trash2
} from 'lucide-react';
import toast from 'react-hot-toast';

const Profile: React.FC = () => {
  const navigate = useNavigate();
  const [profile, setProfile] = useState<any>(null);
  const [isEditingName, setIsEditingName] = useState(false);
  const [editedName, setEditedName] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  useEffect(() => {
    const syncIdentity = async () => {
      try {
        const profileData = await api.getProfile();
        setProfile({
          id: profileData.id,
          name: profileData.name || 'Authorized Patient',
          email: profileData.email || 'patient@registry.com',
          phone: profileData.phone || '+91 00000 00000',
          dob: profileData.dob || 'Not Recorded',
          gender: profileData.sex || 'Not Specified',
          bloodGroup: profileData.blood_group || 'Pending',
          address: profileData.address || 'Clinical Address Registry',
          allergies: 'None Recorded',
          chronicConditions: 'None',
          profile_pic: profileData.profile_pic || null
        });
        setEditedName(profileData.name || '');
        fetchMedicalData();
      } catch (err) {
        const savedUser = localStorage.getItem('dr_meet_user');
        const user = savedUser ? JSON.parse(savedUser) : null;
        if (user) {
          setProfile({
            id: user.id,
            name: user.name || 'Authorized Patient',
            email: user.email || 'patient@registry.com',
            phone: user.phone || '+91 00000 00000',
            dob: user.dob || 'Not Recorded',
            gender: user.sex || 'Not Specified',
            bloodGroup: user.blood_group || 'Pending',
            address: user.address || 'Clinical Address Registry',
            allergies: 'None Recorded',
            chronicConditions: 'None',
            profile_pic: user.profile_pic || null
          });
          setEditedName(user.name || '');
        }
      }
    };

    const fetchMedicalData = async () => {
      try {
        const medicalData = await api.getMedicalStatus();
        if (medicalData?.status?.blood_group) {
          setProfile((prev: any) => ({
            ...prev,
            bloodGroup: medicalData.status.blood_group
          }));
        }
      } catch (err) {
        console.error('Failed to sync medical status:', err);
      }
    };

    syncIdentity();
  }, []);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append('image', file);

    try {
      const profilePicUrl = await api.uploadProfilePic(formData);
      const cacheBustedUrl = `${profilePicUrl}?t=${Date.now()}`;
      const updatedProfile = { ...profile, profile_pic: cacheBustedUrl };
      setProfile(updatedProfile);
      const savedUser = JSON.parse(localStorage.getItem('dr_meet_user') || '{}');
      localStorage.setItem('dr_meet_user', JSON.stringify({ ...savedUser, profile_pic: cacheBustedUrl }));
      toast.success('Identity Picture Synchronized');
    } catch (error: any) {
      toast.error('Identity Upload Failed');
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteProfilePic = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      setIsUploading(true);
      await api.updateProfile({ profile_pic: null });
      const updatedProfile = { ...profile, profile_pic: null };
      setProfile(updatedProfile);
      const savedUser = JSON.parse(localStorage.getItem('dr_meet_user') || '{}');
      localStorage.setItem('dr_meet_user', JSON.stringify({ ...savedUser, profile_pic: null }));
      toast.success('Identity Picture Removed');
    } catch (error: any) {
      toast.error('Failed to remove identity picture');
    } finally {
      setIsUploading(false);
    }
  };

  const handleUpdateName = async () => {
    try {
      const updatedUser = await api.updateProfile({ name: editedName });
      const updatedProfile = { ...profile, name: updatedUser.name };
      setProfile(updatedProfile);
      const savedUser = JSON.parse(localStorage.getItem('dr_meet_user') || '{}');
      localStorage.setItem('dr_meet_user', JSON.stringify({ ...savedUser, name: updatedUser.name }));
      setIsEditingName(false);
      toast.success('Clinical Identity Synchronized');
    } catch (error: any) {
      toast.error('Identity Update Failed');
    }
  };

  if (!profile) return null;

  const menuGroups = [
    {
      title: 'Health Profile',
      path: '/patient/health-profile',
      items: [
        { label: 'Medical History', icon: Heart, value: 'View Records', color: 'text-red-500', bg: 'bg-red-50' },
        { label: 'Blood Group', icon: Heart, value: profile.bloodGroup, color: 'text-blue-500', bg: 'bg-blue-50' },
      ]
    },
    {
      title: 'Personal Info',
      path: '/patient/personal-info',
      items: [
        { label: 'Phone', icon: Phone, value: profile.phone, color: 'text-gray-400', bg: 'bg-gray-50' },
        { label: 'Email', icon: Mail, value: profile.email, color: 'text-gray-400', bg: 'bg-gray-50' },
        { label: 'Birthday', icon: Calendar, value: profile.dob, color: 'text-gray-400', bg: 'bg-gray-50' },
      ]
    },
    {
      title: 'App Settings',
      path: '/patient/app-settings',
      items: [
        { label: 'Notifications', icon: Bell, value: 'Enabled', color: 'text-orange-500', bg: 'bg-orange-50' },
        { label: 'Privacy & Policy', icon: Lock, value: 'Privacy & Policy', color: 'text-indigo-500', bg: 'bg-indigo-50' },
        { label: 'Support', icon: LifeBuoy, value: '', color: 'text-purple-500', bg: 'bg-purple-50' },
      ]
    }
  ];

  return (
    <div className="flex flex-col h-full relative">
      <section className="px-1 pt-2 pb-6 flex items-center justify-between shrink-0">
        <div>
          <h1 className="text-2xl font-[500] text-gray-900 leading-tight">My Profile</h1>
          <p className="text-[11px] font-bold text-gray-400 uppercase mt-1">ID: #M-0221</p>
        </div>
        <button
          onClick={() => {
            localStorage.removeItem('dr_meet_token');
            localStorage.removeItem('dr_meet_user');
            navigate('/patient/login', { replace: true });
          }}
          className="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center text-red-500 border border-red-100"
        >
          <LogOut size={18} />
        </button>
      </section>

      <div className="flex-1 overflow-y-auto no-scrollbar space-y-8 pb-12">
        <div className="relative flex flex-col items-center">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept="image/*"
            className="hidden"
          />
          <div className="relative group">
            <div className={`w-28 h-28 rounded-[2.5rem] bg-gray-50 border-2 border-white shadow-xl overflow-hidden relative ${isUploading ? 'opacity-50' : ''}`}>
              {profile.profile_pic ? (
                <>
                  <img
                    src={profile.profile_pic}
                    alt="Profile"
                    className="w-full h-full object-cover"
                  />
                  <button
                    onClick={handleDeleteProfilePic}
                    className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10"
                  >
                    <Trash2 size={24} className="text-white" />
                  </button>
                </>
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gray-100 text-gray-400">
                  <User size={40} />
                </div>
              )}
              {isUploading && (
                <div className="absolute inset-0 flex items-center justify-center bg-white/40 z-20">
                  <div className="w-6 h-6 border-2 border-brand-primary border-t-transparent rounded-full animate-spin" />
                </div>
              )}
            </div>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="absolute bottom-[-10px] right-[-10px] p-2.5 bg-brand-primary text-white rounded-2xl shadow-lg border-2 border-white hover:scale-110 active:scale-95 transition-all z-30"
            >
              <Camera size={14} />
            </button>
          </div>
          <div className="text-center mt-6 w-full px-8">
            {isEditingName ? (
              <div className="flex items-center gap-2 justify-center">
                <input
                  type="text"
                  value={editedName}
                  onChange={(e) => setEditedName(e.target.value)}
                  className="bg-gray-50 border border-gray-100 rounded-xl px-4 py-2 text-sm font-[500] text-gray-900 outline-none focus:border-brand-primary transition-all w-full max-w-[200px]"
                  autoFocus
                />
                <button onClick={handleUpdateName} className="p-2 bg-emerald-500 text-white rounded-xl shadow-md">
                  <Check size={16} />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2 justify-center group">
                <h3 className="text-xl font-[500] text-gray-900 leading-none">{profile.name}</h3>
                <button
                  onClick={() => setIsEditingName(true)}
                  className="p-1.5 text-gray-300 hover:text-brand-primary transition-colors opacity-0 group-hover:opacity-100"
                >
                  <Edit2 size={12} />
                </button>
              </div>
            )}
            <div className="flex items-center gap-1.5 justify-center mt-3">
              <ShieldCheck size={12} className="text-brand-primary" />
              <span className="text-[9px] font-[500] uppercase text-brand-primary">Verified Patient</span>
            </div>
          </div>
        </div>

        {menuGroups.map((group) => (
          <div key={group.title} className="space-y-3">
            <h4 className="text-[10px] font-[500] text-gray-400 uppercase ml-3 ">{group.title}</h4>
            <div className="bg-white rounded-[2.5rem] border border-gray-50 shadow-sm overflow-hidden divide-y divide-gray-50">
              {group.items.map((item) => (
                <button 
                  key={item.label} 
                  onClick={() => navigate(group.path)}
                  className="w-full flex items-center gap-4 p-5 hover:bg-gray-50 transition-all text-left group"
                >
                  <div className={`w-10 h-10 rounded-2xl ${item.bg} ${item.color} flex items-center justify-center`}>
                    <item.icon size={18} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[12px] font-[500] text-gray-900 group-hover:text-brand-primary transition-colors">{item.label}</p>
                    {item.value && <p className="text-[10px] font-bold text-gray-400 truncate">{item.value}</p>}
                  </div>
                  <ChevronRight size={16} className="text-gray-200 group-hover:text-brand-primary transition-colors" />
                </button>
              ))}
            </div>
          </div>
        ))}

        <button className="w-full py-5 bg-red-50 text-red-500 rounded-[2rem] font-[500] text-[10px] uppercase shadow-sm mt-4 border border-red-100 flex items-center justify-center gap-2">
          <ShieldCheck size={14} /> Re-Verify Identity
        </button>
      </div>

      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
};

// Activity dummy icon is no longer needed if we use Heart directly, but kept for grouping logic compatibility.

export default Profile;
