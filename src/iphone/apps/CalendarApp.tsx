import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight, Plus, Check } from 'lucide-react';
import { useOSStore } from '../store/useOSStore';
import { IOS_SPRING, IOS_SPRING_SNAP } from '../utils/motion';
import { sound } from '../utils/audioHaptics';

type CalendarName = 'Availability' | 'Career' | 'Certification' | 'Academic' | 'Personal';

interface CalEvent {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  time: string;
  calendar: CalendarName;
}

const CALENDARS: Record<CalendarName, { color: string }> = {
  Availability: { color: '#30d158' },
  Career: { color: '#0a84ff' },
  Certification: { color: '#ff453a' },
  Academic: { color: '#bf5af2' },
  Personal: { color: '#ff9f0a' }
};

const pad = (value: number) => String(value).padStart(2, '0');
const keyOf = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
const parseISO = (key: string) => {
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year, month - 1, day);
};

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];
const WEEKDAY_NAMES = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
const WEEKDAY_SHORT = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

/** Portfolio milestones land on the calendar; weekday availability fills the current month. */
const buildSeedEvents = (): CalEvent[] => {
  const seed: CalEvent[] = [
    { id: 'm1', date: '2026-08-17', title: 'Oracle Agentic AI Foundations Associate', time: '10:00', calendar: 'Certification' },
    { id: 'm2', date: '2026-08-14', title: 'Deloitte Data Analytics simulation', time: '12:30', calendar: 'Certification' },
    { id: 'm3', date: '2026-08-12', title: 'GenAI Data Analytics simulation (Tata)', time: '09:00', calendar: 'Certification' },
    { id: 'm5', date: '2026-09-01', title: 'Adobe AI Essentials for Marketers', time: '12:00', calendar: 'Certification' },
    { id: 'm6', date: '2026-08-10', title: 'Data Analyst internship · InternPe', time: '09:30', calendar: 'Career' },
    { id: 'm9', date: '2024-08-01', title: 'B.Tech CSE (AI & ML) · CUTM', time: '09:00', calendar: 'Academic' }
  ];

  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, month, day);
    if (date.getDay() === 2 || date.getDay() === 4) {
      seed.push({
        id: `avail-${day}`,
        date: keyOf(date),
        title: 'Open to 2027 interviews',
        time: '10:00 – 17:00 IST',
        calendar: 'Availability'
      });
    }
  }
  seed.push({
    id: 'today-1',
    date: keyOf(today),
    title: 'iOS 18 portfolio build review',
    time: '18:00',
    calendar: 'Personal'
  });
  return seed;
};

const monthCells = (year: number, month: number) => {
  const first = new Date(year, month, 1);
  const offset = first.getDay();
  const cells: Date[] = [];
  for (let index = 0; index < 42; index++) {
    cells.push(new Date(year, month, index - offset + 1));
  }
  return cells;
};

export const CalendarApp: React.FC = () => {
  const { theme, showToast } = useOSStore();
  const isDark = theme === 'dark';
  const today = useMemo(() => new Date(), []);
  const [viewDate, setViewDate] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));
  const [selected, setSelected] = useState<string>(() => keyOf(today));
  const [events, setEvents] = useState<CalEvent[]>(buildSeedEvents);
  const [hidden, setHidden] = useState<CalendarName[]>([]);
  const [sheet, setSheet] = useState<'none' | 'calendars' | 'new'>('none');
  const [draftTitle, setDraftTitle] = useState('');
  const [draftTime, setDraftTime] = useState('12:00');
  const [draftCalendar, setDraftCalendar] = useState<CalendarName>('Career');

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const cells = useMemo(() => monthCells(year, month), [year, month]);
  const visibleEvents = events.filter((event) => !hidden.includes(event.calendar));

  const eventsFor = (dateKey: string) => visibleEvents.filter((event) => event.date === dateKey);
  const selectedEvents = eventsFor(selected);

  const shiftMonth = (delta: number) => {
    sound.tap();
    const next = new Date(year, month + delta, 1);
    setViewDate(next);
    const current = parseISO(selected);
    const lastDay = new Date(next.getFullYear(), next.getMonth() + 1, 0).getDate();
    setSelected(keyOf(new Date(next.getFullYear(), next.getMonth(), Math.min(current.getDate(), lastDay))));
  };

  const goToday = () => {
    sound.tap();
    setViewDate(new Date(today.getFullYear(), today.getMonth(), 1));
    setSelected(keyOf(today));
  };

  React.useEffect(() => {
    const onEdgeBack = (event: Event) => {
      if (sheet === 'none') return;
      event.preventDefault();
      setSheet('none');
    };
    window.addEventListener('ios:edge-back', onEdgeBack);
    return () => window.removeEventListener('ios:edge-back', onEdgeBack);
  }, [sheet]);

  const saveEvent = () => {
    const title = draftTitle.trim();
    if (!title) return;
    sound.tap();
    setEvents((prev) => [
      ...prev,
      { id: `ev-${Date.now()}`, date: selected, title, time: draftTime, calendar: draftCalendar }
    ]);
    setDraftTitle('');
    setSheet('none');
    showToast({ id: `cal-${Date.now()}`, title: 'Event Added', subtitle: title, duration: 2200 });
  };

  const selectedDate = parseISO(selected);
  const selectedLabel = `${WEEKDAY_NAMES[selectedDate.getDay()]}, ${MONTHS[selectedDate.getMonth()]} ${selectedDate.getDate()}`.toUpperCase();
  const selectedNiceLabel = `${WEEKDAY_SHORT[selectedDate.getDay()]}, ${MONTHS[selectedDate.getMonth()]} ${selectedDate.getDate()}`;

  const surface = isDark ? 'bg-black text-white' : 'bg-white text-black';
  const muted = isDark ? 'text-white/45' : 'text-black/45';

  return (
    <div className={`flex-1 min-h-0 w-full flex flex-col overflow-hidden ${surface}`} data-testid="calendar-app">
      {/* Month header */}
      <div className="shrink-0 px-4 pt-1 pb-1 flex items-end justify-between">
        <div className="flex items-center gap-1">
          <h1 className="text-[26px] leading-none font-bold tracking-tight" data-testid="calendar-month">
            {MONTHS[month]}
          </h1>
          <span className={`text-[17px] leading-none font-medium ${isDark ? 'text-white/40' : 'text-black/40'}`}>{year}</span>
        </div>
        <div className="flex items-center gap-1 pb-0.5">
          <button
            type="button"
            onClick={() => shiftMonth(-1)}
            aria-label="Previous month"
            data-testid="calendar-prev"
            className={`w-7 h-7 rounded-full flex items-center justify-center ${isDark ? 'text-white/60 active:bg-white/10' : 'text-black/50 active:bg-black/5'}`}
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => shiftMonth(1)}
            aria-label="Next month"
            data-testid="calendar-next"
            className={`w-7 h-7 rounded-full flex items-center justify-center ${isDark ? 'text-white/60 active:bg-white/10' : 'text-black/50 active:bg-black/5'}`}
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Weekday header */}
      <div className="shrink-0 grid grid-cols-7 px-2 pt-1">
        {WEEKDAYS.map((label, index) => (
          <div key={`${label}-${index}`} className={`text-center text-[10px] font-semibold uppercase tracking-wide ${muted}`}>
            {label}
          </div>
        ))}
      </div>

      {/* Month grid — drag sideways to change month */}
      <motion.div
        key={`${year}-${month}`}
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.12}
        onDragEnd={(_event, info) => {
          if (info.offset.x < -46) shiftMonth(1);
          else if (info.offset.x > 46) shiftMonth(-1);
        }}
        initial={{ opacity: 0.6 }}
        animate={{ opacity: 1 }}
        transition={IOS_SPRING}
        className="shrink-0 px-2 pt-0.5"
        style={{ touchAction: 'pan-y' }}
      >
        <div className="grid grid-cols-7">
          {cells.map((date) => {
            const dateKey = keyOf(date);
            const inMonth = date.getMonth() === month;
            const isToday = dateKey === keyOf(today);
            const isSelected = dateKey === selected;
            const dayEvents = eventsFor(dateKey).slice(0, 3);
            return (
              <button
                key={dateKey}
                type="button"
                data-testid={`calendar-day-${dateKey}`}
                onClick={() => {
                  sound.tap();
                  setSelected(dateKey);
                }}
                className="relative h-[46px] flex flex-col items-center justify-start pt-1"
              >
                <span
                  className={`w-[30px] h-[30px] rounded-full flex items-center justify-center text-[16px] leading-none tabular-nums transition-colors ${
                    isSelected
                      ? isDark
                        ? 'bg-white text-black font-semibold'
                        : 'bg-black text-white font-semibold'
                      : isToday
                        ? 'text-[#ff453a] font-semibold'
                        : inMonth
                          ? isDark ? 'text-white' : 'text-black'
                          : isDark ? 'text-white/25' : 'text-black/25'
                  }`}
                >
                  {date.getDate()}
                </span>
                <span className="flex items-center gap-[2px] h-[4px] mt-[1px]">
                  {dayEvents.map((event) => (
                    <span
                      key={event.id}
                      className="w-[4px] h-[4px] rounded-full"
                      style={{ background: CALENDARS[event.calendar].color }}
                    />
                  ))}
                </span>
              </button>
            );
          })}
        </div>
      </motion.div>

      {/* Selected day */}
      <div className={`shrink-0 mt-1 px-4 py-2 border-t ${isDark ? 'border-white/10' : 'border-black/10'}`}>
        <div className={`text-[11px] font-semibold tracking-wide ${muted}`} data-testid="calendar-selected-day">
          {selectedLabel}
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar px-3 pb-2" data-testid="calendar-events">
        {selectedEvents.length === 0 ? (
          <div className={`h-full flex items-center justify-center text-[15px] ${muted}`}>No Events</div>
        ) : (
          <div className="space-y-1.5 pt-0.5">
            {selectedEvents.map((event) => (
              <div key={event.id} className="flex items-stretch gap-2.5 min-h-[46px]">
                <div className="w-[3px] rounded-full shrink-0" style={{ background: CALENDARS[event.calendar].color }} />
                <div className="flex-1 min-w-0 pt-0.5">
                  <div className="text-[14px] font-semibold leading-tight truncate">{event.title}</div>
                  <div className={`text-[11px] mt-0.5 ${muted}`}>{event.time}</div>
                </div>
                <span className={`self-start mt-1 text-[10px] ${muted}`}>{event.calendar}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* iOS toolbar */}
      <div className={`shrink-0 h-[44px] px-4 flex items-center justify-between border-t ${isDark ? 'border-white/10' : 'border-black/10'}`}>
        <button type="button" onClick={goToday} data-testid="calendar-today" className="text-[15px] font-medium text-[#0a84ff] active:opacity-60">
          Today
        </button>
        <button
          type="button"
          onClick={() => {
            sound.tap();
            setSheet('calendars');
          }}
          data-testid="calendar-calendars"
          className="text-[15px] font-medium text-[#0a84ff] active:opacity-60"
        >
          Calendars
        </button>
        <button
          type="button"
          onClick={() => {
            sound.tap();
            setSheet('new');
          }}
          aria-label="Add event"
          data-testid="calendar-add"
          className="w-8 h-8 rounded-full flex items-center justify-center text-[#0a84ff] active:opacity-60"
        >
          <Plus className="w-5 h-5" />
        </button>
      </div>

      {/* Calendars sheet */}
      <AnimatePresence>
        {sheet === 'calendars' && (
          <motion.div
            className="absolute inset-0 z-40 flex items-end"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSheet('none')}
          >
            <div className="absolute inset-0 bg-black/45" />
            <motion.div
              initial={{ y: 260 }}
              animate={{ y: 0 }}
              exit={{ y: 260 }}
              transition={IOS_SPRING_SNAP}
              onClick={(event) => event.stopPropagation()}
              data-testid="calendar-calendars-sheet"
              className={`relative w-full rounded-t-[20px] pb-6 px-4 pt-3 ${isDark ? 'bg-[#1c1c1e] text-white' : 'bg-white text-black'}`}
            >
              <div className="w-9 h-[5px] rounded-full bg-current opacity-20 mx-auto mb-3" />
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-[17px] font-semibold">Calendars</h2>
                <button type="button" onClick={() => setSheet('none')} className="text-[15px] text-[#0a84ff]">
                  Done
                </button>
              </div>
              {(Object.keys(CALENDARS) as CalendarName[]).map((name) => {
                const on = !hidden.includes(name);
                return (
                  <button
                    key={name}
                    type="button"
                    onClick={() => {
                      sound.tap();
                      setHidden((prev) => (prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name]));
                    }}
                    className={`w-full flex items-center gap-3 py-2.5 border-b last:border-b-0 ${isDark ? 'border-white/10' : 'border-black/10'}`}
                  >
                    <span className="w-3 h-3 rounded-full" style={{ background: CALENDARS[name].color, opacity: on ? 1 : 0.3 }} />
                    <span className={`flex-1 text-left text-[15px] ${on ? '' : 'opacity-40'}`}>{name}</span>
                    {on && <Check className="w-4 h-4 text-[#0a84ff]" />}
                  </button>
                );
              })}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* New event sheet */}
      <AnimatePresence>
        {sheet === 'new' && (
          <motion.div
            className="absolute inset-0 z-40 flex items-end"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSheet('none')}
          >
            <div className="absolute inset-0 bg-black/45" />
            <motion.div
              initial={{ y: 320 }}
              animate={{ y: 0 }}
              exit={{ y: 320 }}
              transition={IOS_SPRING_SNAP}
              onClick={(event) => event.stopPropagation()}
              data-testid="calendar-new-sheet"
              className={`relative w-full rounded-t-[20px] px-4 pt-3 pb-6 ${isDark ? 'bg-[#1c1c1e] text-white' : 'bg-white text-black'}`}
            >
              <div className="w-9 h-[5px] rounded-full bg-current opacity-20 mx-auto mb-3" />
              <div className="flex items-center justify-between mb-3">
                <button type="button" onClick={() => setSheet('none')} className="text-[15px] text-[#0a84ff]">
                  Cancel
                </button>
                <h2 className="text-[16px] font-semibold">New Event</h2>
                <button
                  type="button"
                  onClick={saveEvent}
                  disabled={!draftTitle.trim()}
                  data-testid="calendar-save"
                  className="text-[15px] font-semibold text-[#0a84ff] disabled:opacity-35"
                >
                  Add
                </button>
              </div>
              <input
                autoFocus
                value={draftTitle}
                onChange={(event) => setDraftTitle(event.target.value)}
                placeholder="Title"
                data-testid="calendar-title-input"
                style={{ outline: 'none' }}
                className={`w-full bg-transparent text-[20px] font-medium outline-none pb-2 border-b ${isDark ? 'border-white/15 placeholder:text-white/30' : 'border-black/15 placeholder:text-black/30'}`}
              />
              <div className={`mt-2 text-[13px] ${isDark ? 'text-white/55' : 'text-black/55'}`}>
                {selectedNiceLabel}
              </div>
              <div className="mt-3 flex items-center gap-2">
                <label className={`text-[13px] ${isDark ? 'text-white/55' : 'text-black/55'}`}>Starts</label>
                <input
                  type="time"
                  value={draftTime}
                  onChange={(event) => setDraftTime(event.target.value)}
                  className={`px-2 py-1.5 rounded-lg text-[14px] ${isDark ? 'bg-white/10 text-white' : 'bg-black/5 text-black'}`}
                />
              </div>
              <div className="mt-3 flex items-center gap-2 flex-wrap">
                {(Object.keys(CALENDARS) as CalendarName[]).map((name) => (
                  <button
                    key={name}
                    type="button"
                    onClick={() => setDraftCalendar(name)}
                    className={`px-3 py-1.5 rounded-full text-[12px] font-medium border ${
                      draftCalendar === name ? 'text-white border-transparent' : isDark ? 'border-white/20 text-white/70' : 'border-black/15 text-black/60'
                    }`}
                    style={draftCalendar === name ? { background: CALENDARS[name].color } : undefined}
                  >
                    {name}
                  </button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default CalendarApp;
