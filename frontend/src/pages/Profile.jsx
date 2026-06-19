import React, { useState } from 'react';
import { User, Mail, Phone, MapPin, Camera, Save, CheckCircle2, Shield, Globe } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Profile = () => {
  const [loading, setLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [formData, setFormData] = useState({
    firstName: 'Deepak',
    lastName: 'Kumar',
    email: 'deepak@gmail.com',
    phone: '+91 98765 43210',
    location: 'Bangalore, India',
    bio: 'Building the next generation of financial tools with AI.'
  });

  const handleSave = () => {
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      setLoading(false);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    }, 1500);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div className="space-y-8 pb-20">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="section-title">Profile</h2>
          <p className="section-subtitle">Manage your personal information and account preferences.</p>
        </div>
        <AnimatePresence>
          {showSuccess && (
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="flex items-center gap-2 bg-emerald-50 text-emerald-600 px-4 py-2 rounded-xl border border-emerald-100 shadow-sm mb-2"
            >
              <CheckCircle2 size={18} />
              <span className="text-sm font-bold">Profile updated successfully!</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Avatar & Basic Stats */}
        <div className="space-y-8">
          <div className="card p-8 text-center flex flex-col items-center">
            <div className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-[36px] blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
              <img 
                src={`https://ui-avatars.com/api/?name=${formData.firstName}+${formData.lastName}&background=4F46E5&color=fff&size=256`} 
                className="relative w-32 h-32 rounded-3xl border-4 border-white shadow-xl mb-6 object-cover"
                alt="Profile"
              />
              <button className="absolute bottom-6 -right-2 p-2.5 bg-indigo-600 border-2 border-white rounded-xl shadow-xl text-white hover:bg-indigo-700 hover:scale-110 transition-all">
                <Camera size={16} />
              </button>
            </div>
            <h3 className="text-2xl font-black text-slate-900 mt-2">{formData.firstName} {formData.lastName}</h3>
            <div className="inline-flex items-center gap-2 text-xs font-black text-indigo-600 bg-indigo-50 px-4 py-1.5 rounded-full mt-3 uppercase tracking-widest border border-indigo-100">
              <Shield size={12} /> Pro Account
            </div>
            
            <div className="w-full mt-10 space-y-5 pt-8 border-t border-slate-50">
              <div className="flex items-center gap-4 text-sm text-slate-600 group">
                <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors">
                  <Mail size={18} />
                </div>
                <div className="text-left">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Email</p>
                  <p className="font-bold">{formData.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-4 text-sm text-slate-600 group">
                <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors">
                  <Phone size={18} />
                </div>
                <div className="text-left">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Phone</p>
                  <p className="font-bold">{formData.phone}</p>
                </div>
              </div>
              <div className="flex items-center gap-4 text-sm text-slate-600 group">
                <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors">
                  <MapPin size={18} />
                </div>
                <div className="text-left">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Location</p>
                  <p className="font-bold">{formData.location}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="card p-8">
            <h4 className="text-sm font-black text-slate-900 mb-6 uppercase tracking-widest">Account Settings</h4>
            <div className="space-y-2">
              {[
                { icon: <Shield size={18} />, label: "Security & Privacy", active: false },
                { icon: <Globe size={18} />, label: "Language", value: "English", active: false }
              ].map((item, i) => (
                <button key={i} className="w-full flex items-center justify-between p-4 rounded-2xl hover:bg-slate-50 transition-colors group">
                  <div className="flex items-center gap-4 text-slate-600 font-bold">
                    <div className="text-slate-400 group-hover:text-indigo-600 transition-colors">{item.icon}</div>
                    <span>{item.label}</span>
                  </div>
                  {item.value ? (
                    <span className="text-xs font-black text-slate-400">{item.value}</span>
                  ) : (
                    <div className={`w-1.5 h-1.5 rounded-full ${item.active ? 'bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.6)]' : 'bg-slate-200'}`} />
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Detailed Forms */}
        <div className="lg:col-span-2 space-y-8">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="card p-8 md:p-12"
          >
            <div className="flex items-center gap-4 mb-10 pb-6 border-b border-slate-50">
              <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-indigo-200">
                <User size={24} />
              </div>
              <div>
                <h4 className="text-xl font-black text-slate-900 tracking-tight">Personal Information</h4>
                <p className="text-sm text-slate-400 font-bold">Update your public profile details</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-3">
                <label className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] ml-1">First Name</label>
                <input 
                  type="text" 
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  className="input-field w-full" 
                  placeholder="e.g. John"
                />
              </div>
              <div className="space-y-3">
                <label className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Last Name</label>
                <input 
                  type="text" 
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                  className="input-field w-full" 
                  placeholder="e.g. Doe"
                />
              </div>
              <div className="space-y-3 md:col-span-2">
                <label className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Email Address</label>
                <input 
                  type="email" 
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="input-field w-full" 
                  placeholder="email@example.com"
                />
              </div>
              <div className="space-y-3">
                <label className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Phone Number</label>
                <input 
                  type="text" 
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className="input-field w-full" 
                  placeholder="+1 234 567 890"
                />
              </div>
              <div className="space-y-3">
                <label className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Location</label>
                <input 
                  type="text" 
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  className="input-field w-full" 
                  placeholder="City, Country"
                />
              </div>
              <div className="space-y-3 md:col-span-2">
                <label className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Bio</label>
                <textarea 
                  name="bio"
                  value={formData.bio}
                  onChange={handleChange}
                  className="input-field w-full h-32 resize-none pt-4" 
                  placeholder="Tell us a bit about yourself..."
                ></textarea>
              </div>
            </div>

            <div className="mt-12 flex justify-end">
              <button 
                onClick={handleSave}
                disabled={loading}
                className={`
                  relative flex items-center gap-3 bg-slate-900 text-white px-12 py-5 rounded-[24px] font-black uppercase tracking-widest text-sm shadow-2xl shadow-slate-900/30 transition-all active:scale-95
                  ${loading ? 'bg-slate-700 cursor-not-allowed' : 'hover:bg-indigo-600 hover:-translate-y-1'}
                `}
              >
                {loading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Save size={20} />
                    <span>Save Changes</span>
                  </>
                )}
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
