'use client';

import React, { useEffect, useRef } from 'react';
import { AnimationIntensity, BackgroundPreset } from '@/lib/settings';

interface MortalityBackgroundProps {
  preset: BackgroundPreset;
  intensity: AnimationIntensity;
  darkMode: boolean;
  lifePercent?: number;
  pulseTrigger?: number;
}

interface SandParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  life: number;
  decay: number;
  isEmber: boolean;
  swayPhase: number;
  swayAmp: number;
}

interface DustMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
}

interface HeartRing {
  radius: number;
  maxRadius: number;
  alpha: number;
  lineWidth: number;
}

const INTENSITY_MULTIPLIER: Record<AnimationIntensity, number> = {
  subtle: 0.55,
  normal: 1.0,
  vivid: 1.55,
};

export const MortalityBackground: React.FC<MortalityBackgroundProps> = React.memo(
  ({ preset, intensity, darkMode, lifePercent = 0, pulseTrigger = 0 }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const lifePercentRef = useRef(lifePercent);
    const pulseRef = useRef(pulseTrigger);
    const lastSeenPulseRef = useRef(pulseTrigger);

    lifePercentRef.current = lifePercent;
    pulseRef.current = pulseTrigger;

    useEffect(() => {
      if (preset === 'none') return;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      let width = window.innerWidth;
      let height = window.innerHeight;
      let dpr = Math.min(window.devicePixelRatio || 1, 2);
      let rafId = 0;
      let isVisible = !document.hidden;

      const mouse = { x: width * 0.5, y: height * 0.5, active: false };
      const mult = INTENSITY_MULTIPLIER[intensity];

      const resize = () => {
        width = window.innerWidth;
        height = window.innerHeight;
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };
      resize();

      // --- PRESET 1: Hourglass Sand & Fading Embers ---
      const particleCount = Math.min(260, Math.floor(((width * height) / 9500) * mult));
      const spawnSand = (randomY = false, burst = false): SandParticle => {
        const isEmber = burst ? Math.random() < 0.55 : Math.random() < 0.22;
        const spread = burst ? width * 0.16 : width * 0.85;
        const x = width * 0.5 + (Math.random() - 0.5) * spread;
        const y = randomY ? Math.random() * height : -10 - Math.random() * 40;
        const vy = (0.35 + Math.random() * 0.85) * (isEmber ? 0.8 : 1.05);
        return {
          x,
          y,
          vx: (Math.random() - 0.5) * 0.22,
          vy,
          size: isEmber ? 1.8 + Math.random() * 2.1 : 0.9 + Math.random() * 1.4,
          alpha: (isEmber ? 0.45 : 0.28) * Math.min(1.3, mult),
          life: randomY ? y / Math.max(1, height) : 0,
          decay: 0.0005 + Math.random() * 0.0009,
          isEmber,
          swayPhase: Math.random() * Math.PI * 2,
          swayAmp: 0.15 + Math.random() * 0.35,
        };
      };

      const sandParticles: SandParticle[] =
        preset === 'hourglass'
          ? Array.from({ length: Math.max(45, particleCount) }, () => spawnSand(true, false))
          : [];

      // --- PRESET 2: Heartbeat Pulse & Dissolving Dust ---
      const dustCount = Math.min(140, Math.floor(((width * height) / 15000) * mult));
      const spawnDust = (randomY = false): DustMote => ({
        x: Math.random() * width,
        y: randomY ? Math.random() * height : height + 10 + Math.random() * 40,
        vx: (Math.random() - 0.5) * 0.25,
        vy: -(0.2 + Math.random() * 0.55),
        size: 1 + Math.random() * 2,
        alpha: (0.18 + Math.random() * 0.25) * Math.min(1.3, mult),
        life: randomY ? Math.random() * 300 : 0,
        maxLife: 280 + Math.random() * 340,
      });

      const dustMotes: DustMote[] =
        preset === 'heartbeat'
          ? Array.from({ length: Math.max(30, dustCount) }, () => spawnDust(true))
          : [];

      const heartRings: HeartRing[] = [];
      let lastBeatTime = 0;

      // Mouse interaction
      const onPointerMove = (e: PointerEvent) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
        mouse.active = true;
      };
      const onPointerLeave = () => {
        mouse.active = false;
      };

      window.addEventListener('resize', resize);
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      window.addEventListener('pointerleave', onPointerLeave);

      let frameTime = 0;

      const drawHourglass = () => {
        // Soft subtle hourglass light-cone atmosphere
        const cx = width * 0.5;
        const cy = height * 0.5;
        const coneGrad = ctx.createRadialGradient(
          cx,
          cy * 0.65,
          10,
          cx,
          cy,
          Math.max(width, height) * 0.58
        );
        if (darkMode) {
          coneGrad.addColorStop(0, `rgba(245, 158, 11, ${0.045 * mult})`);
          coneGrad.addColorStop(0.45, `rgba(180, 83, 9, ${0.02 * mult})`);
          coneGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        } else {
          coneGrad.addColorStop(0, `rgba(180, 115, 45, ${0.055 * mult})`);
          coneGrad.addColorStop(0.5, `rgba(120, 90, 60, ${0.02 * mult})`);
          coneGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        }
        ctx.fillStyle = coneGrad;
        ctx.fillRect(0, 0, width, height);

        // Emit subtle extra grains on every passing second
        if (pulseRef.current !== lastSeenPulseRef.current) {
          lastSeenPulseRef.current = pulseRef.current;
          const burstCount = Math.max(1, Math.round(3 * mult));
          for (let i = 0; i < burstCount; i++) {
            if (sandParticles.length < 300) {
              sandParticles.push(spawnSand(false, true));
            }
          }
        }

        for (let i = sandParticles.length - 1; i >= 0; i--) {
          const p = sandParticles[i];
          const progress = Math.max(0, Math.min(1, p.y / Math.max(1, height)));

          // Gentle hourglass waist convergence near vertical midpoint
          const distFromCenter = cx - p.x;
          const funnelPull =
            progress < 0.48
              ? distFromCenter * 0.00028 * (1 - Math.abs(progress - 0.35))
              : -distFromCenter * 0.00009;

          // Subtle cursor air-drift
          let mousePushX = 0;
          let mousePushY = 0;
          if (mouse.active) {
            const dx = p.x - mouse.x;
            const dy = p.y - mouse.y;
            const distSq = dx * dx + dy * dy;
            if (distSq > 1 && distSq < 22000) {
              const force = (1 - distSq / 22000) * 0.25;
              mousePushX = (dx / Math.sqrt(distSq)) * force;
              mousePushY = (dy / Math.sqrt(distSq)) * force * 0.4;
            }
          }

          p.swayPhase += 0.014;
          p.x += p.vx + funnelPull + Math.sin(p.swayPhase) * p.swayAmp + mousePushX;
          // Speed up slightly through the center waist, slow & dissolve near the bottom
          const gravityFactor = 0.7 + Math.sin(progress * Math.PI) * 0.65;
          p.y += p.vy * gravityFactor + mousePushY;
          p.life = progress;

          // Fade in at top, dissolve smoothly into nothingness near bottom
          const fadeIn = Math.min(1, progress / 0.12);
          const fadeOut = Math.max(0, 1 - Math.pow(progress, 2.2));
          const finalAlpha = p.alpha * fadeIn * fadeOut;

          if (finalAlpha > 0.004) {
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * (1 - progress * 0.35), 0, Math.PI * 2);

            if (p.isEmber) {
              // Warm amber/ember cooling into ash as time falls away
              const cool = progress;
              if (darkMode) {
                const r = Math.round(245 - cool * 105);
                const g = Math.round(168 - cool * 78);
                const b = Math.round(76 + cool * 45);
                ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${finalAlpha})`;
                ctx.shadowBlur = 10 * (1 - cool * 0.7);
                ctx.shadowColor = `rgba(245, 158, 11, ${finalAlpha * 0.8})`;
              } else {
                const r = Math.round(168 - cool * 60);
                const g = Math.round(92 - cool * 25);
                const b = Math.round(35 + cool * 35);
                ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${finalAlpha * 0.9})`;
                ctx.shadowBlur = 0;
              }
            } else {
              ctx.shadowBlur = 0;
              ctx.fillStyle = darkMode
                ? `rgba(225, 222, 214, ${finalAlpha * 0.75})`
                : `rgba(45, 42, 38, ${finalAlpha * 0.55})`;
            }
            ctx.fill();
            ctx.shadowBlur = 0;
          }

          if (p.y > height + 16 || p.x < -40 || p.x > width + 40) {
            if (sandParticles.length > Math.max(45, particleCount)) {
              sandParticles.splice(i, 1);
            } else {
              sandParticles[i] = spawnSand(false, false);
            }
          }
        }
      };

      const drawHeartbeat = (nowMs: number) => {
        const cx = width * 0.5;
        const cy = height * 0.48;
        const maxR = Math.hypot(width, height) * 0.48;

        // Resting human pulse (~70 BPM => ~857ms cycle, with subtle lub-dub secondary beat)
        const beatInterval = 900;
        if (nowMs - lastBeatTime >= beatInterval) {
          lastBeatTime = nowMs;
          heartRings.push({
            radius: 24,
            maxRadius: maxR,
            alpha: 0.24 * Math.min(1.4, mult),
            lineWidth: 1.5,
          });
          setTimeout(() => {
            if (!document.hidden && heartRings.length < 14) {
              heartRings.push({
                radius: 16,
                maxRadius: maxR * 0.78,
                alpha: 0.14 * Math.min(1.4, mult),
                lineWidth: 1,
              });
            }
          }, 190);
        }

        // Draw radiating cardiac rings
        for (let i = heartRings.length - 1; i >= 0; i--) {
          const ring = heartRings[i];
          ring.radius += 1.45;
          const progress = ring.radius / ring.maxRadius;
          const alpha = ring.alpha * Math.pow(Math.max(0, 1 - progress), 1.6);

          if (alpha > 0.003) {
            ctx.beginPath();
            ctx.arc(cx, cy, ring.radius, 0, Math.PI * 2);
            ctx.strokeStyle = darkMode
              ? `rgba(239, 108, 77, ${alpha})`
              : `rgba(185, 65, 45, ${alpha * 0.85})`;
            ctx.lineWidth = ring.lineWidth;
            ctx.stroke();
          }

          if (progress >= 1) {
            heartRings.splice(i, 1);
          }
        }

        // Rising dissolving dust motes
        for (let i = 0; i < dustMotes.length; i++) {
          const m = dustMotes[i];
          m.life += 1;
          m.x += m.vx + Math.sin(frameTime * 0.01 + i) * 0.12;
          m.y += m.vy;

          const ratio = m.life / m.maxLife;
          const fade = Math.sin(Math.min(1, ratio) * Math.PI);
          const alpha = m.alpha * fade;

          if (alpha > 0.004) {
            ctx.beginPath();
            ctx.arc(m.x, m.y, m.size, 0, Math.PI * 2);
            ctx.fillStyle = darkMode
              ? `rgba(244, 210, 185, ${alpha})`
              : `rgba(80, 62, 52, ${alpha * 0.7})`;
            ctx.fill();
          }

          if (m.life >= m.maxLife || m.y < -20) {
            dustMotes[i] = spawnDust(false);
          }
        }
      };

      const drawRings = () => {
        const now = new Date();
        const cx = width * 0.5;
        const cy = height * 0.48;
        const baseRadius = Math.min(width, height) * 0.36;

        const secProgress = (now.getSeconds() + now.getMilliseconds() / 1000) / 60;
        const minProgress = (now.getMinutes() + secProgress) / 60;
        const dayProgress =
          (now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds()) / 86400;
        const lifeFrac = Math.max(0.02, Math.min(1, lifePercentRef.current / 100));

        const baseStroke = darkMode
          ? `rgba(255, 255, 255, ${0.045 * mult})`
          : `rgba(20, 20, 19, ${0.055 * mult})`;
        const accentStroke = darkMode
          ? `rgba(245, 158, 11, ${0.26 * Math.min(1.4, mult)})`
          : `rgba(180, 95, 25, ${0.28 * Math.min(1.4, mult)})`;
        const secondaryStroke = darkMode
          ? `rgba(255, 255, 255, ${0.14 * Math.min(1.4, mult)})`
          : `rgba(20, 20, 19, ${0.16 * Math.min(1.4, mult)})`;

        const rings = [
          { r: baseRadius * 1.12, frac: lifeFrac, color: accentStroke, width: 1.5 },
          { r: baseRadius * 0.96, frac: dayProgress, color: secondaryStroke, width: 1 },
          { r: baseRadius * 0.8, frac: minProgress, color: secondaryStroke, width: 1 },
          { r: baseRadius * 0.64, frac: secProgress, color: accentStroke, width: 1.25 },
        ];

        // 60 subtle chronometer ticks on the outer dial
        const tickOuter = baseRadius * 1.18;
        ctx.strokeStyle = baseStroke;
        ctx.lineWidth = 1;
        for (let i = 0; i < 60; i++) {
          const angle = (i / 60) * Math.PI * 2 - Math.PI / 2;
          const len = i % 5 === 0 ? 8 : 3.5;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(angle) * tickOuter, cy + Math.sin(angle) * tickOuter);
          ctx.lineTo(
            cx + Math.cos(angle) * (tickOuter + len),
            cy + Math.sin(angle) * (tickOuter + len)
          );
          ctx.stroke();
        }

        for (const ring of rings) {
          // Track circle
          ctx.beginPath();
          ctx.arc(cx, cy, ring.r, 0, Math.PI * 2);
          ctx.strokeStyle = baseStroke;
          ctx.lineWidth = ring.width;
          ctx.stroke();

          // Active arc
          const startAngle = -Math.PI / 2;
          const endAngle = startAngle + ring.frac * Math.PI * 2;
          ctx.beginPath();
          ctx.arc(cx, cy, ring.r, startAngle, endAngle);
          ctx.strokeStyle = ring.color;
          ctx.lineWidth = ring.width;
          ctx.lineCap = 'round';
          ctx.stroke();

          // Glowing head dot on active arc
          const hx = cx + Math.cos(endAngle) * ring.r;
          const hy = cy + Math.sin(endAngle) * ring.r;
          ctx.beginPath();
          ctx.arc(hx, hy, 2.4, 0, Math.PI * 2);
          ctx.fillStyle = ring.color;
          ctx.fill();
        }
      };

      const render = (nowMs: number) => {
        if (!isVisible) return;
        frameTime += 1;
        ctx.clearRect(0, 0, width, height);

        if (preset === 'hourglass') {
          drawHourglass();
        } else if (preset === 'heartbeat') {
          drawHeartbeat(nowMs);
        } else if (preset === 'rings') {
          drawRings();
        }

        rafId = requestAnimationFrame(render);
      };

      const onVisibilityChange = () => {
        isVisible = !document.hidden;
        if (isVisible) {
          cancelAnimationFrame(rafId);
          rafId = requestAnimationFrame(render);
        } else {
          cancelAnimationFrame(rafId);
        }
      };

      document.addEventListener('visibilitychange', onVisibilityChange);
      rafId = requestAnimationFrame(render);

      return () => {
        cancelAnimationFrame(rafId);
        window.removeEventListener('resize', resize);
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerleave', onPointerLeave);
        document.removeEventListener('visibilitychange', onVisibilityChange);
      };
    }, [preset, intensity, darkMode]);

    return (
      <>
        {/* Subtle architectural dot grid */}
        <div
          aria-hidden="true"
          className="fixed inset-0 z-0 pointer-events-none transition-opacity duration-700"
          style={{
            opacity: darkMode ? 0.045 : 0.04,
            backgroundImage: `radial-gradient(${darkMode ? '#ffffff' : '#141413'} 1px, transparent 1px)`,
            backgroundSize: '36px 36px',
          }}
        />
        {/* Animated Memento Mori Canvas */}
        {preset !== 'none' && (
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="fixed inset-0 z-0 pointer-events-none"
          />
        )}
        {/* Subtle atmospheric vignette for crisp typography contrast */}
        <div
          aria-hidden="true"
          className="fixed inset-0 z-0 pointer-events-none transition-colors duration-700"
          style={{
            background: darkMode
              ? 'radial-gradient(ellipse at center, transparent 42%, rgba(5, 5, 7, 0.72) 100%)'
              : 'radial-gradient(ellipse at center, transparent 45%, rgba(226, 222, 213, 0.45) 100%)',
          }}
        />
      </>
    );
  }
);

MortalityBackground.displayName = 'MortalityBackground';
