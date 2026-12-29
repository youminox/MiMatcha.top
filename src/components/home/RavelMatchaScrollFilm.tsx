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
 * Draws a 16:9 tactile Japanese matcha scroll film frame (1600x900 virtual coordinates)
 * faithful to Ravel's 5-act storyboard adapted to MiMatcha.top:
 * 0-3.5s: Cream terraced Uji tea hills with rolling crimson-jade ceremonial thread & bamboo whisk motion
 * 3.5-6.2s: Deep cobalt Kabuse shade-cloth waves (#0a2a9c) boosting L-theanine ("Sombra.")
 * 6.2-9.2s: Warm ochre bamboo & Ishiusu stone-mill dunes (#7a4a00) with 75 °C steam ("Bambú.")
 * 9.2-12.2s: Fast aerial pullback revealing bands inside a handcrafted Chawan ceramic bowl ("Espera.")
 * 12.2-15.0s: Warm wide portrait of three smiling tea drinkers sharing chawan & iced matcha ("Una / taza.")
 */
function renderMatchaSceneToVirtual(ctx: CanvasRenderingContext2D, t: number) {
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

  // Subtle Japanese washi wave contours in the background sky
  ctx.save();
  ctx.strokeStyle = "rgba(16, 13, 12, 0.055)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    const cy = 200 + i * 95;
    for (let x = 0; x <= W; x += 40) {
      const y = cy + Math.sin(x * 0.0032 + t * 0.45 + i) * 24;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.restore();

  // ACT 1: Cream sculptural Uji tea terraces (0..5s)
  const hillsAlpha = 1 - seg(t, 4.6, 7.0) * 0.85;
  if (hillsAlpha > 0.02 && pReveal < 0.95) {
    ctx.save();
    ctx.globalAlpha = hillsAlpha * (1 - pReveal * 0.85);
    const shiftX = -t * 145;

    // Distant terrace hill
    ctx.fillStyle = "#dfd2c9";
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 24) {
      const y = 500 + Math.sin((x - shiftX * 0.35) * 0.0042) * 65 + Math.cos(x * 0.008) * 22;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Foreground Uji terraced rows (tactile knitted-leaf ribs)
    ctx.fillStyle = "#d5c6bc";
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 24) {
      const y = 620 + Math.sin((x - shiftX * 0.7) * 0.005) * 52 + Math.sin(x * 0.012) * 16;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Tea row grooves & soft matcha-leaf ridge lines
    ctx.strokeStyle = "rgba(31, 122, 63, 0.22)";
    ctx.lineWidth = 4;
    for (let r = 0; r < 6; r++) {
      ctx.beginPath();
      for (let x = 0; x <= W; x += 30) {
        const y =
          645 +
          r * 42 +
          Math.sin((x - shiftX * (0.7 + r * 0.06)) * 0.0052) * 44;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    // Distant sculpted Uji tea-master silhouette holding a bamboo chasen
    const figureX = 1140 + shiftX * 0.5;
    if (figureX > -120 && figureX < W + 120) {
      ctx.fillStyle = "#100d0c";
      ctx.beginPath();
      ctx.arc(figureX, 558, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.roundRect(figureX - 18, 578, 36, 62, 12);
      ctx.fill();
      // Bamboo whisk stroke in motion
      ctx.strokeStyle = "#7a4a00";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(figureX - 16, 595);
      ctx.lineTo(figureX - 66, 560);
      ctx.stroke();
    }
    ctx.restore();
  }

  // ACT 2: Deep Cobalt Kabuse Shade Waves (3.5..6.2s)
  if (pCobalt > 0.01 && pReveal < 0.9) {
    ctx.save();
    ctx.globalAlpha = pCobalt * (1 - pReveal * 0.9);
    const waveShift = t * 180;

    // Back deep cobalt shade wave
    ctx.fillStyle = "#0a2a9c";
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 20) {
      const y =
        470 +
        Math.sin((x + waveShift * 0.55) * 0.0046) * 86 +
        Math.cos((x - waveShift * 0.3) * 0.009) * 28;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Kabuse shade-cloth woven grid texture
    ctx.strokeStyle = "rgba(236, 224, 216, 0.16)";
    ctx.lineWidth = 2.5;
    for (let r = 0; r < 7; r++) {
      ctx.beginPath();
      for (let x = 0; x <= W; x += 28) {
        const y =
          515 +
          r * 52 +
          Math.sin((x + waveShift * 0.65) * 0.0052) * 62;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    // Mid foreground cobalt crest with L-theanine green glow accents
    ctx.fillStyle = "#07207a";
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 20) {
      const y = 635 + Math.sin((x + waveShift * 0.9) * 0.0058) * 60;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // ACT 3: Warm Ochre Bamboo & Ishiusu Stone-Mill Dunes (6.2..9.2s)
  if (pOchre > 0.01 && pReveal < 0.9) {
    ctx.save();
    ctx.globalAlpha = pOchre * (1 - pReveal * 0.9);
    const duneShift = t * 130;

    ctx.fillStyle = "#b88228";
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 24) {
      const y = 470 + Math.sin((x - duneShift * 0.4) * 0.004) * 74;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#7a4a00";
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 24) {
      const y = 605 + Math.sin((x - duneShift * 0.72) * 0.0052) * 58;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Carved bamboo chasen ribs arching softly across the ochre dune
    ctx.strokeStyle = "rgba(236, 224, 216, 0.25)";
    ctx.lineWidth = 3;
    for (let i = 0; i < 11; i++) {
      const bx = 260 + i * 115 - ((duneShift * 0.2) % 115);
      ctx.beginPath();
      ctx.moveTo(bx, 900);
      ctx.quadraticCurveTo(bx + 26, 670, bx - 18, 530);
      ctx.stroke();
    }
    ctx.restore();
  }

  // ACT 4: Fast Pullback — Landscape stacks into bands inside an artisan Chawan ceramic bowl (8.2..12.2s)
  if (pPullback > 0.02 && pReveal < 0.96) {
    ctx.save();
    ctx.globalAlpha = pPullback * (1 - pReveal * 0.92);
    const cx = W * 0.5;
    const cy = H * 0.53;
    const scale = 1.65 - pPullback * 0.72;
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);

    // Outer stoneware chawan rim
    ctx.fillStyle = "#1c1816";
    ctx.beginPath();
    ctx.arc(0, 0, 320, 0, Math.PI * 2);
    ctx.fill();

    // Ceramic glazed interior bands (cream, cobalt, ochre, jade matcha foam)
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, 286, 0, Math.PI * 2);
    ctx.clip();

    ctx.fillStyle = "#e3d6cc";
    ctx.fillRect(-300, -300, 600, 175);
    ctx.fillStyle = "#0a2a9c";
    ctx.fillRect(-300, -125, 600, 155);
    ctx.fillStyle = "#9b6412";
    ctx.fillRect(-300, 30, 600, 145);
    ctx.fillStyle = "#1f7a3f";
    ctx.fillRect(-300, 175, 600, 150);

    // Matcha jade crema foam swirl inside the chawan
    const grad = ctx.createRadialGradient(0, -10, 18, 0, 0, 210);
    grad.addColorStop(0, "rgba(66, 178, 96, 0.92)");
    grad.addColorStop(0.55, "rgba(31, 122, 63, 0.78)");
    grad.addColorStop(1, "rgba(21, 86, 44, 0.15)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, 210, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Inner ceramic rim highlight
    ctx.strokeStyle = "rgba(236, 224, 216, 0.45)";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(0, 0, 290, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
  }

  // ACT 1..4 Continuous Crimson-Ceremonial Thread & Rolling Matcha-Whisk Sphere
  if (pReveal < 0.85) {
    ctx.save();
    ctx.globalAlpha = 1 - pReveal * 1.1;
    const progress = clamp(t / 10.6, 0, 1);
    const ballX = 430 + progress * 760 + Math.sin(t * 1.7) * 55;
    const ballY =
      515 -
      Math.abs(Math.sin(t * 2.15)) * 165 * (1 - pPullback * 0.55) +
      pPullback * 15;
    const ballR = 46 - pPullback * 14;

    // Flowing red ceremonial hanko thread trailing behind
    ctx.strokeStyle = "#c8101a";
    ctx.lineWidth = 8;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(80, 690);
    ctx.bezierCurveTo(
      ballX * 0.35,
      740,
      ballX * 0.65,
      ballY + 120,
      ballX,
      ballY
    );
    ctx.stroke();

    // Rolling tactile matcha-jade & crimson-stitched sphere
    ctx.save();
    ctx.translate(ballX, ballY);
    ctx.rotate(t * 2.8);
    ctx.fillStyle = "#1f7a3f";
    ctx.beginPath();
    ctx.arc(0, 0, ballR, 0, Math.PI * 2);
    ctx.fill();

    // Highlight and 5 curved whisk-thread lines
    ctx.strokeStyle = "#c8101a";
    ctx.lineWidth = 3.5;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.arc(i * 6, 0, ballR * 0.84, -0.9, 0.9);
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(236, 224, 216, 0.55)";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(-ballR * 0.28, -ballR * 0.28, ballR * 0.35, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    ctx.restore();
  }

  // ACT 5: Warm Wide Reveal — Three smiling friends sharing ceremonial chawan & iced matcha (11.1..15s)
  if (pReveal > 0.02) {
    ctx.save();
    ctx.globalAlpha = easeOutCubic(pReveal);

    // Warm Japanese tea-bar wooden table
    ctx.fillStyle = "#d9c8be";
    ctx.fillRect(0, 690, W, 210);
    ctx.strokeStyle = "rgba(16, 13, 12, 0.14)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 690);
    ctx.lineTo(W, 690);
    ctx.stroke();

    const people = [
      { x: 560, y: 450, shirt: "#0a2a9c", label: "Cobalt" },
      { x: 800, y: 428, shirt: "#1f7a3f", label: "Matcha", center: true },
      { x: 1040, y: 452, shirt: "#9a6510", label: "Ochre" },
    ];

    for (const p of people) {
      // Shoulders / knitwear sweater
      ctx.fillStyle = p.shirt;
      ctx.beginPath();
      ctx.roundRect(p.x - 94, p.y + 72, 188, 220, 68);
      ctx.fill();

      // Patterned horizontal bands on the center sweater
      if (p.center) {
        ctx.fillStyle = "#ece0d8";
        ctx.fillRect(p.x - 86, p.y + 132, 172, 24);
        ctx.fillStyle = "#0a2a9c";
        ctx.fillRect(p.x - 86, p.y + 156, 172, 22);
        ctx.fillStyle = "#b88228";
        ctx.fillRect(p.x - 86, p.y + 178, 172, 22);
      }

      // Warm stylized portrait head & smile
      ctx.fillStyle = "#f2d6c4";
      ctx.beginPath();
      ctx.arc(p.x, p.y + 8, 56, 0, Math.PI * 2);
      ctx.fill();

      // Hair crown
      ctx.fillStyle = "#100d0c";
      ctx.beginPath();
      ctx.arc(p.x, p.y - 6, 56, Math.PI * 1.05, Math.PI * 1.95);
      ctx.fill();

      // Happy eyes & smile
      ctx.strokeStyle = "#100d0c";
      ctx.lineWidth = 4;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(p.x - 18, p.y + 6, 6, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(p.x + 18, p.y + 6, 6, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(p.x, p.y + 20, 16, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    }

    // Center ceremonial Chawan resting in front with crimson hanko seal & bright jade foam
    ctx.fillStyle = "#100d0c";
    ctx.beginPath();
    ctx.roundRect(722, 622, 156, 86, [12, 12, 54, 54]);
    ctx.fill();
    ctx.fillStyle = "#2b9348";
    ctx.beginPath();
    ctx.ellipse(800, 624, 72, 18, 0, 0, Math.PI * 2);
    ctx.fill();

    // Iced Matcha Latte layered glass on the left
    ctx.fillStyle = "rgba(255, 255, 255, 0.86)";
    ctx.beginPath();
    ctx.roundRect(536, 616, 64, 86, 12);
    ctx.fill();
    ctx.fillStyle = "#2b9348";
    ctx.beginPath();
    ctx.roundRect(540, 622, 56, 30, 8);
    ctx.fill();

    // Small bamboo chasen standing on right
    ctx.strokeStyle = "#7a4a00";
    ctx.lineWidth = 4;
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath();
      ctx.moveTo(1038, 696);
      ctx.quadraticCurveTo(1038 + i * 7, 655, 1038 + i * 4, 622);
      ctx.stroke();
    }

    // Red ceremonial accent dot on chawan (ties visually to rail & thread below)
    ctx.fillStyle = "#c8101a";
    ctx.beginPath();
    ctx.arc(800, 668, 12, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}

export default function RavelMatchaScrollFilm() {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const railRef = useRef<HTMLDivElement | null>(null);
  const ballRef = useRef<HTMLDivElement | null>(null);

  const s0Ref = useRef<HTMLDivElement | null>(null);
  const s1Ref = useRef<HTMLDivElement | null>(null);
  const s2Ref = useRef<HTMLDivElement | null>(null);
  const s3Ref = useRef<HTMLDivElement | null>(null);
  const s4Ref = useRef<HTMLDivElement | null>(null);
  const s4BtnRef = useRef<HTMLAnchorElement | null>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const virtualCanvas = document.createElement("canvas");
    virtualCanvas.width = 1600;
    virtualCanvas.height = 900;
    const vctx = virtualCanvas.getContext("2d");
    if (!vctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let stageHeight = window.innerHeight;
    let cw = window.innerWidth;
    let ch = window.innerHeight;
    let isMobile = false;
    let s = 0;
    let lastDrawnS = -999;
    let lastTime = performance.now();
    let rafId = 0;

    const overlays: {
      el: HTMLDivElement | null;
      timings: [number, number, number, number];
      fadeBtn?: HTMLAnchorElement | null;
    }[] = [
      { el: s0Ref.current, timings: [-1, -0.5, 0.3, 0.55] },
      { el: s1Ref.current, timings: [1.4, 1.65, 2.05, 2.25] },
      { el: s2Ref.current, timings: [2.85, 3.1, 3.55, 3.75] },
      { el: s3Ref.current, timings: [4.2, 4.32, 4.55, 4.68] },
      { el: s4Ref.current, timings: [5.15, 5.5, 9, 10], fadeBtn: s4BtnRef.current },
    ];

    function layout() {
      if (!canvas) return;
      stageHeight = Math.max(1, window.innerHeight);
      cw = window.innerWidth;
      ch = window.innerHeight;
      isMobile = cw <= 760 || ch > cw;
      const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 2 : 1.5);
      canvas.width = Math.round(cw * dpr);
      canvas.height = Math.round(ch * dpr);
      lastDrawnS = -999;
    }

    function drawFrame(currentS: number) {
      if (!canvas || !ctx || !vctx) return;

      let filmT: number;
      if (reducedMotion) {
        if (currentS < 0.9) filmT = 0;
        else if (currentS < 2.5) filmT = 121 / 24;
        else if (currentS < 4.0) filmT = 183 / 24;
        else if (currentS < 5.0) filmT = 264 / 24;
        else filmT = 15;
      } else {
        filmT = evalFilmTime(clamp(currentS, 0, 6));
      }

      const frameIdx = clamp(Math.round(filmT * 24), 0, 360);
      renderMatchaSceneToVirtual(vctx, filmT);

      const W = canvas.width;
      const H = canvas.height;
      ctx.clearRect(0, 0, W, H);

      if (isMobile) {
        const sky = getSkyColor(frameIdx);
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, W, H);

        const z = evalZoom(filmT);
        const pan = evalPan(filmT);
        const drawW = W / z;
        const drawH = drawW * (900 / 1600);
        const dx = clamp(W / 2 - pan * drawW, W - drawW, 0);
        const dy = H - drawH;

        ctx.drawImage(virtualCanvas, 0, 0, 1600, 900, dx, dy, drawW, drawH);

        // Seamless sky gradient over top 13% of the picture
        const gradH = drawH * 0.13;
        const grad = ctx.createLinearGradient(0, dy, 0, dy + gradH);
        grad.addColorStop(0, sky);
        grad.addColorStop(1, `${sky}00`);
        ctx.fillStyle = grad;
        ctx.fillRect(0, dy, W, gradH);
      } else {
        // Desktop cover-fitted & centred
        const srcRatio = 1600 / 900;
        const dstRatio = W / H;
        let dw = W;
        let dh = H;
        let dx = 0;
        let dy = 0;
        if (dstRatio > srcRatio) {
          dw = W;
          dh = W / srcRatio;
          dy = (H - dh) / 2;
        } else {
          dh = H;
          dw = H * srcRatio;
          dx = (W - dw) / 2;
        }
        ctx.drawImage(virtualCanvas, 0, 0, 1600, 900, dx, dy, dw, dh);
      }
    }

    function updateOverlays(currentS: number) {
      for (const ov of overlays) {
        if (!ov.el) continue;
        const [inFrom, inTo, outFrom, outTo] = ov.timings;
        const visible = currentS >= inFrom && currentS <= outTo;
        ov.el.style.visibility = visible ? "visible" : "hidden";
        if (!visible) continue;

        const lines = ov.el.querySelectorAll<HTMLElement>(".ln > span");
        lines.forEach((span, n) => {
          const gap = (inTo - inFrom) * 0.18 * n;
          const a = easeOutCubic(seg(currentS, inFrom + gap, inTo + gap));
          const b = seg(currentS, outFrom, outTo);
          const ty = ((1 - a) - b * b) * 112;
          span.style.transform = `translateY(${ty.toFixed(2)}%)`;
        });

        if (ov.fadeBtn) {
          const a = easeOutCubic(seg(currentS, inFrom, inTo));
          const b = seg(currentS, outFrom, outTo);
          ov.fadeBtn.style.opacity = `${(a * (1 - b)).toFixed(3)}`;
        }
      }
    }

    function updateRail(currentS: number) {
      if (railRef.current) {
        railRef.current.style.opacity = currentS > 6.3 ? "0" : "1";
      }
      if (ballRef.current && railRef.current) {
        const p = clamp(currentS / 6, 0, 1);
        const railH = Math.max(0, railRef.current.clientHeight - 22);
        ballRef.current.style.transform = `translateY(${(p * railH).toFixed(1)}px) rotate(${(
          p * 900
        ).toFixed(1)}deg)`;
      }
    }

    function tick(now: number) {
      const dt = Math.min(0.1, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const goal = window.scrollY / stageHeight;
      if (reducedMotion) {
        s = goal;
      } else {
        s += (goal - s) * (1 - Math.exp(-dt / 0.1));
        if (Math.abs(goal - s) < 0.0003) s = goal;
      }

      if (Math.abs(s - lastDrawnS) > 0.0002) {
        if (s <= 7.1) {
          drawFrame(s);
          updateOverlays(s);
        }
        updateRail(s);
        window.dispatchEvent(new CustomEvent("mimatcha-film-scroll", { detail: { s } }));
        lastDrawnS = s;
      }

      rafId = requestAnimationFrame(tick);
    }

    function onHashClick(ev: MouseEvent) {
      const a = (ev.target as HTMLElement | null)?.closest?.('a[href^="#"]') as HTMLAnchorElement | null;
      if (!a) return;
      const hash = a.getAttribute("href");
      if (!hash || hash.length < 2) return;
      const target = document.querySelector<HTMLElement>(hash);
      if (!target) return;
      ev.preventDefault();
      const dist = Math.abs(target.getBoundingClientRect().top);
      const isRow = target.classList.contains("row");
      target.scrollIntoView({
        behavior: dist > window.innerHeight * 3 ? "auto" : "smooth",
        block: isRow ? "center" : "start",
      });
      try {
        history.replaceState(null, "", hash);
      } catch {
        // ignore
      }
    }

    layout();
    s = window.scrollY / stageHeight;
    drawFrame(s);
    updateOverlays(s);
    updateRail(s);
    rafId = requestAnimationFrame(tick);

    window.addEventListener("resize", layout, { passive: true });
    window.addEventListener("load", layout, { passive: true });
    document.addEventListener("click", onHashClick);
    document.fonts?.ready.then(layout).catch(() => {});

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", layout);
      window.removeEventListener("load", layout);
      document.removeEventListener("click", onHashClick);
    };
  }, []);

  return (
    <>
      {/* Fixed Right-Edge Progress Rail with Rotating Matcha-Thread Sphere */}
      <div ref={railRef} className="ravel-rail" aria-hidden="true">
        <div className="ravel-rail-line" />
        <div ref={ballRef} className="ravel-rail-ball">
          <svg viewBox="0 0 24 24" width="22" height="22">
            <circle cx="12" cy="12" r="10.5" fill="#c8101a" />
            <path
              d="M5 9c4-3 10-3 14 0M4 13c5-2 11-2 16 0M6 17c4-2 8-2 12 0M8 5c2 4 2 10 0 14M16 5c-2 4-2 10 0 14"
              fill="none"
              stroke="#7d070d"
              strokeWidth="1.35"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>

      {/* 700svh Scroll-Scrubbed Stage */}
      <div id="top" ref={wrapRef} className="ravel-film-wrap">
        <div className="ravel-stage">
          <canvas
            id="film"
            ref={canvasRef}
            role="img"
            aria-label="Una esfera de té matcha japonés recorre colinas de Uji, ondas azul cobalto de cultivo en sombra y dunas de bambú hasta revelarse como microespuma en un cuenco chawan"
          />

          {/* Overlay s0: Already visible at top */}
          <div ref={s0Ref} className="ravel-say">
            <div
              className="ravel-say-s0 absolute"
              style={{ left: "var(--pad)", top: "14%" }}
            >
              <h1
                className="ravel-h"
                style={{ fontSize: "clamp(48px, 7.2vw, 132px)" }}
              >
                <span className="ln">
                  <span>Todo empieza en</span>
                </span>
                <span className="ln">
                  <span>una hoja.</span>
                </span>
              </h1>
              <p className="sub" style={{ marginTop: "0.9em" }}>
                <span className="ln">
                  <span>Té matcha japonés molido en piedra.</span>
                </span>
              </p>
            </div>
          </div>

          {/* Overlay s1: Cobalt shade-grown beat */}
          <div ref={s1Ref} className="ravel-say">
            <div
              className="ravel-say-s1 absolute"
              style={{ left: "45%", top: "34%" }}
            >
              <h2 className="big" style={{ color: "var(--cobalt)" }}>
                <span className="ln">
                  <span>Sombra.</span>
                </span>
              </h2>
              <p className="sub">
                <span className="ln">
                  <span>Veinte días sin sol directo. Puro umami.</span>
                </span>
              </p>
              <span className="ln">
                <span>
                  <a href="#ceremonial" className="more">
                    Ver el Ceremonial
                  </a>
                </span>
              </span>
            </div>
          </div>

          {/* Overlay s2: Ochre bamboo & 75 °C beat */}
          <div ref={s2Ref} className="ravel-say">
            <div
              className="ravel-say-s2 absolute"
              style={{ left: "var(--pad)", top: "13%" }}
            >
              <h2 className="big" style={{ color: "var(--ochre)" }}>
                <span className="ln">
                  <span>Bambú.</span>
                </span>
              </h2>
              <p className="sub">
                <span className="ln">
                  <span>Cien hebras a 75 °C. Cero amargor.</span>
                </span>
              </p>
            </div>
          </div>

          {/* Overlay s3: Pullback reveal beat */}
          <div ref={s3Ref} className="ravel-say">
            <p
              className="ravel-say-s3 absolute font-black tracking-[-0.055em] text-white"
              style={{
                left: "62%",
                top: "60%",
                fontSize: "clamp(34px, 4.6vw, 84px)",
                lineHeight: 0.88,
                textShadow: "0 6px 24px rgba(16,13,12,0.35)",
              }}
            >
              <span className="ln">
                <span>Espera.</span>
              </span>
            </p>
          </div>

          {/* Overlay s4: Final frame spanning left/right around the faces */}
          <div ref={s4Ref} className="ravel-say">
            <h2
              className="ravel-say-s4-h2 ravel-h absolute flex items-center justify-between"
              style={{
                left: "var(--pad)",
                right: "calc(var(--pad) + 36px)",
                top: "11%",
                fontSize: "clamp(54px, 11vw, 200px)",
              }}
            >
              <span className="ln">
                <span>Una</span>
              </span>
              <span className="ln">
                <span>taza.</span>
              </span>
            </h2>

            <p
              className="ravel-say-s4-sub sub absolute"
              style={{ left: "var(--pad)", bottom: "36px", maxWidth: "12em" }}
            >
              <span className="ln">
                <span>Todo Japón en dos gramos.</span>
              </span>
            </p>

            <a
              ref={s4BtnRef}
              href="#calculadora"
              className="ravel-say-s4-btn btn absolute"
              style={{ right: "calc(var(--pad) + 36px)", bottom: "32px" }}
            >
              Calcular mi taza
            </a>
          </div>
        </div>
      </div>
    </>
  );
}
