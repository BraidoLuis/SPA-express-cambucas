"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";

const benefits = [
  {
    title: "Cuidado personalizado",
    description: "Protocolos pensados para você",
    illustration: "lotus",
  },
  {
    title: "Profissionais qualificadas",
    description: "Experiência e carinho",
    illustration: "seal",
  },
  {
    title: "Ambiente acolhedor",
    description: "Seu momento de tranquilidade",
    illustration: "candle",
  },
  {
    title: "Agendamento online",
    description: "Consulte horários pelo site",
    illustration: "calendar",
  },
  {
    title: "Estética facial",
    description: "Cuidados para a sua pele",
    illustration: "face",
  },
  {
    title: "Unhas com estilo",
    description: "Acabamento em cada detalhe",
    illustration: "polish",
  },
  {
    title: "Massagens e bem-estar",
    description: "Uma pausa para relaxar",
    illustration: "hands",
  },
] as const;

function BenefitIllustration({
  kind,
}: {
  kind: (typeof benefits)[number]["illustration"];
}) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {kind === "lotus" && (
        <>
          <path d="M24 33c-7-5-9-13 0-22 9 9 7 17 0 22Z" />
          <path d="M24 33c-10 0-16-5-18-15 9 1 15 5 18 15Zm0 0c10 0 16-5 18-15-9 1-15 5-18 15Z" />
          <path d="M17 22c-1-4-1-7 0-11 3 2 5 4 7 7m7 4c1-4 1-7 0-11-3 2-5 4-7 7M13 37h22" />
        </>
      )}
      {kind === "seal" && (
        <>
          <path d="m24 7 3.4 2.2 4-.1 1.9 3.5 3.5 1.9-.1 4 2.2 3.4-2.2 3.4.1 4-3.5 1.9-1.9 3.5-4-.1-3.4 2.2-3.4-2.2-4 .1-1.9-3.5-3.5-1.9.1-4L9 21.9l2.2-3.4-.1-4 3.5-1.9 1.9-3.5 4 .1L24 7Z" />
          <path d="m18 22 4 4 8-9M17 34l-2 8 7-3 2 2 3-4m5-3 2 8-7-3" />
        </>
      )}
      {kind === "candle" && (
        <>
          <path d="M14 24c0-2 4.5-3 10-3s10 1 10 3v11c0 2-4.5 3-10 3s-10-1-10-3V24Z" />
          <path d="M14 24c0 2 4.5 3 10 3s10-1 10-3m-10-3v-4m0 0c-5-3-3-7 1-11 0 4 5 6 3 9-.8 1.3-2.2 2-4 2ZM9 41h30" />
          <path d="M11 13v4m-2-2h4m23-6v4m-2-2h4" />
        </>
      )}
      {kind === "calendar" && (
        <>
          <rect x="8" y="12" width="32" height="29" rx="4" />
          <path d="M15 8v8m18-8v8M8 21h32m-24 9 5 5 11-10" />
        </>
      )}
      {kind === "face" && (
        <>
          <path d="M12 20c0-8 5-13 12-13s12 5 12 13v5c0 9-7 16-12 16S12 34 12 25v-5Z" />
          <path d="M12 20c6 0 11-4 14-9 1 5 5 8 10 9m-19 5 3 1m8 0 3-1m-11 8c3 2 5 2 8 0M40 8v6m-3-3h6" />
        </>
      )}
      {kind === "polish" && (
        <>
          <rect x="17" y="6" width="14" height="13" rx="2" />
          <path d="M18 19c-5 2-7 5-7 9v9c0 3 2 5 5 5h16c3 0 5-2 5-5v-9c0-4-2-7-7-9M11 29h26m-20 5v3" />
        </>
      )}
      {kind === "hands" && (
        <>
          <path d="M5 29l7-6c2-2 5-2 7 0l5 4m19 2-7-6c-2-2-5-2-7 0l-5 4M5 29l10 10h10m18-10L33 39H22c-3 0-5-2-7-5m9-7 5 3c3 2 1 5-2 4l-7-3" />
          <path d="M24 19c-8-5-8-11-3-11 2 0 3 1 3 3 1-2 2-3 4-3 5 0 5 6-4 11Z" />
        </>
      )}
    </svg>
  );
}

export function SpaBenefits() {
  const [position, setPosition] = useState(3);
  const [animate, setAnimate] = useState(true);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const moving = useRef(false);
  const slides = [...benefits.slice(-3), ...benefits, ...benefits.slice(0, 3)];

  const move = useCallback((direction: number) => {
    if (moving.current) return;
    moving.current = true;
    setPosition((current) => current + direction);
  }, []);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (paused || hovered || focused || reducedMotion) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) move(1);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [paused, hovered, focused, reducedMotion, move]);

  function finishMove() {
    if (position === 2 || position === benefits.length + 3) {
      setAnimate(false);
      setPosition(position === 2 ? benefits.length + 2 : 3);
      requestAnimationFrame(() => requestAnimationFrame(() => {
        setAnimate(true);
        moving.current = false;
      }));
    } else {
      moving.current = false;
    }
  }

  return (
    <section className="quick-benefits" aria-label="Diferenciais do SPA"
      aria-roledescription="carrossel"
      onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false); }}>
      <div className="quick-benefits-inner">
        <div className="benefits-viewport">
          <div className={`benefits-track ${animate ? "" : "benefits-track-jump"}`}
            style={{ transform: `translateX(calc(var(--benefit-step) * -${position}))` }}
            onTransitionEnd={(event) => { if (event.target === event.currentTarget && event.propertyName === "transform") finishMove(); }}>
        {slides.map((benefit, index) => (
          <article className="spa-benefit" key={`${benefit.illustration}-${index}`}
            aria-hidden={index < 3 || index >= benefits.length + 3 ? true : undefined}>
            <span className="spa-benefit-icon">
              <BenefitIllustration kind={benefit.illustration} />
            </span>
            <div className="spa-benefit-copy">
              <b>{benefit.title}</b>
              <small>{benefit.description}</small>
            </div>
          </article>
        ))}
          </div>
        </div>
        <div className="benefits-controls">
          <button type="button" aria-label="Benefício anterior" onClick={() => move(-1)}><ChevronLeft size={17} /></button>
          <button type="button" aria-label={paused ? "Retomar carrossel" : "Pausar carrossel"} onClick={() => setPaused(!paused)}>
            {paused ? <Play size={15} /> : <Pause size={15} />}
          </button>
          <button type="button" aria-label="Próximo benefício" onClick={() => move(1)}><ChevronRight size={17} /></button>
        </div>
      </div>
    </section>
  );
}
