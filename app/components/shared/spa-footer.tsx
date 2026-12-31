"use client";

import { useEffect, useState } from "react";
import { BriefcaseBusiness, Clock3, Phone } from "lucide-react";
import { Logo } from "./spa-ui";
import { SocialIcon } from "./social-icon";
import { getPublicSpaSettings, type PublicSpaSettings } from "../../lib/services/public-settings-service";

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


export function SpaFooter({ settings, openBooking, client = false }: {
  settings?: PublicSpaSettings | null;
  openBooking: () => void;
  client?: boolean;
}) {
  const [loaded, setLoaded] = useState<PublicSpaSettings | null>(null);
  useEffect(() => {
    if (settings !== undefined) return;
    let active = true;
    getPublicSpaSettings().then((data) => { if (active) setLoaded(data); }).catch(() => undefined);
    return () => { active = false; };
  }, [settings]);
  const current = settings === undefined ? loaded : settings;
  const business = current?.business;
  const phoneHref = business?.phone ? `tel:${business.phone.replace(/[^\d+]/g, "")}` : "";
  const emailHref = business?.email ? `mailto:${business.email}` : "";
  const creatorWebsiteUrl = "https://luis-braido-profissional.vercel.app/";
  const formattedBusinessHours = formatBusinessHours(current?.businessHours);
  const publicPath = client ? "/" : "";
  return (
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
            <a href={`${publicPath}#sobre`}>Sobre nós</a>
            <a href={`${publicPath}#servicos`}>Serviços</a>
            <a href={`${publicPath}#localizacao`}>Localização</a>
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
  );
}
