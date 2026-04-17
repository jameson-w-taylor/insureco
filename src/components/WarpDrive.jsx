import { useEffect, useRef } from 'react';

/**
 * WarpDrive
 * Canvas-based starfield warp effect inspired by the jquery-warpdrive-plugin
 * by Niklas Knaack (https://github.com/NiklasKnaack/jquery-warpdrive-plugin).
 *
 * Implemented as a dependency-free React component using requestAnimationFrame
 * and the HTML5 Canvas 2D API.
 *
 * Props:
 *   starCount         {number}  Active (streaking) star count          default: 500
 *   starBgCount       {number}  Background (static) star count         default: 200
 *   starSpeed         {number}  Base speed of stars                    default: 20
 *   starSpeedMax      {number}  Max speed reached after acceleration    default: 120
 *   starFov           {number}  Field of view (perspective focal len)   default: 320
 *   starWarpLineLen   {number}  Streak length multiplier               default: 2
 *   bgColor           {string}  Canvas background fill                 default: '#000000'
 *   starColor         {string}  Star / streak color                    default: '#ffffff'
 *   starBgColor       {string}  Background star color                  default: '#aaaaaa'
 *   className         {string}  Extra CSS class for the canvas
 */
export default function WarpDrive({
  starCount = 500,
  starBgCount = 200,
  starSpeed = 20,
  starSpeedMax = 120,
  starFov = 320,
  starWarpLineLen = 2,
  bgColor = '#000000',
  starColor = '#ffffff',
  starBgColor = '#888888',
  className = '',
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let animId;
    let width = canvas.offsetWidth;
    let height = canvas.offsetHeight;

    // ── Resize handling ────────────────────────────────────────────────────
    function resize() {
      width = canvas.offsetWidth;
      height = canvas.offsetHeight;
      canvas.width = width;
      canvas.height = height;
    }

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    // ── Star factory ────────────────────────────────────────────────────────
    function randomStar(depth) {
      return {
        x: (Math.random() - 0.5) * width * 3,
        y: (Math.random() - 0.5) * height * 3,
        z: depth ?? Math.random() * width,
        pz: null, // previous z (null = newly spawned, skip streak)
      };
    }

    // ── Populations ─────────────────────────────────────────────────────────
    const stars = Array.from({ length: starCount }, () => randomStar(null));
    const bgStars = Array.from({ length: starBgCount }, () => randomStar(null));

    // ── Speed ramp (ease-in from starSpeed → starSpeedMax over ~3 s) ────────
    let currentSpeed = starSpeed;
    const RAMP_DURATION = 3000; // ms
    let startTime = null;

    function getSpeed(elapsed) {
      const t = Math.min(elapsed / RAMP_DURATION, 1);
      // ease-out cubic
      const eased = 1 - Math.pow(1 - t, 3);
      return starSpeed + (starSpeedMax - starSpeed) * eased;
    }

    // ── Project 3D → 2D ─────────────────────────────────────────────────────
    function project(x, y, z) {
      const scale = starFov / z;
      return {
        sx: x * scale + width / 2,
        sy: y * scale + height / 2,
        scale,
      };
    }

    // ── Draw one frame ──────────────────────────────────────────────────────
    function draw(timestamp) {
      if (!startTime) startTime = timestamp;
      const elapsed = timestamp - startTime;
      currentSpeed = getSpeed(elapsed);

      const dt = currentSpeed / 60; // pixels-per-frame at 60 fps

      // Background fill
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, width, height);

      // ── Background (slow, dim) stars ──────────────────────────────────────
      ctx.fillStyle = starBgColor;
      for (const s of bgStars) {
        const { sx, sy, scale } = project(s.x, s.y, s.z);
        const r = Math.max(0.3, scale * 0.8);
        if (sx < 0 || sx > width || sy < 0 || sy > height) {
          Object.assign(s, randomStar(null));
          s.pz = null;
          continue;
        }
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fill();
        // drift slowly toward viewer
        s.z -= dt * 0.15;
        if (s.z <= 0) {
          Object.assign(s, randomStar(width));
          s.pz = null;
        }
      }

      // ── Active (streaking) stars ──────────────────────────────────────────
      ctx.strokeStyle = starColor;
      ctx.lineWidth = 1;

      for (const s of stars) {
        s.z -= dt;

        if (s.z <= 0) {
          Object.assign(s, randomStar(width));
          s.pz = null;
          continue;
        }

        const cur = project(s.x, s.y, s.z);

        // Skip drawing if the star is off-canvas
        if (cur.sx < 0 || cur.sx > width || cur.sy < 0 || cur.sy > height) {
          s.pz = s.z;
          continue;
        }

        if (s.pz !== null) {
          const prev = project(s.x, s.y, s.pz);
          const alpha = Math.min(1, cur.scale * 2);
          const brightness = Math.min(255, Math.floor(180 + cur.scale * 200));
          ctx.strokeStyle = `rgba(${brightness},${brightness},${brightness},${alpha})`;
          ctx.lineWidth = Math.max(0.5, cur.scale * starWarpLineLen);

          ctx.beginPath();
          ctx.moveTo(prev.sx, prev.sy);
          ctx.lineTo(cur.sx, cur.sy);
          ctx.stroke();
        }

        s.pz = s.z;
      }

      animId = requestAnimationFrame(draw);
    }

    animId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(animId);
      ro.disconnect();
    };
  }, [starCount, starBgCount, starSpeed, starSpeedMax, starFov, starWarpLineLen, bgColor, starColor, starBgColor]);

  return (
    <canvas
      ref={canvasRef}
      className={`warpdrive-canvas ${className}`}
      style={{ display: 'block', width: '100%', height: '100%' }}
    />
  );
}
