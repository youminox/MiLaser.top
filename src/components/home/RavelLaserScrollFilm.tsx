"use client";

import { useEffect, useRef } from "react";

/**
 * Exact 361-frame sky hex palette from the Ravel rebuild specification
 * (6 hex digits per frame, frame 0..360) for seamless non-cropped mobile sky continuity.
 */
const SKY_HEX_361 =
  "e4d9d4e4d9d4e5d9d4e5d9d4e5dad4e5dad4e5dad5e6dad5e6dad5e6dad5e6dad5e6dad5e6dad5e6dbd5e6dbd5e6dbd5e6dbd5e6dbd5e6dbd5e6dad5e6dad5e6dad5e6dad5e6dad5e6dad5e6dad4e6dad4e6dad4e6dad4e6dad4e6dad4e6dad4e5d9d4e5d9d4e5d9d3e5d9d3e5d9d3e5d9d3e5d9d3e5d9d3e5d9d3e5d9d3e5d9d3e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d8d2e4d7d2e4d7d1e4d7d1e4d7d1e4d7d1e3d7d1e3d7d1e3d7d1e3d6d1e3d6d0e3d6d0e3d6d0e2d5d0e2d5cfe2d4cfe2d4cfe2d4cee1d3cee1d3cee1d2cee1d2cee1d2cde0d1cde0d1cde0d1cde0d1cde0d1cde0d1cde1d1cde1d1cde1d1cde1d1cde1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee1d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d1cee2d0cde2d0cde1d0cde1d0cde1cfcce0cfcce0cfcbdfcecbdfcecadfcdcadecdc9deccc8deccc8deccc7decbc7dfcbc7dfcbc6e0cbc6e1cbc5e2cbc5e3cbc5e4ccc4e5ccc4e6ccc4e7cdc4e8cdc4e9cdc4eacec4eacec4eacec4ebcec4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebcfc4ebd0c4ecd0c4ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ecd0c5ebd0c4ebcfc4ebcfc4ebcfc4eacec3eacec3eacec3e9cdc2e9cdc2e9cdc1e8ccc1e8ccc1e7cbc0e7cabfe6c9bee3c6bbdcc0b7d2b7b1c5adacb9a3a6ad9aa1a3919d9889998c819580799174718e69698b6064895d62895f658a666b8d7072907b7a938481968d8897968e99a1949aac9b9cb7a29ec2a8a0caaea2cfb1a3d2b3a4d3b4a4d4b5a4d4b4a4d3b4a4d3b4a4d2b3a3d1b3a3cfb2a2ceb0a1ccaf9fcbae9ecaad9dcaac9dc9ac9dc9ac9dc9ad9dcaad9ecaae9fcbafa0cbb0a1ccb1a2ccb2a3cdb2a4cdb3a4cdb3a5cdb4a6cdb4a6cdb4a6cdb4a6cdb4a7ccb4a7ccb3a6cbb3a6cbb3a6cab2a6cab2a6c9b2a6c9b1a5c8b1a5c7b0a5c6b0a5c5afa4c4afa4c3aea4c2aea4c2ada4c1ada5c1aea6c1aea6c1afa7c1afa9c2b0aac3b2abc4b3adc5b5afc7b7b1c9b9b3cbbbb5cdbdb7cfbfb9d1c1bad3c3bcd5c5bed7c6c0d8c8c1dacac3dbcbc4ddcdc5decec7dfcfc8e0d0c9e1d1cae2d2cbe3d2cbe3d3cce4d4cce4d4cde5d4cde5d5cee5d5cee6d5cee6d6cee6d6cfe6d6cfe6d6cfe6d6cfe7d6cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7d0e7d7cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7cfe7d7cf";

const TIME_CURVE: [number, number][] = [
  [0, 0],
  [0.5, 0.9],
  [1.4, 4.75],
  [2.1, 5.2],
  [2.9, 6.95],
  [3.6, 7.9],
  [4.2, 10.7],
  [4.6, 11.25],
  [5.25, 14.2],
  [6, 15],
];

const ZOOM_CURVE: [number, number][] = [
  [0, 0.62],
  [8.6, 0.62],
  [10.2, 0.3],
  [11.4, 0.3],
  [13.6, 0.7],
  [15, 0.7],
];

const PAN_CURVE: [number, number][] = [
  [0, 0.6],
  [2, 0.58],
  [4.2, 0.4],
  [5.6, 0.36],
  [7, 0.66],
  [8.6, 0.68],
  [10.2, 0.56],
  [11.4, 0.56],
  [13.6, 0.5],
  [15, 0.5],
];

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

function seg(s: number, a: number, b: number): number {
  if (b === a) return s >= b ? 1 : 0;
  return clamp((s - a) / (b - a), 0, 1);
}

function easeOutCubic(k: number): number {
  const r = 1 - k;
  return 1 - r * r * r;
}

function makeMonotoneHermite(pts: [number, number][]) {
  const n = pts.length;
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const d: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
  }
  const m: number[] = new Array(n).fill(0);
  m[0] = d[0];
  m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) {
    if (d[i - 1] * d[i] <= 0) {
      m[i] = 0;
    } else {
      m[i] = (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]);
    }
  }

  return (x: number): number => {
    if (x <= xs[0]) return ys[0];
    if (x >= xs[n - 1]) return ys[n - 1];
    let i = 0;
    while (i < n - 2 && x > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i];
    const t = (x - xs[i]) / h;
    const t2 = t * t;
    const t3 = t2 * t;
    const h00 = 2 * t3 - 3 * t2 + 1;
    const h10 = t3 - 2 * t2 + t;
    const h01 = -2 * t3 + 3 * t2;
    const h11 = t3 - t2;
    return h00 * ys[i] + h10 * h * m[i] + h01 * ys[i + 1] + h11 * h * m[i + 1];
  };
}

const evalFilmTime = makeMonotoneHermite(TIME_CURVE);
const evalZoom = makeMonotoneHermite(ZOOM_CURVE);
const evalPan = makeMonotoneHermite(PAN_CURVE);

function getSkyColor(frameIdx: number): string {
  const idx = clamp(Math.round(frameIdx), 0, 360);
  return `#${SKY_HEX_361.slice(idx * 6, idx * 6 + 6)}`;
}

/**
 * Draws a 16:9 architectural laser measurement scroll film frame (1600x900 virtual coordinates)
 * faithful to Ravel's 5-act tactile rhythm adapted to MiLaser.top:
 * 0-3.5s: Cream architectural drafting elevations crossed by a precision crimson laser beam
 * 3.5-6.2s: Deep cobalt structural blueprint (#0a2a9c) with self-leveling 3x360 planes ("Cobalto.")
 * 6.2-9.2s: Warm ochre exterior facade & topography (#7a4a00) with Pointfinder 200m lock ("Ocre.")
 * 9.2-12.2s: Close-up optical pullback showing glass laser turret & millimeter ring ("Exacto.")
 * 12.2-15.0s: Wide warm reveal with three technical professionals framed under "Un solo / milímetro."
 */
function renderLaserSceneToVirtual(ctx: CanvasRenderingContext2D, t: number) {
  const W = 1600;
  const H = 900;
  const frameIdx = clamp(Math.round(t * 24), 0, 360);
  const sky = getSkyColor(frameIdx);

  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  const pCobalt = seg(t, 2.2, 4.9) * (1 - seg(t, 5.8, 7.6));
  const pOchre = seg(t, 5.4, 7.2) * (1 - seg(t, 8.6, 10.6));
  const pPullback = seg(t, 8.2, 11.4);
  const pReveal = seg(t, 11.1, 14.3);

  // Subtle architectural drafting millimeter grid in background
  ctx.save();
  ctx.strokeStyle = "rgba(16, 13, 12, 0.055)";
  ctx.lineWidth = 1.5;
  const gridShift = (t * 28) % 80;
  for (let x = -gridShift; x <= W; x += 80) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  }
  for (let y = 100; y <= H; y += 80) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }
  ctx.restore();

  // 1. Act 0: Cream architectural room elevation & structural bays (0..5s)
  const roomAlpha = 1 - seg(t, 4.5, 6.8) * 0.88;
  if (roomAlpha > 0.02 && pReveal < 0.95) {
    ctx.save();
    ctx.globalAlpha = roomAlpha * (1 - pReveal * 0.85);
    const shiftX = -t * 140;

    // Back sculptural architectural arches / structural bays
    ctx.fillStyle = "#dfd2c9";
    ctx.fillRect(0, 560, W, 340);

    ctx.strokeStyle = "rgba(16, 13, 12, 0.16)";
    ctx.lineWidth = 3;
    for (let i = -1; i < 6; i++) {
      const bx = i * 360 + (shiftX % 360);
      ctx.fillStyle = i % 2 === 0 ? "#d9cac0" : "#e3d6ce";
      ctx.fillRect(bx + 40, 290, 280, 390);
      ctx.strokeRect(bx + 40, 290, 280, 390);
      // Inner architectural window/framing cross
      ctx.beginPath();
      ctx.moveTo(bx + 180, 290);
      ctx.lineTo(bx + 180, 680);
      ctx.moveTo(bx + 40, 485);
      ctx.lineTo(bx + 320, 485);
      ctx.stroke();
    }

    // Foreground floor slab & baseboard
    ctx.fillStyle = "#cbb9ad";
    ctx.fillRect(0, 680, W, 220);

    // Millimeter scale ticks along datum line
    ctx.strokeStyle = "rgba(16, 13, 12, 0.25)";
    ctx.lineWidth = 2;
    for (let x = 40; x < W; x += 20) {
      const hTick = x % 100 === 0 ? 22 : 10;
      ctx.beginPath();
      ctx.moveTo(x, 680);
      ctx.lineTo(x, 680 + hTick);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 2. Act 1: Deep Cobalt Blueprint & Self-Leveling 3x360 Planes ("Cobalto.")
  if (pCobalt > 0.01) {
    ctx.save();
    ctx.globalAlpha = pCobalt;

    // Sculptural cobalt architectural volume
    const grad = ctx.createLinearGradient(0, 260, 0, H);
    grad.addColorStop(0, "#1039c4");
    grad.addColorStop(0.55, "#0a2a9c");
    grad.addColorStop(1, "#061b69");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, H);
    ctx.lineTo(0, 440);
    ctx.lineTo(420, 360);
    ctx.lineTo(960, 410);
    ctx.lineTo(1600, 320);
    ctx.lineTo(1600, H);
    ctx.closePath();
    ctx.fill();

    // Crisp isometric 360-degree room grid lines
    ctx.strokeStyle = "rgba(236, 224, 216, 0.26)";
    ctx.lineWidth = 2;
    for (let k = 0; k < 8; k++) {
      const y = 390 + k * 64;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }
    for (let k = 0; k < 12; k++) {
      const x = 100 + k * 140;
      ctx.beginPath();
      ctx.moveTo(x, 340);
      ctx.lineTo(x, H);
      ctx.stroke();
    }

    // Vivid emerald-cyan self-leveling 3x360 intersecting laser planes
    const hubX = 430;
    const hubY = 610;
    ctx.strokeStyle = "#34e89e";
    ctx.lineWidth = 4;
    ctx.shadowColor = "rgba(52, 232, 158, 0.7)";
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.moveTo(0, hubY);
    ctx.lineTo(W, hubY);
    ctx.moveTo(hubX, 180);
    ctx.lineTo(hubX, H);
    ctx.stroke();

    // 360 orbital level ring around laser unit
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(hubX, hubY, 210, 52, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Stylized 3D laser level silhouette
    ctx.fillStyle = "#100d0c";
    ctx.beginPath();
    ctx.roundRect(hubX - 36, hubY - 46, 72, 92, 12);
    ctx.fill();
    ctx.fillStyle = "#c8101a";
    ctx.beginPath();
    ctx.roundRect(hubX - 20, hubY - 58, 40, 16, 4);
    ctx.fill();
    ctx.fillStyle = "#34e89e";
    ctx.beginPath();
    ctx.arc(hubX, hubY - 50, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  // 3. Act 2: Warm Ochre Exterior Facade & Surveying Terrain ("Ocre.")
  if (pOchre > 0.01) {
    ctx.save();
    ctx.globalAlpha = pOchre;

    const ochreGrad = ctx.createLinearGradient(0, 320, 0, H);
    ochreGrad.addColorStop(0, "#d8a95d");
    ochreGrad.addColorStop(0.5, "#b17720");
    ochreGrad.addColorStop(1, "#7a4a00");
    ctx.fillStyle = ochreGrad;

    // Terraced surveying topography ridges
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 24) {
      const y = 470 + Math.sin(x * 0.0042 + t * 0.35) * 72 + Math.cos(x * 0.009) * 20;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Distant modern architectural facade silhouette on right
    ctx.fillStyle = "rgba(16, 13, 12, 0.16)";
    ctx.fillRect(1020, 220, 360, 440);
    ctx.strokeStyle = "rgba(255, 245, 232, 0.45)";
    ctx.lineWidth = 2;
    ctx.strokeRect(1020, 220, 360, 440);

    // Pointfinder optical crosshair targeting 200.00m
    const tx = 1190;
    const ty = 370;
    ctx.strokeStyle = "#c8101a";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(tx, ty, 66, 0, Math.PI * 2);
    ctx.moveTo(tx - 95, ty);
    ctx.lineTo(tx - 24, ty);
    ctx.moveTo(tx + 24, ty);
    ctx.lineTo(tx + 95, ty);
    ctx.moveTo(tx, ty - 95);
    ctx.lineTo(tx, ty - 24);
    ctx.moveTo(tx, ty + 24);
    ctx.lineTo(tx, ty + 95);
    ctx.stroke();

    ctx.fillStyle = "#c8101a";
    ctx.beginPath();
    ctx.arc(tx, ty, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  // 4. Act 0-2 Continuous Crimson Laser Pulse & Precision Reticle Dot
  const beamAlpha = 1 - seg(t, 9.6, 11.2);
  if (beamAlpha > 0.02) {
    ctx.save();
    ctx.globalAlpha = beamAlpha;
    const progress = clamp(t / 10.5, 0, 1);
    const dotX = 240 + progress * 1160;
    const dotY =
      510 - Math.sin(progress * Math.PI * 2.2) * 115 + (pCobalt > 0.3 ? -55 : 0) + (pOchre > 0.3 ? -35 : 0);

    // Continuous crimson laser trail
    ctx.strokeStyle = "#c8101a";
    ctx.lineWidth = 6;
    ctx.lineCap = "round";
    ctx.shadowColor = "rgba(200, 16, 26, 0.55)";
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.moveTo(0, 540);
    ctx.bezierCurveTo(dotX * 0.33, 540, dotX * 0.66, dotY, dotX, dotY);
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Glowing laser emitter dot / target reticle
    ctx.fillStyle = "rgba(200, 16, 26, 0.22)";
    ctx.beginPath();
    ctx.arc(dotX, dotY, 34, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#c8101a";
    ctx.beginPath();
    ctx.arc(dotX, dotY, 16, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(dotX, dotY, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  // 5. Act 3: Optical Pullback Macro ("Exacto.")
  if (pPullback > 0.02 && pReveal < 0.92) {
    ctx.save();
    const macroAlpha = pPullback * (1 - pReveal);
    ctx.globalAlpha = macroAlpha;

    // Dark precision optical instrument backdrop
    ctx.fillStyle = "#181413";
    ctx.fillRect(0, 0, W, H);

    // Cobalt structural edge accent + crimson laser slit
    ctx.fillStyle = "#0a2a9c";
    ctx.fillRect(0, 0, 260, H);

    // Giant precision concentric calibration lens rings
    const cx = 640;
    const cy = 460;
    for (let r = 80; r <= 340; r += 65) {
      ctx.strokeStyle = r === 210 ? "#c8101a" : "rgba(236, 224, 216, 0.24)";
      ctx.lineWidth = r === 210 ? 5 : 2;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Crisp horizontal & vertical millimeter hairs
    ctx.strokeStyle = "#c8101a";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, cy);
    ctx.lineTo(W, cy);
    ctx.moveTo(cx, 0);
    ctx.lineTo(cx, H);
    ctx.stroke();

    // Inner glowing optical emitter crystal
    ctx.fillStyle = "#c8101a";
    ctx.beginPath();
    ctx.arc(cx, cy, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(cx, cy, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  // 6. Act 4: Final Wide Reveal ("Un solo / milímetro.")
  if (pReveal > 0.01) {
    ctx.save();
    ctx.globalAlpha = pReveal;

    // Warm studio paper backdrop matching Ravel final frame
    ctx.fillStyle = "#e7d7cf";
    ctx.fillRect(0, 0, W, H);

    // Subtle elevation datum horizon behind the three specialists
    ctx.strokeStyle = "rgba(200, 16, 26, 0.45)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 560);
    ctx.lineTo(W, 560);
    ctx.stroke();

    // Three stylized technical professionals centered between "Un solo" (left) and "milímetro." (right)
    const people = [
      { x: 615, y: 465, coat: "#0a2a9c", accent: "#ece0d8", scale: 0.94 },
      { x: 800, y: 445, coat: "#100d0c", accent: "#c8101a", scale: 1.04 },
      { x: 985, y: 470, coat: "#7a4a00", accent: "#ece0d8", scale: 0.92 },
    ];

    for (const p of people) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.scale(p.scale, p.scale);

      // Shoulders / jacket silhouette
      ctx.fillStyle = p.coat;
      ctx.beginPath();
      ctx.roundRect(-84, 58, 168, 360, [68, 68, 0, 0]);
      ctx.fill();

      // Technical horizontal laser stripe across center figure
      if (p.coat === "#100d0c") {
        ctx.fillStyle = "#ece0d8";
        ctx.fillRect(-84, 145, 168, 56);
        ctx.fillStyle = "#0a2a9c";
        ctx.fillRect(-84, 201, 168, 44);
        ctx.fillStyle = "#b17720";
        ctx.fillRect(-84, 245, 168, 44);
        // Crimson laser beam running right across the blueprint tunic
        ctx.strokeStyle = "#c8101a";
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(-84, 173);
        ctx.lineTo(84, 173);
        ctx.stroke();
        // Central laser target emblem
        ctx.fillStyle = "#c8101a";
        ctx.beginPath();
        ctx.arc(0, 173, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(0, 173, 6, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Subtle collar/pocket detail
        ctx.strokeStyle = p.accent;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(-26, 70);
        ctx.lineTo(0, 108);
        ctx.lineTo(26, 70);
        ctx.stroke();
      }

      // Neck & stylized editorial head
      ctx.fillStyle = "#d9b49c";
      ctx.fillRect(-18, 28, 36, 36);
      ctx.beginPath();
      ctx.arc(0, -14, 48, 0, Math.PI * 2);
      ctx.fill();

      // Dark minimalist hair / hard-hat visor silhouette
      ctx.fillStyle = "#100d0c";
      ctx.beginPath();
      ctx.arc(0, -24, 50, Math.PI, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    ctx.restore();
  }
}

export default function RavelLaserScrollFilm() {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const railRef = useRef<HTMLDivElement | null>(null);
  const railBallRef = useRef<HTMLDivElement | null>(null);

  const s0Ref = useRef<HTMLDivElement | null>(null);
  const s1Ref = useRef<HTMLDivElement | null>(null);
  const s2Ref = useRef<HTMLDivElement | null>(null);
  const s3Ref = useRef<HTMLDivElement | null>(null);
  const s4Ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    const virtualCanvas = document.createElement("canvas");
    virtualCanvas.width = 1600;
    virtualCanvas.height = 900;
    const vctx = virtualCanvas.getContext("2d", { alpha: false });
    if (!vctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const overlays: { el: HTMLDivElement | null; t: [number, number, number, number] }[] = [
      { el: s0Ref.current, t: [-1, -0.5, 0.3, 0.55] },
      { el: s1Ref.current, t: [1.4, 1.65, 2.05, 2.25] },
      { el: s2Ref.current, t: [2.85, 3.1, 3.55, 3.75] },
      { el: s3Ref.current, t: [4.2, 4.32, 4.55, 4.68] },
      { el: s4Ref.current, t: [5.15, 5.5, 9, 10] },
    ];

    let stageHeight = window.innerHeight || 900;
    let cw = window.innerWidth;
    let ch = window.innerHeight;
    let isMobile = false;
    let railTravel = 240;

    let s = window.scrollY / Math.max(1, stageHeight);
    let lastDrawnS = -999;
    let lastFrame = -1;
    let lastTime = performance.now();
    let rafId = 0;

    function layout() {
      if (!canvas) return;
      stageHeight = Math.max(1, window.innerHeight);
      isMobile = window.innerWidth <= 760 || window.innerHeight > window.innerWidth;
      const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 2 : 1.5);
      cw = Math.round(window.innerWidth * dpr);
      ch = Math.round(window.innerHeight * dpr);
      canvas.width = cw;
      canvas.height = ch;
      if (railRef.current) {
        railTravel = Math.max(40, railRef.current.clientHeight - 22);
      }
      lastDrawnS = -999;
      lastFrame = -1;
    }

    function updateOverlays(currS: number) {
      for (const ov of overlays) {
        const el = ov.el;
        if (!el) continue;
        const [inFrom, inTo, outFrom, outTo] = ov.t;
        const visible = currS >= inFrom && currS <= outTo + 0.05;
        el.style.visibility = visible ? "visible" : "hidden";
        if (!visible) continue;

        const lines = el.querySelectorAll<HTMLElement>(".ln > span");
        lines.forEach((span, idx) => {
          if (reducedMotion) {
            span.style.transform = "translateY(0%)";
            return;
          }
          const gap = (inTo - inFrom) * 0.18 * idx;
          const a = easeOutCubic(seg(currS, inFrom + gap, inTo + gap));
          const b = seg(currS, outFrom, outTo);
          const yPct = (1 - a - b * b) * 112;
          span.style.transform = `translateY(${yPct.toFixed(2)}%)`;
        });

        const faders = el.querySelectorAll<HTMLElement>("[data-fade]");
        faders.forEach((node) => {
          if (reducedMotion) {
            node.style.opacity = "1";
            return;
          }
          const a = easeOutCubic(seg(currS, inFrom, inTo));
          const b = seg(currS, outFrom, outTo);
          node.style.opacity = (a * (1 - b)).toFixed(3);
        });
      }
    }

    function drawFrame(filmTime: number) {
      if (!ctx || !vctx) return;
      const frameIdx = clamp(Math.round(filmTime * 24), 0, 360);
      if (frameIdx !== lastFrame) {
        renderLaserSceneToVirtual(vctx, filmTime);
        lastFrame = frameIdx;
      }

      if (!isMobile) {
        // Desktop: cover-fit & centered
        const vAspect = 1600 / 900;
        const cAspect = cw / ch;
        let dw = cw;
        let dh = ch;
        let dx = 0;
        let dy = 0;
        if (cAspect > vAspect) {
          dw = cw;
          dh = cw / vAspect;
          dy = (ch - dh) / 2;
        } else {
          dh = ch;
          dw = ch * vAspect;
          dx = (cw - dw) / 2;
        }
        ctx.drawImage(virtualCanvas, dx, dy, dw, dh);
      } else {
        // Mobile / portrait: never crop to cover; bottom-aligned with sky color continuity + top 13% gradient blend
        const sky = getSkyColor(frameIdx);
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, cw, ch);

        const zoom = evalZoom(filmTime);
        const pan = evalPan(filmTime);
        const drawW = cw / zoom;
        const drawH = drawW * (900 / 1600);
        const drawX = clamp(cw / 2 - pan * drawW, cw - drawW, 0);
        const drawY = ch - drawH;

        ctx.drawImage(virtualCanvas, drawX, drawY, drawW, drawH);

        const gradH = drawH * 0.13;
        const g = ctx.createLinearGradient(0, drawY, 0, drawY + gradH);
        g.addColorStop(0, sky);
        g.addColorStop(1, "rgba(236, 224, 216, 0)");
        ctx.fillStyle = g;
        ctx.fillRect(0, drawY - 2, cw, gradH + 2);
      }
    }

    function tick(now: number) {
      const dt = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;

      const goal = window.scrollY / Math.max(1, stageHeight);
      if (reducedMotion) {
        s = goal;
      } else {
        s += (goal - s) * (1 - Math.exp(-dt / 0.1));
        if (Math.abs(goal - s) < 0.0003) s = goal;
      }

      if (Math.abs(s - lastDrawnS) > 0.0001) {
        lastDrawnS = s;

        window.dispatchEvent(new CustomEvent("milaser-film-scroll", { detail: { s } }));

        // Right-edge fixed progress rail
        const p = clamp(s / 6, 0, 1);
        if (railBallRef.current) {
          railBallRef.current.style.transform = `translateY(${(p * railTravel).toFixed(1)}px) rotate(${(
            p * 900
          ).toFixed(1)}deg)`;
        }
        if (railRef.current) {
          railRef.current.style.opacity = s > 6.3 ? "0" : "1";
        }

        if (s <= 7.1) {
          let filmTime: number;
          if (reducedMotion) {
            if (s < 0.9) filmTime = 0;
            else if (s < 2.5) filmTime = 5.04;
            else if (s < 4.0) filmTime = 7.62;
            else if (s < 5.0) filmTime = 11.0;
            else filmTime = 15.0;
          } else {
            filmTime = evalFilmTime(clamp(s, 0, 6));
          }
          drawFrame(filmTime);
          updateOverlays(s);
        }
      }

      rafId = requestAnimationFrame(tick);
    }

    layout();
    rafId = requestAnimationFrame(tick);

    window.addEventListener("resize", layout, { passive: true });
    window.addEventListener("load", layout, { passive: true });
    document.fonts?.ready.then(layout).catch(() => {});

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", layout);
      window.removeEventListener("load", layout);
    };
  }, []);

  return (
    <>
      {/* Fixed Right-Edge Precision Optical Laser Rail */}
      <div ref={railRef} className="ravel-rail" aria-hidden="true">
        <div className="ravel-rail-line" />
        <div ref={railBallRef} className="ravel-rail-ball">
          <svg viewBox="0 0 22 22" width="22" height="22">
            <circle cx="11" cy="11" r="10" fill="#c8101a" />
            <circle cx="11" cy="11" r="6.5" fill="none" stroke="#7d070d" strokeWidth="1.2" />
            <path d="M11 1.5V20.5M1.5 11H20.5" stroke="#7d070d" strokeWidth="1.3" />
            <path d="M4.5 4.5C8 8 14 8 17.5 4.5" fill="none" stroke="#7d070d" strokeWidth="1.1" />
            <path d="M4.5 17.5C8 14 14 14 17.5 17.5" fill="none" stroke="#7d070d" strokeWidth="1.1" />
            <circle cx="11" cy="11" r="2.2" fill="#ece0d8" />
          </svg>
        </div>
      </div>

      {/* Pinned 700svh Scroll-Scrubbed Film */}
      <div id="top" ref={wrapRef} className="ravel-film-wrap">
        <div className="ravel-stage">
          <canvas
            id="film"
            ref={canvasRef}
            role="img"
            aria-label="Un haz láser carmesí recorre planos arquitectónicos, estructuras cobalto 360 grados y fachadas exteriores ocres revelando precisión milimétrica"
          />

          {/* s0: Already in at scroll 0 */}
          <div ref={s0Ref} className="ravel-say">
            <div
              className="ravel-say-s0 absolute"
              style={{ left: "var(--pad)", top: "14%", maxWidth: "min(92vw, 960px)" }}
            >
              <h1 className="ravel-h" style={{ fontSize: "clamp(48px, 7.2vw, 132px)" }}>
                <span className="ln">
                  <span>Todo empieza con</span>
                </span>
                <span className="ln">
                  <span>un solo haz.</span>
                </span>
              </h1>
              <p className="sub" style={{ marginTop: "0.9em" }}>
                <span className="ln">
                  <span>Medición láser de precisión para obra, arquitectura y reformas.</span>
                </span>
              </p>
            </div>
          </div>

          {/* s1: Cobalt beat */}
          <div ref={s1Ref} className="ravel-say">
            <div className="ravel-say-s1 absolute" style={{ left: "45%", top: "34%" }}>
              <h2 className="big" style={{ color: "var(--cobalt)" }}>
                <span className="ln">
                  <span>Cobalto.</span>
                </span>
              </h2>
              <p className="sub">
                <span className="ln">
                  <span>Planos 360° exactos donde la cinta falla.</span>
                </span>
              </p>
              <div data-fade="">
                <a href="#nivel-360" className="more">
                  Ver niveles 360°
                </a>
              </div>
            </div>
          </div>

          {/* s2: Ochre beat */}
          <div ref={s2Ref} className="ravel-say">
            <div className="ravel-say-s2 absolute" style={{ left: "var(--pad)", top: "13%" }}>
              <h2 className="big" style={{ color: "var(--ochre)" }}>
                <span className="ln">
                  <span>Ocre.</span>
                </span>
              </h2>
              <p className="sub">
                <span className="ln">
                  <span>Hasta 200 metros bajo pleno sol.</span>
                </span>
              </p>
            </div>
          </div>

          {/* s3: Exacto beat */}
          <div ref={s3Ref} className="ravel-say">
            <div
              className="ravel-say-s3 absolute font-black tracking-[-0.055em] text-white"
              style={{ left: "62%", top: "60%", fontSize: "clamp(34px, 4.6vw, 84px)", lineHeight: 0.9 }}
            >
              <span className="ln">
                <span>Exacto.</span>
              </span>
            </div>
          </div>

          {/* s4: Final reveal */}
          <div ref={s4Ref} className="ravel-say">
            <h2
              className="ravel-say-s4-h2 ravel-h absolute flex items-baseline justify-between"
              style={{
                left: "var(--pad)",
                right: "calc(var(--pad) + 36px)",
                top: "11%",
                fontSize: "clamp(54px, 11vw, 200px)",
              }}
            >
              <span className="ln">
                <span>Un solo</span>
              </span>
              <span className="ln">
                <span>milímetro.</span>
              </span>
            </h2>

            <p
              className="ravel-say-s4-sub sub absolute"
              style={{ left: "var(--pad)", bottom: "36px", maxWidth: "14em" }}
            >
              <span className="ln">
                <span>Toda la obra, nivelada y acotada en segundos.</span>
              </span>
            </p>

            <div
              data-fade=""
              className="ravel-say-s4-btn absolute"
              style={{ right: "calc(var(--pad) + 36px)", bottom: "32px" }}
            >
              <a href="#equipos" className="btn">
                Ver equipos clave
              </a>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
