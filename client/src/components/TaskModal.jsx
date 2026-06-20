import React, { useState, useEffect } from 'react';
import { X, Plus, Trash2, CheckCircle2, Circle, Users } from 'lucide-react';
import api from '../services/api';

const TaskModal = ({ isOpen, onClose, onSubmit, task = null }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('pending');
  const [priority, setPriority] = useState('medium');
  const [dueDate, setDueDate] = useState('');
  const [tag, setTag] = useState('None');
  const [team, setTeam] = useState([]);
  const [subTasks, setSubTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [newSubTask, setNewSubTask] = useState('');
  const [formError, setFormError] = useState('');

  // Fetch all users list on mount/open
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const usersList = await api.get('/auth/users');
        // Filter out inactive users just to be safe
        setUsers(usersList.filter(u => u.isActive));
      } catch (err) {
        console.error('Failed to load users list:', err.message);
      }
    };
    if (isOpen) {
      fetchUsers();
    }
  }, [isOpen]);

  useEffect(() => {
    if (task) {
      setTitle(task.title || '');
      setDescription(task.description || '');
      setStatus(task.status || 'pending');
      setPriority(task.priority || 'medium');
      setTag(task.tag || 'None');
      setTeam(task.team ? task.team.map((member) => (typeof member === 'object' ? member._id : member)) : []);
      setSubTasks(task.subTasks || []);
      // Format due date for date input
      if (task.dueDate) {
        setDueDate(new Date(task.dueDate).toISOString().split('T')[0]);
      } else {
        setDueDate('');
      }
    } else {
      // Reset form
      setTitle('');
      setDescription('');
      setStatus('pending');
      setPriority('medium');
      setDueDate('');
      setTag('None');
      setTeam([]);
      setSubTasks([]);
    }
    setFormError('');
    setNewSubTask('');
  }, [task, isOpen]);

  if (!isOpen) return null;

  const handleToggleMember = (userId) => {
    if (team.includes(userId)) {
      setTeam(team.filter((id) => id !== userId));
    } else {
      setTeam([...team, userId]);
    }
  };

  const handleAddSubTask = () => {
    if (!newSubTask.trim()) return;
    setSubTasks([...subTasks, { title: newSubTask.trim(), isCompleted: false }]);
    setNewSubTask('');
  };

  const handleRemoveSubTask = (idx) => {
    setSubTasks(subTasks.filter((_, i) => i !== idx));
  };

  const handleToggleSubTask = (idx) => {
    setSubTasks(
      subTasks.map((st, i) => (i === idx ? { ...st, isCompleted: !st.isCompleted } : st))
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setFormError('Task title is required');
      return;
    }
    onSubmit({
      title,
      description,
      status,
      priority,
      dueDate: dueDate || null,
      tag,
      team,
      subTasks,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity duration-300"
        onClick={onClose}
      ></div>

      {/* Modal Content */}
      <div className="relative w-full max-w-2xl overflow-hidden glass-card p-6 shadow-2xl animate-slide-up my-8 max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800/40 shrink-0">
          <h3 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
            <span>{task ? 'Edit Task Details' : 'Create New Task'}</span>
          </h3>
          <button 
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="space-y-5 mt-4 overflow-y-auto pr-1 flex-1">
          {formError && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs font-semibold text-rose-600 dark:bg-rose-950/20 dark:border-rose-900/40 dark:text-rose-400">
              {formError}
            </div>
          )}

          {/* Title */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Task Title <span className="text-rose-500">*</span>
            </label>
            <input 
              type="text" 
              placeholder="e.g. Implement user schemas"
              className="neon-input text-sm"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          {/* Description */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Description
            </label>
            <textarea 
              rows={2}
              placeholder="Enter task details or requirements..."
              className="neon-input text-sm resize-none"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          {/* Grid: Status & Priority & Due Date & Tag */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="neon-input text-sm cursor-pointer"
              >
                <option value="pending">Pending</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Priority
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="neon-input text-sm cursor-pointer"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Due Date
              </label>
              <input 
                type="date" 
                className="neon-input text-sm cursor-pointer"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Category Tag
              </label>
              <select
                value={tag}
                onChange={(e) => setTag(e.target.value)}
                className="neon-input text-sm cursor-pointer"
              >
                <option value="None">None</option>
                <option value="Feature">Feature</option>
                <option value="Bug">Bug</option>
                <option value="Design">Design</option>
                <option value="Marketing">Marketing</option>
                <option value="Research">Research</option>
              </select>
            </div>
          </div>

          {/* Assign Team Members (Checklist chips) */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1">
              <Users size={12} />
              <span>Assign Team Members</span>
            </label>
            <div className="border border-slate-200/60 dark:border-slate-800/40 rounded-xl p-3 bg-slate-50/40 dark:bg-slate-900/40 max-h-32 overflow-y-auto">
              {users.length === 0 ? (
                <p className="text-xs text-slate-400 dark:text-slate-500 italic">No workspace users found</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {users.map((u) => {
                    const isChecked = team.includes(u._id);
                    return (
                      <label 
                        key={u._id}
                        className={`flex items-center gap-2 p-2 rounded-lg cursor-pointer border text-xs font-semibold transition-all select-none ${
                          isChecked 
                            ? 'bg-primary-50/40 border-primary-200 text-primary-700 dark:bg-primary-950/10 dark:border-primary-900/30 dark:text-primary-400' 
                            : 'bg-white border-slate-100 text-slate-600 hover:bg-slate-50 dark:bg-slate-900 dark:border-slate-800/40 dark:text-slate-450 dark:hover:bg-slate-800/30'
                        }`}
                      >
                        <input 
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => handleToggleMember(u._id)}
                          className="rounded text-primary-600 border-slate-300 dark:border-slate-800 dark:bg-slate-950 focus:ring-primary-500"
                        />
                        <span className="truncate">{u.name} <span className="opacity-60 text-[10px] font-normal">({u.email})</span></span>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Subtask checklist manager */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Subtasks Checklist
            </label>
            
            {/* List of existing subtasks */}
            {subTasks.length > 0 && (
              <div className="space-y-1.5 max-h-36 overflow-y-auto border border-slate-100/50 dark:border-slate-800/30 rounded-xl p-2 bg-slate-50/20 dark:bg-slate-900/10">
                {subTasks.map((st, idx) => (
                  <div 
                    key={idx} 
                    className="flex items-center justify-between gap-2 p-2 rounded-lg bg-white/40 dark:bg-slate-900/20 border border-slate-100/80 dark:border-slate-800/30 text-xs text-slate-700 dark:text-slate-300"
                  >
                    <button
                      type="button"
                      onClick={() => handleToggleSubTask(idx)}
                      className="flex items-center gap-2 hover:text-primary-600 dark:hover:text-primary-400 font-semibold transition-colors text-left"
                    >
                      {st.isCompleted ? (
                        <CheckCircle2 size={15} className="text-emerald-500 shrink-0" />
                      ) : (
                        <Circle size={15} className="text-slate-400 dark:text-slate-600 shrink-0" />
                      )}
                      <span className={st.isCompleted ? 'line-through text-slate-450 dark:text-slate-500' : ''}>
                        {st.title}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemoveSubTask(idx)}
                      className="text-slate-400 hover:text-rose-500 dark:hover:text-rose-400 p-0.5 rounded transition-colors shrink-0"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Input field to add dynamic checklist */}
            <div className="flex gap-2">
              <input 
                type="text" 
                placeholder="Add subtask title..."
                className="neon-input text-xs flex-1"
                value={newSubTask}
                onChange={(e) => setNewSubTask(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddSubTask();
                  }
                }}
              />
              <button
                type="button"
                onClick={handleAddSubTask}
                className="btn-gradient flex items-center justify-center p-2.5 rounded-xl shrink-0"
              >
                <Plus size={16} />
              </button>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4 dark:border-slate-800/40 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 font-semibold px-4 py-2.5 text-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-slate-200 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-gradient px-5 py-2.5 text-sm"
            >
              {task ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TaskModal;

