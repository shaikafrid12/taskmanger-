import React from 'react';
import InputWithIcon from '../ui/InputWithIcon';
import { User, Mail, Bell, Shield, CheckCircle, Save } from 'lucide-react';

/**
 * Layout for Settings page – combines profile form and notification toggles.
 */
const SettingsLayout = ({
  name,
  setName,
  email,
  success,
  setSuccess,
  soundEnabled,
  setSoundEnabled,
  notifsEnabled,
  setNotifsEnabled,
  handleSaveProfile,
}) => {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      {/* Left 2 Columns: Profile & Workspace configs */}
      <div className="lg:col-span-2 flex flex-col gap-6">
        <div className="glass-card border border-slate-200 dark:border-slate-800/60 p-6 flex flex-col gap-5 shadow-xl">
          <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800/40 pb-4">
            <User className="text-primary-600 dark:text-primary-400" size={22} />
            <h2 className="text-lg font-bold text-slate-800 dark:text-white">Profile Workspace Settings</h2>
          </div>
          <form onSubmit={handleSaveProfile} className="space-y-4">
            {success && (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/20 dark:border-emerald-900/40 dark:text-emerald-400 animate-fade-in flex items-center gap-2">
                <CheckCircle size={14} className="shrink-0" />
                <span>{success}</span>
              </div>
            )}
            {/* Name */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Full Profile Name</label>
              <InputWithIcon
                icon={User}
                type="text"
                placeholder="Full Profile Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="neon-input neon-input-icon"
              />
            </div>
            {/* Email */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Verified Email Address</label>
              <InputWithIcon
                icon={Mail}
                type="email"
                placeholder="Verified Email Address"
                value={email}
                disabled
                className="neon-input neon-input-icon bg-slate-100/30 cursor-not-allowed dark:bg-slate-900/30"
              />
            </div>
            {/* Submit button */}
            <div className="border-t border-slate-100 pt-4 dark:border-slate-800/30 mt-6 flex justify-end">
              <button type="submit" className="btn-gradient flex items-center gap-2 text-sm px-5 py-2.5">
                <Save size={16} />
                <span>Save Profile</span>
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Right 1 Column: Notification Toggles */}
      <div className="flex flex-col gap-6">
        <div className="glass-card border border-slate-200 dark:border-slate-800/60 p-6 flex flex-col gap-5 shadow-xl">
          <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800/40 pb-4">
            <Bell className="text-primary-600 dark:text-primary-400" size={22} />
            <h2 className="text-lg font-bold text-slate-800 dark:text-white">Alert Preferences</h2>
          </div>
          <div className="space-y-4">
            {/* Sound toggle */}
            <div className="flex items-center justify-between">
              <div className="flex flex-col gap-0.5">
                <span className="text-sm font-bold text-slate-700 dark:text-slate-300">Auditory Cues</span>
                <span className="text-[10px] text-slate-400 dark:text-slate-500">Play cues on updates</span>
              </div>
              <button
                onClick={() => setSoundEnabled(!soundEnabled)}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out outline-none ${soundEnabled ? 'bg-primary-600' : 'bg-slate-350 dark:bg-slate-800'}`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${soundEnabled ? 'translate-x-5' : 'translate-x-0'}`}
                />
              </button>
            </div>
            {/* Notification toggle */}
            <div className="flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800/30">
              <div className="flex flex-col gap-0.5">
                <span className="text-sm font-bold text-slate-700 dark:text-slate-300">Desktop Alerts</span>
                <span className="text-[10px] text-slate-400 dark:text-slate-500">Enable lockscreen popups</span>
              </div>
              <button
                onClick={() => setNotifsEnabled(!notifsEnabled)}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out outline-none ${notifsEnabled ? 'bg-primary-600' : 'bg-slate-350 dark:bg-slate-800'}`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${notifsEnabled ? 'translate-x-5' : 'translate-x-0'}`}
                />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsLayout;
