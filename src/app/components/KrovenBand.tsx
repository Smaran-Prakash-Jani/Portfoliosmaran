import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { BlurText, ScrambleText } from './fx/TextFx';
import { TiltMedia } from './fx/ScrollFx';

const KROVEN_URL = 'https://kroven-eta.vercel.app';

const madeAtKroven = [
  { name: 'Airly OS', href: 'https://airly-os-website.vercel.app' },
  { name: 'Hasta', href: 'https://hasta-beta.vercel.app' },
  { name: 'Rebgent', href: 'https://github.com/Smaran-Prakash-Jani/rebgent' },
  { name: 'Tidewatch', href: 'https://tidewatch-three.vercel.app' },
  { name: 'Orbit', href: 'https://github.com/Smaran-Prakash-Jani/orbit-desktop/releases/latest' },
  { name: 'Quantum Commerce', href: 'https://quantum-commerce.vercel.app' },
  { name: 'Neural Synthesizer', href: 'https://neural-synthesizer.vercel.app' },
  { name: 'Vanguard UI', href: 'https://vanguard-os-ui.vercel.app' },
];

/** Kroven, the company: the top of its website, instead of a project card. */
export function KrovenBand() {
  return (
    <section
      id="kroven"
      aria-labelledby="kroven-title"
      className="relative w-full max-w-[90rem] mx-auto px-8 md:pl-12 md:pr-28 py-16 md:py-32 z-10"
    >
      <div className="flex items-center gap-6 mb-10 md:mb-14 w-full">
        <div className="flex flex-col gap-1">
          <h2 id="kroven-title" className="text-[10px] uppercase tracking-[0.3em] text-white/60 font-medium relative flex items-center gap-3">
            <span className="w-1 h-1 border-[1px] border-[#E2C46F]/70 rounded-full" />
            <ScrambleText text="01.A // Founder" />
          </h2>
          <span className="font-mono text-[8px] tracking-[0.2em] text-white/45 pl-4">CO.KROVEN_2026</span>
        </div>
        <div className="flex-1 h-[1px] bg-white/[0.12] relative mx-4">
          <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1 h-1 bg-[#E2C46F]/60 rounded-full" />
          <div className="absolute left-0 top-1/2 -translate-y-1/2 w-8 h-[1px] bg-white/45" />
        </div>
        <span className="font-mono text-[8px] tracking-[0.2em] text-white/45 hidden md:block">SITE.LIVE</span>
      </div>

      <a
        href={KROVEN_URL}
        target="_blank"
        rel="noopener noreferrer"
        data-cursor-label="Visit Kroven"
        aria-label="Visit the Kroven website"
        className="group relative block"
      >
        <TiltMedia max={3} className="relative aspect-[16/9]">
          <div className="relative w-full h-full overflow-hidden border border-white/[0.08] bg-[#090d18]">
            <img
              src="/kroven-hero.webp"
              srcSet="/kroven-hero-sm.webp 960w, /kroven-hero.webp 1920w"
              sizes="(max-width: 767px) 100vw, 80vw"
              width={1920}
              height={1080}
              alt="The top of the Kroven website: KROVEN in liquid chrome over swirling molten metal, with the line We build business websites, the new words still glowing like hot metal."
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.015]"
            />
          </div>
        </TiltMedia>
        <div className="pointer-events-none absolute -top-2 -left-2 w-4 h-4 border-t-[1px] border-l-[1px] border-white/30 z-10" />
        <div className="pointer-events-none absolute -top-2 -right-2 w-4 h-4 border-t-[1px] border-r-[1px] border-white/30 z-10" />
        <div className="pointer-events-none absolute -bottom-2 -left-2 w-4 h-4 border-b-[1px] border-l-[1px] border-white/30 z-10" />
        <div className="pointer-events-none absolute -bottom-2 -right-2 w-4 h-4 border-b-[1px] border-r-[1px] border-white/30 z-10" />
      </a>

      <div className="grid grid-cols-1 md:grid-cols-[1fr_1.4fr] gap-6 md:gap-16 mt-10 md:mt-16">
        <h3 className="text-4xl md:text-6xl font-medium tracking-tighter text-white leading-[0.95]">
          <BlurText text="My company." stagger={0.08} />
        </h3>
        <div className="flex flex-col gap-6">
          <p className="text-white/75 text-lg md:text-xl font-light leading-[1.7] max-w-2xl">
            Kroven builds websites, online stores and AI agents for clients, ships our own products, and teaches people to build their own.
          </p>
          <a
            href={KROVEN_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="group/link relative inline-flex items-center gap-1.5 self-start font-mono text-[11px] uppercase tracking-[0.2em] text-white/80 hover:text-white transition-colors"
          >
            Visit Kroven
            <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5" />
            <span className="absolute -bottom-1 left-0 w-full h-px bg-[#E2C46F] scale-x-0 group-hover/link:scale-x-100 transition-transform origin-left" />
          </a>
        </div>
      </div>

      <div className="mt-12 md:mt-16 pt-6 border-t border-white/[0.06] flex flex-col md:flex-row md:items-center gap-4 md:gap-8">
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/55 shrink-0">Made at Kroven</span>
        <ul className="flex flex-wrap gap-2">
          {madeAtKroven.map((p) => (
            <li key={p.name}>
              <a
                href={p.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block px-3 py-1.5 border border-white/[0.1] font-mono text-[10px] uppercase tracking-[0.15em] text-white/70 hover:text-white hover:border-[#E2C46F]/60 transition-colors"
              >
                {p.name}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
