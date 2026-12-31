import Image from "next/image";

export function SocialIcon({ name }: { name: "whatsapp" | "instagram" | "email" }) {
  return <Image className="social-icon" src={`/social-${name}.svg`} width={24} height={24} alt="" aria-hidden="true" unoptimized />;
}
