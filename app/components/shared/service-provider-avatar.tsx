import Image from "next/image";

const portraits = {
  eliane: { src: "/eliane.png", width: 394, height: 634, sizes: "56px" },
  dayanne: { src: "/dayanne.png", width: 375, height: 666, sizes: "42px" },
} as const;

export function ServiceProviderAvatar({ name }: { name: string }) {
  const key = name.trim().toLowerCase().split(/\s+/)[0];
  const portrait = key === "eliane" || key === "dayanne" ? portraits[key] : null;
  return (
    <span className="service-provider-avatar" aria-hidden="true">
      {portrait ? <Image {...portrait} alt="" className={`service-provider-portrait--${key}`} /> : name.trim().charAt(0).toUpperCase() || "?"}
    </span>
  );
}
