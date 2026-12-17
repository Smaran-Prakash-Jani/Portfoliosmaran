import React, { useEffect, useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import '@fontsource-variable/big-shoulders-display';
import { GLSlot } from './fx/GLSlot';
import { BlurText, ScrambleText } from './fx/TextFx';
// The same steel as the top of the Kroven website: the cursor heats it like a torch,
// and it cools into temper colours. Plain JS module, shared with that site.
import { startSteel } from './fx/kroven-steel.js';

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

/** The live plate. Its own wrapper receives the pointer, so the torch follows the cursor. */
function SteelPlate() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const family = '"Big Shoulders Display Variable"';
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let steel: { destroy: () => void } | null = null;
    let cancelled = false;

    Promise.race([
      document.fonts.load(`900 100px ${family}`, 'KROVEN'),
      new Promise((resolve) => setTimeout(resolve, 2500)),
    ])
      .catch(() => undefined)
      .then(() => {
        if (cancelled) return;
        try {
          steel = startSteel(canvas, { family, reducedMotion, intro: 'visible' });
        } catch (err) {
          console.warn('Kroven plate unavailable:', err);
        }
      });

    return () => {
      cancelled = true;
      steel?.destroy();
    };
  }, []);

  return (
    <div className="absolute inset-0 touch-pan-y">
      <canvas ref={canvasRef} aria-hidden="true" className="block w-full h-full" />
    </div>
  );
}

/** Kroven, the company: a stamped steel plate instead of a project card. */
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
        <span className="font-mono text-[8px] tracking-[0.2em] text-white/45 hidden md:block">HEAT.TO_TEMPER</span>
      </div>

      <div
        data-gl-zone
        data-cursor-label="Heat it"
        className="relative aspect-[4/5] md:aspect-[21/8] overflow-hidden border border-white/[0.06] bg-[#121a2c]"
      >
        <picture>
          <source media="(max-width: 767px)" srcSet="/kroven-plate-tall.webp" />
          <img src="/kroven-plate.webp" alt="" loading="lazy" decoding="async" className="absolute inset-0 w-full h-full object-cover" />
        </picture>
        <GLSlot>
          <SteelPlate />
        </GLSlot>
        <div className="pointer-events-none absolute top-0 left-0 w-4 h-4 border-t-[1px] border-l-[1px] border-white/30 z-10" />
        <div className="pointer-events-none absolute top-0 right-0 w-4 h-4 border-t-[1px] border-r-[1px] border-white/30 z-10" />
        <div className="pointer-events-none absolute bottom-0 left-0 w-4 h-4 border-b-[1px] border-l-[1px] border-white/30 z-10" />
        <div className="pointer-events-none absolute bottom-0 right-0 w-4 h-4 border-b-[1px] border-r-[1px] border-white/30 z-10" />
        <span className="pointer-events-none absolute right-4 bottom-3 z-10 font-mono text-[9px] uppercase tracking-[0.2em] text-white/50">
          <span className="hidden [@media(hover:hover)]:inline">Move across the steel</span>
          <span className="[@media(hover:hover)]:hidden">Drag across the steel</span>
        </span>
      </div>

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
