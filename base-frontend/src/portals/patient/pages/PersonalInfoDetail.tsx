import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { User, ChevronLeft, Phone, Mail, Calendar, MapPin, Edit2, Shield } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../../shared/lib/api';
import toast from 'react-hot-toast';

const PersonalInfoDetail: React.FC = () => {
  const navigate = useNavigate();
  const [profile, setProfile] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      setIsLoading(true);
      try {
        const data = await api.getProfile();
        setProfile(data);
      } catch (error) {
        console.error('Fetch profile error:', error);
        toast.error('Failed to load profile information');
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const containerVariants: any = {
    hidden: { opacity: 0, y: 20 },
    show: {
      opacity: 1,
      y: 0,
      transition: {
        staggerChildren: 0.1,
        duration: 0.6,
        ease: "easeOut"
      }
    }
  };

  const itemVariants: any = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4">
        <div className="w-12 h-12 border-4 border-brand-primary/20 border-t-brand-primary rounded-full animate-spin" />
        <p className="text-sm font-medium text-gray-400 uppercase tracking-widest">Identifying Identity...</p>
      </div>
    );
  }

  const infoItems = [
    { label: 'Full Name', value: profile?.name || 'Not Provided', icon: User, color: 'text-gray-400' },
    { label: 'Phone Number', value: profile?.phone || 'Not Provided', icon: Phone, color: 'text-gray-400' },
    { label: 'Email Address', value: profile?.email || 'Not Provided', icon: Mail, color: 'text-gray-400' },
    { label: 'Date of Birth', value: profile?.dob ? new Date(profile.dob).toLocaleDateString([], { month: 'long', day: 'numeric', year: 'numeric' }) : 'Not Provided', icon: Calendar, color: 'text-gray-400' },
    { label: 'Permanent Address', value: profile?.address || 'Not Provided', icon: MapPin, color: 'text-gray-400' },
  ];

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="pb-10 space-y-6"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-8 px-1">
        <button 
          onClick={() => navigate(-1)}
          className="w-10 h-10 rounded-2xl bg-white shadow-sm flex items-center justify-center text-gray-400 hover:text-gray-600 transition-colors"
        >
          <ChevronLeft size={20} />
        </button>
        <h1 className="text-xl font-[500] text-gray-900">Personal Info</h1>
        <button 
          onClick={() => toast.success('Profile editing coming soon!')}
          className="w-10 h-10 rounded-2xl bg-brand-primary/10 text-brand-primary flex items-center justify-center hover:bg-brand-primary/20 transition-colors"
        >
          <Edit2 size={18} />
        </button>
      </div>

      {/* Identity Summary */}
      <motion.div 
        variants={itemVariants}
        className="relative overflow-hidden bg-white p-8 rounded-[3rem] border border-gray-50 shadow-sm text-center"
      >
        <div className="w-24 h-24 rounded-[2.5rem] bg-gray-50 mx-auto mb-6 flex items-center justify-center text-gray-300 border-4 border-white shadow-lg overflow-hidden">
          {profile?.profile_pic ? (
            <img src={profile.profile_pic} alt="Profile" className="w-full h-full object-cover" />
          ) : (
            <User size={48} />
          )}
        </div>
        <h2 className="text-2xl font-[500] text-gray-900 mb-1">{profile?.name}</h2>
        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Patient ID: #M-{String(profile?.id).padStart(4, '0')}</p>
      </motion.div>

      {/* Detailed Info List */}
      <motion.section variants={itemVariants} className="space-y-4">
        <h3 className="text-sm font-[500] text-gray-900 uppercase px-1">Details</h3>
        <div className="bg-white rounded-[2.5rem] border border-gray-50 shadow-sm overflow-hidden divide-y divide-gray-50">
          {infoItems.map((item, idx) => (
            <div key={idx} className="p-6 flex items-start gap-5 hover:bg-gray-50 transition-all group">
              <div className={`w-10 h-10 rounded-2xl bg-gray-50 ${item.color} flex items-center justify-center shrink-0`}>
                <item.icon size={20} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[10px] font-bold text-gray-400 uppercase mb-1">{item.label}</p>
                <p className="text-[14px] font-[500] text-gray-900 leading-tight">{item.value}</p>
              </div>
            </div>
          ))}
        </div>
      </motion.section>

      {/* Security Badge */}
      <motion.div variants={itemVariants} className="bg-blue-50/50 p-6 rounded-[2.5rem] border border-blue-100/50 flex gap-4">
        <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
          <Shield size={20} />
        </div>
        <div>
          <h4 className="text-blue-900 font-[500] text-sm mb-1">Data Privacy</h4>
          <p className="text-blue-700/70 text-[11px] leading-relaxed">
            Your personal information is encrypted and only visible to authorized medical practitioners during consultations.
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default PersonalInfoDetail;
