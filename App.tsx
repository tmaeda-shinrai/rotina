
import React, { useState, useEffect, useMemo } from 'react';
import { Calendar as CalendarIcon, LayoutDashboard, ChevronLeft, ChevronRight, Loader2, Database, ShieldCheck } from 'lucide-react';
import { Activity, Schedule, ViewMode, KanbanTask } from './types';
import { DEFAULT_ACTIVITIES } from './constants';
import WeeklyCalendar from './components/Calendar';
import Dashboard from './components/Dashboard';
import Sidebar from './components/Sidebar';
import KanbanBoard from './components/KanbanBoard';
import { db } from './db';

const App: React.FC = () => {
  const [activities, setActivities] = useState<Activity[]>(DEFAULT_ACTIVITIES);
  const [schedule, setSchedule] = useState<Schedule>({});
  const [kanbanTasks, setKanbanTasks] = useState<KanbanTask[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>(ViewMode.CALENDAR);
  const [currentDate, setCurrentDate] = useState(new Date());

  useEffect(() => {
    const initData = async () => {
      try {
        const [savedActivities, savedSchedule, savedKanban] = await Promise.all([
          db.loadActivities(),
          db.loadSchedule(),
          db.loadKanbanTasks()
        ]);
        if (savedActivities) setActivities(savedActivities);
        if (savedSchedule) setSchedule(savedSchedule);
        if (savedKanban) setKanbanTasks(savedKanban);
      } catch (err) {
        console.error("Failed to load from DB", err);
      } finally {
        setTimeout(() => setIsLoading(false), 800);
      }
    };
    initData();
  }, []);

  // Auto-save com Debounce para Activities
  useEffect(() => {
    if (isLoading) return;
    const saveTimer = setTimeout(async () => {
      setIsSaving(true);
      try {
        await db.saveActivities(activities);
      } catch (err) {
        console.error("Erro ao salvar atividades na nuvem", err);
      } finally {
        setTimeout(() => setIsSaving(false), 300);
      }
    }, 1500); // 1.5s debounce

    return () => clearTimeout(saveTimer);
  }, [activities, isLoading]);

  // Auto-save com Debounce para Schedule
  useEffect(() => {
    if (isLoading) return;
    const saveTimer = setTimeout(async () => {
      setIsSaving(true);
      try {
        await db.saveSchedule(schedule);
      } catch (err) {
        console.error("Erro ao salvar schedule na nuvem", err);
      } finally {
        setTimeout(() => setIsSaving(false), 300);
      }
    }, 1500); // 1.5s debounce

    return () => clearTimeout(saveTimer);
  }, [schedule, isLoading]);

  // Auto-save com Debounce para Kanban
  useEffect(() => {
    if (isLoading) return;
    const saveTimer = setTimeout(async () => {
      setIsSaving(true);
      try {
        await db.saveKanbanTasks(kanbanTasks);
      } catch (err) {
        console.error("Erro ao salvar Kanban na nuvem", err);
      } finally {
        setTimeout(() => setIsSaving(false), 300);
      }
    }, 1500); // 1.5s debounce

    return () => clearTimeout(saveTimer);
  }, [kanbanTasks, isLoading]);


  const weekDays = useMemo(() => {
    const startOfWeek = new Date(currentDate);
    const day = startOfWeek.getDay();
    const diff = startOfWeek.getDate() - day + (day === 0 ? -6 : 1);
    startOfWeek.setDate(diff);
    return Array.from({ length: 5 }, (_, i) => {
      const d = new Date(startOfWeek);
      d.setDate(startOfWeek.getDate() + i);
      return d;
    });
  }, [currentDate]);

  const handleUpdateSchedule = (dateKey: string, activityId: string) => {
    setSchedule(prev => ({ ...prev, [dateKey]: activityId }));
  };

  const handleAddActivity = (name: string, color: string) => {
    const newActivity: Activity = { id: Date.now().toString(), name, color };
    setActivities(prev => [...prev, newActivity]);
  };

  const handleDeleteActivity = (id: string) => {
    setActivities(prev => prev.filter(a => a.id !== id));
    setSchedule(prev => {
      const newSchedule = { ...prev };
      Object.keys(newSchedule).forEach(key => { if (newSchedule[key] === id) delete newSchedule[key]; });
      return newSchedule;
    });
  };

  const handleCreateKanbanTask = (title: string, status: KanbanTask['status']) => {
    const newTask: KanbanTask = { id: Date.now().toString(), title, status };
    setKanbanTasks(prev => [...prev, newTask]);
  };

  const handleUpdateKanbanTaskStatus = (id: string, newStatus: KanbanTask['status']) => {
    setKanbanTasks(prev => prev.map(t => t.id === id ? { ...t, status: newStatus } : t));
  };

  const handleDeleteKanbanTask = (id: string) => {
    setKanbanTasks(prev => prev.filter(t => t.id !== id));
  };

  const changeWeek = (offset: number) => {
    const next = new Date(currentDate);
    next.setDate(currentDate.getDate() + (offset * 7));
    setCurrentDate(next);
  };

  const dateRangeLabel = useMemo(() => {
    const first = weekDays[0];
    const last = weekDays[4];
    const options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' };
    return `${first.toLocaleDateString('pt-BR', options)} - ${last.toLocaleDateString('pt-BR', options)}`;
  }, [weekDays]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-white">
        <Loader2 className="animate-spin text-blue-600 mb-4" size={48} strokeWidth={1.5} />
        <h2 className="text-xl font-bold text-slate-900 tracking-tight">WorkFlow Master</h2>
        <p className="text-slate-500 text-sm mt-2 animate-pulse">Sincronizando com a Nuvem...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-slate-50 text-slate-900">
      <Sidebar
        activities={activities}
        onAddActivity={handleAddActivity}
        onDeleteActivity={handleDeleteActivity}
        viewMode={viewMode}
        onViewChange={setViewMode}
      />

      <main className="flex-1 p-4 md:p-8 overflow-y-auto">
        <header className="mb-8 flex flex-col xl:flex-row xl:items-center justify-between gap-6">
          <div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight mb-1">Minha Rotina</h1>
            <div className="flex items-center gap-3">
              <p className="text-slate-500 text-sm font-medium">Conectado ao Google Planilhas</p>
              <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border transition-colors duration-300 ${isSaving ? 'bg-amber-50 text-amber-600 border-amber-100' : 'bg-emerald-50 text-emerald-600 border-emerald-200'}`}>
                {isSaving ? <Loader2 size={10} className="animate-spin" /> : <ShieldCheck size={12} />}
                {isSaving ? 'Sincronizando...' : 'Salvo na Nuvem'}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            {viewMode === ViewMode.CALENDAR && (
              <div className="flex items-center gap-3">
                <div className="flex items-center bg-white rounded-2xl shadow-sm border border-slate-200 p-1">
                  <button onClick={() => changeWeek(-1)} className="p-2 hover:bg-slate-50 text-slate-500 hover:text-slate-900 rounded-xl transition-all">
                    <ChevronLeft size={20} />
                  </button>
                  <div className="px-4 font-bold text-xs text-slate-700 min-w-[150px] text-center uppercase tracking-widest">{dateRangeLabel}</div>
                  <button onClick={() => changeWeek(1)} className="p-2 hover:bg-slate-50 text-slate-500 hover:text-slate-900 rounded-xl transition-all">
                    <ChevronRight size={20} />
                  </button>
                </div>
                <button onClick={() => setCurrentDate(new Date())} className="px-5 py-3 bg-white border border-slate-200 rounded-2xl text-xs font-bold text-slate-600 hover:text-slate-900 shadow-sm transition-all uppercase tracking-widest">HOJE</button>
              </div>
            )}
            <div className="flex bg-white rounded-2xl shadow-sm p-1.5 border border-slate-200">
              <button onClick={() => setViewMode(ViewMode.CALENDAR)} className={`flex items-center gap-2 px-6 py-2.5 rounded-xl transition-all ${viewMode === ViewMode.CALENDAR ? 'bg-slate-900 text-white shadow-xl' : 'text-slate-400 hover:text-slate-600'}`}>
                <CalendarIcon size={18} /><span className="font-bold text-sm">Calendário</span>
              </button>
              <button onClick={() => setViewMode(ViewMode.DASHBOARD)} className={`flex items-center gap-2 px-6 py-2.5 rounded-xl transition-all ${viewMode === ViewMode.DASHBOARD ? 'bg-slate-900 text-white shadow-xl' : 'text-slate-400 hover:text-slate-600'}`}>
                <LayoutDashboard size={18} /><span className="font-bold text-sm">Estatísticas</span>
              </button>
            </div>
          </div>
        </header>

        <div className="bg-white rounded-[32px] shadow-2xl shadow-slate-200/50 border border-slate-100 min-h-[600px] overflow-hidden relative">
          {viewMode === ViewMode.CALENDAR && (
            <WeeklyCalendar weekDays={weekDays} schedule={schedule} activities={activities} onUpdateSlot={handleUpdateSchedule} />
          )}
          {viewMode === ViewMode.DASHBOARD && (
            <Dashboard schedule={schedule} activities={activities} />
          )}
          {viewMode === ViewMode.KANBAN && (
            <KanbanBoard 
              tasks={kanbanTasks} 
              onAddTask={handleCreateKanbanTask} 
              onUpdateTaskStatus={handleUpdateKanbanTaskStatus} 
              onDeleteTask={handleDeleteKanbanTask} 
            />
          )}
        </div>
      </main>
    </div>
  );
};

export default App;
