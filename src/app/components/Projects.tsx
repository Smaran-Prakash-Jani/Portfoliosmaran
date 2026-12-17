import React, { Suspense, lazy, useRef, useState } from 'react';
import { GLSlot } from './fx/GLSlot';
import { canvasDpr, qualityTier } from '../lib/quality';
import { motion, useInView } from 'motion/react';
import { ArrowUpRight, Lock } from 'lucide-react';
// WebGL (ogl) ripples: loaded on demand; the plain image shows until then
const RippleDistortion = lazy(() => import('./reactbits/RippleDistortion'));
import { BlurText, ScrambleText } from './fx/TextFx';
import { ParallaxLayer } from './fx/ParallaxLayer';
import { GhostNumeral, ScrollRevealText, TiltMedia } from './fx/ScrollFx';

/** A project image as a liquid surface: the cursor sends ripples through it; colour comes in on hover. */
function ProjectImage({ src, alt }: { src: string; alt: string }) {
  const [hover, setHover] = useState(false);
  const still = <img src={src} alt="" loading="lazy" decoding="async" className="w-full h-full object-cover grayscale" />;
  return (
    <div
      role="img"
      aria-label={alt}
      className="w-full h-full"
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
    >
      <GLSlot fallback={still}>
      <Suspense fallback={still}>
        <RippleDistortion
          src={src}
          grayscale={!hover}
          brushSize={140}
          strength={0.12}
          swirl={0.8}
          rings={4}
          dispersion={0.15}
          glint={0.35}
          tint="#a78bfa"
          tintAmount={0.15}
          quality={qualityTier() === 'high' ? 'medium' : 'low'}
        maxDpr={canvasDpr(2)}
        />
      </Suspense>
      </GLSlot>
    </div>
  );
}

/** The bottom-up wipe that opens a project image. It watches an unclipped wrapper: Chrome's
 *  IntersectionObserver measures the clipped box, so the fully clipped image only counted as
 *  "in view" once its bottom edge was, and stayed blank if you landed with its top above the fold. */
function WipeReveal({ children, className, ...rest }: React.ComponentProps<typeof motion.div>) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -15% 0px' });
  return (
    <div ref={ref} data-gl-zone>
      <motion.div
        {...rest}
        className={className}
        initial={{ clipPath: 'inset(100% 0% 0% 0%)' }}
        animate={inView ? { clipPath: 'inset(0% 0% 0% 0%)' } : undefined}
        transition={{ duration: 1.5, ease: [0.76, 0, 0.24, 1] }}
      >
        {children}
      </motion.div>
    </div>
  );
}

export function Projects() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.2 } },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 60 },
    visible: { opacity: 1, y: 0, transition: { duration: 1.2, ease: [0.22, 1, 0.36, 1] } },
  };

  // Featured work. Neural Synthesizer, Airly OS and Quantum Commerce are live; Aura Analytics is private for now.
  type Featured = { id: string; title: string; category: string; image: string; description: string; links?: { label: string; href: string }[] };
  const projects: Featured[] = [
    {
      id: '01',
      title: 'Neural Synthesizer',
      category: 'AI / Product',
      image: 'https://images.unsplash.com/photo-1771503735122-22405ba958f9?crop=entropy&cs=tinysrgb&fit=max&auto=format&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjaW5lbWF0aWMlMjBhcnRpZmljaWFsJTIwaW50ZWxsaWdlbmNlJTIwZ2xvd2luZ3xlbnwxfHx8fDE3NzczMzE4NTN8MA&ixlib=rb-4.1.0&q=70&w=1080',
      description: 'Describe an interface in plain English and watch it build. Claude, GPT, Gemini or Grok writes a live React + Tailwind component, with your own key.',
      links: [
        { label: 'Live app', href: 'https://neural-synthesizer.vercel.app' },
        { label: 'Source', href: 'https://github.com/Smaran-Prakash-Jani/neural-synthesizer' },
      ],
    },
    {
      id: '02',
      title: 'Aura Analytics',
      category: 'Frontend / Dashboard',
      image: 'https://images.unsplash.com/photo-1736773999645-2d85a5e8562a?crop=entropy&cs=tinysrgb&fit=max&auto=format&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwcmVtaXVtJTIwZGFyayUyMG1vZGVybiUyMGludGVyZmFjZSUyMGFic3RyYWN0fGVufDF8fHx8MTc3NzMzMTg1M3ww&ixlib=rb-4.1.0&q=70&w=1080',
      description: 'A premium data visualization suite for founders. Seamlessly blurring the lines between art and metrics.',
    },
    {
      id: '03',
      title: 'Airly OS',
      category: 'Operating System / Linux',
      image: '/airly-os.webp',
      description: 'My own Linux distribution: a glass desktop with a menu bar, dock and Control Centre, built on Fedora and KDE Plasma and shipped as one signed image with updates you can undo. Version 0.1 is out; security and voice-assistant editions are on the way.',
      links: [
        { label: 'Website', href: 'https://airly-os-website.vercel.app' },
        { label: 'Download', href: 'https://archive.org/download/airly-os-0.1/airly-os-0.1-20261210.iso' },
        { label: 'Source', href: 'https://github.com/Smaran-Prakash-Jani/airly-os' },
      ],
    },
    {
      id: '04',
      title: 'Quantum Commerce',
      category: 'Full-Stack / E-commerce',
      image: '/quantum-commerce.webp',
      description: "A working headless store: one-page checkout with simulated payments, stock that can't oversell, an admin and a public API. Every product photo is path-traced from code.",
      links: [
        { label: 'Live app', href: 'https://quantum-commerce.vercel.app' },
        { label: 'Source', href: 'https://github.com/Smaran-Prakash-Jani/quantum-commerce' },
      ],
    },
  ];

  // Recent builds, listed simply with their links.
  const recentProjects = [
    {
      id: '05',
      title: 'CRM Technology',
      category: 'Client / Full-Stack Commerce',
      description: 'The standalone commerce platform for a South African IT hardware retailer, replacing their Shopify store: storefront, dealer portal, quotes and PDF invoices, a compatibility-checked PC builder, and an admin with mandatory two-factor auth.',
      stack: ['Next.js 16', 'PostgreSQL', 'Drizzle', 'TypeScript'],
      links: [{ label: 'Live site', href: 'https://crm-technology-platform.vercel.app' }],
    },
    {
      id: '06',
      title: 'PowBI',
      category: 'AI / Data',
      description: 'Conversational business intelligence. Upload a CSV, ask a question in plain English, and PowBI writes the SQL with Gemini and answers with interactive charts and KPIs.',
      stack: ['React', 'FastAPI', 'Pandas', 'Gemini', 'Plotly'],
      links: [{ label: 'Source', href: 'https://github.com/Smaran-Prakash-Jani/PowBI' }],
    },
    {
      id: '07',
      title: 'BlackTrace',
      category: 'Security / AI',
      description: 'AI-native URL intelligence. Every link runs through brand-impersonation, entropy, redirect-chain and TLD analyzers plus live threat feeds; a risk engine scores it and explains the verdict in plain English.',
      stack: ['FastAPI', 'Next.js', 'Python', 'Threat Intel'],
      links: [{ label: 'Source', href: 'https://github.com/Smaran-Prakash-Jani/BlackTrace' }],
    },
    {
      id: '08',
      title: 'Orbit',
      category: 'Desktop / Systems',
      description: 'A local control center for Linux and Windows in a translucent window: live CPU, memory, disk and network gauges, a process list, folder-size scans and health checks that explain what they found. No account, no cloud. Exported reports strip hostnames, usernames, IP addresses and file paths.',
      stack: ['Electron', 'Node.js', 'systeminformation', 'Flatpak'],
      links: [
        { label: 'Download', href: 'https://github.com/Smaran-Prakash-Jani/orbit-desktop/releases/latest' },
        { label: 'Source', href: 'https://github.com/Smaran-Prakash-Jani/orbit-desktop' },
      ],
    },
    {
      id: '09',
      title: 'Orbit Relay',
      category: 'Linux / Repair Tools',
      description: "Orbit's repair companion for Linux. It finds Flatpak apps whose permissions were changed, shows the exact file before resetting it, keeps a backup you can undo, checks the audio service and builds a support report with no personal data.",
      stack: ['Electron', 'Node.js', 'Flatpak', 'systemd'],
      links: [
        { label: 'Download', href: 'https://github.com/Smaran-Prakash-Jani/orbit-relay/releases/latest' },
        { label: 'Source', href: 'https://github.com/Smaran-Prakash-Jani/orbit-relay' },
      ],
    },
    {
      id: '10',
      title: 'Vanguard UI',
      category: 'Design System / Architecture',
      description: 'A matte-black, frosted-glass design system: 52 accessible React components, charts and page blocks, each added with one command, and three working templates built only from the kit.',
      stack: ['Next.js 16', 'React 19', 'Tailwind v4', 'TypeScript'],
      links: [
        { label: 'Live site', href: 'https://vanguard-os-ui.vercel.app' },
        { label: 'Source', href: 'https://github.com/Smaran-Prakash-Jani/vanguard-ui' },
      ],
    },
    {
      id: '11',
      title: 'Rebgent',
      category: 'AI / Developer Tools',
      description: 'My own desktop app that runs Claude Code, Codex, Gemini and local Ollama models on one project at the same time. Each agent works in its own git worktree; Rebgent merges the branches and runs the tests. Councils give every model an equal, paced say on a hard question, and a shared Markdown memory means no session starts from zero.',
      stack: ['Electron', 'Node.js', 'Git worktrees', 'Ollama'],
      links: [{ label: 'Source', href: 'https://github.com/Smaran-Prakash-Jani/rebgent' }],
    },
    {
      id: '12',
      title: 'Hasta',
      category: 'Computer Vision / Web',
      description: 'A hand-motion studio that runs in the browser: the webcam reads 21 points on each hand. Draw in the air, play theremin, piano or guitar with your fingers over a beat (raag scales too), pop bubbles, play rock paper scissors against an AI that learns your habits, teach it your own signs, grab, stretch and throw a 3D shape with real physics, and shoot a bow at a target. The video never leaves your device.',
      stack: ['TypeScript', 'MediaPipe', 'three.js', 'Web Audio'],
      links: [
        { label: 'Live site', href: 'https://hasta-beta.vercel.app' },
        { label: 'Source', href: 'https://github.com/Smaran-Prakash-Jani/hasta' },
      ],
    },
    {
      id: '13',
      title: 'Kroven',
      category: 'Company / WebGL Website',
      description: 'The website for Kroven, my company. The name is stamped into a slab of brushed steel drawn in WebGL, and your cursor heats it like a torch: the steel glows, then cools into the real temper colours of heated steel (straw, bronze, purple, blue) that slowly fade. Below it: what Kroven builds, our products, lessons and a contact form.',
      stack: ['WebGL2', 'GLSL', 'Vite', 'JavaScript'],
      links: [{ label: 'Live site', href: 'https://kroven-eta.vercel.app' }],
    },
    {
      id: '14',
      title: 'Tidewatch',
      category: 'Security / AI Tools',
      description: 'A read-only security auditor for MCP setups, the files that connect AI assistants to tools. It flags risky launch commands, passwords left in environment variables and headers, and unencrypted remote servers, explains each fix, and exports a redacted report. It runs as a command-line tool, a Linux desktop app and a web workspace.',
      stack: ['Python', 'PyQt5', 'React', 'Vercel Functions'],
      links: [{ label: 'Live app', href: 'https://tidewatch-three.vercel.app' }],
    },
  ];

  return (
    <section id="projects" className="relative w-full max-w-[90rem] mx-auto px-8 md:pl-12 md:pr-28 py-16 md:py-40 z-10">
      <GhostNumeral className="left-[1%] top-[1%]">02</GhostNumeral>
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 md:gap-12 mb-14 md:mb-32">
        <div className="flex-1">
          <div className="flex items-center gap-6 mb-8 md:mb-12 w-full">
            <div className="flex flex-col gap-1">
              <h2 className="text-[10px] uppercase tracking-[0.3em] text-white/60 font-medium relative flex items-center gap-3">
                <span className="w-1 h-1 border-[1px] border-[#8B5CF6]/60 rounded-full" />
                <ScrambleText text="02 // Selected Work" />
              </h2>
              <span className="font-mono text-[8px] tracking-[0.2em] text-white/45 pl-4">SEC.02_PRJ</span>
            </div>

            <motion.div initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: 1.6, ease: [0.76, 0, 0.24, 1] }} className="flex-1 h-[1px] bg-white/[0.12] relative mx-4 origin-left">
              <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1 h-1 bg-white/45 rounded-full" />
              <div className="absolute left-[20%] top-1/2 -translate-y-1/2 w-[1px] h-3 bg-white/45" />
              <div className="absolute left-[70%] top-1/2 -translate-y-1/2 w-[1px] h-2 bg-white/45" />
              <div className="absolute left-0 top-1/2 -translate-y-1/2 w-8 h-[1px] bg-white/45" />
            </motion.div>

            <span className="font-mono text-[8px] tracking-[0.2em] text-white/45 hidden md:block">DATA.BLK_02</span>
          </div>
          <h3 className="text-5xl md:text-7xl lg:text-9xl font-medium tracking-tighter text-white leading-[0.9] max-w-4xl">
            <BlurText text={'Proof of\nWork.'} stagger={0.12} />
          </h3>
        </div>
        <p className="text-white/80 max-w-sm text-lg md:text-xl font-light tracking-wide leading-[1.7] pb-4">
          <ScrollRevealText text="Seven projects. Built at the intersection of intelligence and design." />
        </p>
      </div>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: '-200px' }}
        className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-14 md:gap-y-48"
      >
        {projects.map((project, idx) => (
          <motion.div
            key={project.id}
            variants={itemVariants}
            data-fx-group
            className={`group relative flex flex-col gap-6 p-4 md:p-8 border border-white/[0.02] hover:border-white/[0.08] bg-black/20 backdrop-blur-sm transition-colors duration-700 ${idx % 2 !== 0 ? 'md:mt-48' : ''}`}
          >
            {/* Technical Header for Card */}
            <div className="flex justify-between items-end border-b border-white/[0.05] pb-3 mb-2">
              <div className="flex flex-col gap-1">
                <span className="font-mono text-[8px] text-white/50 tracking-widest uppercase">
                  PRJ_ID: {project.id}.00{idx + 1}
                </span>
                <span className="text-white/40 font-mono text-[7px] tracking-[0.3em] uppercase hidden md:block">
                  SYS.RENDER_READY
                </span>
              </div>
              <div className="flex gap-1.5 opacity-40 group-hover:opacity-100 transition-opacity duration-500">
                <div className="w-1 h-1 bg-white/40" />
                <div className="w-1 h-1 border border-white/40" />
                <div className="w-1 h-1 border border-[#8B5CF6]/60" />
              </div>
            </div>

            {/* Image Container with Technical Corners: wipes open from the bottom when it scrolls in,
                then tilts towards the mouse */}
            <TiltMedia className="relative" >
            <WipeReveal
              data-cursor-label={project.links ? 'Live' : 'Private'}
              className="relative aspect-[4/5] overflow-hidden bg-white/[0.01] border border-white/[0.02]"
            >
              {/* Corner Accents */}
              <div className="absolute top-0 left-0 w-4 h-4 border-t-[1px] border-l-[1px] border-white/20 z-20 pointer-events-none transition-all duration-700 group-hover:scale-125 group-hover:border-white/60" />
              <div className="absolute top-0 right-0 w-4 h-4 border-t-[1px] border-r-[1px] border-white/20 z-20 pointer-events-none transition-all duration-700 group-hover:scale-125 group-hover:border-white/60" />
              <div className="absolute bottom-0 left-0 w-4 h-4 border-b-[1px] border-l-[1px] border-white/20 z-20 pointer-events-none transition-all duration-700 group-hover:scale-125 group-hover:border-white/60" />
              <div className="absolute bottom-0 right-0 w-4 h-4 border-b-[1px] border-r-[1px] border-white/20 z-20 pointer-events-none transition-all duration-700 group-hover:scale-125 group-hover:border-white/60" />

              <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center z-20 opacity-0 group-hover:opacity-30 transition-all duration-1000">
                <div className="w-[1px] h-full bg-white/50" />
                <div className="h-[1px] w-full bg-white/50 absolute" />
                <div className="w-4 h-4 border border-white/50 rounded-full absolute" />
              </div>

              <div className="pointer-events-none absolute inset-0 bg-black/40 z-10 group-hover:bg-transparent transition-colors duration-[1.5s] ease-out" />
              <ParallaxLayer>
                <ProjectImage src={project.image} alt={project.title} />
              </ParallaxLayer>
            </WipeReveal>
            </TiltMedia>

            {/* Typography & Content */}
            <div className="relative z-20 flex flex-col gap-4 px-2">
              <div className="flex justify-between items-baseline border-b border-white/[0.04] pb-4 group-hover:border-white/20 transition-colors duration-700">
                <h4 className="text-3xl md:text-4xl font-medium text-white tracking-tighter">
                  <ScrambleText text={project.title} replayOnHover />
                </h4>
                <span className="text-white/20 font-mono text-[10px] tracking-widest uppercase">
                  (0{idx + 1})
                </span>
              </div>

              <div className="flex flex-col md:flex-row justify-between gap-6 pt-2">
                <p className="text-white/55 text-[10px] uppercase tracking-[0.2em] font-medium w-1/3">
                  {project.category}
                </p>
                <p className="text-white/50 text-base md:text-lg font-light leading-relaxed md:w-2/3">
                  {project.description}
                </p>
              </div>

              {/* Links, or the private-link notice */}
              {project.links ? (
                <div className="flex flex-wrap items-center gap-6 pt-4 mt-2 border-t border-white/[0.04]">
                  {project.links.map((link) => (
                    <a
                      key={link.href}
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group/link relative inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-white/60 hover:text-white transition-colors"
                    >
                      {link.label}
                      <ArrowUpRight className="w-3 h-3 transition-transform group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5" />
                      <span className="absolute -bottom-1 left-0 w-full h-px bg-[#8B5CF6] scale-x-0 group-hover/link:scale-x-100 transition-transform origin-left" />
                    </a>
                  ))}
                </div>
              ) : (
                <div className="flex items-center gap-2 pt-4 mt-2 border-t border-white/[0.04] font-mono text-[10px] uppercase tracking-[0.2em] text-white/55">
                  <Lock className="w-3 h-3 shrink-0" />
                  Link made private for a while
                </div>
              )}
            </div>
          </motion.div>
        ))}
      </motion.div>

      {/* Recent Builds: simple rows with links */}
      <div className="mt-24 md:mt-56">
        <div className="flex items-center gap-6 mb-8 md:mb-12 w-full">
          <div className="flex flex-col gap-1">
            <h3 className="text-[10px] uppercase tracking-[0.3em] text-white/60 font-medium relative flex items-center gap-3">
              <span className="w-1 h-1 border-[1px] border-[#8B5CF6]/60 rounded-full" />
              <ScrambleText text="02.B // Recent Builds" />
            </h3>
            <span className="font-mono text-[8px] tracking-[0.2em] text-white/45 pl-4">SEC.02_LOG</span>
          </div>
          <motion.div initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: 1.6, ease: [0.76, 0, 0.24, 1] }} className="flex-1 h-[1px] bg-white/[0.12] relative mx-4 origin-left">
            <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1 h-1 bg-white/45 rounded-full" />
            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-8 h-[1px] bg-white/45" />
          </motion.div>
        </div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-100px' }}
          className="flex flex-col border-t border-white/[0.06]"
        >
          {recentProjects.map((project) => (
            <motion.div
              key={project.id}
              variants={itemVariants}
              data-fx-group
              className="group grid grid-cols-1 md:grid-cols-[4rem_minmax(0,1fr)_minmax(0,1.6fr)] gap-4 md:gap-12 py-10 md:py-14 border-b border-white/[0.06] hover:border-white/20 transition-colors duration-700"
            >
              <span className="font-mono text-[10px] text-white/20 tracking-widest md:pt-3">({project.id})</span>

              <div className="flex flex-col gap-3">
                <h4 className="text-3xl md:text-4xl font-medium text-white tracking-tighter">
                  <ScrambleText text={project.title} replayOnHover />
                </h4>
                <p className="text-white/55 text-[10px] uppercase tracking-[0.2em] font-medium">
                  {project.category}
                </p>
              </div>

              <div className="flex flex-col gap-6">
                <p className="text-white/50 text-base md:text-lg font-light leading-relaxed">
                  {project.description}
                </p>
                <div className="flex flex-wrap items-center justify-between gap-6">
                  <div className="flex flex-wrap gap-2">
                    {project.stack.map((tech) => (
                      <span
                        key={tech}
                        className="px-2.5 py-1 border border-white/[0.08] font-mono text-[9px] uppercase tracking-widest text-white/60"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                  <div className="flex items-center gap-6">
                    {project.links.map((link) => (
                      <a
                        key={link.href}
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group/link relative inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-white/60 hover:text-white transition-colors"
                      >
                        {link.label}
                        <ArrowUpRight className="w-3 h-3 transition-transform group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5" />
                        <span className="absolute -bottom-1 left-0 w-full h-px bg-[#8B5CF6] scale-x-0 group-hover/link:scale-x-100 transition-transform origin-left" />
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
