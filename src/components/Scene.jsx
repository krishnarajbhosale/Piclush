import React, { Suspense, useEffect, useRef, useState } from "react";

/* ================================================================
   PICLUSH MEDIA AGENCY — 3D Website Concept v3 "Living Wordmark"
   Palette discipline: near-monochrome ink & bone editorial base,
   iridescent violet→ice→pink used as a single controlled accent.
   Piclush Pink #F216A4 survives only as the brand's "dot" device,
   the logo, and one gradient word per section.
   - Display: Baloo 2 · Accent words: Playfair Display italic
   - Signature: 3D glass `.piclush` wordmark with glowing pink dot
     + particle stream (see HeroScene.jsx) + aurora + grain
   - Extraordinary bits: custom trailing cursor, kinetic type wall,
     mouse-spotlight cards, count-up stats.
   ================================================================ */

/* Lazy client-only load: keeps three.js out of the first-paint bundle;
   the CSS .hero-glow radial acts as the fallback while it streams in. */
const HeroScene = React.lazy(() => import("./HeroScene.jsx"));

/* ---------- real project cover images (bundled from src/assets) ---------- */
import imgMargarets from "../assets/Margarets.png";
import imgKafila from "../assets/Kafila.jpg";
import imgMeladen from "../assets/Meladen.jpeg";
import imgStrydeeva from "../assets/Strydeeva.png";
import imgWadhwa from "../assets/WadhwaEvents.png";
import imgJpel from "../assets/JPEL.jpg";
import imgKrishchem from "../assets/Krishchem.png";
import imgMobikoo from "../assets/Mobikoo.png";
import heroBg from "../assets/HeroBackground.png";
const SERVICES = [
  {
    name: ".meta ads",
    desc: "Full-funnel Facebook & Instagram campaigns — prospecting, retargeting and lead gen engineered around ROAS, not vanity metrics.",
  },
  {
    name: ".google ads",
    desc: "Search, Display & Performance Max built to capture high-intent demand the moment people look for you.",
  },
  {
    name: ".seo",
    desc: "Technical fixes plus content that compounds — organic traffic that keeps working after the ad budget stops.",
  },
  {
    name: ".social media",
    desc: "Content calendars, reels and community management that keep your brand alive every single day.",
  },
  {
    name: ".web development",
    desc: "Fast, conversion-first websites and landing pages in React & WordPress — built to turn visits into enquiries.",
  },
  {
    name: ".creator mgmt",
    desc: "Piclush Fam — creator onboarding, brand collabs and influencer campaigns managed end to end.",
  },
  {
    name: ".branding",
    desc: "Identity, brochures and ad creatives that make your brand unmistakable across every touchpoint.",
  },
];

const WORK = [
  { name: ".margaret's beauty bar", tag: "Beauty · Bilingual · Mexico / US", url: "https://margaretsbeautybar.com", seed: "beauty-bar", img: imgMargarets },
  { name: ".kafil adventures", tag: "Travel & Tourism", url: "https://kafiladventures.com", seed: "adventure-travel", img: imgKafila },
  { name: ".meladen perfumes", tag: "Fragrance · E-commerce", url: "https://meladenperfumes.com", seed: "perfume-lux", img: imgMeladen },
  { name: ".strydeeva", tag: "Fashion · E-commerce", url: "https://strydeeva.com", seed: "fashion-street", img: imgStrydeeva },
  { name: ".wadhwa events", tag: "Events & Experiences", url: "https://wadhwaevents.com", seed: "grand-events", img: imgWadhwa },
  { name: ".jpel", tag: "Corporate", url: "https://jpel.in", seed: "corporate-hq", img: imgJpel },
  { name: ".krish chem usa", tag: "Industrial · Export", url: "https://krishchemusa.com", seed: "industry-export", img: imgKrishchem },
  { name: ".mobikoo", tag: "Retail & Commerce", url: "https://mobikoo.com", seed: "retail-store" , img: imgMobikoo },
];

const CLIENTS = [
  "HOTEL HARDEO",
  "GROVIIO",
  "JAIKA INSURANCE",
  "NIRWANA PHOTOGRAPHY",
  "ARC FURNITECH",
  "SUDARSHAN TOWERS",
  "MARGARET'S BEAUTY BAR",
  "FLAWLESS MAKEOVER ARTISTRY",
  "DEVANG DEVELOPERS",
];

const STATS = [
  { n: "30+", l: "Brands served" },
  { n: "8", l: "Live websites shipped" },
  { n: "3", l: "Countries — IN · MX · US" },
  { n: "10+", l: "Creators managed" },
];

/* ---------- tilt card + mouse spotlight ---------- */
function Tilt({ children, className }) {
  const ref = useRef(null);
  const onMove = (e) => {
    const el = ref.current;
    if (!el) return;
    const b = el.getBoundingClientRect();
    const x = (e.clientX - b.left) / b.width - 0.5;
    const y = (e.clientY - b.top) / b.height - 0.5;
    el.style.transform = `perspective(900px) rotateY(${x * 7}deg) rotateX(${-y * 7}deg) translateY(-4px)`;
    el.style.setProperty("--mx", `${e.clientX - b.left}px`);
    el.style.setProperty("--my", `${e.clientY - b.top}px`);
  };
  const onLeave = () => {
    if (ref.current)
      ref.current.style.transform = "perspective(900px) rotateY(0deg) rotateX(0deg) translateY(0)";
  };
  return (
    <div ref={ref} className={className} onMouseMove={onMove} onMouseLeave={onLeave}>
      {children}
    </div>
  );
}

/* ---------- eyebrow (styled like "MEDIA AGENCY" in the logo) ---------- */
function Eyebrow({ children }) {
  return (
    <div className="eyebrow">
      <span className="eyebrow-dot" />
      {children}
    </div>
  );
}

/* ---------- stat with count-up ---------- */
function Stat({ n, l }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const m = n.match(/(\d+)(.*)/);
    if (!m) return;
    const target = +m[1];
    const suffix = m[2] || "";
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        const t0 = performance.now();
        const dur = 1500;
        const tick = (now) => {
          const p = Math.min(1, (now - t0) / dur);
          const ease = 1 - Math.pow(1 - p, 3);
          el.textContent = Math.round(target * ease) + suffix;
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      },
      { threshold: 0.6 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [n]);
  return (
    <div className="stat">
      <div className="n" ref={ref}>
        0
      </div>
      <div className="l">{l}</div>
    </div>
  );
}

const NAV_LINKS = [
  { label: "Services", href: "#services" },
  { label: "Work", href: "#work" },
  { label: "Piclush Fam", href: "#fam" },
  { label: "Contact", href: "#contact" },
];

export default function PiclushSite() {
  const cursorDotRef = useRef(null);
  const cursorRingRef = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  /* ================= NAV: scroll state + menu scroll-lock ================= */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    const onKey = (e) => e.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  /* ================= SCROLL REVEALS ================= */
  useEffect(() => {
    const els = document.querySelectorAll(".reveal");
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  /* ================= CUSTOM TRAILING CURSOR (desktop) ================= */
  useEffect(() => {
    if (!window.matchMedia || !window.matchMedia("(pointer: fine)").matches) return;
    const dot = cursorDotRef.current;
    const ring = cursorRingRef.current;
    if (!dot || !ring) return;

    let tx = -100, ty = -100, x = -100, y = -100;
    let scale = 1, targetScale = 1;
    let raf;
    let shown = false;

    const onMove = (e) => {
      tx = e.clientX;
      ty = e.clientY;
      if (!shown) {
        shown = true;
        dot.style.opacity = "1";
        ring.style.opacity = "1";
        x = tx;
        y = ty;
      }
      dot.style.transform = `translate(${tx}px, ${ty}px)`;
    };
    const onOver = (e) => {
      targetScale =
        e.target.closest && e.target.closest("a, button, .svc-card, .work-card")
          ? 2.1
          : 1;
    };
    const loop = () => {
      x += (tx - x) * 0.16;
      y += (ty - y) * 0.16;
      scale += (targetScale - scale) * 0.18;
      ring.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
      raf = requestAnimationFrame(loop);
    };

    window.addEventListener("mousemove", onMove);
    document.addEventListener("mouseover", onOver);
    raf = requestAnimationFrame(loop);
    return () => {
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseover", onOver);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="pl-root">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;700;800&family=Playfair+Display:ital,wght@0,500;0,600;1,500;1,600&family=Inter:wght@400;500;600&display=swap');

        :root {
          --pink: #F216A4;
          --bloom: #FF6BCB;
          --violet: #7C5CFF;
          --ice: #7DE1F5;
          --ink: #07070C;
          --panel: #10101A;
          --line: rgba(242, 239, 244, 0.09);
          --bone: #F2EFF4;
          --mute: #9d99a6;
        }
        html { scroll-behavior: smooth; }
        * { box-sizing: border-box; margin: 0; padding: 0; }
        .pl-root {
          background: var(--ink);
          color: var(--bone);
          font-family: 'Inter', system-ui, sans-serif;
          overflow-x: hidden;
          -webkit-font-smoothing: antialiased;
          position: relative;
        }
        ::selection { background: var(--pink); color: #fff; }
        .f-display { font-family: 'Baloo 2', 'Nunito', system-ui, sans-serif; }
        .f-serif { font-family: 'Playfair Display', Georgia, serif; }
        .wrap { max-width: 1180px; margin: 0 auto; padding: 0 28px; }

        /* ---------- iridescent accent word ---------- */
        .accent-it {
          font-family: 'Playfair Display', Georgia, serif;
          font-style: italic; font-weight: 500;
          background: linear-gradient(100deg, var(--bloom) 0%, #B08CFF 52%, var(--ice) 100%);
          -webkit-background-clip: text; background-clip: text; color: transparent;
          padding-right: .08em;
        }

        /* ---------- aurora backdrop ---------- */
        .aurora { position: fixed; inset: -10%; z-index: 0; pointer-events: none; filter: blur(80px); }
        .aurora::before, .aurora::after {
          content: ''; position: absolute; width: 58vw; height: 58vw; border-radius: 50%;
        }
        .aurora::before {
          background: radial-gradient(circle, rgba(124,92,255,.14), transparent 65%);
          top: -6%; left: -10%;
          animation: aur1 28s ease-in-out infinite alternate;
        }
        .aurora::after {
          background: radial-gradient(circle, rgba(125,225,245,.09), transparent 65%);
          bottom: -12%; right: -8%;
          animation: aur2 34s ease-in-out infinite alternate;
        }
        @keyframes aur1 { to { transform: translate(14vw, 10vh) scale(1.18); } }
        @keyframes aur2 { to { transform: translate(-12vw, -8vh) scale(1.12); } }

        /* ---------- film grain ---------- */
        .grain {
          position: fixed; inset: 0; z-index: 90; pointer-events: none;
          opacity: .5; mix-blend-mode: overlay;
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3CfeComponentTransfer%3E%3CfeFuncA type='linear' slope='0.07'/%3E%3C/feComponentTransfer%3E%3C/filter%3E%3Crect width='180' height='180' filter='url(%23n)'/%3E%3C/svg%3E");
        }

        /* ---------- custom cursor ---------- */
        .cursor-dot, .cursor-ring {
          position: fixed; top: 0; left: 0; z-index: 200;
          pointer-events: none; border-radius: 50%; opacity: 0;
          mix-blend-mode: difference;
        }
        .cursor-dot { width: 6px; height: 6px; margin: -3px 0 0 -3px; background: var(--bone); }
        .cursor-ring { width: 36px; height: 36px; margin: -18px 0 0 -18px; border: 1.5px solid rgba(242,239,244,.5); }
        @media (pointer: coarse) { .cursor-dot, .cursor-ring { display: none; } }

        /* ---------- reveal ---------- */
        .reveal { opacity: 0; transform: translateY(26px); transition: opacity .7s ease, transform .7s ease; }
        .reveal.in { opacity: 1; transform: translateY(0); }
        .d1 { transition-delay: .08s; } .d2 { transition-delay: .16s; }
        .d3 { transition-delay: .24s; } .d4 { transition-delay: .32s; }

        /* ---------- nav (floating glass pill) ---------- */
        .nav {
          position: fixed; top: 0; left: 0; right: 0; z-index: 100;
          padding: 16px 0; transition: padding .35s ease;
        }
        .nav.scrolled { padding: 8px 0; }
        .nav-shell { max-width: 1180px; margin: 0 auto; padding: 0 20px; }
        .nav-inner {
          display: flex; align-items: center; justify-content: space-between; gap: 16px;
          padding: 9px 10px 9px 22px;
          border-radius: 22px;
          background: rgba(13, 13, 21, 0.52);
          border: 1px solid rgba(242, 239, 244, 0.08);
          backdrop-filter: blur(22px) saturate(1.5);
          -webkit-backdrop-filter: blur(22px) saturate(1.5);
          box-shadow: 0 12px 44px rgba(0, 0, 0, 0.38), inset 0 1px 0 rgba(242,239,244,.05);
          transition: background .35s ease, box-shadow .35s ease, border-color .35s ease;
        }
        .nav.scrolled .nav-inner {
          background: rgba(13, 13, 21, 0.8);
          border-color: rgba(242, 239, 244, 0.12);
          box-shadow: 0 16px 54px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(242,239,244,.06);
        }
        .brand { display: flex; flex-direction: column; gap: 3px; text-decoration: none; line-height: 1; }
        .brand-mark { font-family: 'Baloo 2', sans-serif; font-weight: 800; font-size: 24px; color: var(--pink); letter-spacing: -0.5px; line-height: 1; }
        .brand-sub { font-family: 'Playfair Display', Georgia, serif; font-size: 8.5px; letter-spacing: 3.2px; color: var(--bone); opacity: .7; padding-left: 2px; }
        .nav-links { display: flex; gap: 2px; }
        .nav-links a {
          color: var(--mute); text-decoration: none; font-size: 14px; font-weight: 500;
          padding: 9px 16px; border-radius: 999px;
          transition: color .2s, background .2s;
        }
        .nav-links a:hover, .nav-links a:focus-visible { color: var(--bone); background: rgba(242, 239, 244, 0.06); }
        .nav-right { display: flex; align-items: center; gap: 8px; }
        .nav-burger {
          display: none; flex-direction: column; align-items: center; justify-content: center; gap: 5px;
          width: 42px; height: 42px; border-radius: 50%;
          background: rgba(242, 239, 244, 0.06); border: 1px solid rgba(242, 239, 244, 0.12);
          cursor: pointer; transition: background .2s, border-color .2s;
        }
        .nav-burger:hover { background: rgba(242, 239, 244, 0.12); }
        .nav-burger span {
          display: block; width: 17px; height: 1.6px; border-radius: 2px;
          background: var(--bone); transition: transform .3s ease;
        }
        .nav-burger.open span:nth-child(1) { transform: translateY(3.3px) rotate(45deg); }
        .nav-burger.open span:nth-child(2) { transform: translateY(-3.3px) rotate(-45deg); }

        /* ---------- mobile menu ---------- */
        .mobile-menu {
          position: fixed; inset: 0; z-index: 95;
          background: rgba(7, 7, 12, 0.9);
          backdrop-filter: blur(24px); -webkit-backdrop-filter: blur(24px);
          display: flex; flex-direction: column; justify-content: center; gap: 48px;
          padding: 90px 34px 40px;
          opacity: 0; pointer-events: none; transition: opacity .35s ease;
        }
        .mobile-menu.open { opacity: 1; pointer-events: auto; }
        .mm-links { display: flex; flex-direction: column; gap: 6px; }
        .mm-link {
          display: flex; align-items: baseline; gap: 16px; text-decoration: none;
          padding: 8px 0; border-bottom: 1px solid var(--line);
          opacity: 0; transform: translateY(22px);
          transition: opacity .45s ease, transform .45s ease;
        }
        .mobile-menu.open .mm-link { opacity: 1; transform: translateY(0); }
        .mm-index { font-family: 'Playfair Display', serif; font-size: 12px; color: var(--mute); letter-spacing: 2px; }
        .mm-label { font-family: 'Baloo 2', sans-serif; font-weight: 800; font-size: clamp(34px, 9vw, 52px); color: var(--bone); line-height: 1.15; }
        .mm-label .dot { color: var(--pink); }
        .mm-link:active .mm-label, .mm-link:hover .mm-label { color: var(--bloom); }
        .mm-foot {
          display: flex; flex-direction: column; gap: 18px; align-items: flex-start;
          opacity: 0; transform: translateY(22px);
          transition: opacity .45s ease, transform .45s ease;
        }
        .mobile-menu.open .mm-foot { opacity: 1; transform: translateY(0); }
        .mm-tag { font-family: 'Playfair Display', serif; font-style: italic; font-size: 13.5px; color: var(--mute); }
        @media (max-width: 860px) {
          .nav-links, .nav-cta { display: none; }
          .nav-burger { display: flex; }
          .nav-inner { padding: 8px 8px 8px 18px; }
        }
        @media (min-width: 861px) { .mobile-menu { display: none; } }
        .btn {
          display: inline-flex; align-items: center; gap: 8px;
          font-family: 'Baloo 2', sans-serif; font-weight: 700; font-size: 15px;
          padding: 11px 24px; border-radius: 999px; text-decoration: none;
          transition: transform .2s ease, box-shadow .2s ease, background .2s ease, border-color .2s, color .2s;
          cursor: pointer; border: none;
        }
        .btn:focus-visible { outline: 2px solid var(--bone); outline-offset: 3px; }
        .btn-primary { background: var(--bone); color: var(--ink); box-shadow: 0 8px 30px rgba(242, 239, 244, 0.12); }
        .btn-primary:hover { transform: translateY(-2px); background: #fff; box-shadow: 0 14px 44px rgba(242, 239, 244, 0.22); }
        .btn-ghost { background: transparent; color: var(--bone); border: 1px solid rgba(242,239,244,0.22); }
        .btn-ghost:hover { border-color: var(--bone); transform: translateY(-2px); }
        .btn-sm { padding: 9px 20px; font-size: 14px; }

        /* ---------- eyebrow (echoes "MEDIA AGENCY" in the logo) ---------- */
        .eyebrow {
          display: inline-flex; align-items: center; gap: 10px;
          font-family: 'Playfair Display', Georgia, serif;
          font-size: 12px; letter-spacing: 4px; text-transform: uppercase;
          color: var(--bone); opacity: .85;
        }
        .eyebrow-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--pink); box-shadow: 0 0 12px rgba(242,22,164,.8); }

        /* ---------- hero ---------- */
        /* svh avoids the iOS URL-bar jump; vh is the fallback for old browsers */
        .hero { position: relative; min-height: 100vh; min-height: 100svh; display: flex; align-items: center; overflow: hidden; }
        .hero-bg {
          position: absolute; inset: 0; z-index: 0;
          background-size: cover; background-position: center; background-repeat: no-repeat;
          pointer-events: none;
        }
        .hero-bg::after {
          content: ''; position: absolute; inset: 0;
          background: linear-gradient(to right, rgba(7,7,12,.90), rgba(7,7,12,.55) 55%, rgba(7,7,12,.72)),
                      linear-gradient(to bottom, rgba(7,7,12,.55), transparent 30%, transparent 70%, var(--ink));
        }
        .hero-glow {
          position: absolute; z-index: 0; width: 640px; height: 640px; border-radius: 50%;
          right: -6%; top: 50%; transform: translateY(-50%);
          background: radial-gradient(circle, rgba(124,92,255,.20), rgba(125,225,245,.08) 45%, transparent 70%);
          filter: blur(40px); pointer-events: none;
        }
        .hero-canvas { position: absolute; inset: 0; z-index: 1; }
        @media (max-width: 860px) { .hero-glow { right: 50%; transform: translate(50%,-50%); top: 34%; width: 420px; height: 420px; } }
        .hero-fade { position: absolute; left: 0; right: 0; bottom: 0; height: 180px; z-index: 2; background: linear-gradient(to bottom, transparent, var(--ink)); pointer-events: none; }
        .hero-inner { position: relative; z-index: 3; width: 100%; padding-top: 68px; pointer-events: none; }
        .hero-copy { max-width: 680px; pointer-events: auto; }
        .hero h1 {
          font-family: 'Baloo 2', sans-serif; font-weight: 800;
          font-size: clamp(46px, 7.6vw, 94px);
          line-height: 1.02; letter-spacing: -0.015em;
          margin: 22px 0 24px;
        }
        .hero h1 .accent-it { font-weight: 600; }
        .hero p.sub { font-size: 17px; line-height: 1.7; color: var(--mute); max-width: 520px; margin-bottom: 36px; }
        .hero-ctas { display: flex; gap: 14px; flex-wrap: wrap; }
        .scroll-hint {
          position: absolute; bottom: 26px; left: 50%; transform: translateX(-50%);
          z-index: 3; display: flex; flex-direction: column; align-items: center; gap: 8px;
          color: var(--mute); font-size: 11px; letter-spacing: 3px; text-transform: uppercase;
          pointer-events: none;
        }
        .scroll-line { width: 1px; height: 42px; background: linear-gradient(to bottom, var(--bone), transparent); animation: drip 2s ease-in-out infinite; }
        @keyframes drip { 0%,100% { opacity:.3; transform: scaleY(.6); transform-origin: top; } 50% { opacity:1; transform: scaleY(1); } }

        /* ---------- marquee ---------- */
        .marquee-block { border-top: 1px solid var(--line); border-bottom: 1px solid var(--line); padding: 22px 0; overflow: hidden; position: relative; z-index: 2; }
        .marquee-label { text-align: center; font-family: 'Playfair Display', serif; font-size: 11px; letter-spacing: 3.5px; color: var(--mute); text-transform: uppercase; margin-bottom: 16px; }
        .marquee { overflow: hidden; position: relative; }
        .marquee-track { display: flex; gap: 54px; width: max-content; animation: scrollx 30s linear infinite; will-change: transform; }
        .marquee:hover .marquee-track { animation-play-state: paused; }
        @keyframes scrollx { to { transform: translateX(-50%); } }
        .mq-item { display: flex; align-items: center; gap: 54px; font-family: 'Baloo 2', sans-serif; font-weight: 700; font-size: 17px; color: rgba(242,239,244,.55); white-space: nowrap; }
        .mq-dot { color: rgba(242,239,244,.3); font-size: 13px; }

        /* ---------- sections ---------- */
        .section { padding: 110px 0; position: relative; }
        .section-head { margin-bottom: 56px; }
        .section-head h2 { font-family: 'Baloo 2', sans-serif; font-weight: 800; font-size: clamp(34px, 4.6vw, 58px); letter-spacing: -0.01em; margin-top: 16px; line-height: 1.08; }
        .section-head p.lead { color: var(--mute); font-size: 16px; line-height: 1.7; max-width: 560px; margin-top: 16px; }
        .glow { position: absolute; border-radius: 50%; filter: blur(120px); pointer-events: none; }

        /* ---------- services (mouse spotlight) ---------- */
        .svc-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px; }
        .svc-card {
          background: var(--panel); border: 1px solid var(--line); border-radius: 20px;
          padding: 30px 26px; position: relative; overflow: hidden;
          transition: transform .25s ease, border-color .25s ease, box-shadow .25s ease;
          will-change: transform;
        }
        .svc-card::before {
          content: ''; position: absolute; inset: 0; border-radius: inherit;
          background: radial-gradient(240px circle at var(--mx, 50%) var(--my, 50%), rgba(242,239,244,.07), transparent 65%);
          opacity: 0; transition: opacity .3s; pointer-events: none;
        }
        .svc-card:hover { border-color: rgba(242,239,244,.28); box-shadow: 0 18px 50px rgba(0,0,0,.45); }
        .svc-card:hover::before { opacity: 1; }
        .svc-card h3 { font-family: 'Baloo 2', sans-serif; font-weight: 700; font-size: 23px; margin-bottom: 12px; }
        .svc-card h3 .dot { color: var(--pink); }
        .svc-card p { color: var(--mute); font-size: 14.5px; line-height: 1.65; }

        /* ---------- work ---------- */
        .work-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 18px; }
        .work-card {
          background: var(--panel); border: 1px solid var(--line); border-radius: 20px;
          display: flex; flex-direction: column;
          text-decoration: none; position: relative; overflow: hidden;
          transition: transform .25s ease, border-color .25s ease, box-shadow .25s ease;
        }
        .work-card:hover { border-color: rgba(242,239,244,.3); box-shadow: 0 22px 60px rgba(0,0,0,.5); transform: translateY(-5px); }
        .work-cover { position: relative; aspect-ratio: 16 / 10; overflow: hidden; background: linear-gradient(140deg, rgba(124,92,255,.22), rgba(125,225,245,.14)); }
        .work-cover img {
          width: 100%; height: 100%; object-fit: contain; display: block;
          padding: 26px 28px;
          filter: grayscale(.85) contrast(1.02) brightness(.95);
          transform: scale(1);
          transition: filter .4s ease, transform .5s ease;
        }
        .work-cover-tint {
          position: absolute; inset: 0;
          background: linear-gradient(150deg, rgba(124,92,255,.28), rgba(125,225,245,.16));
          mix-blend-mode: color; pointer-events: none;
          opacity: .55; transition: opacity .4s ease;
        }
        .work-card:hover .work-cover-tint { opacity: 0; }
        .work-cover::after {
          content: ''; position: absolute; inset: 0;
          background: linear-gradient(to top, rgba(16,16,26,.55), transparent 60%);
          pointer-events: none;
        }
        .work-card:hover .work-cover img { filter: grayscale(0) contrast(1.05) brightness(1); transform: scale(1.05); }
        .work-body { padding: 20px 22px 22px; display: flex; flex-direction: column; justify-content: space-between; flex: 1; gap: 18px; }
        .work-tag { font-family: 'Playfair Display', serif; font-size: 10.5px; letter-spacing: 2.5px; text-transform: uppercase; color: var(--mute); }
        .work-name { font-family: 'Baloo 2', sans-serif; font-weight: 700; font-size: 19px; color: var(--bone); line-height: 1.2; margin-top: 10px; }
        .work-name .dot { color: var(--pink); }
        .work-foot { display: flex; align-items: center; justify-content: space-between; }
        .work-domain { font-size: 12px; color: var(--mute); }
        .work-arrow { width: 30px; height: 30px; border-radius: 50%; border: 1px solid var(--line); display: grid; place-items: center; color: var(--bone); font-size: 13px; transition: background .25s, transform .25s, border-color .25s, color .25s; }
        .work-card:hover .work-arrow { background: var(--bone); border-color: var(--bone); color: var(--ink); transform: rotate(45deg); }

        /* ---------- kinetic type wall ---------- */
        .kinetic { padding: 60px 0 20px; overflow: hidden; user-select: none; position: relative; z-index: 2; }
        .k-row {
          display: flex; white-space: nowrap;
          font-family: 'Baloo 2', sans-serif; font-weight: 800;
          font-size: clamp(64px, 9.5vw, 150px); line-height: 1.08; letter-spacing: .01em;
        }
        .k-row span { padding-right: 48px; animation: kslide 38s linear infinite; }
        .k-a span { color: transparent; -webkit-text-stroke: 1px rgba(242,239,244,.25); }
        .k-b span { color: rgba(242,239,244,.045); -webkit-text-stroke: 1px rgba(255,107,203,.22); animation-direction: reverse; animation-duration: 46s; }
        @keyframes kslide { to { transform: translateX(-100%); } }

        /* ---------- fam ---------- */
        .fam { display: grid; grid-template-columns: 1.05fr .95fr; gap: 60px; align-items: center; }
        .fam h2 { font-family: 'Baloo 2', sans-serif; font-weight: 800; font-size: clamp(32px, 4.2vw, 52px); margin: 16px 0 18px; line-height: 1.08; }
        .fam p { color: var(--mute); font-size: 16px; line-height: 1.75; margin-bottom: 26px; }
        .fam-points { list-style: none; display: grid; gap: 12px; margin-bottom: 32px; }
        .fam-points li { display: flex; gap: 12px; align-items: baseline; color: var(--bone); font-size: 15px; }
        .fam-points .dot { color: var(--pink); font-family: 'Baloo 2', sans-serif; font-weight: 800; }
        .fam-visual { position: relative; height: 380px; }
        .fam-card {
          position: absolute; width: 240px; border-radius: 22px; padding: 22px;
          background: linear-gradient(160deg, rgba(124,92,255,.12), rgba(16,16,26,.92) 60%);
          border: 1px solid rgba(242,239,244,.14);
          backdrop-filter: blur(6px);
          animation: floaty 6s ease-in-out infinite;
        }
        .fam-card .avatar {
          width: 56px; height: 56px; border-radius: 50%; margin-bottom: 14px; padding: 2px;
          background: conic-gradient(from 180deg, var(--violet), var(--ice), var(--bloom), var(--violet));
        }
        .fam-card .avatar img { width: 100%; height: 100%; border-radius: 50%; object-fit: cover; display: block; border: 2px solid var(--panel); }
        .fam-card .handle { font-family: 'Baloo 2', sans-serif; font-weight: 700; font-size: 17px; }
        .fam-card .niche { font-family: 'Playfair Display', serif; font-size: 10.5px; letter-spacing: 2.5px; text-transform: uppercase; color: var(--mute); margin-top: 4px; }
        .fc1 { top: 0; left: 6%; z-index: 3; }
        .fc2 { top: 26%; right: 2%; z-index: 2; animation-delay: 1.6s; }
        .fc3 { bottom: 0; left: 18%; z-index: 1; animation-delay: 3.2s; }
        @keyframes floaty { 0%,100% { transform: translateY(0) rotate(-1.5deg); } 50% { transform: translateY(-14px) rotate(1.5deg); } }

        /* ---------- stats ---------- */
        .stats { border-top: 1px solid var(--line); border-bottom: 1px solid var(--line); position: relative; z-index: 2; }
        .stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); }
        .stat { padding: 46px 20px; text-align: center; border-left: 1px solid var(--line); }
        .stat:first-child { border-left: none; }
        .stat .n { font-family: 'Baloo 2', sans-serif; font-weight: 800; font-size: clamp(36px, 4vw, 52px); color: var(--bone); line-height: 1; }
        .stat .l { font-family: 'Playfair Display', serif; font-size: 11px; letter-spacing: 2.5px; text-transform: uppercase; color: var(--mute); margin-top: 10px; }

        /* ---------- cta ---------- */
        .cta { text-align: center; position: relative; overflow: hidden; }
        .cta h2 { font-family: 'Baloo 2', sans-serif; font-weight: 800; font-size: clamp(44px, 7vw, 84px); line-height: 1.05; margin: 20px 0 18px; }
        .cta p { color: var(--mute); font-size: 17px; max-width: 480px; margin: 0 auto 40px; line-height: 1.7; }
        .cta-btns { display: flex; gap: 14px; justify-content: center; flex-wrap: wrap; }
        .cta-ring { position: absolute; top: 50%; left: 50%; transform: translate(-50%,-50%); width: 560px; height: 560px; border: 1px solid rgba(242,239,244,.12); border-radius: 50%; pointer-events: none; animation: pulse 4s ease-in-out infinite; }
        .cta-ring.r2 { width: 760px; height: 760px; animation-delay: 2s; border-color: rgba(124,92,255,.16); }
        @keyframes pulse { 0%,100% { opacity:.25; transform: translate(-50%,-50%) scale(.96); } 50% { opacity:.7; transform: translate(-50%,-50%) scale(1); } }

        /* ---------- footer (floating glass slab) ---------- */
        .footer { padding: 30px 0 26px; position: relative; z-index: 2; }
        .footer-panel {
          position: relative; overflow: hidden;
          border-radius: 28px;
          background: rgba(13, 13, 21, 0.52);
          border: 1px solid rgba(242, 239, 244, 0.08);
          backdrop-filter: blur(22px) saturate(1.5);
          -webkit-backdrop-filter: blur(22px) saturate(1.5);
          box-shadow: 0 12px 44px rgba(0, 0, 0, 0.38), inset 0 1px 0 rgba(242,239,244,.05);
          padding: 46px 44px 28px;
        }
        .footer-watermark {
          position: absolute; left: 50%; bottom: -0.28em; transform: translateX(-50%);
          z-index: 0; pointer-events: none; white-space: nowrap; user-select: none;
          font-family: 'Baloo 2', sans-serif; font-weight: 800; line-height: 1;
          font-size: clamp(110px, 18vw, 250px); letter-spacing: -0.02em;
          color: transparent; -webkit-text-stroke: 1px rgba(242, 239, 244, 0.06);
        }
        .footer-top, .footer-mid, .footer-bar { position: relative; z-index: 1; }
        .footer-top { display: flex; justify-content: space-between; align-items: flex-start; gap: 40px; margin-bottom: 40px; }
        .footer-cta { display: flex; flex-direction: column; align-items: flex-start; gap: 14px; }
        .footer-cta-label { font-family: 'Playfair Display', serif; font-style: italic; font-size: 15px; color: var(--mute); }
        .footer-mid {
          display: grid; grid-template-columns: repeat(4, 1fr); gap: 40px;
          padding: 32px 0; border-top: 1px solid var(--line); border-bottom: 1px solid var(--line);
        }
        .footer-founder { margin-top: 22px; display: flex; flex-direction: column; gap: 3px; }
        .footer-founder .ff-name {
          font-family: 'Baloo 2', sans-serif; font-weight: 800; font-size: 16px;
          color: var(--bone); letter-spacing: -0.01em;
        }
        .footer-founder .ff-role {
          font-family: 'Playfair Display', serif; font-style: italic;
          font-size: 12.5px; color: var(--mute);
        }
        .footer h4 { font-family: 'Playfair Display', serif; font-size: 11px; letter-spacing: 3px; text-transform: uppercase; color: var(--mute); margin-bottom: 16px; }
        .footer-col a {
          color: var(--bone); text-decoration: none; font-size: 14px; opacity: .8;
          display: block; width: fit-content; margin-bottom: 10px;
          transition: opacity .2s, transform .25s ease;
        }
        .footer-col a:hover { opacity: 1; transform: translateX(4px); }
        .footer-note { display: block; color: var(--mute); font-size: 14px; margin-bottom: 10px; }
        .footer .about { color: var(--mute); font-size: 14px; line-height: 1.7; max-width: 320px; margin-top: 14px; }
        .footer-bar {
          padding-top: 22px; display: flex; justify-content: space-between; align-items: center;
          flex-wrap: wrap; gap: 14px; color: var(--mute); font-size: 12.5px;
        }
        .footer-tagline { color: var(--mute); }
        .footer-tagline .accent-it { font-size: 14px; }
        .to-top {
          display: grid; place-items: center; width: 42px; height: 42px; border-radius: 50%;
          background: rgba(242, 239, 244, 0.06); border: 1px solid rgba(242, 239, 244, 0.12);
          color: var(--bone); text-decoration: none; font-size: 16px;
          transition: background .25s, color .25s, transform .25s;
        }
        .to-top:hover { background: var(--bone); color: var(--ink); transform: translateY(-3px); }

        /* ---------- responsive ---------- */
        @media (max-width: 980px) {
          .svc-grid { grid-template-columns: repeat(2, 1fr); }
          .work-grid { grid-template-columns: repeat(2, 1fr); }
          .fam { grid-template-columns: 1fr; }
          .fam-visual { height: 340px; }
          .stats-grid { grid-template-columns: repeat(2, 1fr); }
          .stat { border-left: none; border-top: 1px solid var(--line); }
          .footer-top { flex-direction: column; }
          .footer-mid { grid-template-columns: repeat(2, 1fr); }
        }
        @media (max-width: 640px) {
          .svc-grid, .work-grid { grid-template-columns: 1fr; }
          .section { padding: 80px 0; }
          .hero-copy { text-align: left; }
          .footer-panel { padding: 34px 24px 22px; border-radius: 22px; }
          .footer-mid { grid-template-columns: 1fr; gap: 28px; }
          .footer-bar { flex-direction: column; align-items: flex-start; }
          .to-top { align-self: flex-end; margin-top: -34px; }
        }
        /* solid-color fallback where backdrop-filter is unsupported */
        @supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
          .nav-inner, .footer-panel { background: rgba(10, 10, 16, 0.94); }
          .mobile-menu { background: rgba(7, 7, 12, 0.98); }
        }
        @media (prefers-reduced-motion: reduce) {
          .reveal { opacity: 1; transform: none; transition: none; }
          .marquee-track, .fam-card, .scroll-line, .cta-ring, .k-row span,
          .aurora::before, .aurora::after { animation: none; }
          .cursor-dot, .cursor-ring { display: none; }
        }
      `}</style>

      {/* ================= ATMOSPHERE LAYERS ================= */}
      <div className="aurora" aria-hidden="true" />
      <div className="grain" aria-hidden="true" />
      <div className="cursor-dot" ref={cursorDotRef} aria-hidden="true" />
      <div className="cursor-ring" ref={cursorRingRef} aria-hidden="true" />

      {/* ================= NAV ================= */}
      <nav className={`nav ${scrolled ? "scrolled" : ""}`}>
        <div className="nav-shell">
          <div className="nav-inner">
            <a href="#top" className="brand" aria-label="Piclush Media Agency — home">
              <span className="brand-mark">.piclush</span>
              <span className="brand-sub">MEDIA&nbsp;AGENCY</span>
            </a>
            <div className="nav-links">
              {NAV_LINKS.map((l) => (
                <a key={l.href} href={l.href}>{l.label}</a>
              ))}
            </div>
            <div className="nav-right">
              <a href="#contact" className="btn btn-primary btn-sm nav-cta">Let's talk</a>
              <button
                type="button"
                className={`nav-burger ${menuOpen ? "open" : ""}`}
                aria-label={menuOpen ? "Close menu" : "Open menu"}
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((v) => !v)}
              >
                <span />
                <span />
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* ================= MOBILE MENU ================= */}
      <div className={`mobile-menu ${menuOpen ? "open" : ""}`} aria-hidden={!menuOpen}>
        <div className="mm-links">
          {NAV_LINKS.map((l, i) => (
            <a
              key={l.href}
              href={l.href}
              className="mm-link"
              style={{ transitionDelay: menuOpen ? `${0.08 + i * 0.06}s` : "0s" }}
              onClick={() => setMenuOpen(false)}
            >
              <span className="mm-index">0{i + 1}</span>
              <span className="mm-label"><span className="dot">.</span>{l.label.toLowerCase()}</span>
            </a>
          ))}
        </div>
        <div className="mm-foot" style={{ transitionDelay: menuOpen ? "0.36s" : "0s" }}>
          <a href="#contact" className="btn btn-primary" onClick={() => setMenuOpen(false)}>
            Start a project ↗
          </a>
          <span className="mm-tag">We don't just market. We make moves.</span>
        </div>
      </div>

      {/* ================= HERO ================= */}
      <header className="hero" id="top">
        <div className="hero-bg" aria-hidden="true" style={{ backgroundImage: `url(${heroBg})` }} />
        <div className="hero-glow" aria-hidden="true" />
        <div className="hero-canvas" aria-hidden="true">
          <Suspense fallback={null}>
            <HeroScene variant="glass" bloom={0.9} streamDensity={400} />
          </Suspense>
        </div>
        <div className="hero-fade" />
        <div className="wrap hero-inner">
          <div className="hero-copy">
            <div className="reveal in">
              <Eyebrow>Performance&nbsp;·&nbsp;Web&nbsp;·&nbsp;Creators</Eyebrow>
            </div>
            <h1 className="reveal in d1">
              Your Growth Partner,
              <br />
              Where Brands <span className="accent-it">Rise.</span>
            </h1>
            <p className="sub reveal in d2">
              Piclush is a full-service media agency building brands through paid
              growth, high-converting websites and creator-led campaigns — from
              Nagpur to the world.
            </p>
            <div className="hero-ctas reveal in d3">
              <a href="#contact" className="btn btn-primary">Start a project ↗</a>
              <a href="#work" className="btn btn-ghost">See the work</a>
            </div>
          </div>
        </div>
        <div className="scroll-hint" aria-hidden="true">
          <span>Scroll</span>
          <span className="scroll-line" />
        </div>
      </header>

      {/* ================= CLIENT MARQUEE ================= */}
      <div className="marquee-block reveal">
        <div className="marquee-label">Trusted by brands across industries</div>
        <div className="marquee">
          <div className="marquee-track">
            {[0, 1].map((dup) => (
              <div className="mq-item" key={dup} aria-hidden={dup === 1}>
                {CLIENTS.map((c) => (
                  <React.Fragment key={c}>
                    <span>{c}</span>
                    <span className="mq-dot">●</span>
                  </React.Fragment>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ================= SERVICES ================= */}
      <section className="section" id="services">
        <div className="glow" style={{ width: 480, height: 480, background: "rgba(124,92,255,.10)", top: -80, right: -160 }} />
        <div className="wrap">
          <div className="section-head reveal">
            <Eyebrow>What we do</Eyebrow>
            <h2>
              Every service, <span className="accent-it">one goal</span> — growth.
            </h2>
            <p className="lead">
              Strategy, media, creative and code under one roof, so your
              marketing actually talks to itself.
            </p>
          </div>
          <div className="svc-grid">
            {SERVICES.map((s, i) => (
              <Tilt className={`svc-card reveal d${(i % 4) + 1}`} key={s.name}>
                <h3>
                  <span className="dot">.</span>
                  {s.name.slice(1)}
                </h3>
                <p>{s.desc}</p>
              </Tilt>
            ))}
          </div>
        </div>
      </section>

      {/* ================= WORK ================= */}
      <section className="section" id="work" style={{ paddingTop: 40 }}>
        <div className="glow" style={{ width: 520, height: 520, background: "rgba(125,225,245,.07)", bottom: -120, left: -180 }} />
        <div className="wrap">
          <div className="section-head reveal">
            <Eyebrow>Selected work</Eyebrow>
            <h2>
              Websites we've <span className="accent-it">shipped live</span>.
            </h2>
            <p className="lead">
              Real businesses, real domains — every one designed, built and
              launched by Piclush. Tap any card to visit.
            </p>
          </div>
          <div className="work-grid">
            {WORK.map((w, i) => (
              <a
                className={`work-card reveal d${(i % 4) + 1}`}
                href={w.url}
                target="_blank"
                rel="noopener noreferrer"
                key={w.name}
              >
                <div className="work-cover">
                  <img
                    src={w.img || `https://picsum.photos/seed/${w.seed}/640/400`}
                    alt={`${w.name.slice(1)} — website by Piclush`}
                    loading="lazy"
                  />
                  <span className="work-cover-tint" />
                </div>
                <div className="work-body">
                  <div>
                    <div className="work-tag">{w.tag}</div>
                    <div className="work-name">
                      <span className="dot">.</span>
                      {w.name.slice(1)}
                    </div>
                  </div>
                  <div className="work-foot">
                    <span className="work-domain">{w.url.replace("https://", "")}</span>
                    <span className="work-arrow">↗</span>
                  </div>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* ================= KINETIC TYPE WALL ================= */}
      <section className="kinetic" aria-hidden="true">
        <div className="k-row k-a">
          <span>MAKE MOVES&nbsp;·&nbsp;PICLUSH&nbsp;·&nbsp;MAKE MOVES&nbsp;·&nbsp;PICLUSH&nbsp;·&nbsp;</span>
          <span>MAKE MOVES&nbsp;·&nbsp;PICLUSH&nbsp;·&nbsp;MAKE MOVES&nbsp;·&nbsp;PICLUSH&nbsp;·&nbsp;</span>
        </div>
        <div className="k-row k-b">
          <span>PERFORMANCE&nbsp;·&nbsp;CREATIVE&nbsp;·&nbsp;CODE&nbsp;·&nbsp;CULTURE&nbsp;·&nbsp;</span>
          <span>PERFORMANCE&nbsp;·&nbsp;CREATIVE&nbsp;·&nbsp;CODE&nbsp;·&nbsp;CULTURE&nbsp;·&nbsp;</span>
        </div>
      </section>

      {/* ================= PICLUSH FAM ================= */}
      <section className="section" id="fam" style={{ paddingTop: 40 }}>
        <div className="wrap fam">
          <div className="reveal">
            <Eyebrow>Piclush Fam</Eyebrow>
            <h2>
              Creators, managed like a <span className="accent-it">label</span>.
            </h2>
            <p>
              Piclush Fam is our creator wing — a growing roster of lifestyle,
              fashion and entertainment talent that we onboard, manage and pair
              with brands for campaigns that feel native, not forced.
            </p>
            <ul className="fam-points">
              <li><span className="dot">.</span>Creator onboarding, agreements & career management</li>
              <li><span className="dot">.</span>Brand collab outreach & campaign execution</li>
              <li><span className="dot">.</span>Content, PR and audience growth for every creator</li>
            </ul>
            <a href="#contact" className="btn btn-ghost">Join the Fam ↗</a>
          </div>
          <div className="fam-visual reveal d2" aria-hidden="true">
            <div className="fam-card fc1">
              <div className="avatar">
                <img src="https://i.pravatar.cc/104?img=47" alt="" loading="lazy" />
              </div>
              <div className="handle">@creator.one</div>
              <div className="niche">Lifestyle</div>
            </div>
            <div className="fam-card fc2">
              <div className="avatar">
                <img src="https://i.pravatar.cc/104?img=12" alt="" loading="lazy" />
              </div>
              <div className="handle">@creator.two</div>
              <div className="niche">Fashion</div>
            </div>
            <div className="fam-card fc3">
              <div className="avatar">
                <img src="https://i.pravatar.cc/104?img=32" alt="" loading="lazy" />
              </div>
              <div className="handle">@creator.three</div>
              <div className="niche">Entertainment</div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= STATS ================= */}
      <section className="stats reveal">
        <div className="wrap">
          <div className="stats-grid">
            {STATS.map((s) => (
              <Stat key={s.l} n={s.n} l={s.l} />
            ))}
          </div>
        </div>
      </section>

      {/* ================= CTA ================= */}
      <section className="section cta" id="contact">
        <div className="cta-ring" aria-hidden="true" />
        <div className="cta-ring r2" aria-hidden="true" />
        <div className="wrap">
          <div className="reveal">
            <Eyebrow>Let's talk</Eyebrow>
          </div>
          <h2 className="reveal d1">
            Ready to <span className="accent-it">make moves?</span>
          </h2>
          <p className="reveal d2">
            Tell us about your brand and get a clear growth plan within 48
            hours — no fluff, no lock-ins.
          </p>
          <div className="cta-btns reveal d3">
            <a href="tel:+918551974461" className="btn btn-primary">Call 85519 74461</a>
            <a
              href="https://wa.me/918551974461"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-ghost"
            >
              WhatsApp us ↗
            </a>
          </div>
        </div>
      </section>

      {/* ================= FOOTER ================= */}
      <footer className="footer">
        <div className="wrap">
          <div className="footer-panel">
            <div className="footer-watermark" aria-hidden="true">.piclush</div>

            <div className="footer-top">
              <div className="footer-brand">
                <a href="#top" className="brand">
                  <span className="brand-mark">.piclush</span>
                  <span className="brand-sub">MEDIA&nbsp;AGENCY</span>
                </a>
                <p className="about">
                  Digital marketing and website development — Pan-India.
                  Performance marketing, high-converting websites and creator
                  management, run out of Nagpur, Maharashtra.
                </p>
                <div className="footer-founder">
                  <span className="ff-name">Aryan</span>
                  <span className="ff-role">Founder &amp; CEO · Piclush Media Agency</span>
                </div>
              </div>
              <div className="footer-cta">
                <span className="footer-cta-label">Have a project in mind?</span>
                <a href="#contact" className="btn btn-primary">Let's talk ↗</a>
              </div>
            </div>

            <div className="footer-mid">
              <div className="footer-col">
                <h4>Explore</h4>
                {NAV_LINKS.map((l) => (
                  <a key={l.href} href={l.href}>{l.label}</a>
                ))}
              </div>
              <div className="footer-col">
                <h4>Reach us</h4>
                <a href="tel:+918551974461">+91 85519 74461</a>
                <a href="tel:+919272442435">+91 92724 42435</a>
                <a href="https://wa.me/918551974461" target="_blank" rel="noopener noreferrer">WhatsApp</a>
                <a href="https://www.piclush.in" target="_blank" rel="noopener noreferrer">piclush.in</a>
              </div>
              <div className="footer-col">
                <h4>Follow</h4>
                <a href="https://instagram.com/piclush.media" target="_blank" rel="noopener noreferrer">@piclush.media</a>
                <a href="https://instagram.com/arrrxynn" target="_blank" rel="noopener noreferrer">@arrrxynn</a>
              </div>
              <div className="footer-col">
                <h4>Studio</h4>
                <span className="footer-note">Nagpur, Maharashtra</span>
                <span className="footer-note">Serving IN · MX · US</span>
                <span className="footer-note">Mon – Sat, 10am – 7pm IST</span>
                <span className="footer-note">GST&nbsp;27CIOPJ3100L1Z7</span>
              </div>
            </div>

            <div className="footer-bar">
              <span>© 2026 Piclush Media Agency. All rights reserved.</span>
              <span className="footer-tagline">We don't just market. We make <span className="accent-it">moves.</span></span>
              <a href="#top" className="to-top" aria-label="Back to top">↑</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
