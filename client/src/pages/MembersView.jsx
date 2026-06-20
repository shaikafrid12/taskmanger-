import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Users, Shield, User, AlertTriangle, ShieldCheck, ShieldAlert, CheckCircle, Search, UserPlus, X, Lock, Mail, Trash2 } from 'lucide-react';
import InputWithIcon from '../components/ui/InputWithIcon';

const MembersView = () => {
  const { user } = useAuth();
  const [usersList, setUsersList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Add Member Modal states
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newRole, setNewRole] = useState('user');
  const [modalError, setModalError] = useState('');

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await api.get('/auth/users');
      setUsersList(data);
    } catch (err) {
      setError(err.message || 'Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role === 'admin') {
      fetchUsers();
    }
  }, [user]);

  const handleToggleActive = async (id, currentActiveState) => {
    try {
      setError('');
      setSuccess('');
      const response = await api.put(`/auth/users/${id}/toggle`);
      setSuccess(response.message);
      
      // Update local state directly
      setUsersList(prev => prev.map(u => u._id === id ? { ...u, isActive: !currentActiveState } : u));
      
      setTimeout(() => setSuccess(''), 4000);
    } catch (err) {
      setError(err.message || 'Failed to toggle user status');
      setTimeout(() => setError(''), 4000);
    }
  };

  const handleAddMemberSubmit = async (e) => {
    e.preventDefault();
    setModalError('');
    if (!newName.trim() || !newEmail.trim() || !newPassword.trim()) {
      setModalError('Please fill in all fields');
      return;
    }
    if (newPassword.length < 6) {
      setModalError('Password must be at least 6 characters long');
      return;
    }

    try {
      const newUser = await api.post('/auth/register', {
        name: newName.trim(),
        email: newEmail.trim(),
        password: newPassword.trim(),
        role: newRole,
      });

      // Add to list and close modal
      setUsersList((prev) => [newUser, ...prev]);
      setIsAddModalOpen(false);
      
      // Clear fields
      setNewName('');
      setNewEmail('');
      setNewPassword('');
      setNewRole('user');
      
      setSuccess('Teammate registered successfully!');
      setTimeout(() => setSuccess(''), 4000);
    } catch (err) {
      console.error('Add member error:', err);
      setModalError(err.message || 'Failed to register teammate.');
    }
  };

  const handleRemoveMember = async (id) => {
    if (window.confirm('Are you sure you want to permanently remove this teammate from the workspace? All their assigned tasks will remain but they will lose access.')) {
      try {
        setError('');
        setSuccess('');
        const response = await api.delete(`/auth/users/${id}`);
        setSuccess(response.message);
        
        // Remove from list
        setUsersList(prev => prev.filter(u => u._id !== id));
        
        setTimeout(() => setSuccess(''), 4000);
      } catch (err) {
        setError(err.message || 'Failed to remove teammate.');
        setTimeout(() => setError(''), 4000);
      }
    }
  };

  if (user?.role !== 'admin') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] p-6 text-center">
        <div className="bg-rose-500/10 text-rose-500 p-4 rounded-full border border-rose-500/20 mb-4 animate-bounce-subtle">
          <ShieldAlert size={48} />
        </div>
        <h2 className="text-2xl font-extrabold text-slate-800 dark:text-white tracking-tight">Access Restricted</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 max-w-md">
          Only administrators are authorized to access the Members Control Panel. Please return to the dashboard.
        </p>
      </div>
    );
  }

  // Filtered list
  const filteredUsers = usersList.filter(u => 
    u.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    u.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex flex-col gap-6 p-6 min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300 md:p-8">
      {/* Header Banner */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between border-b border-slate-200/60 dark:border-slate-800/40 pb-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800 dark:text-white md:text-3xl tracking-tight flex items-center gap-2">
            <Users className="text-primary-500" size={28} />
            <span>Workspace Members Manager</span>
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Manage system users, activate or deactivate accounts, and onboard team members.
          </p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="flex items-center justify-center gap-2 btn-gradient px-4 py-2.5 text-sm select-none"
        >
          <UserPlus size={16} />
          <span>Add Member</span>
        </button>
      </div>

      {/* Notifications */}
      {success && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/20 dark:border-emerald-900/40 dark:text-emerald-400 animate-fade-in flex items-center gap-2">
          <CheckCircle size={14} className="shrink-0" />
          <span>{success}</span>
        </div>
      )}
      {error && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 p-4 text-xs font-semibold text-rose-700 dark:bg-rose-950/20 dark:border-rose-900/40 dark:text-rose-400 animate-fade-in flex items-center gap-2">
          <AlertTriangle size={14} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Search and Filters */}
      <div className="glass-card border border-slate-200 dark:border-slate-800/60 p-4 flex flex-col sm:flex-row items-center gap-3 shadow-md">
        <InputWithIcon
          icon={Search}
          type="text"
          placeholder="Search members by name or email..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="neon-input neon-input-icon"
        />
        <div className="text-xs text-slate-400 dark:text-slate-500 font-bold sm:ml-auto select-none uppercase tracking-widest shrink-0">
          Showing {filteredUsers.length} of {usersList.length} members
        </div>
      </div>

      {/* Loading state */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <div className="h-10 w-10 border-4 border-slate-200 border-t-primary-500 rounded-full animate-spin"></div>
          <p className="text-xs font-bold text-slate-400 dark:text-slate-500 mt-4 uppercase tracking-widest">Loading workspace database...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredUsers.length === 0 ? (
            <div className="col-span-full glass-card border border-slate-200/50 dark:border-slate-800/30 p-12 text-center flex flex-col items-center justify-center">
              <Users size={36} className="text-slate-350 dark:text-slate-650 mb-3" />
              <h3 className="font-bold text-slate-700 dark:text-slate-300">No Members Found</h3>
              <p className="text-xs text-slate-450 dark:text-slate-500 mt-1 max-w-xs">
                No users match your workspace search criteria. Try a different query.
              </p>
            </div>
          ) : (
            filteredUsers.map((u) => {
              const isAdmin = u.role === 'admin';
              const isSelf = u._id === user._id;

              return (
                <div 
                  key={u._id}
                  className={`glass-card p-5 border flex flex-col gap-4 relative overflow-hidden transition-all duration-300 hover:scale-[1.01] ${
                    !u.isActive 
                      ? 'border-rose-100 dark:border-rose-950/20 opacity-70 shadow-sm' 
                      : 'border-slate-200 dark:border-slate-800/60 shadow-lg'
                  }`}
                >
                  {/* Decorative status strip */}
                  <div className={`absolute top-0 left-0 right-0 h-[3px] ${
                    !u.isActive 
                      ? 'bg-rose-500' 
                      : isAdmin 
                      ? 'bg-gradient-to-r from-primary-500 to-indigo-500' 
                      : 'bg-slate-300 dark:bg-slate-700'
                  }`}></div>

                  {/* Top line: Initials and name */}
                  <div className="flex items-center gap-3">
                    <div className={`h-11 w-11 rounded-full text-white font-extrabold text-sm flex items-center justify-center shadow-md select-none shrink-0 ${
                      isAdmin 
                        ? 'bg-gradient-to-tr from-primary-600 to-indigo-600' 
                        : 'bg-gradient-to-tr from-slate-500 to-slate-700'
                    }`}>
                      {u.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-bold text-slate-800 dark:text-slate-100 truncate flex items-center gap-1.5 leading-snug">
                        <span className="truncate">{u.name}</span>
                        {isSelf && (
                          <span className="text-[9px] font-extrabold uppercase tracking-wider px-1.5 py-0.5 rounded-full border border-primary-200 bg-primary-50 text-primary-700 dark:bg-primary-950/20 dark:border-primary-900/40 dark:text-primary-400 shrink-0">
                            You
                          </span>
                        )}
                      </h3>
                      <p className="text-xs text-slate-400 dark:text-slate-500 truncate leading-relaxed">
                        {u.email}
                      </p>
                    </div>
                  </div>

                  {/* Profile info / details */}
                  <div className="flex items-center justify-between border-t border-slate-100/50 pt-3 dark:border-slate-800/30 text-xs mt-1">
                    <div className="flex items-center gap-1 font-semibold text-slate-450 dark:text-slate-500">
                      {isAdmin ? <Shield size={13} className="text-primary-500" /> : <User size={13} />}
                      <span className="capitalize">{u.role}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className={`text-[9px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                        u.isActive 
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:border-emerald-900/40 dark:text-emerald-400' 
                          : 'border-rose-200 bg-rose-50 text-rose-700 dark:bg-rose-950/20 dark:border-rose-900/40 dark:text-rose-450'
                      }`}>
                        {u.isActive ? 'Active' : 'Deactivated'}
                      </span>
                    </div>
                  </div>

                  {/* Activation & Deletion controls */}
                  <div className="flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800/40 mt-auto">
                    <span className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider select-none">
                      {isSelf ? 'Self Account' : 'Account Settings'}
                    </span>
                    
                    {!isSelf && (
                      <div className="flex items-center gap-2">
                        {/* Toggle active state */}
                        <button
                          onClick={() => handleToggleActive(u._id, u.isActive)}
                          className={`text-xs font-semibold px-2.5 py-1.5 rounded-lg border transition-all select-none ${
                            u.isActive
                              ? 'border-amber-200 text-amber-600 bg-amber-50 hover:bg-amber-100 dark:border-amber-900/40 dark:text-amber-400 dark:bg-amber-955/10 dark:hover:bg-amber-955/20'
                              : 'border-emerald-200 text-emerald-600 bg-emerald-50 hover:bg-emerald-100 dark:border-emerald-900/40 dark:text-emerald-400 dark:bg-emerald-955/10 dark:hover:bg-emerald-955/20'
                          }`}
                        >
                          {u.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                        
                        {/* Delete teammate button */}
                        <button
                          onClick={() => handleRemoveMember(u._id)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-900 transition-all"
                          title="Remove Teammate Permanently"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Add Member Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm px-4">
          <div className="relative w-full max-w-md glass-card p-6 border border-slate-200 dark:border-slate-800 shadow-2xl animate-fade-in">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3 mb-4 select-none">
              <h3 className="font-extrabold text-slate-800 dark:text-slate-200 text-xs uppercase tracking-widest flex items-center gap-1.5">
                <UserPlus size={16} className="text-primary-500" />
                <span>Onboard New Teammate</span>
              </h3>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleAddMemberSubmit} className="space-y-4">
              {modalError && (
                <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs font-semibold text-rose-600 dark:bg-rose-950/20 dark:border-rose-900/40 dark:text-rose-450">
                  {modalError}
                </div>
              )}

              {/* Name */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                  Full Name
                </label>
                    <InputWithIcon
                      icon={User}
                      type="text"
                      placeholder="Enter name"
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      className="neon-input neon-input-icon py-2.5 text-xs font-semibold"
                    />
              </div>

              {/* Email */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                  Email Address
                </label>
                <div className="relative flex items-center">
                  <span className="absolute left-4 text-slate-400 flex items-center h-full pointer-events-none">
                    <Mail size={16} />
                  </span>
                  <input
                    type="email"
                    placeholder="name@example.com"
                    className="w-full pl-11 neon-input neon-input-icon py-2.5 text-xs font-semibold"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                  />
                </div>
              </div>

              {/* Password */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                  Password
                </label>
                <div className="relative flex items-center">
                  <span className="absolute left-4 text-slate-400 flex items-center h-full pointer-events-none">
                    <Lock size={16} />
                  </span>
                  <input
                    type="password"
                    placeholder="••••••••"
                    className="w-full pl-11 neon-input neon-input-icon py-2.5 text-xs font-semibold"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                  />
                </div>
              </div>

              {/* Role select */}
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-black text-slate-450 dark:text-slate-400 uppercase tracking-widest">
                  Role
                </label>
                <select
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value)}
                  className="w-full neon-input py-2.5 text-xs font-bold cursor-pointer bg-white dark:bg-slate-950"
                >
                  <option value="user">User / Standard Member</option>
                  <option value="admin">Admin / System Administrator</option>
                </select>
              </div>

              {/* Submit */}
              <button
                type="submit"
                className="w-full btn-gradient py-2.5 text-xs uppercase tracking-wider font-extrabold flex items-center justify-center gap-2 mt-4 select-none"
              >
                <UserPlus size={14} />
                <span>Onboard Teammate</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default MembersView;
