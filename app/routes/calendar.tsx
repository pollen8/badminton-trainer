import type { Route } from "./+types/calendar";
import { calendarQueries } from "~/db/queries";
import { useState } from "react";

export function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const yearParam = url.searchParams.get("year");
  const monthParam = url.searchParams.get("month");
  
  const today = new Date();
  const year = yearParam ? parseInt(yearParam) : today.getFullYear();
  const month = monthParam ? parseInt(monthParam) : today.getMonth() + 1;
  
  const calendarData = calendarQueries.getMonthData(year, month);
  
  return { calendarData, currentYear: year, currentMonth: month };
}

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Calendar - Exercise Tracker" },
    { name: "description", content: "View your workout schedule in calendar format" },
  ];
}

export default function Calendar({ loaderData }: Route.ComponentProps) {
  const { calendarData, currentYear, currentMonth } = loaderData;
  const [view, setView] = useState<'calendar' | 'list'>('calendar');

  // Group data by date
  const dataByDate: Record<string, any[]> = {};
  calendarData.forEach((item: any) => {
    const date = item.date;
    if (!dataByDate[date]) {
      dataByDate[date] = [];
    }
    dataByDate[date].push(item);
  });

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month, 0).getDate();
  };

  const getFirstDayOfMonth = (year: number, month: number) => {
    return new Date(year, month - 1, 1).getDay(); // 0 = Sunday
  };

  const formatDate = (year: number, month: number, day: number) => {
    return `${year}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
  };

  const isToday = (year: number, month: number, day: number) => {
    const today = new Date();
    return year === today.getFullYear() && 
           month === today.getMonth() + 1 && 
           day === today.getDate();
  };

  const getNavigationUrl = (year: number, month: number) => {
    return `/calendar?year=${year}&month=${month}`;
  };

  const getPrevMonth = () => {
    if (currentMonth === 1) {
      return { year: currentYear - 1, month: 12 };
    }
    return { year: currentYear, month: currentMonth - 1 };
  };

  const getNextMonth = () => {
    if (currentMonth === 12) {
      return { year: currentYear + 1, month: 1 };
    }
    return { year: currentYear, month: currentMonth + 1 };
  };

  const daysInMonth = getDaysInMonth(currentYear, currentMonth);
  const firstDayOfWeek = getFirstDayOfMonth(currentYear, currentMonth);
  const totalCells = Math.ceil((daysInMonth + firstDayOfWeek) / 7) * 7;

  const renderCalendarGrid = () => {
    const cells = [];
    
    // Empty cells for days before month starts
    for (let i = 0; i < firstDayOfWeek; i++) {
      cells.push(
        <div key={`empty-${i}`} className="min-h-[80px] bg-white/5 border border-white/10"></div>
      );
    }
    
    // Days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = formatDate(currentYear, currentMonth, day);
      const dayData = dataByDate[dateStr] || [];
      const today = isToday(currentYear, currentMonth, day);
      
      cells.push(
        <div 
          key={day}
          className={`min-h-[80px] border border-white/10 p-1 ${today ? 'bg-gradient-to-br from-indigo-500/20 to-slate-500/20 border-indigo-400/50' : 'bg-white/5'}`}
        >
          <div className={`text-sm font-medium mb-1 ${today ? 'text-indigo-200' : 'text-gray-300'}`}>
            {day}
          </div>
          <div className="space-y-1">
            {dayData.map((item: any) => (
              <div
                key={`${item.type}-${item.id}`}
                className={`text-xs px-2 py-1 rounded text-white cursor-pointer hover:opacity-80 transition-opacity ${
                  item.type === 'workout' 
                    ? 'bg-purple-500' 
                    : item.completed_at 
                    ? 'bg-green-500' 
                    : 'bg-blue-500'
                }`}
                onClick={() => {
                  if (item.type === 'session' && !item.completed_at) {
                    window.location.href = `/workout-sessions/${item.id}/workout`;
                  } else if (item.type === 'workout') {
                    window.location.href = `/workouts/${item.id}/edit`;
                  } else {
                    window.location.href = `/workout-sessions/${item.id}/edit`;
                  }
                }}
                title={item.type === 'session' && !item.completed_at ? 'Click to start workout' : 'Click to edit'}
              >
                {item.type === 'session' && !item.completed_at && '▶ '}{item.name}
              </div>
            ))}
          </div>
        </div>
      );
    }
    
    // Fill remaining cells
    while (cells.length < totalCells) {
      cells.push(
        <div key={`fill-${cells.length}`} className="min-h-[80px] bg-white/5 border border-white/10"></div>
      );
    }
    
    return cells;
  };

  const renderListView = () => {
    const sortedData = [...calendarData].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    
    return (
      <div className="space-y-4">
        {sortedData.map((item: any) => (
          <div key={`${item.type}-${item.id}`} className="glass-card-light rounded-lg shadow-xl p-4">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-semibold bg-gradient-to-r from-indigo-200 to-slate-200 bg-clip-text text-transparent">{item.name}</h3>
                  {item.type === 'workout' && (
                    <span className="inline-block px-2 py-1 bg-gradient-to-r from-purple-500/20 to-purple-600/20 text-purple-200 text-xs font-medium rounded-full border border-purple-400/30">
                      Workout Plan
                    </span>
                  )}
                  {item.type === 'session' && (
                    <span className={`inline-block px-2 py-1 text-xs font-medium rounded-full border ${
                      item.completed_at ? 'bg-gradient-to-r from-green-500/20 to-green-600/20 text-green-200 border-green-400/30' : 'bg-gradient-to-r from-indigo-500/20 to-indigo-600/20 text-indigo-200 border-indigo-400/30'
                    }`}>
                      {item.completed_at ? 'Completed' : 'Scheduled'}
                    </span>
                  )}
                </div>
                <div className="text-sm text-gray-300">
                  <div className="flex justify-between">
                    <span>Date:</span>
                    <span className="font-medium text-gray-200">{new Date(item.date).toLocaleDateString()}</span>
                  </div>
                  {item.workout_name && (
                    <div className="flex justify-between">
                      <span>Workout:</span>
                      <span className="font-medium text-gray-200">{item.workout_name}</span>
                    </div>
                  )}
                  {item.description && (
                    <div className="mt-2">
                      <span className="font-medium">Description:</span>
                      <p className="text-gray-300 mt-1">{item.description}</p>
                    </div>
                  )}
                  {item.type === 'session' && !item.completed_at && (
                    <div className="mt-3">
                      <a
                        href={`/workout-sessions/${item.id}/workout`}
                        className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-green-600 to-green-700 text-white text-sm font-medium rounded-lg hover:from-green-500 hover:to-green-600 transition-all shadow-lg hover:shadow-xl"
                      >
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h1m4 0h1M9 16h1m4 0h1m.92-1.08l-1.84-1.84M6.343 6.343l-1.414-1.414M18.071 6.343l1.414-1.414M6.343 17.657l-1.414 1.414M18.071 17.657l1.414 1.414" />
                        </svg>
                        Start Workout
                      </a>
                    </div>
                  )}
                </div>
              </div>
              <div className="ml-3 flex gap-2">
                {item.type === 'session' && !item.completed_at && (
                  <a
                    href={`/workout-sessions/${item.id}/workout`}
                    className="p-2 hover:bg-green-500/20 rounded-lg transition-colors text-green-400 hover:text-green-300"
                    aria-label="Start workout session"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h1m4 0h1M9 16h1m4 0h1m.92-1.08l-1.84-1.84M6.343 6.343l-1.414-1.414M18.071 6.343l1.414-1.414M6.343 17.657l-1.414 1.414M18.071 17.657l1.414 1.414" />
                    </svg>
                  </a>
                )}
                <a
                  href={item.type === 'workout' ? `/workouts/${item.id}/edit` : `/workout-sessions/${item.id}/edit`}
                  className="p-2 hover:bg-white/10 rounded-lg transition-colors text-gray-400 hover:text-gray-300"
                  aria-label={`Edit ${item.type}`}
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                </a>
              </div>
            </div>
          </div>
        ))}
        {sortedData.length === 0 && (
          <div className="text-center py-12">
            <div className="text-gray-400 mb-2">
              <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3a2 2 0 012-2h2a2 2 0 012 2v4m-6 8a5 5 0 1010 0v-8a5 5 0 00-10 0v8z" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-100 mb-1">No events this month</h3>
            <p className="text-gray-300">Create some workouts and sessions to see them here.</p>
          </div>
        )}
      </div>
    );
  };

  const prevMonth = getPrevMonth();
  const nextMonth = getNextMonth();

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="glass-card-light border-b border-white/20">
        <div className="px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-200 to-slate-200 bg-clip-text text-transparent">Calendar</h1>
            <div className="flex items-center gap-2">
              {/* View Toggle */}
              <div className="flex bg-white/10 rounded-lg p-1 border border-white/20">
                <button
                  onClick={() => setView('calendar')}
                  className={`px-3 py-1 text-sm font-medium rounded transition-colors ${
                    view === 'calendar' ? 'bg-gradient-to-r from-indigo-500/30 to-slate-500/30 text-indigo-200 shadow-lg' : 'text-gray-300 hover:text-white'
                  }`}
                >
                  Calendar
                </button>
                <button
                  onClick={() => setView('list')}
                  className={`px-3 py-1 text-sm font-medium rounded transition-colors ${
                    view === 'list' ? 'bg-gradient-to-r from-indigo-500/30 to-slate-500/30 text-indigo-200 shadow-lg' : 'text-gray-300 hover:text-white'
                  }`}
                >
                  List
                </button>
              </div>
            </div>
          </div>

          {/* Month Navigation */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <a
                href={getNavigationUrl(prevMonth.year, prevMonth.month)}
                className="p-2 hover:bg-white/10 rounded-lg transition-colors text-gray-300 hover:text-white"
                aria-label="Previous month"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </a>
              <h2 className="text-xl font-semibold bg-gradient-to-r from-indigo-200 to-slate-200 bg-clip-text text-transparent">
                {monthNames[currentMonth - 1]} {currentYear}
              </h2>
              <a
                href={getNavigationUrl(nextMonth.year, nextMonth.month)}
                className="p-2 hover:bg-white/10 rounded-lg transition-colors text-gray-300 hover:text-white"
                aria-label="Next month"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </a>
            </div>
            <a
              href="/calendar"
              className="text-sm text-indigo-400 hover:text-indigo-300 font-medium"
            >
              Today
            </a>
          </div>
        </div>
      </header>

      {/* Calendar Legend (only show in calendar view) */}
      {view === 'calendar' && (
        <div className="glass-card border-b border-white/10">
          <div className="px-4 py-3">
            <div className="flex flex-wrap gap-4 text-xs">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-purple-500 rounded"></div>
                <span className="text-gray-300">Workout Plans</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-blue-500 rounded"></div>
                <span className="text-gray-300">Scheduled Sessions</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-green-500 rounded"></div>
                <span className="text-gray-300">Completed Sessions</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="px-4 py-4">
        {view === 'calendar' ? (
          <div className="glass-card-light rounded-lg shadow-xl overflow-hidden">
            {/* Day Headers */}
            <div className="grid grid-cols-7 bg-white/5 border-b border-white/20">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                <div key={day} className="p-2 text-center text-sm font-medium text-gray-200 border-r border-white/10 last:border-r-0">
                  {day}
                </div>
              ))}
            </div>
            
            {/* Calendar Grid */}
            <div className="grid grid-cols-7">
              {renderCalendarGrid()}
            </div>
          </div>
        ) : (
          renderListView()
        )}
      </main>
    </div>
  );
}