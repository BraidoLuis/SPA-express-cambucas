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
    </svg>
  );
}

export function SpaBenefits() {
  return (
    <section className="quick-benefits" aria-label="Diferenciais do SPA">
      <div className="quick-benefits-inner">
        {benefits.map((benefit) => (
          <article className="spa-benefit" key={benefit.illustration}>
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
    </section>
  );
}
