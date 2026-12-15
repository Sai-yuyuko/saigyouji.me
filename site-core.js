// ============================================================================
// Shared Site Core Utilities for saigyouji.me
// - Safe localStorage wrappers
// - Unified Sakura Petals & Spirit Motes Canvas (respects reduced motion,
//   pauses rAF when disabled or hidden, and supports saigyouji:sakura-storm)
// ============================================================================

(function (rootScope) {
  function getStorage(key) {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function setStorage(key, value) {
    try {
      localStorage.setItem(key, value);
      return true;
    } catch {
      return false;
    }
  }

  function initSakura({ petalCount = 18, ignoreSelector = "button, a, input", onToggle } = {}) {
    if (typeof document === "undefined" || typeof window === "undefined") return null;

    const canvas = document.getElementById("sakura-canvas");
    const petalsBtn = document.getElementById("petals-toggle");
    if (!canvas || !canvas.getContext) return null;

    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    const root = document.documentElement;
    const isReducedMotion = () => !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

    const saved = getStorage("saigyouji-petals");
    let petalsEnabled = saved === "off" ? false : (saved === "on" ? true : !isReducedMotion());

    let width = 0;
    let height = 0;
    let rafId = null;
    const petals = [];
    const bursts = [];

    function resize() {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener("resize", resize);

    function createPetal(initial = false) {
      const isSpirit = Math.random() < 0.22;
      return {
        x: Math.random() * width,
        y: initial ? Math.random() * height : -20,
        size: isSpirit ? 2.2 + Math.random() * 2.2 : 4.8 + Math.random() * 5.2,
        speedY: isSpirit ? 0.25 + Math.random() * 0.45 : 0.45 + Math.random() * 0.75,
        speedX: -0.35 + Math.random() * 0.7,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.025,
        sway: Math.random() * Math.PI * 2,
        opacity: isSpirit ? 0.42 + Math.random() * 0.32 : 0.3 + Math.random() * 0.34,
        isSpirit
      };
    }

    for (let i = 0; i < petalCount; i++) {
      petals.push(createPetal(true));
    }

    function spawnBurst(x, y) {
      if (!petalsEnabled || canvas.hidden) return;
      for (let i = 0; i < 8; i++) {
        const dir = (Math.PI * 2 * i) / 8 + (Math.random() - 0.5) * 0.5;
        const speed = 1.1 + Math.random() * 1.9;
        bursts.push({
          x,
          y,
          vx: Math.cos(dir) * speed,
          vy: Math.sin(dir) * speed - 0.4,
          size: i % 3 === 0 ? 2.4 + Math.random() * 1.8 : 4.2 + Math.random() * 3.5,
          angle: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 0.12,
          life: 1,
          decay: 0.018 + Math.random() * 0.014,
          isSpirit: i % 3 === 0
        });
      }
    }

    function stopLoop() {
      if (rafId !== null && typeof cancelAnimationFrame === "function") {
        cancelAnimationFrame(rafId);
      }
      rafId = null;
      if (!petalsEnabled) {
        ctx.clearRect(0, 0, width, height);
      }
    }

    function animate() {
      if (!petalsEnabled || canvas.hidden || document.hidden) {
        rafId = null;
        return;
      }

      ctx.clearRect(0, 0, width, height);
      const isDark = root.getAttribute("data-theme") !== "light";

      for (let i = 0; i < petals.length; i++) {
        const p = petals[i];
        p.sway += 0.015;
        p.y += p.speedY;
        p.x += p.speedX + Math.sin(p.sway) * 0.35;
        p.angle += p.spin;

        if (p.y > height + 24 || p.x < -30 || p.x > width + 30) {
          petals[i] = createPetal(false);
          continue;
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.globalAlpha = p.opacity;
        if (p.isSpirit) {
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fillStyle = isDark ? "#9ec5f8" : "#5e92db";
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.moveTo(0, -p.size);
          ctx.bezierCurveTo(p.size * 0.85, -p.size * 0.5, p.size * 0.7, p.size * 0.8, 0, p.size);
          ctx.bezierCurveTo(-p.size * 0.7, p.size * 0.8, -p.size * 0.85, -p.size * 0.5, 0, -p.size);
          ctx.fillStyle = isDark ? "#f6b2ce" : "#e57aa6";
          ctx.fill();
        }
        ctx.restore();
      }

      for (let i = bursts.length - 1; i >= 0; i--) {
        const b = bursts[i];
        b.x += b.vx;
        b.y += b.vy;
        b.vy += 0.035;
        b.vx *= 0.985;
        b.angle += b.spin;
        b.life -= b.decay;
        if (b.life <= 0) {
          bursts.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(b.angle);
        ctx.globalAlpha = Math.max(0, b.life * 0.85);
        if (b.isSpirit) {
          ctx.beginPath();
          ctx.arc(0, 0, b.size, 0, Math.PI * 2);
          ctx.fillStyle = isDark ? "#a9ceff" : "#5a8fd9";
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.moveTo(0, -b.size);
          ctx.bezierCurveTo(b.size * 0.85, -b.size * 0.5, b.size * 0.7, b.size * 0.8, 0, b.size);
          ctx.bezierCurveTo(-b.size * 0.7, b.size * 0.8, -b.size * 0.85, -b.size * 0.5, 0, -b.size);
          ctx.fillStyle = isDark ? "#f9bdd6" : "#e372a1";
          ctx.fill();
        }
        ctx.restore();
      }

      rafId = requestAnimationFrame(animate);
    }

    function startLoop() {
      if (rafId !== null || !petalsEnabled || canvas.hidden || document.hidden) return;
      rafId = requestAnimationFrame(animate);
    }

    function syncPetalState() {
      canvas.classList.toggle("is-hidden", !petalsEnabled);
      if (petalsBtn) {
        petalsBtn.classList.toggle("is-off", !petalsEnabled);
        petalsBtn.setAttribute("aria-pressed", String(petalsEnabled));
      }
      if (petalsEnabled) startLoop();
      else stopLoop();
    }

    document.addEventListener("pointerdown", (e) => {
      if (!petalsEnabled || canvas.hidden) return;
      if (e.target && e.target.closest && e.target.closest(ignoreSelector)) return;
      spawnBurst(e.clientX, e.clientY);
    });

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stopLoop();
      else startLoop();
    });

    window.addEventListener("saigyouji:sakura-storm", () => {
      if (isReducedMotion()) return;
      if (!petalsEnabled) {
        petalsEnabled = true;
        setStorage("saigyouji-petals", "on");
        syncPetalState();
      }
      for (let i = 0; i < 42; i++) {
        bursts.push({
          x: Math.random() * width,
          y: -10 - Math.random() * 140,
          vx: -1.4 + Math.random() * 2.8,
          vy: 1.6 + Math.random() * 2.4,
          size: i % 4 === 0 ? 2.6 + Math.random() * 2 : 5.2 + Math.random() * 4.2,
          angle: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 0.14,
          life: 1.45,
          decay: 0.006 + Math.random() * 0.005,
          isSpirit: i % 4 === 0
        });
      }
      startLoop();
    });

    if (petalsBtn) {
      petalsBtn.addEventListener("click", () => {
        petalsEnabled = !petalsEnabled;
        setStorage("saigyouji-petals", petalsEnabled ? "on" : "off");
        syncPetalState();
        if (typeof onToggle === "function") onToggle(petalsEnabled);
      });
    }

    syncPetalState();

    return {
      isEnabled: () => petalsEnabled,
      isRunning: () => rafId !== null,
      stop: stopLoop
    };
  }

  const api = { getStorage, setStorage, initSakura };
  if (rootScope && typeof rootScope === "object") {
    rootScope.SiteCore = api;
  }
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
})(typeof window !== "undefined" ? window : globalThis);
