"use client";

import { useEffect, useRef } from "react";
import { scrollToComparator } from "@/lib/chat-constants";

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

export default function RavelLaserShowcaseSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const pathRef = useRef<SVGPathElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const visual1Ref = useRef<HTMLDivElement | null>(null);
  const visual2Ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const path = pathRef.current;
    const svg = svgRef.current;
    if (!section || !path || !svg) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let totalLen = 0;
    let secTop = 0;
    let secHeight = 1;
    let rafId = 0;

    function buildThread() {
      if (!section || !path || !svg || !visual1Ref.current || !visual2Ref.current) return;
      const rect = section.getBoundingClientRect();
      const W = rect.width;
      const H = rect.height;
      secTop = rect.top + window.scrollY;
      secHeight = Math.max(1, H);

      svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      const strokeW = Math.max(5, W * 0.0065);
      path.setAttribute("stroke-width", strokeW.toFixed(2));

      const isMobile = W <= 760;
      const startX = isMobile ? W - 9 : W - 26;

      const r1 = visual1Ref.current.getBoundingClientRect();
      const r2 = visual2Ref.current.getBoundingClientRect();
      const p1 = { x: r1.left - rect.left + r1.width / 2, y: r1.top - rect.top + r1.height / 2 };
      const p2 = { x: r2.left - rect.left + r2.width / 2, y: r2.top - rect.top + r2.height / 2 };

      const pts: { x: number; y: number }[] = isMobile
        ? [
            { x: startX, y: 0 },
            p1,
            { x: startX, y: p1.y + (p2.y - p1.y) * 0.45 },
            p2,
            { x: startX, y: H },
          ]
        : [
            { x: startX, y: 0 },
            p1,
            p2,
            { x: W * 0.5, y: H },
          ];

      let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1];
        const b = pts[i];
        const m = (b.y - a.y) * 0.55;
        d += ` C ${a.x.toFixed(1)} ${(a.y + m).toFixed(1)}, ${b.x.toFixed(1)} ${(b.y - m).toFixed(
          1
        )}, ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
      }

      path.setAttribute("d", d);
      totalLen = path.getTotalLength();
      path.style.strokeDasharray = `${totalLen}`;
      if (reducedMotion) {
        path.style.strokeDashoffset = "0";
      } else {
        updateDash();
      }
    }

    function updateDash() {
      if (!path || totalLen <= 0) return;
      if (reducedMotion) {
        path.style.strokeDashoffset = "0";
        return;
      }
      const prog = clamp((window.scrollY + window.innerHeight * 0.72 - secTop) / secHeight, 0, 1);
      path.style.strokeDashoffset = `${(totalLen * (1 - prog)).toFixed(1)}`;
    }

    function onScroll() {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateDash);
    }

    buildThread();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", buildThread, { passive: true });
    window.addEventListener("load", buildThread, { passive: true });
    document.fonts?.ready.then(buildThread).catch(() => {});

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", buildThread);
      window.removeEventListener("load", buildThread);
    };
  }, []);

  return (
    <section id="equipos" ref={sectionRef}>
      {/* Self-drawing Continuous Crimson Laser Beam Thread */}
      <svg id="yarn" ref={svgRef} aria-hidden="true">
        <path
          ref={pathRef}
          fill="none"
          stroke="#c8101a"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      <div className="showcase-inner">
        <h2 className="ravel-h" style={{ fontSize: "clamp(46px, 8.6vw, 160px)" }}>
          Dos instrumentos.
          <br />
          Cero margen de error.
        </h2>

        {/* Row 1: Distanciómetro Láser & Pointfinder Exterior */}
        <article id="distanciometro-pro" className="row">
          <div ref={visual1Ref} className="row-visual">
            <svg
              viewBox="0 0 600 600"
              width="1000"
              height="1000"
              className="h-auto w-full max-w-[520px] drop-shadow-[0_24px_38px_rgba(16,13,12,0.18)]"
              role="img"
              aria-label="Ilustración técnica de distanciómetro láser profesional con pantalla a color y haz rojo de medición"
            >
              {/* Soft optical reticle halo */}
              <circle cx="300" cy="300" r="245" fill="#e0d4ce" opacity="0.65" />
              <circle
                cx="300"
                cy="300"
                r="210"
                fill="none"
                stroke="#100d0c"
                strokeOpacity="0.14"
                strokeWidth="2"
                strokeDasharray="6 8"
              />
              {/* Upward laser beam */}
              <line x1="300" y1="110" x2="300" y2="28" stroke="#c8101a" strokeWidth="6" strokeLinecap="round" />
              <circle cx="300" cy="28" r="10" fill="#c8101a" />
              <circle cx="300" cy="28" r="4" fill="#ffffff" />

              {/* Armored Laser Distance Meter Body */}
              <rect x="195" y="108" width="210" height="394" rx="34" fill="#100d0c" />
              <rect x="210" y="124" width="180" height="362" rx="24" fill="#0a2a9c" />

              {/* Emitter & Receiver Lenses */}
              <circle cx="272" cy="108" r="13" fill="#2d2624" stroke="#ece0d8" strokeWidth="3" />
              <circle cx="328" cy="108" r="17" fill="#1c1817" stroke="#c8101a" strokeWidth="3" />

              {/* Crisp Backlit Measurement Display */}
              <rect x="228" y="152" width="144" height="148" rx="14" fill="#100d0c" />
              <text
                x="300"
                y="188"
                textAnchor="middle"
                fill="#34e89e"
                fontFamily="monospace"
                fontSize="16"
                fontWeight="700"
              >
                ISO 16333-1 · ±1.5mm
              </text>
              <text
                x="300"
                y="244"
                textAnchor="middle"
                fill="#ffffff"
                fontFamily="monospace"
                fontSize="44"
                fontWeight="900"
              >
                14.825
              </text>
              <text
                x="300"
                y="278"
                textAnchor="middle"
                fill="#ece0d8"
                fontFamily="monospace"
                fontSize="16"
                fontWeight="700"
              >
                m · BLUETOOTH CAD
              </text>

              {/* Red Primary Measure Button + Tactical Keypad */}
              <rect x="262" y="322" width="76" height="44" rx="12" fill="#c8101a" />
              <circle cx="300" cy="344" r="7" fill="#ffffff" />

              <rect x="234" y="382" width="38" height="28" rx="8" fill="#100d0c" />
              <rect x="281" y="382" width="38" height="28" rx="8" fill="#100d0c" />
              <rect x="328" y="382" width="38" height="28" rx="8" fill="#100d0c" />

              <rect x="234" y="422" width="38" height="28" rx="8" fill="#100d0c" />
              <rect x="281" y="422" width="38" height="28" rx="8" fill="#100d0c" />
              <rect x="328" y="422" width="38" height="28" rx="8" fill="#100d0c" />
            </svg>
          </div>

          <div className="row-copy">
            <h3>Distanciómetro.</h3>
            <p>
              Alcances reales de 40 a 300 metros, precisión certificada ±1,5 mm, inclinómetro 360°,
              Bluetooth para planos y visor digital Pointfinder para exteriores soleados.
            </p>
            <div className="mt-7 flex flex-wrap gap-4">
              <button
                type="button"
                onClick={() => scrollToComparator({ categoryFilter: "medidor" })}
                className="btn"
              >
                Comparar medidores
              </button>
              <a href="/mejores-medidores-laser-distancia-calidad-precio/" className="more">
                Ver ranking completo
              </a>
            </div>
          </div>
        </article>

        {/* Row 2: Nivel Láser 360° 3D / 4D (photo second on desktop via order: 2) */}
        <article id="nivel-360" className="row">
          <div
            ref={visual2Ref}
            className="row-visual row-second-visual"
            style={{ order: 2 }}
          >
            <svg
              viewBox="0 0 600 600"
              width="1000"
              height="1000"
              className="h-auto w-full max-w-[520px] drop-shadow-[0_24px_38px_rgba(16,13,12,0.18)]"
              role="img"
              aria-label="Ilustración técnica de nivel láser autonivelante 360 grados 3D y 4D con torretas ópticas verdes"
            >
              <circle cx="300" cy="300" r="245" fill="#e0d4ce" opacity="0.65" />

              {/* 360-degree emerald laser planes */}
              <line x1="25" y1="214" x2="575" y2="214" stroke="#16a34a" strokeWidth="5" strokeLinecap="round" />
              <line x1="300" y1="40" x2="300" y2="560" stroke="#16a34a" strokeWidth="5" strokeLinecap="round" />
              <ellipse
                cx="300"
                cy="214"
                rx="228"
                ry="48"
                fill="none"
                stroke="#16a34a"
                strokeWidth="3"
                strokeDasharray="10 8"
              />

              {/* Multi-Line 3D/4D Laser Level Chassis */}
              <rect x="175" y="218" width="250" height="236" rx="30" fill="#100d0c" />
              <rect x="193" y="236" width="214" height="200" rx="20" fill="#23201e" />

              {/* Top 360 Glass Turret */}
              <rect x="242" y="160" width="116" height="62" rx="16" fill="#100d0c" />
              <rect x="258" y="176" width="84" height="36" rx="8" fill="#16a34a" opacity="0.28" />
              <line x1="254" y1="214" x2="346" y2="214" stroke="#34e89e" strokeWidth="5" />

              {/* Side 360 Vertical Turret */}
              <rect x="412" y="274" width="54" height="96" rx="14" fill="#100d0c" />
              <rect x="424" y="288" width="30" height="68" rx="8" fill="#16a34a" opacity="0.28" />

              {/* Front 360 Vertical Turret */}
              <rect x="260" y="280" width="80" height="80" rx="18" fill="#0a2a9c" />
              <circle cx="300" cy="320" r="24" fill="#100d0c" stroke="#34e89e" strokeWidth="3" />
              <circle cx="300" cy="320" r="7" fill="#34e89e" />

              {/* Bottom 4D Floor Turret & Pendulum Lock Badge */}
              <rect x="230" y="388" width="140" height="32" rx="10" fill="#c8101a" />
              <text
                x="300"
                y="409"
                textAnchor="middle"
                fill="#ffffff"
                fontFamily="monospace"
                fontSize="14"
                fontWeight="900"
              >
                3×360° · 515 nm
              </text>

              {/* Tripod 1/4 & 5/8 Base Plate */}
              <rect x="220" y="454" width="160" height="22" rx="8" fill="#7a4a00" />
            </svg>
          </div>

          <div
            className="row-copy row-second-copy"
            style={{ paddingLeft: "clamp(0px, 5vw, 90px)" }}
          >
            <h3>Nivel 360°.</h3>
            <p>
              Líneas verdes 3D de 12 planos y 4D de 16 planos a ras de suelo. Autonivelación ±4°,
              modo pulso para exteriores hasta 60 metros y baterías 12V o USB-C para toda la jornada.
            </p>
            <div className="mt-7 flex flex-wrap gap-4">
              <button
                type="button"
                onClick={() => scrollToComparator({ categoryFilter: "nivel-360" })}
                className="btn"
              >
                Comparar niveles 360°
              </button>
              <a href="/mejores-niveles-laser-360-3d-4d/" className="more">
                Ver top 3D y 4D
              </a>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
