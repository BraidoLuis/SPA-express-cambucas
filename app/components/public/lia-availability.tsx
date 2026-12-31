"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { CalendarDays, Check, ChevronDown, ChevronLeft, ChevronRight, Search } from "lucide-react";
import styles from "./lia-chat.module.css";
import type { ServiceCardTarget } from "../../lib/service-card-target";

type Offer = { serviceId: string; service: string; professionalId: string; professional: string };
type Catalog = { today: string; offers: Offer[] };
const unavailable = "Não consegui consultar a agenda agora. Tente novamente ou abra o agendamento.";

function normalize(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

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

function LiaDatePicker({ value, min, onChange }: { value: string; min: string; onChange: (value: string) => void }) {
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
    <div className={styles.picker} onKeyDown={(event) => {
      if (event.key === "Escape" && expanded) {
        event.preventDefault();
        event.stopPropagation();
        close();
      }
    }}>
      <span id={`${id}-label`} className={styles.pickerLabel}>Data</span>
      <button ref={trigger} type="button" className={styles.pickerTrigger}
        aria-labelledby={`${id}-label ${id}-value`} aria-expanded={expanded} aria-controls={`${id}-calendar`}
        onClick={() => {
          if (expanded) close();
          else { setMonth(monthStart(value || min)); setExpanded(true); }
        }}>
        <span id={`${id}-value`}>{display}</span><CalendarDays size={17} aria-hidden="true" />
      </button>
      <div id={`${id}-calendar`} className={styles.calendar} hidden={!expanded}>
        <div className={styles.calendarHeader}>
          <button type="button" aria-label="Mês anterior" disabled={dateKey(month) <= dateKey(monthStart(min))} onClick={() => setMonth(shiftMonth(month, -1))}><ChevronLeft size={18} /></button>
          <strong aria-live="polite">{monthName.charAt(0).toUpperCase() + monthName.slice(1)}</strong>
          <button type="button" aria-label="Próximo mês" onClick={() => setMonth(shiftMonth(month, 1))}><ChevronRight size={18} /></button>
        </div>
        <div className={styles.calendarGrid}>
          {["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"].map((day) => <span key={day}>{day}</span>)}
          {Array.from({ length: offset }, (_, index) => <span key={`empty-${index}`} aria-hidden="true" />)}
          {Array.from({ length: days }, (_, index) => {
            const day = new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth(), index + 1, 12));
            const key = dateKey(day);
            return <button type="button" key={key} disabled={key < min} aria-label={longDate.format(day)} aria-pressed={key === value}
              onClick={() => { onChange(key); close(); }}>{index + 1}</button>;
          })}
        </div>
      </div>
    </div>
  );
}

function LiaPicker({ label, placeholder, value, options, disabled, onChange }: {
  label: string;
  placeholder: string;
  value: string;
  options: [string, string][];
  disabled?: boolean;
  onChange: (value: string) => void;
}) {
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [query, setQuery] = useState("");
  const selected = options.find(([key]) => key === value)?.[1];
  const filtered = options.filter(([, name]) => normalize(name).includes(normalize(query.trim())));

  useEffect(() => {
    if (expanded) search.current?.focus();
  }, [expanded]);

  function close() {
    setExpanded(false);
    setQuery("");
    trigger.current?.focus();
  }

  return (
    <div className={styles.picker} onKeyDown={(event) => {
      if (event.key === "Escape" && expanded) {
        event.preventDefault();
        event.stopPropagation();
        close();
      }
    }}>
      <span id={`${id}-label`} className={styles.pickerLabel}>{label}</span>
      <button ref={trigger} type="button" className={styles.pickerTrigger} disabled={disabled}
        aria-labelledby={`${id}-label ${id}-value`} aria-expanded={expanded} aria-controls={`${id}-options`}
        onClick={() => expanded ? close() : setExpanded(true)}>
        <span id={`${id}-value`}>{selected || placeholder}</span><ChevronDown size={17} aria-hidden="true" />
      </button>
      <div id={`${id}-options`} hidden={!expanded} className={styles.pickerPanel}>
        <div className={styles.pickerSearch}>
          <Search size={16} aria-hidden="true" />
          <input ref={search} type="search" aria-label={`Buscar ${label.toLowerCase()}`} placeholder={`Buscar ${label.toLowerCase()}`} value={query} onChange={(event) => setQuery(event.target.value)} />
        </div>
        <div className={styles.pickerOptions} aria-label={`Opções de ${label.toLowerCase()}`}>
          {filtered.length ? filtered.map(([key, name]) => (
            <button key={key} type="button" aria-pressed={key === value} onClick={() => { onChange(key); close(); }}>
              <span>{name}</span>{key === value && <Check size={16} aria-hidden="true" />}
            </button>
          )) : <p>Nenhum resultado encontrado.</p>}
        </div>
      </div>
    </div>
  );
}

export function LiaAvailability({ openBooking }: { openBooking: (target?: ServiceCardTarget) => void }) {
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [error, setError] = useState("");
  const [serviceId, setServiceId] = useState("");
  const [professionalId, setProfessionalId] = useState("");
  const [date, setDate] = useState("");
  const [times, setTimes] = useState<string[] | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    async function loadCatalog() {
      try {
        const response = await fetch("/api/lia", { signal: controller.signal });
        if (!response.ok) throw new Error();
        const data: Catalog = await response.json();
        setCatalog(data);
        setDate(data.today);
      } catch {
        if (!controller.signal.aborted) setError(unavailable);
      }
    }
    void loadCatalog();
    return () => controller.abort();
  }, []);

  const services = [...new Map(catalog?.offers.map((offer) => [offer.serviceId, offer.service]))];
  const professionals = catalog?.offers.filter((offer) => offer.serviceId === serviceId) ?? [];

  function resetResults() {
    setTimes(null);
    setError("");
  }

  async function consult(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!serviceId || !professionalId || !date || pending) return;
    resetResults();
    setPending(true);
    try {
      const params = new URLSearchParams({ serviceId, professionalId, date });
      const response = await fetch(`/api/lia?${params}`);
      const result = await response.json();
      if (response.ok) setTimes(result.times);
      else setError(result.error || unavailable);
    } catch {
      setError(unavailable);
    } finally {
      setPending(false);
    }
  }

  return (
    <div className={styles.availability}>
      {catalog && services.length > 0 && (
        <form onSubmit={consult}>
          <fieldset disabled={pending}>
            <legend>Consultar horários livres</legend>
            <LiaPicker label="Serviço" placeholder="Escolha um serviço" value={serviceId} options={services} onChange={(value) => {
                setServiceId(value);
                setProfessionalId("");
                resetResults();
              }} />
            <LiaPicker label="Profissional" placeholder="Escolha uma profissional" value={professionalId}
              options={professionals.map((offer) => [offer.professionalId, offer.professional])} disabled={!serviceId} onChange={(value) => {
                setProfessionalId(value);
                resetResults();
              }} />
            <LiaDatePicker value={date} min={catalog.today} onChange={(value) => {
                setDate(value);
                resetResults();
              }} />
            <button type="submit" disabled={!serviceId || !professionalId || !date}>Consultar horários</button>
          </fieldset>
        </form>
      )}
      <div role="status">
        {pending && <p>Consultando a agenda…</p>}
        {!catalog && !error && <p>Carregando serviços…</p>}
        {catalog && !services.length && <p>Nenhum serviço está disponível no catálogo agora.</p>}
        {error && <p>{error}</p>}
        {times && (times.length > 0
          ? <section className={styles.slotResults} aria-label="Horários disponíveis">
              <div className={styles.slotHeading}>
                <strong>Horários disponíveis</strong>
                <small>{date.split("-").reverse().join("/")} · {professionals.find((item) => item.professionalId === professionalId)?.professional}</small>
              </div>
              <div className={styles.slotGrid}>
                {times.map((time) => (
                  <button type="button" className={styles.slotCard} key={time}
                    aria-label={`Abrir agendamento às ${time}`}
                    onClick={() => openBooking({ serviceId, professionalId, date, time })}>
                    {time}
                  </button>
                ))}
              </div>
              <p>A disponibilidade pode mudar até a confirmação.</p>
            </section>
          : <p>Não há horários livres para essa combinação na data escolhida.</p>)}
      </div>
      {(times || error) && <button type="button" onClick={() => openBooking(serviceId && professionalId ? { serviceId, professionalId } : undefined)}>Abrir agendamento</button>}
    </div>
  );
}
