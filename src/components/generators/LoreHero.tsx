import Image from "next/image";

interface Props {
  src: string;
  alt?: string;
  compact?: boolean;
  breadcrumb: React.ReactNode;
  heading: [string, string];
  intro: string;
  /** Left-to-right wash that keeps the headline readable over the painting. */
  wash: string;
  text: string;
  accent: string;
}

/** Painted banner that joins the tool panel below it. */
export default function LoreHero({ src, alt = "", compact, breadcrumb, heading, intro, wash, text, accent }: Props) {
  return (
    <header className={`relative isolate mx-auto ${compact ? "min-h-36" : "min-h-[180px]"} max-w-4xl overflow-hidden sm:min-h-[230px] sm:rounded-t-2xl ${text}`}>
      <Image src={src} alt={alt} fill unoptimized loading="eager" className="object-cover object-right" />
      <div aria-hidden="true" className={`absolute inset-0 ${wash}`} />
      <div className="relative pb-4 sm:pb-6 [&_nav]:pt-3 sm:[&_nav]:pt-6 [&_nav_a]:text-current [&_nav_ol]:text-current [&_nav_span]:text-current">
        {breadcrumb}
        <div className="mt-3 px-4 sm:mt-5 sm:px-6">
          <h1 className="section-heading text-[1.75rem] leading-[1.05] font-extrabold sm:text-5xl">
            {heading[0]} <span className={`block ${accent}`}>{heading[1]}</span>
          </h1>
          <p className={`${compact ? "mt-1 max-w-[70%]" : "mt-3 max-w-[70%]"} text-sm leading-5 sm:max-w-sm sm:text-base`}>{intro}</p>
        </div>
      </div>
    </header>
  );
}
