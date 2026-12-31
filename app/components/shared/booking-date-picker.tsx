"use client";

import { useId, useRef, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import styles from "./booking-date-picker.module.css";

function dateKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

function monthStart(value: string) {
  const date = new Date(`${value}T12:00:00Z`);
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1, 12));
}

function shiftMonth(date: Date, amount: number) {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + amount, 1, 12));
}

export function BookingDatePicker({ value, min, onChange, label = "Data", disabled = false }: { value: string; min: string; onChange: (value: string) => void; label?: string; disabled?: boolean }) {
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [month, setMonth] = useState(() => monthStart(value || min));
  const monthName = new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric", timeZone: "UTC" }).format(month);
  const longDate = new Intl.DateTimeFormat("pt-BR", { dateStyle: "full", timeZone: "UTC" });
  const display = value ? value.split("-").reverse().join("/") : "Escolha uma data";
  const days = new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + 1, 0)).getUTCDate();
  const offset = month.getUTCDay();

  function close() {
    setExpanded(false);
    trigger.current?.focus();
  }

  return (
    <div className={styles.picker} onBlur={(event) => {
      if (!event.currentTarget.contains(event.relatedTarget)) setExpanded(false);
    }} onKeyDown={(event) => {
      if (event.key === "Escape" && expanded) {
        event.preventDefault();
        event.stopPropagation();
        close();
      }
    }}>
      <span id={`${id}-label`} className={styles.pickerLabel}>{label}</span>
      <button ref={trigger} type="button" disabled={disabled} className={styles.pickerTrigger}
        aria-labelledby={`${id}-label ${id}-value`} aria-expanded={expanded} aria-controls={`${id}-calendar`}
        onClick={() => {
          if (expanded) close();
          else { setMonth(monthStart(value || min)); setExpanded(true); }
        }}>
        <span id={`${id}-value`}>{display}</span><CalendarDays size={17} aria-hidden="true" />
      </button>
      <div id={`${id}-calendar`} className={styles.calendar} hidden={!expanded}>
        <div className={styles.calendarHeader}>
          <button type="button" aria-label="Mês anterior" disabled={disabled || dateKey(month) <= dateKey(monthStart(min))} onClick={() => setMonth(shiftMonth(month, -1))}><ChevronLeft size={18} /></button>
          <strong aria-live="polite">{monthName.charAt(0).toUpperCase() + monthName.slice(1)}</strong>
          <button type="button" aria-label="Próximo mês" disabled={disabled} onClick={() => setMonth(shiftMonth(month, 1))}><ChevronRight size={18} /></button>
        </div>
        <div className={styles.calendarGrid}>
          {["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"].map((day) => <span key={day}>{day}</span>)}
          {Array.from({ length: offset }, (_, index) => <span key={`empty-${index}`} aria-hidden="true" />)}
          {Array.from({ length: days }, (_, index) => {
            const day = new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth(), index + 1, 12));
            const key = dateKey(day);
            return <button type="button" key={key} disabled={disabled || key < min} aria-label={longDate.format(day)} aria-pressed={key === value}
              onClick={() => { onChange(key); close(); }}>{index + 1}</button>;
          })}
        </div>
      </div>
    </div>
  );
}

