"use client";

import { useEffect, useState, type FormEvent } from "react";
import styles from "./lia-chat.module.css";

type Offer = { serviceId: string; service: string; professionalId: string; professional: string };
type Catalog = { today: string; offers: Offer[] };
const unavailable = "Não consegui consultar a agenda agora. Tente novamente ou abra o agendamento.";

export function LiaAvailability({ openBooking }: { openBooking: () => void }) {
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
            <label>
              Serviço
              <select required value={serviceId} onChange={(event) => {
                setServiceId(event.target.value);
                setProfessionalId("");
                resetResults();
              }}>
                <option value="">Escolha um serviço</option>
                {services.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
              </select>
            </label>
            <label>
              Profissional
              <select required disabled={!serviceId} value={professionalId} onChange={(event) => {
                setProfessionalId(event.target.value);
                resetResults();
              }}>
                <option value="">Escolha uma profissional</option>
                {professionals.map((offer) => <option key={offer.professionalId} value={offer.professionalId}>{offer.professional}</option>)}
              </select>
            </label>
            <label>
              Data
              <input type="date" required min={catalog.today} value={date} onChange={(event) => {
                setDate(event.target.value);
                resetResults();
              }} />
            </label>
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
          ? <p><strong>Horários livres:</strong> {times.join(", ")}. A disponibilidade pode mudar até a confirmação.</p>
          : <p>Não há horários livres para essa combinação na data escolhida.</p>)}
      </div>
      {(times || error) && <button type="button" onClick={openBooking}>Abrir agendamento</button>}
    </div>
  );
}
