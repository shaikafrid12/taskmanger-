import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { socket } from '../services/socket';
import { Users, Mail, UserPlus, CheckCircle, Clock, Shield, PlusCircle, AlertCircle, MessageSquare, Send, CheckSquare, X, UserCheck } from 'lucide-react';
import api from '../services/api';

const TeamView = () => {
  const { user } = useAuth();
  
  // Real database states
  const [usersList, setUsersList] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Invite inputs
  const [inviteName, setInviteName] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('Developer');
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Selected member drawer
  const [selectedMember, setSelectedMember] = useState(null);

  // Chat Board states
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState([
    { id: '1', sender: 'System Operator', role: 'Support', text: 'Welcome to your Workspace Live Chat Feed! Team logs and updates sync instantly in real-time.', time: '10:00 AM' }
  ]);

  const messagesEndRef = useRef(null);

  // Fetch real team and tasks data
  const fetchData = async () => {
    try {
      setLoading(true);
      setErrorMsg('');
      const usersData = await api.get('/auth/users');
      const tasksData = await api.get('/tasks');
      setUsersList(usersData);
      setTasks(tasksData);
    } catch (err) {
      console.error('Fetch team details failed:', err);
      setErrorMsg('Failed to sync workspace details with server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Pending Invites log database saved in localStorage
  const [pendingInvites, setPendingInvites] = useState(() => {
    const saved = localStorage.getItem('taskflow_invites');
    return saved ? JSON.parse(saved) : [
      { name: 'Sarah Connor', email: 'sarah@example.com', role: 'Developer', date: 'May 27, 2026' }
    ];
  });

  useEffect(() => {
    localStorage.setItem('taskflow_invites', JSON.stringify(pendingInvites));
  }, [pendingInvites]);

  // Real-time socket message listeners
  useEffect(() => {
    if (!socket) return;

    if (!socket.connected) {
      socket.connect();
    }

    const handleIncomingMessage = (newMsg) => {
      setMessages((prevMsgs) => {
        if (prevMsgs.some((m) => m.id === newMsg.id)) return prevMsgs;
        return [...prevMsgs, newMsg];
      });
    };

    socket.on('team_message_received', handleIncomingMessage);

    return () => {
      socket.off('team_message_received', handleIncomingMessage);
    };
  }, []);

  // Auto-scroll chat to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Invite handler
  const handleInviteSubmit = (e) => {
    e.preventDefault();
    setSuccessMsg('');
    setErrorMsg('');

    if (!inviteEmail.trim()) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(inviteEmail)) {
      setErrorMsg('Please supply a properly formatted email.');
      return;
    }

    // Check if user is already registered in DB
    const alreadyRegistered = usersList.some(u => u.email.toLowerCase() === inviteEmail.trim().toLowerCase());
    if (alreadyRegistered) {
      setErrorMsg('Teammate is already a registered and active workspace member!');
      return;
    }

    // Check if already invited
    const alreadyInvited = pendingInvites.some(inv => inv.email.toLowerCase() === inviteEmail.trim().toLowerCase());
    if (alreadyInvited) {
      setErrorMsg('Teammate has already been invited. See invitations log.');
      return;
    }

    const displayName = inviteName.trim() || inviteEmail.split('@')[0];
    const dateStr = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    
    setPendingInvites(prev => [...prev, { name: displayName, email: inviteEmail.trim(), role: inviteRole, date: dateStr }]);
    setSuccessMsg(`Workspace invitation successfully transmitted to ${inviteEmail}!`);
    setInviteEmail('');
    setInviteName('');
  };

  // Programmatic Accept Invite Simulator
  const handleAcceptInvite = async (invite) => {
    try {
      setErrorMsg('');
      setSuccessMsg('');

      // Programmatic user registration inside MERN
      await api.post('/auth/register', {
        name: invite.name,
        email: invite.email,
        password: 'password123',
        role: 'user'
      });

      setSuccessMsg(`Teammate "${invite.name}" accepted and joined! Test credentials: ${invite.email} / password123`);
      
      // Remove invite from pending
      setPendingInvites(prev => prev.filter(inv => inv.email !== invite.email));

      // Refresh database entries
      await fetchData();
    } catch (err) {
      console.error(err);
      setErrorMsg(err.message || 'Failed to simulate invitation acceptance.');
    }
  };

  // Chat message submit
  const handleChatSubmit = (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const timeStr = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    
    const messagePayload = {
      id: Date.now() + Math.random().toString(),
      sender: user?.name || 'You',
      role: user?.role === 'admin' ? 'Admin' : 'Developer',
      text: chatInput.trim(),
      time: timeStr
    };

    socket.emit('send_team_message', messagePayload);
    setChatInput('');
  };

  const getStatusLight = (status) => {
    switch (status) {
      case 'online':
        return 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]';
      case 'away':
        return 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.5)]';
      case 'offline':
      default:
        return 'bg-slate-400 dark:bg-slate-600';
    }
  };

  const getPriorityBadge = (pri) => {
    switch (pri) {
      case 'high':
        return 'badge-priority-high';
      case 'medium':
        return 'badge-priority-medium';
      case 'low':
      default:
        return 'badge-priority-low';
    }
  };

  // Dynamically compute workloads from DB users list and tasks
  const computedMembers = usersList.map((u) => {
    // Filter tasks where user is assigned or is the creator
    const userTasks = tasks.filter(t => 
      t.team?.some(member => (typeof member === 'object' ? member._id : member) === u._id) || 
      t.user === u._id || 
      t.user?._id === u._id
    );

    const completedTasksCount = userTasks.filter(t => t.status === 'completed').length;
    const tasksCount = userTasks.length;
    const completedRate = tasksCount > 0 ? Math.round((completedTasksCount / tasksCount) * 100) : 0;

    // Map tasks list details
    const mappedTasks = userTasks.map(t => ({
      title: t.title,
      priority: t.priority,
      status: t.status,
      due: t.dueDate ? new Date(t.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'No due date'
    }));

    return {
      id: u._id,
      name: u._id === user?._id ? `${u.name} (You)` : u.name,
      email: u.email,
      role: u.role === 'admin' ? 'Admin' : 'Developer',
      status: u._id === user?._id ? 'online' : 'away',
      tasksCount,
      completedRate,
      tasks: mappedTasks,
      isActive: u.isActive
    };
  }).filter(m => m.isActive);

  // Sync clicked selectedMember drawer details with recalculated details if tasks change
  const currentSelectedDetails = selectedMember ? computedMembers.find(m => m.id === selectedMember.id) : null;

  return (
    <div className="flex flex-col gap-6 p-6 min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300 md:p-8">
      
      {/* Header Banner */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800 dark:text-white md:text-3xl tracking-tight">
            Team Collaboration Space
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Coordinate workloads, broadcast dynamic chat updates, and simulate registered teammate entries.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        
        {/* Left Column Section (Active Members & Invites) */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          
          {/* Active Members Grid */}
          <div className="glass-card border border-slate-200 dark:border-slate-800/60 p-6 flex flex-col gap-5 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800/40 pb-4">
              <div className="flex items-center gap-2">
                <Users className="text-primary-600 dark:text-primary-400" size={22} />
                <h2 className="text-lg font-bold text-slate-800 dark:text-white">Workspace Team</h2>
              </div>
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-primary-100 text-primary-600 dark:bg-primary-500/10 dark:text-primary-400 border border-primary-200/50">
                {computedMembers.length} Active
              </span>
            </div>

            <p className="text-xs text-slate-400 dark:text-slate-500 -mt-2">
              💡 Click on any active collaborator to inspect their dynamic database task workload details.
            </p>

            {loading ? (
              <div className="flex h-32 items-center justify-center">
                <div className="h-6 w-6 border-2 border-slate-200 border-t-primary-500 rounded-full animate-spin"></div>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {computedMembers.map((member) => (
                  <div 
                    key={member.id}
                    onClick={() => setSelectedMember(member)}
                    className={`glass-card p-4 border relative group hover:scale-[1.01] hover:border-primary-500/35 cursor-pointer transition-all duration-200 ${
                      selectedMember?.id === member.id 
                        ? 'border-primary-500 ring-2 ring-primary-500/20' 
                        : 'border-slate-150 dark:border-slate-800/60'
                    }`}
                  >
                    <div className="flex gap-3.5 items-start">
                      <div className="relative">
                        <div className="h-11 w-11 rounded-full bg-gradient-to-tr from-primary-600 to-indigo-600 text-white font-bold text-base flex items-center justify-center shadow-md">
                          {member.name.charAt(0).toUpperCase()}
                        </div>
                        <span className={`absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white dark:border-slate-900 ${getStatusLight(member.status)}`}></span>
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 justify-between">
                          <h3 className="font-bold text-sm text-slate-800 dark:text-white truncate">
                            {member.name}
                          </h3>
                          <span className="text-[9px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 flex items-center gap-1">
                            <Shield size={9} />
                            {member.role}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 dark:text-slate-500 truncate mt-0.5">
                          {member.email}
                        </p>
                      </div>
                    </div>

                    {/* Task completion slider */}
                    <div className="flex flex-col gap-1.5 mt-4 border-t border-slate-100 pt-3 dark:border-slate-800/30">
                      <div className="flex justify-between items-center text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide">
                        <span>Database Workload</span>
                        <span>{member.tasksCount} Tasks ({member.completedRate}%)</span>
                      </div>
                      <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-gradient-to-r from-primary-500 to-indigo-500 rounded-full"
                          style={{ width: `${member.completedRate}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Pending Invitations list */}
          <div className="glass-card border border-slate-200 dark:border-slate-800/60 p-6 flex flex-col gap-4 shadow-xl">
            <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800/40 pb-3">
              <Mail className="text-slate-500 dark:text-slate-400" size={20} />
              <h3 className="text-base font-bold text-slate-800 dark:text-white">Workspace Invitations Log</h3>
            </div>
            
            {pendingInvites.length > 0 ? (
              <div className="flex flex-col gap-2.5">
                {pendingInvites.map((invite, index) => (
                  <div 
                    key={index}
                    className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between p-3.5 rounded-xl bg-slate-100/50 dark:bg-slate-900/30 border border-slate-200/50 dark:border-slate-800/30 text-xs animate-fade-in"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="h-2.5 w-2.5 rounded-full bg-indigo-500 animate-pulse"></div>
                      <div className="flex flex-col">
                        <span className="font-bold text-slate-700 dark:text-slate-300">{invite.name} <span className="font-normal opacity-60">({invite.email})</span></span>
                        <span className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold uppercase tracking-wider mt-0.5">Role: {invite.role}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 justify-between sm:justify-end shrink-0">
                      <span className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">Sent: {invite.date}</span>
                      <button
                        onClick={() => handleAcceptInvite(invite)}
                        className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded bg-emerald-500/10 border border-emerald-300/40 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500 hover:text-white transition-all shadow-sm"
                        title="Accept Invitation Programmatically"
                      >
                        <UserCheck size={11} />
                        <span>Accept invite</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400 dark:text-slate-500">No pending invites sent.</p>
            )}
          </div>
        </div>

        {/* Right Column Section (Real-Time Chat & Invite Form & Drawer Overlay) */}
        <div className="flex flex-col gap-6 relative">
          
          {/* Teammate Tasks Workload Drawer */}
          {currentSelectedDetails && (
            <div className="glass-card border-primary-500 border p-6 flex flex-col gap-4 shadow-2xl relative bg-white/95 dark:bg-slate-950/95 animate-slide-up z-10">
              <button 
                onClick={() => setSelectedMember(null)}
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
              >
                <X size={18} />
              </button>
              
              <div className="border-b border-slate-100 dark:border-slate-800/50 pb-3 pr-6">
                <h3 className="font-extrabold text-sm text-primary-600 dark:text-primary-400 uppercase tracking-wider">
                  Assigned Workload
                </h3>
                <h2 className="text-base font-bold text-slate-800 dark:text-white mt-1">
                  {currentSelectedDetails.name} Tasks
                </h2>
              </div>

              {/* Tasks List inside Drawer */}
              <div className="flex flex-col gap-3 max-h-[250px] overflow-y-auto pr-1">
                {currentSelectedDetails.tasks && currentSelectedDetails.tasks.length > 0 ? (
                  currentSelectedDetails.tasks.map((t, idx) => (
                    <div 
                      key={idx}
                      className="p-3 rounded-xl bg-slate-100/50 dark:bg-slate-900/30 border border-slate-200/50 dark:border-slate-800/40 text-xs flex flex-col gap-2"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <span className={`font-bold leading-normal truncate ${t.status === 'completed' ? 'line-through text-slate-450 opacity-70' : 'text-slate-700 dark:text-slate-300'}`}>
                          {t.title}
                        </span>
                        <span className={`text-[8px] font-extrabold px-1.5 py-0.5 rounded border uppercase shrink-0 ${getPriorityBadge(t.priority)}`}>
                          {t.priority}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[10px] font-bold text-slate-400 dark:text-slate-500 border-t border-slate-200/20 pt-2">
                        <span>Due {t.due}</span>
                        <span className={t.status === 'completed' ? 'text-emerald-500' : 'text-amber-500'}>
                          {t.status === 'completed' ? 'Completed' : 'Active'}
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-400 dark:text-slate-500 italic">No assigned workload tasks in database.</p>
                )}
              </div>
            </div>
          )}

          {/* Real-Time Project Chat Feed Panel */}
          <div className="glass-card border border-slate-200 dark:border-slate-800/60 p-5 flex flex-col h-[350px] shadow-xl">
            <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800/40 pb-3 shrink-0">
              <MessageSquare className="text-primary-600 dark:text-primary-400" size={20} />
              <h2 className="text-base font-bold text-slate-800 dark:text-white">Workspace Live Chat</h2>
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-ping ml-auto"></span>
            </div>

            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto py-3 space-y-3.5 pr-1 my-1">
              {messages.map((msg, idx) => {
                const isMe = msg.sender === (user?.name || 'You');
                return (
                  <div key={msg.id || idx} className={`flex flex-col max-w-[85%] ${isMe ? 'ml-auto items-end' : 'mr-auto'}`}>
                    <div className="flex items-center gap-1.5 text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide mb-1 px-1">
                      <span>{msg.sender}</span>
                      <span className="text-[8px] font-extrabold px-1 py-0.2 rounded bg-slate-200 dark:bg-slate-800">{msg.role}</span>
                    </div>

                    <div className={`p-3 rounded-2xl text-xs leading-relaxed ${
                       isMe 
                         ? 'bg-gradient-to-tr from-primary-600 to-indigo-600 text-white rounded-tr-none shadow-md shadow-primary-500/10' 
                         : 'bg-slate-100 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/60 rounded-tl-none text-slate-700 dark:text-slate-350'
                     }`}>
                      {msg.text}
                    </div>
                    <span className="text-[8px] font-semibold text-slate-400 px-1 mt-0.5">{msg.time}</span>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Message input */}
            <form onSubmit={handleChatSubmit} className="flex gap-2 shrink-0 border-t border-slate-100 pt-3 dark:border-slate-800/40">
              <input
                type="text"
                placeholder="Type dynamic comment..."
                className="flex-1 neon-input text-xs px-3.5 py-2"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
              />
              <button
                type="submit"
                className="btn-gradient p-2 text-white shrink-0"
                aria-label="Send message"
              >
                <Send size={14} />
              </button>
            </form>
          </div>

          {/* Invitation Form Card */}
          <div className="glass-card border border-slate-200 dark:border-slate-800/60 p-5 flex flex-col gap-4 shadow-xl">
            <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800/40 pb-3">
              <UserPlus className="text-primary-600 dark:text-primary-400" size={20} />
              <h2 className="text-base font-bold text-slate-800 dark:text-white">Invite Member</h2>
            </div>
            
            <form onSubmit={handleInviteSubmit} className="space-y-4">
              {successMsg && (
                <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-[10px] font-semibold text-emerald-700 dark:bg-emerald-950/20 dark:border-emerald-900/40 dark:text-emerald-400 animate-fade-in flex items-center gap-2">
                  <CheckCircle size={13} className="shrink-0" />
                  <span>{successMsg}</span>
                </div>
              )}

              {errorMsg && (
                <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-[10px] font-semibold text-rose-700 dark:bg-rose-950/20 dark:border-rose-900/40 dark:text-rose-450 animate-fade-in flex items-center gap-2">
                  <AlertCircle size={13} className="shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Teammate Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Kyle Reese"
                  className="w-full neon-input text-xs py-2"
                  value={inviteName}
                  onChange={(e) => setInviteName(e.target.value)}
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Email Address
                </label>
                <div className="relative flex items-center">
                  <span className="absolute left-3.5 text-slate-400">
                    <Mail size={14} />
                  </span>
                  <input
                    type="email"
                    placeholder="sarah@example.com"
                    className="w-full pl-10 neon-input text-xs py-2"
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-extrabold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Select Role
                </label>
                <select
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value)}
                  className="neon-input text-xs py-2 cursor-pointer"
                >
                  <option value="Developer">Developer</option>
                  <option value="Designer">Designer</option>
                  <option value="Product Manager">Product Manager</option>
                  <option value="Contributor">Contributor</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full btn-gradient flex items-center justify-center gap-1.5 text-xs py-2"
              >
                <PlusCircle size={14} />
                <span>Invite teammate</span>
              </button>
            </form>
          </div>

        </div>

      </div>
    </div>
  );
};

export default TeamView;
