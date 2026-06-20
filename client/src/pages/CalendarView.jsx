import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, PlusCircle, AlertCircle } from 'lucide-react';
import TaskModal from '../components/TaskModal';

const CalendarView = () => {
  const [tasks, setTasks] = useState([]);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Fetch all tasks to place on calendar
  const fetchTasks = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await api.get('/tasks');
      setTasks(data);
    } catch (err) {
      console.error(err);
      setError('Could not fetch tasks for calendar');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const handleModalSubmit = async (taskData) => {
    try {
      await api.post('/tasks', taskData);
      setIsModalOpen(false);
      fetchTasks();
    } catch (err) {
      console.error(err);
      setError('Could not create task');
    }
  };

  // Calendar Helpers
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  // Days in current month
  const getDaysInMonth = (y, m) => new Date(y, m + 1, 0).getDate();
  // First day of week for current month
  const getFirstDayOfMonth = (y, m) => new Date(y, m, 1).getDay();

  const daysInMonth = getDaysInMonth(year, month);
  const firstDayIndex = getFirstDayOfMonth(year, month);

  const prevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  // Check if a day has tasks
  const getTasksForDay = (day) => {
    return tasks.filter((task) => {
      if (!task.dueDate) return false;
      const tDate = new Date(task.dueDate);
      return (
        tDate.getDate() === day &&
        tDate.getMonth() === month &&
        tDate.getFullYear() === year
      );
    });
  };

  const handleDayClick = (day) => {
    const clickedDate = new Date(year, month, day);
    setSelectedDate(clickedDate);
    setIsModalOpen(true);
  };

  const getPriorityColor = (pri) => {
    switch (pri) {
      case 'high': return 'bg-rose-500';
      case 'medium': return 'bg-blue-500';
      case 'low':
      default:
        return 'bg-slate-400 dark:bg-slate-600';
    }
  };

  // Construct Calendar Grid cells
  const renderCells = () => {
    const cells = [];
    const totalCells = Math.ceil((daysInMonth + firstDayIndex) / 7) * 7;

    for (let i = 0; i < totalCells; i++) {
      const dayIndex = i - firstDayIndex + 1;
      const isValidDay = dayIndex > 0 && dayIndex <= daysInMonth;

      if (isValidDay) {
        const dayTasks = getTasksForDay(dayIndex);
        cells.push(
          <div
            key={i}
            onClick={() => handleDayClick(dayIndex)}
            className="min-h-[100px] border border-slate-100 dark:border-slate-800/60 p-2 flex flex-col gap-1 cursor-pointer bg-white/40 hover:bg-primary-500/5 transition-all dark:bg-slate-900/10 dark:hover:bg-primary-500/10 group"
          >
            <div className="flex justify-between items-center text-xs font-bold text-slate-500 dark:text-slate-400">
              <span>{dayIndex}</span>
              <PlusCircle size={12} className="opacity-0 group-hover:opacity-100 text-primary-500 transition-opacity" />
            </div>
            
            {/* Day Tasks List */}
            <div className="flex flex-col gap-1 overflow-y-auto max-h-[70px]">
              {dayTasks.map((t) => (
                <div 
                  key={t._id}
                  className={`text-[9px] font-bold text-white px-1.5 py-0.5 rounded truncate flex items-center gap-1 ${
                    t.status === 'completed' ? 'bg-emerald-500/70 line-through opacity-70' : getPriorityColor(t.priority)
                  }`}
                  title={t.title}
                >
                  <span className="h-1 w-1 rounded-full bg-white shrink-0"></span>
                  <span className="truncate">{t.title}</span>
                </div>
              ))}
            </div>
          </div>
        );
      } else {
        // Empty cells for alignment
        cells.push(
          <div key={i} className="min-h-[100px] border border-slate-100 dark:border-slate-800/60 bg-slate-50/50 dark:bg-slate-950/20"></div>
        );
      }
    }
    return cells;
  };

  const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className="flex flex-col gap-6 p-6 min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300 md:p-8">
      
      {/* Header Banner */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800 dark:text-white md:text-3xl tracking-tight">
            Task Calendar Workspace
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            View task schedules, due dates, and schedule new deadlines interactively.
          </p>
        </div>
      </div>

      {error && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 p-4 text-sm text-rose-600 dark:bg-rose-950/20 dark:border-rose-900/40 dark:text-rose-400 flex items-center gap-2">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* Interactive Calendar Frame */}
      {loading ? (
        <div className="flex h-64 items-center justify-center">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-300 border-t-primary-600 dark:border-slate-800 dark:border-t-primary-500"></div>
        </div>
      ) : (
        <div className="glass-card border border-slate-200 dark:border-slate-800/60 overflow-hidden shadow-2xl p-6 flex flex-col gap-6">
          {/* Header Controls */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CalendarIcon className="text-primary-600 dark:text-primary-400" size={24} />
              <h2 className="text-xl font-bold text-slate-800 dark:text-white">
                {monthNames[month]} {year}
              </h2>
            </div>

            <div className="flex items-center gap-2 rounded-xl bg-slate-100 p-1 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/40">
              <button
                onClick={prevMonth}
                className="p-1.5 rounded-lg hover:bg-white text-slate-500 dark:hover:bg-slate-800 dark:text-slate-400 transition-all"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                onClick={nextMonth}
                className="p-1.5 rounded-lg hover:bg-white text-slate-500 dark:hover:bg-slate-800 dark:text-slate-400 transition-all"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>

          {/* Grid Layout */}
          <div className="flex flex-col">
            {/* Days Of Week Headers */}
            <div className="grid grid-cols-7 text-center font-bold text-xs uppercase text-slate-400 dark:text-slate-500 tracking-wider pb-3 border-b border-slate-100 dark:border-slate-800/40">
              {daysOfWeek.map((day) => (
                <div key={day} className="py-2">{day}</div>
              ))}
            </div>

            {/* Days Cells Grid */}
            <div className="grid grid-cols-7 border-l border-t border-slate-100 dark:border-slate-800/60 mt-1 select-none">
              {renderCells()}
            </div>
          </div>
        </div>
      )}

      {/* Event Insertion Modal */}
      <TaskModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleModalSubmit}
        task={selectedDate ? { dueDate: selectedDate.toISOString(), title: '', description: '', status: 'pending', priority: 'medium', tag: 'None' } : null}
      />
    </div>
  );
};

export default CalendarView;
