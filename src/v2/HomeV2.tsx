import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
  type RefObject,
  type ReactNode,
} from "react";
import "./v2.css";
import { about, milestones, profile, roles, socials, works, type Work } from "./data";

/* ------------------------------------------------------------------ */
/*  Small helpers                                                      */
/* ------------------------------------------------------------------ */

const cssVars = (v: Record<string, string | number>) => v as CSSProperties;

function Chars({ text, start = 0, accentFrom }: { text: string; start?: number; accentFrom?: number }) {
  return (
    <>
      {Array.from(text).map((c, i) => (
        <span
          key={i}
          className={`ch${accentFrom !== undefined && i >= accentFrom ? " acc-ch" : ""}`}
          style={cssVars({ "--i": start + i })}
          aria-hidden="true"
        >
          {c === " " ? "\u00a0" : c}
        </span>
      ))}
    </>
  );
}

function Words({ text }: { text: string }) {
  const parts = text.split(" ");
  return (
    <span className="words">
      {parts.map((w, i) => (
        <span key={i} className="w" style={cssVars({ "--i": i })}>
          {w}
          {i < parts.length - 1 ? " " : ""}
        </span>
      ))}
    </span>
  );
}

const Arrow = ({ d = "ur", size = 14 }: { d?: "ur" | "r" | "d"; size?: number }) => {
  const paths = {
    ur: "M4 12L12 4M6 4h6v6",
    r: "M3 8h10M9 4l4 4-4 4",
    d: "M8 3v10M4 9l4 4 4-4",
  } as const;
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d={paths[d]} stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
    </svg>
  );
};

function RollButton({
  href,
  children,
  solid,
  small,
  onClick,
  icon,
  external,
}: {
  href?: string;
  children: ReactNode;
  solid?: boolean;
  small?: boolean;
  onClick?: () => void;
  icon?: ReactNode;
  external?: boolean;
}) {
  const cls = `btn${solid ? " solid" : ""}${small ? " sm" : ""}`;
  const inner = (
    <span className="roll">
      <span>
        {children}
        {icon}
      </span>
      <span aria-hidden="true">
        {children}
        {icon}
      </span>
    </span>
  );
  if (href) {
    return (
      <a
        className={cls}
        href={href}
        onClick={onClick}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        {inner}
      </a>
    );
  }
  return (
    <button type="button" className={cls} onClick={onClick}>
      {inner}
    </button>
  );
}

function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const y = el.getBoundingClientRect().top + window.scrollY - 76;
  window.scrollTo({ top: y, behavior: "smooth" });
}

/* ------------------------------------------------------------------ */
/*  Build context: sections start as wireframes and agents build them  */
/* ------------------------------------------------------------------ */

interface BuildCtx {
  reduced: boolean;
  ready: boolean;
  run: (el: HTMLElement) => void;
}
const BuildContext = createContext<BuildCtx>({ reduced: false, ready: true, run: () => {} });

function Build({
  id,
  className = "",
  children,
  delay = 1250,
}: {
  id?: string;
  className?: string;
  children: ReactNode;
  delay?: number;
}) {
  const ref = useRef<HTMLElement>(null);
  const [on, setOn] = useState(false);
  const { reduced, ready, run } = useContext(BuildContext);

  useEffect(() => {
    if (reduced) {
      setOn(true);
      return;
    }
    if (!ready || on) return;
    const el = ref.current;
    if (!el) return;
    let t: number | undefined;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          run(el);
          t = window.setTimeout(() => setOn(true), delay);
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -10% 0px" },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      if (t) window.clearTimeout(t);
    };
  }, [reduced, ready, on, run, delay]);

  return (
    <section id={id} ref={ref} className={`bld ${on ? "on" : ""} ${className}`}>
      {children}
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  Agents layer                                                       */
/* ------------------------------------------------------------------ */

const AGENTS = [
  { name: "Layout agent", c: "#3d7bff", lines: ["Snapping this to the grid", "Tightening the gutter", "Aligning to the baseline"] },
  { name: "Type agent", c: "#ff5a36", lines: ["Cabinet Grotesk, 800", "Tracking -4.5%", "Mono for the labels"] },
  { name: "Colour agent", c: "#169e5b", lines: ["Volt on charcoal", "Keeping it flat, no glow", "Contrast checks out"] },
  { name: "Motion agent", c: "#c93aa8", lines: ["Easing in over 600ms", "Staggering the letters", "A little overshoot"] },
  { name: "Fredy", c: "#6b4dff", lines: ["Ship it.", "Make it simpler.", "Looks right to me."] },
];

type AgentState = { x: number; y: number; say: string | null; idle: boolean; hidden: boolean };
type SelState = { x: number; y: number; w: number; h: number; on: boolean; c: string };

function useAgents(rootRef: RefObject<HTMLDivElement | null>) {
  const [agents, setAgents] = useState<AgentState[]>(() =>
    AGENTS.map(() => ({ x: 0, y: 0, say: null, idle: true, hidden: true })),
  );
  const [sel, setSel] = useState<SelState>({ x: 0, y: 0, w: 0, h: 0, on: false, c: AGENTS[0].c });
  const busy = useRef(false);
  const timers = useRef<number[]>([]);
  const turn = useRef(0);

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };

  const run = useCallback(
    (section: HTMLElement) => {
      const root = rootRef.current;
      if (!root || busy.current) return;
      const targets = Array.from(section.querySelectorAll<HTMLElement>(".sk")).filter((t) => {
        const r = t.getBoundingClientRect();
        return r.width > 20 && r.height > 8 && r.top < window.innerHeight && r.bottom > 0;
      });
      if (!targets.length) return;
      busy.current = true;
      const base = root.getBoundingClientRect();
      const pos = (t: HTMLElement, jitter = 0.5) => {
        const r = t.getBoundingClientRect();
        return {
          x: r.left - base.left + r.width * (0.15 + Math.random() * 0.7 * jitter * 2) * 0.8,
          y: r.top - base.top + r.height * (0.25 + Math.random() * 0.5),
          r,
        };
      };
      const n = turn.current++;
      // first hop
      setAgents((prev) =>
        prev.map((a, i) => {
          const t = targets[(i * 2 + n) % targets.length];
          const p = pos(t);
          return { ...a, x: p.x, y: p.y, hidden: false, idle: false, say: null };
        }),
      );
      // selection box on one target
      const pick = targets[n % targets.length];
      const pr = pick.getBoundingClientRect();
      const selColor = AGENTS[n % AGENTS.length].c;
      later(() => {
        setSel({
          x: pr.left - base.left,
          y: pr.top - base.top,
          w: pr.width,
          h: pr.height,
          on: true,
          c: selColor,
        });
      }, 450);
      // talk
      later(() => {
        setAgents((prev) =>
          prev.map((a, i) =>
            (i + n) % 2 === 0 ? { ...a, say: AGENTS[i].lines[n % AGENTS[i].lines.length] } : a,
          ),
        );
      }, 700);
      // second hop
      later(() => {
        setAgents((prev) =>
          prev.map((a, i) => {
            const t = targets[(i * 3 + n + 1) % targets.length];
            const p = pos(t);
            return { ...a, x: p.x, y: p.y };
          }),
        );
      }, 1250);
      later(() => {
        setSel((s) => ({ ...s, on: false }));
        setAgents((prev) => prev.map((a) => ({ ...a, say: null })));
      }, 2100);
      later(() => {
        setAgents((prev) => prev.map((a) => ({ ...a, idle: true })));
        busy.current = false;
      }, 2500);
    },
    [rootRef],
  );

  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  return { agents, sel, run };
}

function AgentLayer({ agents, sel }: { agents: AgentState[]; sel: SelState }) {
  return (
    <div className="agents" aria-hidden="true">
      <div
        className={`sel ${sel.on ? "on" : ""}`}
        style={cssVars({
          "--c": sel.c,
          transform: `translate(${sel.x}px, ${sel.y}px)`,
          width: `${sel.w}px`,
          height: `${sel.h}px`,
        })}
      >
        <i />
        <i />
        <i />
        <i />
        <b>
          {Math.round(sel.w)} × {Math.round(sel.h)}
        </b>
      </div>
      {agents.map((a, i) => (
        <div
          key={AGENTS[i].name}
          className={`agent ${a.say ? "talking" : ""} ${a.idle ? "idle" : ""}`}
          style={{
            transform: `translate(${a.x}px, ${a.y}px)`,
            opacity: a.hidden ? 0 : undefined,
            transitionDelay: `${i * 70}ms`,
          }}
        >
          <svg width="18" height="20" viewBox="0 0 18 20">
            <path d="M1 1l15 7.5-6.5 1.8L6.7 18z" fill={AGENTS[i].c} stroke="#fff" strokeWidth="1.2" strokeLinejoin="round" />
          </svg>
          <span className="lbl" style={{ background: AGENTS[i].c }}>
            {AGENTS[i].name}
          </span>
          <span className="say" style={{ background: AGENTS[i].c }}>
            {a.say}
          </span>
        </div>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Header                                                             */
/* ------------------------------------------------------------------ */

const NAV = [
  { n: "01", label: "Work", id: "work" },
  { n: "02", label: "About", id: "about" },
  { n: "03", label: "Experience", id: "experience" },
  { n: "04", label: "Contact", id: "contact" },
];

function Header({
  theme,
  setTheme,
  openCmdk,
  active,
}: {
  theme: "dark" | "light";
  setTheme: (t: "dark" | "light") => void;
  openCmdk: () => void;
  active: string;
}) {
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  const go = (id: string) => (e: ReactMouseEvent) => {
    e.preventDefault();
    setMenu(false);
    scrollToId(id);
  };
  return (
    <header className={`hdr ${scrolled ? "scrolled" : ""}`}>
      <div className="wrap hdr-in">
        <a className="brand" href="/" aria-label="Fredy Omoke, home">
          <span className="brand-mark">
            F<i />
          </span>
          <span className="brand-name">
            Fredy Omoke
            <small>{profile.practiceLong}</small>
          </span>
        </a>
        <nav className="nav" aria-label="Main">
          {NAV.map((l) => (
            <a key={l.id} href={`#${l.id}`} onClick={go(l.id)} className={active === l.id ? "active" : ""}>
              <span>{l.n}</span>
              {l.label}
            </a>
          ))}
        </nav>
        <div className="hdr-right">
          <span className="status mono">
            <span className="dot pulse" />
            {profile.status}
          </span>
          <button type="button" className="icon-btn kbd" onClick={openCmdk} aria-label="Search (Command K)">
            <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <circle cx="7" cy="7" r="5" stroke="currentColor" strokeWidth="1.5" />
              <path d="M11 11l3.5 3.5" stroke="currentColor" strokeWidth="1.5" />
            </svg>
            ⌘K
          </button>
          <div className="theme" role="radiogroup" aria-label="Colour theme">
            <button
              type="button"
              role="radio"
              aria-checked={theme === "light"}
              aria-label="Light"
              onClick={() => setTheme("light")}
            >
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <circle cx="8" cy="8" r="3" stroke="currentColor" strokeWidth="1.4" />
                <path d="M8 1v2M8 13v2M1 8h2M13 8h2M3 3l1.4 1.4M11.6 11.6L13 13M3 13l1.4-1.4M11.6 4.4L13 3" stroke="currentColor" strokeWidth="1.4" />
              </svg>
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={theme === "dark"}
              aria-label="Dark"
              onClick={() => setTheme("dark")}
            >
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M13.5 9.5A5.5 5.5 0 016.5 2.5a5.5 5.5 0 107 7z" stroke="currentColor" strokeWidth="1.4" />
              </svg>
            </button>
          </div>
          <span className="talk">
            <RollButton href="#contact" small solid onClick={() => scrollToId("contact")} icon={<Arrow />}>
              Let's talk
            </RollButton>
          </span>
          <button type="button" className="icon-btn menu-btn" onClick={() => setMenu((m) => !m)} aria-expanded={menu} aria-label="Menu">
            {menu ? "Close" : "Menu"}
          </button>
        </div>
      </div>
      {menu && (
        <div className="mobile-menu">
          {NAV.map((l) => (
            <a key={l.id} href={`#${l.id}`} onClick={go(l.id)}>
              <span>{l.n}</span>
              {l.label}
            </a>
          ))}
          <a href={`mailto:${profile.email}`}>
            <span>05</span>Email
          </a>
        </div>
      )}
    </header>
  );
}

/* ------------------------------------------------------------------ */
/*  Hero                                                               */
/* ------------------------------------------------------------------ */

function Hero() {
  const years = `${profile.since}–2026`;
  return (
    <Build className="hero" delay={1100}>
      <div className="wrap">
        <dl className="meta">
          <div className="sk" style={cssVars({ "--d": 0 })}>
            <div>
              <dt>Index</dt>
              <dd>Portfolio — 2027</dd>
            </div>
          </div>
          <div className="sk" style={cssVars({ "--d": 1 })}>
            <div>
              <dt>Name</dt>
              <dd>{profile.name}</dd>
            </div>
          </div>
          <div className="sk" style={cssVars({ "--d": 2 })}>
            <div>
              <dt>Practice</dt>
              <dd>{profile.practice}</dd>
            </div>
          </div>
          <div className="sk" style={cssVars({ "--d": 3 })}>
            <div>
              <dt>Based in</dt>
              <dd>{profile.basedIn}</dd>
            </div>
          </div>
          <div className="sk" style={cssVars({ "--d": 4 })}>
            <div>
              <dt>Status</dt>
              <dd>
                <span className="dot pulse" />
                {profile.status}
              </dd>
            </div>
          </div>
        </dl>

        <h1 className="hero-title" aria-label="Fredy Omoke, product engineer">
          <span className="row">
            <Chars text="PRODUCT" />
          </span>
          <span className="row indent">
            <Chars text="ENGINEER" start={7} accentFrom={7} />
          </span>
        </h1>

        <div className="hero-foot">
          <div className="scroll-cue">
            <span className="mono mute sk-txt">
              {works.length} projects · {years}
            </span>
            <a className="mono sk-txt" href="#work" onClick={(e) => { e.preventDefault(); scrollToId("work"); }}>
              Scroll to explore <span className="arrow"><Arrow d="d" size={12} /></span>
            </a>
          </div>
          <div>
            <div className="sk" style={cssVars({ "--d": 2 })}>
              <p className="hero-lede">
                <Words text={profile.tagline} />
              </p>
            </div>
            <div className="sk box" style={cssVars({ "--d": 4 })}>
              <div className="hero-cta">
                <RollButton href={`mailto:${profile.email}`} solid icon={<Arrow d="r" />}>
                  Get in touch
                </RollButton>
                <RollButton href="#work" onClick={() => scrollToId("work")} icon={<Arrow d="d" />}>
                  See the work
                </RollButton>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Build>
  );
}

/* ------------------------------------------------------------------ */
/*  Reel                                                               */
/* ------------------------------------------------------------------ */

function Reel() {
  const slides = useMemo(() => works.filter((w) => w.image && w.featured), []);
  const [i, setI] = useState(0);
  const [hover, setHover] = useState(false);
  useEffect(() => {
    if (hover) return;
    const t = window.setInterval(() => setI((v) => (v + 1) % slides.length), 3800);
    return () => window.clearInterval(t);
  }, [hover, slides.length]);
  const cur = slides[i];
  return (
    <div
      className="reel cut"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      aria-roledescription="carousel"
      aria-label="Featured work"
    >
      <span className="reel-tag mono">Reel — Featured work</span>
      {slides.map((s, k) => (
        <div key={s.slug} className={`reel-slide ${k === i ? "on" : ""}`} style={{ background: s.tint }} aria-hidden={k !== i}>
          <span className="stripe" />
          <div className="frame">
            <div className="bar">
              <i />
              <i />
              <i />
            </div>
            <img src={s.image} alt={`${s.name} screenshot`} loading={k < 2 ? "eager" : "lazy"} />
          </div>
        </div>
      ))}
      <div className="reel-cap mono">
        <span>
          <b>{cur.name}</b>
          <span className="tagline"> — {cur.tagline}</span>
        </span>
        <span style={{ display: "flex", alignItems: "center" }}>
          {String(i + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}
          <span className="reel-dots">
            {slides.map((s, k) => (
              <button key={s.slug} type="button" className={k === i ? "on" : ""} onClick={() => setI(k)} aria-label={`Show ${s.name}`} />
            ))}
          </span>
        </span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Section head                                                       */
/* ------------------------------------------------------------------ */

function SecHead({ n, title, aside }: { n: string; title: string; aside: string }) {
  return (
    <div className="sec-head">
      <div className="sec-title">
        <span className="sec-num">{n}</span>
        <h2 aria-label={title}>
          <Chars text={title} />
        </h2>
      </div>
      <span className="mono mute sk-txt">{aside}</span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  About                                                              */
/* ------------------------------------------------------------------ */

function About() {
  return (
    <Build id="about" className="sec">
      <div className="wrap">
        <SecHead n="02" title="About" aside="Who's building this" />
        <div className="about">
          <figure className="fig">
            <div className="pic sk img" style={cssVars({ "--d": 0 })}>
              <img src="/v2/fredy.webp" alt="Portrait of Fredy Omoke" loading="lazy" />
            </div>
            <figcaption className="mono mute sk-txt">
              <span>Fig. 01 — Fredy</span>
              <span>{profile.basedIn}</span>
            </figcaption>
          </figure>
          <div className="about-copy">
            {about.paragraphs.map((p, k) => (
              <div key={k} className="sk" style={cssVars({ "--d": k + 1 })}>
                <p>
                  <Words text={p} />
                </p>
              </div>
            ))}
            <dl className="facts">
              <div className="sk" style={cssVars({ "--d": 4 })}>
                <dt>Focus</dt>
                <dd>{about.focus}</dd>
              </div>
              <div className="sk" style={cssVars({ "--d": 5 })}>
                <dt>Based in</dt>
                <dd>{profile.basedIn}</dd>
              </div>
              <div className="sk" style={cssVars({ "--d": 6 })}>
                <dt>Availability</dt>
                <dd>{about.availability}</dd>
              </div>
              <div className="sk" style={cssVars({ "--d": 7 })}>
                <dt>Stack</dt>
                <dd>
                  {about.stack.map((s) => (
                    <span key={s} className="chip">
                      {s}
                    </span>
                  ))}
                </dd>
              </div>
            </dl>
            <div className="about-cta">
              <RollButton href="#contact" onClick={() => scrollToId("contact")} solid icon={<Arrow d="r" />}>
                Get in touch
              </RollButton>
              <RollButton href="/about" icon={<Arrow />}>
                Full story
              </RollButton>
            </div>
          </div>
        </div>
      </div>
    </Build>
  );
}

/* ------------------------------------------------------------------ */
/*  Experience                                                         */
/* ------------------------------------------------------------------ */

function Experience() {
  return (
    <Build id="experience" className="sec">
      <div className="wrap">
        <SecHead n="03" title="Experience" aside={`${roles.length} roles`} />
        <ol className="xp">
          {roles.map((r, k) => (
            <li key={r.org + r.title}>
              <div className="xp-meta sk" style={cssVars({ "--d": 0 })}>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  <span className="mono mute">E/{String(k + 1).padStart(2, "0")}</span>
                  <span className="mono">
                    {r.start === "TODO" ? <span className="chip todo">Start date</span> : r.start} — {r.end}
                  </span>
                  {r.current && (
                    <span className="mono mute" style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span className="dot" /> Current
                    </span>
                  )}
                </div>
              </div>
              <div>
                <div className="sk" style={cssVars({ "--d": 1 })}>
                  <div>
                    <h3>{r.title}</h3>
                    <p className="org">
                      at{" "}
                      {r.href ? (
                        <a href={r.href} target="_blank" rel="noopener noreferrer">
                          {r.org} ↗
                        </a>
                      ) : (
                        <span style={{ color: "var(--ink)" }}>{r.org}</span>
                      )}
                    </p>
                  </div>
                </div>
                <div className="sk" style={cssVars({ "--d": 2 })}>
                  <p className="summary">{r.summary}</p>
                </div>
              </div>
              <div className="xp-side sk" style={cssVars({ "--d": 3 })}>
                <div className="xp-side">
                  <div className="tags">
                    <span className="chip inv">{r.type}</span>
                    <span className="chip">{r.where}</span>
                  </div>
                  <div className="tags">
                    {r.tags.map((t) => (
                      <span key={t} className="chip">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </Build>
  );
}

/* ------------------------------------------------------------------ */
/*  Work                                                               */
/* ------------------------------------------------------------------ */

const PATTERN = ["w7", "w5", "w5", "w7", "w7", "w5", "w5", "w7", "w6"];

function WorkMedia({ w }: { w: Work }) {
  if (w.image) {
    return (
      <div className="frame">
        <div className="bar">
          <i />
          <i />
          <i />
        </div>
        <img src={w.image} alt={`${w.name} screenshot`} loading="lazy" />
      </div>
    );
  }
  return (
    <div className="poster" style={{ color: w.ink ?? "#1e1e1e" }}>
      <span className="mono">{w.cats}</span>
      <span className="big">{w.name}</span>
      <span className="note mono">
        <span>{w.year}</span>
        <span className="chip todo" style={{ color: "inherit", borderColor: "currentColor" }}>
          Screenshot to add
        </span>
      </span>
    </div>
  );
}

function SelectedWork() {
  const featured = works.filter((w) => w.featured);
  const rest = works.filter((w) => !w.featured);
  return (
    <Build id="work" className="sec">
      <div className="wrap">
        <SecHead n="01" title="Selected work" aside={`${featured.length} of ${works.length} projects`} />
        <div className="grid">
          {featured.map((w, k) => {
            const main = w.live ?? w.caseStudy ?? w.code ?? "#work";
            const ext = main.startsWith("http");
            return (
              <article key={w.slug} id={`w-${w.slug}`} className={`card ${PATTERN[k % PATTERN.length]}`}>
                <div className="card-top sk" style={cssVars({ "--d": 0 })}>
                  <div className="card-top" style={{ margin: 0, width: "100%" }}>
                    <span className="num mono">
                      <span className="dot" />
                      {String(k + 1).padStart(2, "0")} — {w.name}
                    </span>
                    <span className="mono mute">
                      {w.cats} · {w.year}
                    </span>
                  </div>
                </div>
                <a
                  href={main}
                  className="media sk img"
                  style={cssVars({ background: w.tint, "--d": 1 })}
                  aria-label={`Open ${w.name}`}
                  {...(ext ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                >
                  <WorkMedia w={w} />
                </a>
                <div className="card-foot">
                  <div className="sk" style={cssVars({ "--d": 2 })}>
                    <div>
                      <h3>{w.name}</h3>
                      <p>{w.tagline}</p>
                      <div className="links">
                        {w.live && (
                          <a className="chip" href={w.live} target="_blank" rel="noopener noreferrer">
                            Live ↗
                          </a>
                        )}
                        {w.code && (
                          <a className="chip" href={w.code} target="_blank" rel="noopener noreferrer">
                            Code ↗
                          </a>
                        )}
                        {w.caseStudy && (
                          <a className="chip acc" href={w.caseStudy}>
                            Case study
                          </a>
                        )}
                        {!w.live && !w.code && !w.caseStudy && <span className="chip todo">Link to add</span>}
                      </div>
                    </div>
                  </div>
                  <a
                    className="go"
                    href={main}
                    aria-label={`Open ${w.name}`}
                    {...(ext ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  >
                    <Arrow />
                  </a>
                </div>
              </article>
            );
          })}
        </div>

        <div className="also">
          <div className="also-head sk" style={cssVars({ "--d": 3 })}>
            <div style={{ display: "flex", justifyContent: "space-between", width: "100%" }}>
              <span className="mono">Also built</span>
              <a className="mono mute" href="/works">
                All projects ↗
              </a>
            </div>
          </div>
          {rest.map((w, k) => {
            const href = w.live ?? w.caseStudy ?? w.code ?? "#work";
            const ext = href.startsWith("http");
            return (
              <a
                key={w.slug}
                id={`w-${w.slug}`}
                className="row"
                href={href}
                {...(ext ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              >
                <span className="mono mute">{String(featured.length + k + 1).padStart(2, "0")}</span>
                <span className="nm">{w.name}</span>
                <span className="tg">{w.tagline}</span>
                <span className="ct mono mute">
                  {w.cats} · {w.year}
                </span>
                <span className="arr">
                  <Arrow />
                </span>
              </a>
            );
          })}
        </div>
      </div>
    </Build>
  );
}

/* ------------------------------------------------------------------ */
/*  Milestones                                                         */
/* ------------------------------------------------------------------ */

function Milestones() {
  const hack = milestones.filter((m) => m.kind === "Hackathon" || m.kind === "Challenge").length;
  const roleCount = milestones.length - hack;
  return (
    <Build id="milestones" className="sec">
      <div className="wrap">
        <SecHead n="04" title="Milestones" aside={`${milestones.length} entries`} />
        <div className="ms">
          <dl className="ms-count">
            <div className="sk" style={cssVars({ "--d": 0 })}>
              <dt className="mono mute">Hackathons & challenges</dt>
              <dd>{String(hack).padStart(2, "0")}</dd>
            </div>
            <div className="sk" style={cssVars({ "--d": 1 })}>
              <dt className="mono mute">Roles & recognition</dt>
              <dd>{String(roleCount).padStart(2, "0")}</dd>
            </div>
          </dl>
          <ul className="ms-list">
            {milestones.map((m, k) => (
              <li key={m.title} className="sk box" style={cssVars({ "--d": k })}>
                <article className="ms-card">
                  <div className="top">
                    <span className="chip inv">{m.kind}</span>
                    <span className="mono mute">{m.date}</span>
                  </div>
                  <div>
                    <h3>{m.title}</h3>
                    <p className="org mono">{m.org}</p>
                  </div>
                  <p className="body">{m.body}</p>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    {m.status && <span className="chip">{m.status}</span>}
                    {m.placeholder && <span className="chip todo">Result to add</span>}
                  </div>
                  <div className="photo mono">Photo to add</div>
                </article>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Build>
  );
}

/* ------------------------------------------------------------------ */
/*  Guestbook (local only until it has a backend)                      */
/* ------------------------------------------------------------------ */

const PAPERS = [
  { name: "volt", c: "#e4f98a" },
  { name: "lilac", c: "#d9cfff" },
  { name: "pink", c: "#f7c9d9" },
  { name: "mint", c: "#c9ecd9" },
  { name: "bone", c: "#efefef" },
];
type Note = { text: string; name: string; paper: string; mine?: boolean; r: number };
const SEED: Note[] = [
  { text: "Thanks for stopping by. Pin a note and say hi.", name: "Fredy", paper: "#e4f98a", r: -2 },
];

function Guestbook() {
  const [text, setText] = useState("");
  const [name, setName] = useState("");
  const [paper, setPaper] = useState(PAPERS[0].c);
  const [mine, setMine] = useState<Note[]>([]);
  useEffect(() => {
    try {
      const raw = localStorage.getItem("v2-notes");
      if (raw) setMine(JSON.parse(raw));
    } catch {
      /* ignore */
    }
  }, []);
  const pin = () => {
    const t = text.trim();
    if (!t) return;
    const next = [{ text: t.slice(0, 120), name: name.trim().slice(0, 30) || "Anonymous", paper, mine: true, r: Math.random() * 5 - 2.5 }, ...mine];
    setMine(next);
    try {
      localStorage.setItem("v2-notes", JSON.stringify(next));
    } catch {
      /* ignore */
    }
    setText("");
  };
  const all = [...mine, ...SEED];
  return (
    <Build id="guestbook" className="sec">
      <div className="wrap">
        <SecHead n="05" title="Guestbook" aside="Leave a note" />
        <div className="gb">
          <div className="sk box" style={cssVars({ "--d": 0 })}>
            <form
              className="gb-form"
              onSubmit={(e) => {
                e.preventDefault();
                pin();
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span className="mono">New note</span>
                <div className="papers" role="radiogroup" aria-label="Paper colour">
                  {PAPERS.map((p) => (
                    <button
                      key={p.name}
                      type="button"
                      role="radio"
                      aria-checked={paper === p.c}
                      aria-label={p.name}
                      style={{ background: p.c }}
                      onClick={() => setPaper(p.c)}
                    />
                  ))}
                </div>
              </div>
              <label>
                <span className="mono mute">Your note</span>
                <textarea
                  value={text}
                  maxLength={120}
                  placeholder="Say hi, share feedback, drop a thought…"
                  onChange={(e) => setText(e.target.value)}
                />
              </label>
              <span className="mono mute" style={{ alignSelf: "flex-end" }}>
                {text.length}/120
              </span>
              <label>
                <span className="mono mute">Your name</span>
                <input value={name} maxLength={30} placeholder="Optional" onChange={(e) => setName(e.target.value)} />
              </label>
              <button type="submit" className="btn solid" disabled={!text.trim()}>
                <span className="roll">
                  <span>Pin it to the board</span>
                  <span aria-hidden="true">Pin it to the board</span>
                </span>
              </button>
              <p className="mono mute" style={{ margin: 0, lineHeight: 1.6, letterSpacing: "0.06em", textTransform: "none", fontSize: 11 }}>
                Notes stay on this device for now. A shared board needs a small backend.
              </p>
            </form>
          </div>
          <ul className="board">
            {all.map((n, k) => (
              <li key={k} className="sk box" style={cssVars({ "--d": k + 1 })}>
                <figure className="note" style={cssVars({ background: n.paper, "--r": `${n.r}deg` })}>
                  <blockquote>{n.text}</blockquote>
                  <figcaption>
                    <span>— {n.name}</span>
                    {n.mine && <span>Only you</span>}
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Build>
  );
}

/* ------------------------------------------------------------------ */
/*  Footer / contact                                                   */
/* ------------------------------------------------------------------ */

function LagosTime() {
  const [t, setT] = useState("");
  useEffect(() => {
    const fmt = () =>
      setT(
        new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Africa/Lagos" }).format(new Date()),
      );
    fmt();
    const i = window.setInterval(fmt, 30000);
    return () => window.clearInterval(i);
  }, []);
  return <>{t}</>;
}

function Contact() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  };
  const words = Array.from({ length: 4 });
  return (
    <footer id="contact" className="foot">
      <div className="marquee" aria-hidden="true">
        {[0, 1].map((k) => (
          <div key={k} className="marquee-track">
            {words.map((_, i) => (
              <span key={i}>
                Let's build something <i />
              </span>
            ))}
          </div>
        ))}
      </div>
      <Build className="">
        <div className="wrap">
          <div className="sec-head">
            <div className="sec-title" style={{ alignItems: "center" }}>
              <span className="sec-num" style={{ marginBottom: 0 }}>
                Contact
              </span>
              <span className="mono mute">Let's talk</span>
            </div>
            <span className="mono" style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <span className="dot pulse" />
              {profile.status}
            </span>
          </div>
          <div className="contact">
            <div>
              <div className="sk" style={cssVars({ "--d": 0 })}>
                <p className="contact-lede">
                  Got a product in mind, a workflow to automate, or a team that needs a builder who also knows how to get
                  users? My inbox is open.
                </p>
              </div>
              <div className="sk box" style={cssVars({ "--d": 1 })}>
                <button type="button" className="copy-mail" onClick={copy} aria-label={`Copy ${profile.email}`}>
                  {profile.email}
                  <span className="chip">{copied ? "Copied" : "Copy"}</span>
                </button>
              </div>
              <div className="sk box" style={cssVars({ "--d": 2 })}>
                <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                  <RollButton href={`mailto:${profile.email}`} solid icon={<Arrow d="r" />}>
                    Send an email
                  </RollButton>
                  <RollButton href="https://wa.me/2347039662696" external icon={<Arrow />}>
                    WhatsApp
                  </RollButton>
                  <span className="btn" style={{ borderStyle: "dashed", opacity: 0.7 }} title="Add your résumé PDF to enable this">
                    <span className="roll">
                      <span>Résumé (to add)</span>
                      <span aria-hidden="true">Résumé (to add)</span>
                    </span>
                  </span>
                </div>
              </div>
            </div>
            <ul className="soc">
              {socials.map((s, k) => (
                <li key={s.label} className="sk" style={cssVars({ "--d": k + 1 })}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer">
                    <span className="mono mute">{String(k + 1).padStart(2, "0")}</span>
                    <span>{s.label}</span>
                    <span className="mono mute">{s.handle}</span>
                    <span className="arr">
                      <Arrow />
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="legal mono mute">
            <span>© 2027 Fredy Omoke</span>
            <span>
              Lagos <LagosTime />
            </span>
            <span>
              <a href="https://vault.fredyomoke.xyz" target="_blank" rel="noopener noreferrer">
                The Vault ↗
              </a>{" "}
              ·{" "}
              <a href="https://letter.fredyomoke.xyz" target="_blank" rel="noopener noreferrer">
                The Fredy Letter ↗
              </a>
            </span>
          </div>
        </div>
      </Build>
    </footer>
  );
}

/* ------------------------------------------------------------------ */
/*  Command palette                                                    */
/* ------------------------------------------------------------------ */

type Cmd = { label: string; hint: string; run: () => void };

function CommandPalette({ open, onClose, toggleTheme }: { open: boolean; onClose: () => void; toggleTheme: () => void }) {
  const [q, setQ] = useState("");
  const [idx, setIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const cmds: Cmd[] = useMemo(
    () => [
      ...NAV.map((n) => ({ label: n.label, hint: "Section", run: () => scrollToId(n.id) })),
      { label: "Milestones", hint: "Section", run: () => scrollToId("milestones") },
      { label: "Guestbook", hint: "Section", run: () => scrollToId("guestbook") },
      ...works.map((w) => ({ label: w.name, hint: w.cats, run: () => scrollToId(`w-${w.slug}`) })),
      { label: "Copy email", hint: profile.email, run: () => void navigator.clipboard?.writeText(profile.email) },
      { label: "Switch theme", hint: "Light / dark", run: toggleTheme },
      ...socials.map((s) => ({ label: `Open ${s.label}`, hint: s.handle, run: () => window.open(s.href, "_blank", "noopener") })),
    ],
    [toggleTheme],
  );
  const list = cmds.filter((c) => (c.label + " " + c.hint).toLowerCase().includes(q.toLowerCase()));
  useEffect(() => {
    if (open) {
      setQ("");
      setIdx(0);
      window.setTimeout(() => inputRef.current?.focus(), 10);
    }
  }, [open]);
  if (!open) return null;
  const pick = (c?: Cmd) => {
    if (!c) return;
    onClose();
    window.setTimeout(c.run, 30);
  };
  return (
    <div className="cmdk-bg" onClick={onClose}>
      <div className="cmdk" role="dialog" aria-label="Search" onClick={(e) => e.stopPropagation()}>
        <input
          ref={inputRef}
          value={q}
          placeholder="Jump to a section or project…"
          onChange={(e) => {
            setQ(e.target.value);
            setIdx(0);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setIdx((v) => Math.min(v + 1, list.length - 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setIdx((v) => Math.max(v - 1, 0));
            } else if (e.key === "Enter") {
              pick(list[idx]);
            } else if (e.key === "Escape") {
              onClose();
            }
          }}
        />
        <ul>
          {list.map((c, k) => (
            <li key={c.label + k}>
              <button type="button" className={k === idx ? "on" : ""} onMouseEnter={() => setIdx(k)} onClick={() => pick(c)}>
                <span>{c.label}</span>
                <span className="mono mute">{c.hint}</span>
              </button>
            </li>
          ))}
          {!list.length && <li className="mono mute" style={{ padding: 12 }}>Nothing matches</li>}
        </ul>
        <div className="foot-hint mono mute">
          <span>↑↓ to move · Enter to open</span>
          <span>Esc to close</span>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Ask about my work (answers from this page only, no AI backend yet) */
/* ------------------------------------------------------------------ */

type Msg = { me: boolean; text: string; link?: { href: string; label: string } };

function answer(qRaw: string): Msg {
  const q = qRaw.toLowerCase();
  const w = works.find((x) => q.includes(x.name.toLowerCase()) || q.includes(x.slug));
  if (w) {
    const link = w.live ? { href: w.live, label: "Open it" } : w.caseStudy ? { href: w.caseStudy, label: "Case study" } : undefined;
    return { me: false, text: `${w.name}: ${w.tagline}. ${w.cats}, ${w.year}.`, link };
  }
  if (/(contact|email|hire|reach|talk|book|call|project)/.test(q)) {
    return {
      me: false,
      text: `Email ${profile.email} or message on WhatsApp. Fredy is ${profile.status.toLowerCase()}.`,
      link: { href: `mailto:${profile.email}`, label: "Send an email" },
    };
  }
  if (/(stack|tech|tool|language|framework)/.test(q)) {
    return { me: false, text: `Mostly ${about.stack.slice(0, 8).join(", ")}.` };
  }
  if (/(experience|job|role|work history|company|career)/.test(q)) {
    const now = roles.filter((r) => r.current).map((r) => `${r.title} at ${r.org}`);
    return { me: false, text: `Right now: ${now.join("; ")}.` };
  }
  if (/(where|based|location|country|live)/.test(q)) {
    return { me: false, text: `Based in ${profile.basedIn}, working with teams anywhere.` };
  }
  if (/(hackathon|award|achiev|win|ambassador|milestone)/.test(q)) {
    return { me: false, text: milestones.map((m) => `${m.title} (${m.org})`).join("; ") + "." };
  }
  if (/(ai|agent|automation)/.test(q)) {
    const list = works.filter((x) => /ai/i.test(x.cats)).map((x) => x.name);
    return { me: false, text: `AI and agent work: ${list.join(", ")}.` };
  }
  if (/(web3|crypto|blockchain|chain|usdc)/.test(q)) {
    const list = works.filter((x) => /web3|fintech/i.test(x.cats)).map((x) => x.name);
    return { me: false, text: `Fintech and Web3 work: ${list.join(", ")}.` };
  }
  if (/(hi|hello|hey|sup)\b/.test(q)) {
    return { me: false, text: "Hi! Ask me about a project, the stack, or how to reach Fredy." };
  }
  return {
    me: false,
    text: "I only know what's on this page. Try asking about Arcle, The Vault, the stack, or how to reach Fredy.",
  };
}

const PILL_LINES = ["Ask about my work", "What is Arcle?", "Got a project?"];
const SUGS = ["What is Arcle?", "What's your stack?", "Any AI agents?", "How do I reach you?"];

function Ask() {
  const [open, setOpen] = useState(false);
  const [line, setLine] = useState(0);
  const [q, setQ] = useState("");
  const [log, setLog] = useState<Msg[]>([
    { me: false, text: "Hi, I'm the page assistant. Ask about Fredy's projects, stack or how to get in touch." },
  ]);
  const logRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const t = window.setInterval(() => setLine((v) => (v + 1) % PILL_LINES.length), 3200);
    return () => window.clearInterval(t);
  }, []);
  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight, behavior: "smooth" });
  }, [log]);
  const send = (text: string) => {
    const t = text.trim();
    if (!t) return;
    setLog((l) => [...l, { me: true, text: t }]);
    setQ("");
    window.setTimeout(() => setLog((l) => [...l, answer(t)]), 350);
  };
  return (
    <div className="ask">
      {open && (
        <div className="ask-panel" role="dialog" aria-label="Ask about my work">
          <div className="ask-head">
            <span className="mono">Ask about my work</span>
            <button type="button" className="icon-btn" onClick={() => setOpen(false)} aria-label="Close">
              ✕
            </button>
          </div>
          <div className="ask-log" ref={logRef}>
            {log.map((m, k) => (
              <div key={k} className={`msg ${m.me ? "me" : "bot"}`}>
                {m.text}
                {m.link && (
                  <>
                    {" "}
                    <a href={m.link.href} {...(m.link.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                      {m.link.label}
                    </a>
                  </>
                )}
              </div>
            ))}
          </div>
          <div className="ask-sugs">
            {SUGS.map((s) => (
              <button key={s} type="button" onClick={() => send(s)}>
                {s}
              </button>
            ))}
          </div>
          <form
            className="ask-input"
            onSubmit={(e) => {
              e.preventDefault();
              send(q);
            }}
          >
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Type a question…" aria-label="Your question" />
            <button type="submit" className="btn solid sm">
              <span className="roll">
                <span>Ask</span>
                <span aria-hidden="true">Ask</span>
              </span>
            </button>
          </form>
        </div>
      )}
      <button type="button" className="ask-pill" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        <span className="ic">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <rect x="3" y="5" width="14" height="10" stroke="currentColor" strokeWidth="1.6" />
            <path d="M10 2v3M7 9h.01M13 9h.01M7.5 12h5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" />
          </svg>
        </span>
        <span className="tx">{open ? "Close" : PILL_LINES[line]}</span>
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Loader                                                             */
/* ------------------------------------------------------------------ */

function Loader({ onDone }: { onDone: () => void }) {
  const [n, setN] = useState(0);
  const [done, setDone] = useState(false);
  const [gone, setGone] = useState(false);
  useEffect(() => {
    const start = performance.now();
    const dur = 1100;
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / dur);
      setN(Math.round((1 - Math.pow(1 - p, 3)) * 100));
      if (p < 1) raf = requestAnimationFrame(tick);
      else {
        window.setTimeout(() => {
          setDone(true);
          onDone();
        }, 150);
        window.setTimeout(() => setGone(true), 1100);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [onDone]);
  if (gone) return null;
  return (
    <div className={`loader ${done ? "done" : ""}`} aria-hidden="true">
      <span className="mono mute">Loading index</span>
      <span className="count">{String(n).padStart(3, "0")}</span>
      <div className="barline" style={{ width: `${n}%` }} />
      <div className="row mono">
        <span>Fredy Omoke</span>
        <span className="mute">Portfolio — 2027</span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

export default function HomeV2() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [theme, setThemeState] = useState<"dark" | "light">(() => {
    try {
      return (localStorage.getItem("v2-theme") as "dark" | "light") || "dark";
    } catch {
      return "dark";
    }
  });
  const reduced = useMemo(
    () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches,
    [],
  );
  const [ready, setReady] = useState(false);
  const [cmdk, setCmdk] = useState(false);
  const [active, setActive] = useState("");
  const { agents, sel, run } = useAgents(rootRef);

  const setTheme = (t: "dark" | "light") => {
    setThemeState(t);
    try {
      localStorage.setItem("v2-theme", t);
    } catch {
      /* ignore */
    }
  };
  const toggleTheme = useCallback(() => setThemeState((t) => {
    const n = t === "dark" ? "light" : "dark";
    try { localStorage.setItem("v2-theme", n); } catch { /* ignore */ }
    return n;
  }), []);

  useEffect(() => {
    document.body.classList.add("v2-active");
    const prevBg = document.body.style.background;
    document.title = "Fredy Omoke — Product engineer";
    return () => {
      document.body.classList.remove("v2-active");
      document.body.style.background = prevBg;
    };
  }, []);
  useEffect(() => {
    document.body.style.background = theme === "dark" ? "#121212" : "#e7e7e7";
  }, [theme]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdk((o) => !o);
      } else if (e.key === "Escape") {
        setCmdk(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    const ids = NAV.map((n) => n.id);
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id);
        });
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);

  const onLoaded = useCallback(() => setReady(true), []);
  const ctx = useMemo(() => ({ reduced, ready: ready || reduced, run }), [reduced, ready, run]);

  return (
    <BuildContext.Provider value={ctx}>
      <div
        ref={rootRef}
        className={`v2 ${ready || reduced ? "ready" : ""} ${reduced ? "no-build" : ""}`}
        data-theme={theme}
      >
        <span className="grain" />
        {!reduced && <Loader onDone={onLoaded} />}
        <Header theme={theme} setTheme={setTheme} openCmdk={() => setCmdk(true)} active={active} />
        <main>
          <Hero />
          <Reel />
          <SelectedWork />
          <About />
          <Experience />
          <Milestones />
          <Guestbook />
        </main>
        <Contact />
        {!reduced && <AgentLayer agents={agents} sel={sel} />}
        <CommandPalette open={cmdk} onClose={() => setCmdk(false)} toggleTheme={toggleTheme} />
        <Ask />
      </div>
    </BuildContext.Provider>
  );
}
