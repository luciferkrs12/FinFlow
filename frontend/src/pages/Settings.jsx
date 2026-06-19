import React from 'react';
import { Settings as SettingsIcon, Shield, Eye, Globe, Zap, MessageSquare, ListTodo, Star } from 'lucide-react';

const SettingsOption = ({ icon: Icon, title, desc, action }) => (
  <div className="p-6 flex items-center justify-between hover:bg-slate-50 transition-all cursor-pointer group">
    <div className="flex items-center gap-6">
      <div className="p-3 bg-white border border-slate-200 rounded-2xl text-slate-400 group-hover:text-indigo-600 group-hover:border-indigo-100 group-hover:bg-indigo-50 transition-all">
        {Icon && <Icon size={20} />}
      </div>
      <div>
        <h4 className="font-bold text-slate-900">{title}</h4>
        <p className="text-sm text-slate-500 mt-1">{desc}</p>
      </div>
    </div>
    {action || (
      <div className="w-12 h-6 bg-slate-200 rounded-full relative cursor-pointer">
        <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition-all" />
      </div>
    )}
  </div>
);

const Settings = () => {
  const upcomingFeatures = [
    { title: "Mobile App", status: "Coming Soon", icon: <Globe size={14} /> },
    { title: "Auto-Billing", status: "In Progress", icon: <Zap size={14} /> },
    { title: "Multi-Currency", status: "Planned", icon: <Shield size={14} /> }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="section-title">Settings</h2>
        <p className="section-subtitle">Configure system preferences and security settings.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {/* Notifications & Security */}

          <div className="card divide-y divide-slate-100 overflow-hidden">
            <div className="px-6 py-4 bg-slate-50/50">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <Shield size={14} /> Security
              </h3>
            </div>
            <SettingsOption icon={Shield} title="Two-Factor Authentication" desc="Add an extra layer of security to your account." />
            <SettingsOption icon={Shield} title="Session Timeout" desc="Automatically log out after a period of inactivity." />
          </div>

          {/* Feature Requests Section */}
          <div className="card overflow-hidden">
            <div className="px-6 py-4 bg-slate-50/50 border-b border-slate-100">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <Star size={14} /> Feature Requests
              </h3>
            </div>
            <div className="p-8">
              <div className="flex items-start gap-6 mb-8">
                <div className="w-12 h-12 bg-amber-50 rounded-2xl flex items-center justify-center text-amber-600 flex-shrink-0">
                  <MessageSquare size={24} />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 mb-1">What features do you need?</h4>
                  <p className="text-sm text-slate-500 leading-relaxed">Help us prioritize our roadmap. Tell us what's missing or what would make your workflow easier.</p>
                </div>
              </div>
              
              <div className="space-y-4">
                <textarea 
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-sm outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 min-h-[120px] transition-all"
                  placeholder="Example: I need bulk invoice exporting to PDF, or integration with Tally..."
                ></textarea>
                <button className="bg-slate-900 text-white px-8 py-3 rounded-xl text-sm font-bold hover:bg-slate-800 transition-all shadow-lg shadow-slate-200">
                  Submit Suggestion
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          {/* Upcoming Features Sidebar */}
          <div className="card p-6">
            <h4 className="font-bold text-slate-900 mb-6 flex items-center gap-2">
              <ListTodo size={18} className="text-indigo-600" /> Feature Roadmap
            </h4>
            <div className="space-y-4">
              {upcomingFeatures.map((f, i) => (
                <div key={i} className="p-4 bg-slate-50 rounded-xl border border-slate-100 group hover:border-indigo-100 transition-all">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">{f.status}</span>
                    <div className="text-indigo-600 opacity-50 group-hover:opacity-100 transition-opacity">
                      {f.icon}
                    </div>
                  </div>
                  <h5 className="font-bold text-slate-900">{f.title}</h5>
                </div>
              ))}
            </div>
            <p className="text-[10px] text-slate-400 font-medium mt-6 text-center italic">Updated weekly based on user feedback</p>
          </div>


          <div className="card p-6 divide-y divide-slate-100">
            <div className="pb-4">
              <h4 className="font-bold text-slate-900 mb-2 flex items-center gap-2">
                <Globe size={16} className="text-indigo-500" /> Language
              </h4>
              <select className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm outline-none">
                <option>English (US)</option>
                <option>Hindi (IN)</option>
              </select>
            </div>
            <div className="pt-4">
              <h4 className="font-bold text-slate-900 mb-2 flex items-center gap-2">
                <Eye size={16} className="text-indigo-500" /> Theme
              </h4>
              <div className="flex gap-2">
                <button className="flex-1 py-2 bg-indigo-50 text-indigo-600 border border-indigo-200 rounded-lg text-xs font-bold">Light</button>
                <button className="flex-1 py-2 bg-white text-slate-500 border border-slate-200 rounded-lg text-xs font-bold">Dark</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
