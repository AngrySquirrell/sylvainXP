import { useState } from 'react';
import styles from './TrayPanels.module.scss';

const WEEKDAYS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

/** Construit les 6 semaines affichées (lundi en premier, comme en France). */
function buildMonthGrid(year: number, month: number): Date[] {
  const first = new Date(year, month, 1);
  const offset = (first.getDay() + 6) % 7;
  const start = new Date(year, month, 1 - offset);
  return Array.from(
    { length: 42 },
    (_, i) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + i),
  );
}

interface TrayCalendarProps {
  now: Date;
}

/** Fenêtre « Date et heure » ouverte depuis l'horloge de la barre des tâches. */
export function TrayCalendar({ now }: TrayCalendarProps) {
  const [view, setView] = useState(() => ({ year: now.getFullYear(), month: now.getMonth() }));
  const days = buildMonthGrid(view.year, view.month);
  const monthLabel = capitalize(
    new Date(view.year, view.month, 1).toLocaleDateString('fr-FR', {
      month: 'long',
      year: 'numeric',
    }),
  );

  const shiftMonth = (delta: number) => {
    setView((prev) => {
      const d = new Date(prev.year, prev.month + delta, 1);
      return { year: d.getFullYear(), month: d.getMonth() };
    });
  };

  return (
    <div
      className={`${styles.panel} ${styles.calendarPanel}`}
      onClick={(e) => e.stopPropagation()}
      role="dialog"
      aria-label="Calendrier"
    >
      <div className={styles.panelTitle}>Date et heure</div>
      <div className={styles.calendarBody}>
        <div className={styles.calendarHeader}>
          <button
            type="button"
            className="xp-classic-btn"
            onClick={() => shiftMonth(-1)}
            aria-label="Mois précédent"
          >
            ◀
          </button>
          <span className={styles.monthLabel}>{monthLabel}</span>
          <button
            type="button"
            className="xp-classic-btn"
            onClick={() => shiftMonth(1)}
            aria-label="Mois suivant"
          >
            ▶
          </button>
        </div>

        <div className={styles.calendarGrid} role="grid">
          {WEEKDAYS.map((day, i) => (
            <span key={`wd-${i}`} className={styles.weekday}>
              {day}
            </span>
          ))}
          {days.map((day) => {
            const outside = day.getMonth() !== view.month;
            const today = isSameDay(day, now);
            return (
              <span
                key={day.toISOString()}
                role="gridcell"
                aria-current={today ? 'date' : undefined}
                className={`${styles.dayCell} ${outside ? styles.dayOutside : ''} ${
                  today ? styles.dayToday : ''
                }`}
              >
                {day.getDate()}
              </span>
            );
          })}
        </div>

        <div className={styles.calendarFooter}>
          <span className={styles.bigTime}>
            {now.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </span>
          <span>
            {capitalize(
              now.toLocaleDateString('fr-FR', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              }),
            )}
          </span>
          <button
            type="button"
            className={styles.linkBtn}
            onClick={() => setView({ year: now.getFullYear(), month: now.getMonth() })}
          >
            Aujourd&apos;hui
          </button>
        </div>
      </div>
    </div>
  );
}
