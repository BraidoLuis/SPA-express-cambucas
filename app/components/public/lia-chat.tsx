"use client";

import Image from "next/image";
import { ChevronLeft, Send, X } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent, type MouseEvent } from "react";
import { availabilityQuestion, liaFaq } from "../../lib/lia-faq";
import { LiaAvailability } from "./lia-availability";
import type { ServiceCardTarget } from "../../lib/service-card-target";
import styles from "./lia-chat.module.css";

type LiaChatProps = {
  openBooking: (target?: ServiceCardTarget) => void;
  openServices?: () => void;
};

type Exchange = {
  question: string;
  answer: string;
  source?: { href: string; title: string };
};

function LiaAvatar({ size }: { size: number }) {
  return (
    <Image
      className={styles.avatar}
      src="/lia-avatar.webp"
      alt=""
      width={size}
      height={size}
      unoptimized
    />
  );
}

export function LiaChat({ openBooking, openServices }: LiaChatProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const pointerStartedOutside = useRef(false);
  const conversation = useRef<HTMLDivElement>(null);
  const [draft, setDraft] = useState("");
  const [collapsed, setCollapsed] = useState(false);
  const launcher = useRef<HTMLButtonElement>(null);
  const [messages, setMessages] = useState<Exchange[]>([]);
  const [showAvailability, setShowAvailability] = useState(false);

  useEffect(() => {
    const panel = conversation.current;
    if (panel && (messages.length || showAvailability)) panel.scrollTop = panel.scrollHeight;
  }, [messages, showAvailability]);

  function openBookingFromChat(target?: ServiceCardTarget) {
    dialog.current?.close();
    openBooking(target);
  }

  function openSource(event: MouseEvent<HTMLAnchorElement>) {
    dialog.current?.close();
    if (!openServices || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const href = event.currentTarget.getAttribute("href");
    if (href === "/?access=client" || href === "/#servicos") {
      event.preventDefault();
      if (href === "/?access=client") openBooking();
      else openServices();
    }
  }

  function ask(question: string) {
    const topic = liaFaq.find((entry) => entry.title === question || entry.terms.test(question.toLowerCase()));
    if ((!topic || topic.title === "Serviços e preços") && availabilityQuestion.test(question)) {
      setShowAvailability(true);
      setMessages((previous) => [...previous, {
        question,
        answer: "Escolha o serviço, a profissional e a data para eu consultar a agenda.",
      }]);
      return;
    }
    setShowAvailability(false);
    setMessages((previous) => [...previous, {
      question,
      answer: topic?.answer || "Ainda não tenho uma resposta pronta para essa dúvida. Tente um dos assuntos abaixo ou fale com a equipe do SPA.",
      source: topic?.source ?? { title: "Falar com o SPA", href: "/#contato" },
    }]);
  }

  function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const question = draft.trim();
    if (!question) return;
    ask(question);
    setDraft("");
  }

  return (
    <>
      <div className={styles.launcherWrap}>
        {collapsed ? (
          <button ref={launcher} type="button" className={styles.collapsedLauncher}
            aria-label="Mostrar botão da Lia" aria-expanded={false}
            onClick={() => { setCollapsed(false); requestAnimationFrame(() => launcher.current?.focus()); }}>
            <LiaAvatar size={48} />
            <ChevronLeft size={15} aria-hidden="true" />
          </button>
        ) : (
          <>
            <button ref={launcher} type="button" className={styles.launcher}
              aria-haspopup="dialog" aria-controls="lia-chat"
              onClick={() => dialog.current?.showModal()}>
              <LiaAvatar size={60} />
              <span>Fale com a Lia</span>
            </button>
            <button type="button" className={styles.collapseButton}
              aria-label="Recolher botão da Lia" title="Recolher Lia"
              onClick={() => { setCollapsed(true); requestAnimationFrame(() => launcher.current?.focus()); }}>
              <X size={19} strokeWidth={2.7} aria-hidden="true" />
            </button>
          </>
        )}
      </div>

      <dialog
        id="lia-chat"
        ref={dialog}
        className={styles.dialog}
        aria-labelledby="lia-chat-title"
        aria-describedby="lia-chat-description"
        onPointerDown={(event) => {
          const bounds = event.currentTarget.getBoundingClientRect();
          pointerStartedOutside.current = event.target === event.currentTarget &&
            (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom);
        }}
        onClick={(event) => {
          const bounds = event.currentTarget.getBoundingClientRect();
          const outside = event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom;
          if (pointerStartedOutside.current && event.target === event.currentTarget && outside) event.currentTarget.close();
          pointerStartedOutside.current = false;
        }}
      >
        <header className={styles.header}>
          <LiaAvatar size={48} />
          <div>
            <h2 id="lia-chat-title">Lia</h2>
            <p id="lia-chat-description">Assistente virtual do SPA</p>
          </div>
          <button
            type="button"
            className={styles.close}
            aria-label="Fechar chat"
            onClick={() => dialog.current?.close()}
          >
            <X aria-hidden="true" />
          </button>
        </header>

        <div className={styles.conversation} ref={conversation} role="log" aria-label="Conversa com a Lia" tabIndex={0}>
          <p className={styles.message}>Oi, eu sou a Lia! Como posso te ajudar hoje?</p>
          {messages.map((message, index) => (
            <div className={styles.exchange} key={index}>
              <p className={styles.visitorMessage}>{message.question}</p>
              <p className={styles.message}>{message.answer}</p>
              {message.source && (
                <div className={styles.sources}>
                  <a href={message.source.href} onClick={openSource}>
                    {message.source.title}
                  </a>
                </div>
              )}
            </div>
          ))}
          {showAvailability ? <LiaAvailability openBooking={openBookingFromChat} /> : (
            <div className={styles.topics} aria-label="Dúvidas frequentes">
              {liaFaq.map((topic) => (
                <button type="button" key={topic.title} onClick={() => ask(topic.title)}>{topic.title}</button>
              ))}
            </div>
          )}
        </div>

        <div className={styles.actions}>
          <button
            type="button"
            onClick={() => setShowAvailability((visible) => !visible)}
            aria-expanded={showAvailability}
          >
            {showAvailability ? "Fechar consulta" : "Ver horários"}
          </button>
          {openServices ? (
            <button type="button" onClick={() => {
              dialog.current?.close();
              openServices();
            }}>Conhecer serviços</button>
          ) : (
            <a href="#servicos" onClick={() => dialog.current?.close()}>Conhecer serviços</a>
          )}
        </div>

        <form className={styles.composer} onSubmit={sendMessage}>
          <input
            aria-label="Digite sua mensagem"
            placeholder="Digite sua mensagem"
            maxLength={500}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
          />
          <button type="submit" aria-label="Enviar mensagem" disabled={!draft.trim()}>
            <Send aria-hidden="true" size={20} />
          </button>
        </form>
      </dialog>
    </>
  );
}
