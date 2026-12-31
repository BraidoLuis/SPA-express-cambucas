"use client";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { services as fallbackServices, type Service } from "../../lib/spa-data";
import { getClientCatalog } from "../../lib/services/catalog-service";
import { Logo, ThemeToggle } from "../shared/spa-ui";
import { SpaBenefits } from "./spa-benefits";
import { ServiceCoverImage } from "../shared/service-cover-image";
import { ServiceProviderAvatar } from "../shared/service-provider-avatar";
import { SocialIcon } from "../shared/social-icon";
import { GoogleMapEmbed } from "./google-map-embed";
import { LiaChat } from "./lia-chat";
import {
  ArrowRight,
  BriefcaseBusiness,
  ChevronLeft,
  ChevronRight,
  Clock3,
  House,
  Info,
  LogIn,
  MapPin,
  Menu,
  Phone,
  Sparkles,
  X,
} from "lucide-react";
import {
  getPublicSpaSettings,
  type PublicSpaSettings,
} from "../../lib/services/public-settings-service";
import { ShowcaseCarousel } from "../shared/showcase-carousel";
import { ProfessionalFilter } from "../shared/professional-filter";
import { ServiceSearch } from "../shared/service-search";
import { matchesServiceSearch } from "../../lib/service-search";
import { focusServiceCard, serviceCardId, type ServiceCardTarget } from "../../lib/service-card-target";

const weekdayNames: Record<string, string> = {
  "0": "Dom",
  "1": "Seg",
  "2": "Ter",
  "3": "Qua",
  "4": "Qui",
  "5": "Sex",
  "6": "Sáb",
};

function formatBusinessHours(
  businessHours?: PublicSpaSettings["businessHours"],
) {
  if (!businessHours) {
    return ["Horários conforme disponibilidade"];
  }

  const openDays = Object.entries(businessHours)
    .filter(([, day]) => Boolean(day?.open))
    .map(([index, day]) => {
      const start = day.start?.slice(0, 5);
      const end = day.end?.slice(0, 5);

      return {
        index,
        label: weekdayNames[index],
        hours:
          start && end
            ? `${start} às ${end}`
            : "Horário sob consulta",
      };
    });

  if (openDays.length === 0) {
    return ["Horários sob consulta"];
  }

  return openDays.map((day) => `${day.label}: ${day.hours}`);
}

function compactBusinessHours(hours: string[]) {
  const days = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];
  const entries = hours.map((label) => {
    const [day, time] = label.split(": ");
    return { day, time, index: days.indexOf(day) };
  }).sort((a, b) => a.index - b.index);
  const groups: { first: string; last: string; time: string; end: number }[] = [];
  for (const entry of entries) {
    const previous = groups[groups.length - 1];
    if (entry.index >= 0 && entry.time && previous && previous.end + 1 === entry.index && previous.time === entry.time) {
      previous.last = entry.day;
      previous.end = entry.index;
    } else {
      groups.push({ first: entry.day, last: entry.day, time: entry.time, end: entry.index });
    }
  }
  return groups.map(({ first, last, time }) => time ? `${first === last ? first : `${first}–${last}`}: ${time}` : first);
}

export function PublicSite({
  openBooking,
  openSlotBooking,
  goAdmin,
}: {
  openBooking: (service?: string) => void;
  openSlotBooking: (target: ServiceCardTarget) => void;
  goAdmin: () => void;
}) {
  const [menu, setMenu] = useState(false);
  const navigationRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const [homeFilter, setHomeFilter] = useState("Todos");
  const [homeSearch, setHomeSearch] = useState("");
  const [homeProfessional, setHomeProfessional] = useState("all");
  const [requestedCard, setRequestedCard] = useState<ServiceCardTarget | null>(null);
  const focusedCard = useRef<ServiceCardTarget | null>(null);
  const [aboutSlide, setAboutSlide] = useState(0);
  const [heroSlide, setHeroSlide] = useState(0);
  const heroTouch = useRef<{ x: number; y: number } | null>(null);
  const heroSwipeTime = useRef(0);
  const homeCarousel = useRef<HTMLDivElement>(null);
  const [homeNavigation, setHomeNavigation] = useState({ previous: false, next: false });
  const [catalog, setCatalog] = useState<Service[]>(fallbackServices);
  const [publicSettings, setPublicSettings] =
  useState<PublicSpaSettings | null>(null);

  useEffect(() => {
    if (!menu) return;
    function onPointerDown(event: PointerEvent) {
      if (event.target instanceof Node &&
        !navigationRef.current?.contains(event.target) &&
        !menuButtonRef.current?.contains(event.target)) setMenu(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenu(false);
        menuButtonRef.current?.focus();
      }
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [menu]);

  useEffect(() => {
    let active = true;

    getPublicSpaSettings().then((settings) => {
      if (active) {
        setPublicSettings(settings);
      }
    });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    getClientCatalog().then((items) => { if (active && items.length) setCatalog(items); }).catch(() => undefined);
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const sections = document.querySelectorAll<HTMLElement>(".public-site main > section, .public-site > .location-section");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      sections.forEach((section) => section.classList.add("is-visible"));
      return;
    }
    sections.forEach((section) => section.classList.add("motion-reveal"));
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => { if (entry.isIntersecting) { entry.target.classList.add("is-visible"); observer.unobserve(entry.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -5%" });
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    // A lista já está no DOM; mudanças no banner não reposicionam o catálogo.
    homeCarousel.current?.scrollTo({ left: 0, behavior: "instant" });
  }, [catalog, homeFilter, homeProfessional, homeSearch]);

  const serviceFilters = useMemo(() => ["Todos", ...new Set(catalog.map((item) => item.category))], [catalog]);
  const professionalOptions = useMemo(() => Array.from(new Map(catalog.filter((item) => item.professionalId).map((item) => [item.professionalId!, { id: item.professionalId!, name: item.professionalFullName || item.professional }])).values()).sort((a, b) => a.name.localeCompare(b.name)), [catalog]);
  const visibleServices = catalog.filter((item) => (homeFilter === "Todos" || item.category === homeFilter) && (homeProfessional === "all" || item.professionalId === homeProfessional) && matchesServiceSearch(item.name, homeSearch));
  useEffect(() => {
    const carousel = homeCarousel.current;
    if (!carousel) return;
    const update = () => {
      const previous = carousel.scrollLeft > 2;
      const next = carousel.scrollLeft + carousel.clientWidth < carousel.scrollWidth - 2;
      setHomeNavigation((current) => current.previous === previous && current.next === next ? current : { previous, next });
    };
    const frame = requestAnimationFrame(update);
    const observer = new ResizeObserver(update);
    observer.observe(carousel);
    carousel.addEventListener("scroll", update, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      carousel.removeEventListener("scroll", update);
    };
  }, [catalog, homeFilter, homeProfessional, homeSearch]);
  useEffect(() => {
    if (requestedCard && focusedCard.current !== requestedCard && focusServiceCard(requestedCard)) {
      focusedCard.current = requestedCard;
    }
  }, [requestedCard, catalog, homeFilter, homeProfessional, homeSearch]);

  function openCardFromLia(target?: ServiceCardTarget) {
    if (!target) { openBooking(); return; }
    if (target.date && target.time) { openSlotBooking(target); return; }
    setHomeFilter("Todos");
    setHomeProfessional("all");
    setHomeSearch("");
    setRequestedCard(target);
  }
  const eliane = catalog.find((item) =>
    (item.professionalFullName || item.professional)
      .toLocaleLowerCase("pt-BR")
      .includes("eliane"),
  );

  const dayanne = catalog.find((item) =>
    (item.professionalFullName || item.professional)
      .toLocaleLowerCase("pt-BR")
      .includes("dayanne"),
  );

  function buildProfessionalWhatsAppUrl(
    whatsappNumber: string | undefined,
    professionalName: string,
  ): string | null {
    if (!whatsappNumber) return null;

    const number = whatsappNumber.replace(/\D/g, "");

    if (number.length < 10 || number.length > 15) {
      return null;
    }

    const message = [
      `Olá, ${professionalName}!`,
      "",
      "Conheci seu trabalho pelo site do SPA Express Cambucás e gostaria de saber mais sobre seus atendimentos.",
    ].join("\n");

    return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
  }

  const elianeWhatsAppUrl =
    buildProfessionalWhatsAppUrl(
      eliane?.professionalWhatsapp,
      eliane?.professionalFullName || "Eliane",
    );

  const dayanneWhatsAppUrl =
    buildProfessionalWhatsAppUrl(
      dayanne?.professionalWhatsapp,
      dayanne?.professionalFullName || "Dayanne",
    );

  const heroSlides = [
    {
      eyebrow: "CUIDADO, BELEZA & BEM-ESTAR",
      title: (
        <>
          Seu momento de <em>pausa</em> começa aqui.
        </>
      ),
      description:
        "Tratamentos pensados para renovar sua autoestima e devolver leveza à sua rotina, em um espaço acolhedor e feito para você.",
      image: "/team-access-removebg-preview.png",
      imageAlt:
        "Eliane e Dayanne, profissionais do Spa Express Cambucás",
      professional: false,
      professionalName: "",
      specialty: "",
      whatsappUrl: null,
    },
    {
      eyebrow: "CONHEÇA A ELIANE",
      title: (
        <>
          Cuidado que traz <em>leveza</em> para sua rotina.
        </>
      ),
      description:
        "Massagens, cuidados faciais e corporais realizados com técnica, atenção e protocolos pensados para cada cliente.",
      image: "/eliane-ajuste.png",
      imageAlt: "Atendimento realizado por Eliane Cristina",
      professional: true,
      professionalName:
        eliane?.professionalFullName || "Eliane Cristina",
      specialty:
        eliane?.specialty || "Massagista e Esteticista",
      whatsappUrl: elianeWhatsAppUrl,
    },
    {
      eyebrow: "CONHEÇA A DAYANNE",
      title: (
        <>
          Beleza e personalidade em cada <em>detalhe</em>.
        </>
      ),
      description:
        "Do cuidado clássico às técnicas em gel, cada atendimento valoriza seu estilo com precisão, criatividade e carinho.",
      image: "/dayanne-ajuste.png",
      imageAlt: "Trabalho de manicure realizado por Dayanne Braido",
      professional: true,
      professionalName:
        dayanne?.professionalFullName || "Dayanne Braido",
      specialty:
        dayanne?.specialty || "Manicure e Nail Designer",
      whatsappUrl: dayanneWhatsAppUrl,
    },
  ];

  const currentHero = heroSlides[heroSlide];

  function changeHeroSlide(direction: number) {
    setHeroSlide((current) => {
      return (
        current + direction + heroSlides.length
      ) % heroSlides.length;
    });
  }
  const slideHome = (direction: number) => {
    const carousel = homeCarousel.current;

    if (!carousel) return;

    const desktop =
      window.matchMedia(
        "(min-width: 725px)",
      ).matches;

    carousel.scrollBy({
      left: desktop
        ? direction * (carousel.clientWidth + 20)
        : direction *
          carousel.clientWidth *
          0.82,
      behavior: "smooth",
    });
  };
  const business = publicSettings?.business;

  const phoneHref = business?.phone
    ? `tel:${business.phone.replace(/[^\d+]/g, "")}`
    : "";

  const emailHref = business?.email
    ? `mailto:${business.email}`
    : "";

  const creatorWebsiteUrl = "https://luis-braido-profissional.vercel.app/";
  const formattedBusinessHours = formatBusinessHours(
    publicSettings?.businessHours,
  );

  return (
    <div className="public-site">
      <header className="public-header">
        <a href="#inicio" aria-label="Início">
          <Logo compact />
        </a>
        <nav ref={navigationRef} id="public-navigation" aria-label="Navegação principal" className={menu ? "open" : ""}>
          <a href="#inicio" onClick={() => setMenu(false)}><House className="public-nav-icon" aria-hidden="true" />Início</a>
          <a href="#sobre" onClick={() => setMenu(false)}><Info className="public-nav-icon" aria-hidden="true" />Sobre nós</a>
          <a href="#servicos" onClick={() => setMenu(false)}><Sparkles className="public-nav-icon" aria-hidden="true" />Serviços</a>
          <a href="#contato" onClick={() => setMenu(false)}><MapPin className="public-nav-icon" aria-hidden="true" />Contato</a>
          <button className="nav-admin" onClick={() => { setMenu(false); goAdmin(); }}>
            <LogIn className="public-nav-icon" aria-hidden="true" />Entrar
          </button>
        </nav>
        <div className="header-actions">
          <ThemeToggle />
          <button className="primary small" onClick={() => openBooking()}>
            Agendar horário
          </button>
        </div>
        <button
          ref={menuButtonRef}
          className="menu"
          onClick={() => setMenu(!menu)}
          aria-label={menu ? "Fechar menu" : "Abrir menu"}
          aria-expanded={menu}
          aria-controls="public-navigation"
        >
          {menu ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>
      </header>

      <main>
        <section
          className={`hero hero-carousel ${
            currentHero.professional
              ? "hero-professional"
              : "hero-general"
          }`}
          id="inicio"
          onTouchStart={(event) => {
            if (event.touches.length !== 1) { heroTouch.current = null; return; }
            const touch = event.touches[0];
            heroTouch.current = { x: touch.clientX, y: touch.clientY };
          }}
          onTouchCancel={() => { heroTouch.current = null; }}
          onTouchEnd={(event) => {
            const start = heroTouch.current;
            heroTouch.current = null;
            if (!start || event.touches.length || !window.matchMedia("(max-width: 720px)").matches) return;
            const touch = event.changedTouches[0];
            if (!touch) return;
            const dx = touch.clientX - start.x;
            const dy = touch.clientY - start.y;
            if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
            heroSwipeTime.current = Date.now();
            changeHeroSlide(dx < 0 ? 1 : -1);
          }}
          onClickCapture={(event) => {
            if (Date.now() - heroSwipeTime.current < 350) {
              event.preventDefault();
              event.stopPropagation();
            }
          }}
        >
          <div className="hero-slide-content" key={heroSlide}>
            <div className="hero-copy">
              <span className="eyebrow">
                {currentHero.eyebrow}
              </span>

              <h1>{currentHero.title}</h1>

              <p>{currentHero.description}</p>

              <div className="hero-actions">
                {currentHero.professional ? (
                  currentHero.whatsappUrl ? (
                    <a
                      className="primary hero-whatsapp"
                      href={currentHero.whatsappUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <SocialIcon name="whatsapp" />
                      Conversar no WhatsApp
                    </a>
                  ) : (
                    <button
                      type="button"
                      className="primary hero-whatsapp"
                      disabled
                      title="WhatsApp ainda não cadastrado"
                    >
                      <SocialIcon name="whatsapp" />
                      WhatsApp indisponível
                    </button>
                  )
                ) : (
                  <button
                    className="primary"
                    onClick={() => openBooking()}
                  >
                    Agende seu horário <span>→</span>
                  </button>
                )}

                <a href="#servicos">
                  Conheça os serviços
                </a>
              </div>

              {currentHero.professional ? (
                <div className="hero-professional-identity">
                  <span>
                    <img src={heroSlide === 1 ? "/eliane.png" : "/dayanne.png"} alt="" />
                  </span>

                  <p>
                    <b>{currentHero.professionalName}</b>
                    <small>{currentHero.specialty}</small>
                  </p>
                </div>
              ) : (
                <div className="trust">
                  <div className="avatars">
                    <span><img src="/cliente-01.png" alt="" /></span>
                    <span><img src="/cliente-02.png" alt="" /></span>
                    <span>+</span>
                  </div>

                  <p>
                    <b>+500 clientes atendidas</b>
                    <small>Carinho em cada detalhe</small>
                  </p>
                </div>
              )}
            </div>

            <div className="hero-visual">
              <div className="orb orb1" />
              <div className="orb orb2" />

              <div className="hero-sparkle sparkle-one">
                ✦
              </div>

              <div className="hero-sparkle sparkle-two">
                ✦
              </div>

              <img
                src={currentHero.image}
                alt={currentHero.imageAlt}
              />

              {currentHero.professional ? (
                <div className="floating-card hero-professional-card">
                  <span>✦</span>

                  <div>
                    <b>{currentHero.professionalName}</b>
                    <small>{currentHero.specialty}</small>
                  </div>
                </div>
              ) : (
                <div className="floating-card">
                  <span>✦</span>

                  <div>
                    <b>Atendimento personalizado</b>
                    <small>Você no centro de tudo</small>
                  </div>
                </div>
              )}

              {currentHero.professional &&
              currentHero.whatsappUrl ? (
                <a
                  className="availability-callout"
                  href={currentHero.whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  <SocialIcon name="whatsapp" />

                  <div>
                    <small>FALE DIRETAMENTE</small>
                    <b>Conversar com a profissional</b>
                  </div>

                  <strong>→</strong>
                </a>
              ) : (
                <button
                  className="availability-callout"
                  onClick={() => openBooking()}
                >
                  <span className="availability-dot" />

                  <div>
                    <small>AGENDA ABERTA</small>
                    <b>Horários disponíveis</b>
                  </div>

                  <strong>→</strong>
                </button>
              )}
            </div>
          </div>

          <button
            type="button"
            className="hero-carousel-arrow hero-carousel-arrow--previous"
            onClick={() => changeHeroSlide(-1)}
            aria-label="Exibir banner anterior"
          >
            <ChevronLeft aria-hidden="true" />
          </button>

          <button
            type="button"
            className="hero-carousel-arrow hero-carousel-arrow--next"
            onClick={() => changeHeroSlide(1)}
            aria-label="Exibir próximo banner"
          >
            <ChevronRight aria-hidden="true" />
          </button>

          <div
            className="hero-carousel-pagination"
            aria-label="Selecionar banner"
          >
            {heroSlides.map((slide, index) => (
              <button
                type="button"
                key={slide.eyebrow}
                className={
                  heroSlide === index ? "active" : ""
                }
                onClick={() => setHeroSlide(index)}
                aria-label={`Exibir banner ${index + 1}`}
                aria-current={
                  heroSlide === index ? "true" : undefined
                }
              />
            ))}
          </div>
        </section>

        <SpaBenefits />

        <section className="services-section" id="servicos">
          <div className="section-heading">
            <div>
              <span className="eyebrow">NOSSOS SERVIÇOS</span>
              <h2>
                Escolha seu momento
                <br />
                de <em>autocuidado</em>
              </h2>
            </div>
          </div>
          <div className="services-tools catalog-controls">
            <div className="catalog-fields">
              <ServiceSearch value={homeSearch} onChange={setHomeSearch} />
              <ProfessionalFilter options={professionalOptions} value={homeProfessional} onChange={setHomeProfessional} />
            </div>
            <div className="catalog-category-row">
              <div className="catalog-category-field">
                <span className="catalog-field-label">Categoria</span>
                <div className="service-filter-buttons">
              {serviceFilters.map((f) => (
                <button
                  type="button"
                  className={homeFilter === f ? "active" : ""}
                  aria-pressed={homeFilter === f}
                  onClick={() => setHomeFilter(f)}
                  key={f}
                >
                  {f}
                </button>
              ))}
                </div>
              </div>
              <div className="carousel-arrows" aria-label="Navegação dos serviços">
                <button type="button" disabled={!homeNavigation.previous} onClick={() => slideHome(-1)} aria-label="Serviços anteriores"><ChevronLeft aria-hidden="true" /></button>
                <button type="button" disabled={!homeNavigation.next} onClick={() => slideHome(1)} aria-label="Próximos serviços"><ChevronRight aria-hidden="true" /></button>
              </div>
            </div>
          </div>
          {visibleServices.length === 0 && <div className="catalog-feedback empty" role="status"><p>Nenhum serviço corresponde à pesquisa e aos filtros selecionados.</p><button type="button" onClick={() => { setHomeFilter("Todos"); setHomeProfessional("all"); setHomeSearch(""); }}>Limpar filtros</button></div>}
          <div className="service-grid mobile-carousel" ref={homeCarousel}>
            {visibleServices.map((s, index) => (
              <article id={s.id && s.professionalId ? serviceCardId({ serviceId: s.id, professionalId: s.professionalId }) : undefined} tabIndex={-1} className="service-card motion-card" style={{ "--stagger-index": index } as React.CSSProperties} key={`${s.id || s.name}-${s.professionalId || "fallback"}`}>
                <div className="client-service-image">
                  <ServiceCoverImage src={s.image} alt={s.name} />
                  <span>{s.category}</span>
                </div>
                <div className="client-service-body">
                  <h3>{s.name}</h3>
                  <p>
                    {s.description || "Um protocolo completo para cuidar de você com conforto e resultados."}
                  </p>
                  <div className="service-provider">
                    <ServiceProviderAvatar name={s.professionalFullName || s.professional} />
                    <div><small>COM</small><b>{s.professional}</b></div>
                  </div>
                  <div className="service-price">
                    <span>◷ {s.duration} min</span>
                    <b>R$ {s.price.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</b>
                  </div>
                  <button onClick={() => openBooking(s.name)}>
                    Agendar este serviço <ArrowRight aria-hidden="true" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>

        <ShowcaseCarousel />

        <section className="about about-carousel" id="sobre">
          {[
            {
              image: "/professionals-portrait.png",
              eyebrow: "SOBRE NÓS",
              title: <>Beleza que acolhe.<br /><em>Cuidado que transforma.</em></>,
              text: "O Spa Express Cambucás nasceu para ser um espaço onde cada mulher possa desacelerar, cuidar de si e se sentir verdadeiramente especial.",
              detail: "Unimos técnicas, experiência e um atendimento próximo para oferecer resultados que vão além da estética.",
              name: "Spa Express",
              role: "com carinho, nossa equipe",
            },
            {
              image: "/eliane-studio.webp",
              eyebrow: "CONHEÇA A ELIANE",
              title: <>Cuidado profundo.<br /><em>Leveza para o corpo.</em></>,
              text: "Eliane é massagista e esteticista, especialista em transformar cada atendimento em uma pausa real na rotina.",
              detail: "Seu olhar cuidadoso combina bem-estar, técnica e protocolos personalizados para cada cliente.",
              name: "Eliane Cristina Braido",
              role: "massagista & esteticista",
            },
            {
              image: "/dayanne-studio.webp",
              eyebrow: "CONHEÇA A DAYANNE",
              title: <>Beleza nos detalhes.<br /><em>Unhas com personalidade.</em></>,
              text: "Dayanne é manicure e nail designer, apaixonada por acabamento impecável e por valorizar o estilo de cada cliente.",
              detail: "Do cuidado clássico às técnicas em gel, cada etapa é feita com precisão, criatividade e carinho.",
              name: "Dayanne Braido",
              role: "manicure & nail designer",
            },
          ].map((slide, index) => aboutSlide === index && (
            <div className="about-slide active" key={slide.eyebrow}>
              <div className="about-visual">
                <div className={`frame ${index > 0 ? "frame--studio" : ""}`}><img src={slide.image} alt={slide.name} /></div>
                {index === 0 && <div className="about-experience-seal"><strong>10+</strong><span>anos cuidando<br />de você</span></div>}
              </div>
              <div className="about-copy">
                <span className="eyebrow">{slide.eyebrow}</span>
                <h2>{slide.title}</h2>
                <p>{slide.text} {slide.detail}</p>
                <div className="signature">{slide.name}<small>{slide.role}</small></div>
              </div>
            </div>
          ))}
          <div className="about-controls" aria-label="Navegação sobre a equipe">
            <button className="icon-button" onClick={() => setAboutSlide((aboutSlide + 2) % 3)} aria-label="Anterior" title="Anterior"><ChevronLeft aria-hidden="true" /></button>
            <div>{[0,1,2].map((i) => <button key={i} className={aboutSlide === i ? "active" : ""} aria-current={aboutSlide === i ? "true" : undefined} onClick={() => setAboutSlide(i)} aria-label={`Ir para item ${i + 1}`} />)}</div>
            <button className="icon-button" onClick={() => setAboutSlide((aboutSlide + 1) % 3)} aria-label="Próximo" title="Próximo"><ChevronRight aria-hidden="true" /></button>
          </div>
        </section>


        <section className="cta">
          <span className="eyebrow">SEU MOMENTO É AGORA</span>
          <h2>
            Pronta para se sentir
            <br />
            <em>ainda mais linda?</em>
          </h2>
          <p>
            Escolha seu serviço, encontre o melhor horário e deixe o resto com a
            gente.
          </p>
          <button className="primary light" onClick={() => openBooking()}>
            Agendar meu horário <span>→</span>
          </button>
        </section>
      </main>

      <div className="spa-floating-actions">
        <LiaChat openBooking={openCardFromLia} />
        <button
          type="button"
          className="floating-booking-cta"
          onClick={() => openBooking()}
          aria-label="Agendar um horário"
        >
          <span>✦</span>
          <div>
            <small>RESERVE SEU MOMENTO</small>
            <b>Agendar horário</b>
          </div>
          <strong>→</strong>
        </button>
      </div>

      <section className="location-section" id="localizacao">
        <div className="location-copy">
          <span className="eyebrow">VENHA NOS VISITAR</span>
          <h2>
            Seu momento de cuidado
            <br />
            tem um lugar especial.
          </h2>
          <p>
            Estamos no polo gastronômico e comercial Estação Cambucás, em frente
            à Prefeitura de Guapimirim.
          </p>
          <div className="location-address">
            <MapPin aria-hidden="true" />
            <div>
              <b>Estação Cambucás</b>
              <p>Avenida Dedo de Deus, 1200 – 2º Andar – Cantagalo, Guapimirim – RJ</p>
              <small>CEP 25945-412</small>
            </div>
          </div>
          <a
            href="https://www.google.com/maps/dir/?api=1&destination=Avenida%20Dedo%20de%20Deus%2C%201200%20%E2%80%93%202%C2%BA%20Andar%20%E2%80%93%20Cantagalo%2C%20Guapimirim%20%E2%80%93%20RJ%2C%2025945-412"
            target="_blank"
            rel="noreferrer"
          >
            Abrir rota no Google Maps →
          </a>
        </div>
        <GoogleMapEmbed />
      </section>
      <footer id="contato">
        <div className="footer-top">
          <div>
            <Logo />

            <p>
              {business?.description ||
                "Beleza, cuidado e bem-estar em cada atendimento."}
            </p>

            <div className="socials" aria-label="Redes sociais e contato">
              {business?.instagramUrl && (
                <a
                  href={business.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Instagram do SPA Express Cambucás"
                  title="Instagram"
                >
                  <SocialIcon name="instagram" />
                </a>
              )}

              {business?.whatsappUrl && (
                <a
                  href={business.whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="WhatsApp do SPA Express Cambucás"
                  title="WhatsApp"
                >
                  <SocialIcon name="whatsapp" />
                </a>
              )}

              {business?.email && (
                <a
                  href={emailHref}
                  aria-label="Enviar e-mail para o SPA Express Cambucás"
                  title="E-mail"
                >
                  <SocialIcon name="email" />
                </a>
              )}
            </div>
          </div>

          <div>
            <h4>Navegue</h4>
            <a href="#sobre">Sobre nós</a>
            <a href="#servicos">Serviços</a>
            <a href="#localizacao">Localização</a>
            <a href="/termos-de-uso">
              Termos de Uso
            </a>

            <a href="/politica-de-privacidade">
              Política de Privacidade
            </a>
            <button type="button" onClick={() => openBooking()}>
              Agendamento
            </button>
          </div>

          <div>
            <h4>Contato</h4>

            {business?.phone && (
              <a className="footer-contact-item" href={phoneHref}>
                <Phone aria-hidden="true" />
                <span>{business.phone}</span>
              </a>
            )}

            {business?.email && (
              <a className="footer-contact-item" href={emailHref}>
                <SocialIcon name="email" />
                <span>{business.email}</span>
              </a>
            )}

            <div className="footer-contact-item footer-business-hours">
              <Clock3 aria-hidden="true" />

              <div className="footer-hours-full" style={{ fontSize: "12px", color: "#b9aeb7" }}>
                {formattedBusinessHours.map((hours) => (
                  <span key={hours}>{hours}</span>
                ))}
              </div>
              <div className="footer-hours-compact">
                {compactBusinessHours(formattedBusinessHours).map((hours) => <span key={hours}>{hours}</span>)}
              </div>
            </div>
          </div>
        </div>

        <div className="copyright">
          <span>
            © {new Date().getFullYear()}{" "}
            {business?.name || "SPA Express Cambucás"}
          </span>

          <a
            href={creatorWebsiteUrl}
            target="_blank"
            rel="noreferrer"
            className="footer-creator"
          >
            <BriefcaseBusiness aria-hidden="true" />
            <span>Criado por Luis Braido</span>
          </a>
        </div>
      </footer>
    </div>
  );
}
