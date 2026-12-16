// Loaded only for a qualifying journey or an explicit replay.
(function () {
  "use strict";
  const motifs = {
    spring: "M0 16C-15 10-16-7-5-15L0-9 5-15C16-7 15 10 0 16Z",
    summer: "M0-16L3-5 14 0 3 4 0 16-3 4-14 0-3-5Z",
    autumn: "M0 16V8L-12 11-9 5-17-3-7-2-9-11-3-6 0-17 4-6 10-11 8-2 17-3 9 5 12 11 0 8",
    winter: "M0-17V17M-15-8L15 8M-15 8L15-8M-5-13L0-9 5-13M-5 13L0 9 5 13M-14 0L-8 4-9 11M14 0L8-4 9-11M-14 0L-8-4-9-11M14 0L8 4 9 11"
  };

  window.HakugyokurouAnomaly = function play({ lang, fade }) {
    const root = document.documentElement;
    const season = root.dataset.season || "spring";
    const [skip, caption] = {
      en: ["Skip", "One day in the past"],
      zh: ["跳过", "在过去的某一天"],
      ja: ["スキップ", "過去のある日"]
    }[lang];
    const dialog = document.createElement("dialog");
    dialog.className = "anomaly-scene";
    dialog.setAttribute("aria-label", caption);
    dialog.innerHTML = `
      <style>
        dialog.anomaly-scene {
          inset:0; width:100%; height:100%; max-width:none; max-height:none;
          margin:0; padding:0; border:0; overflow:hidden; color:var(--text-primary);
          background:transparent; text-align:center;
        }
        .anomaly-scene::backdrop { background:transparent }
        .anomaly-veil, .anomaly-flash { position:absolute; inset:0; opacity:0; pointer-events:none }
        .anomaly-veil {
          background:radial-gradient(ellipse at center,var(--sakura-soft),transparent 60%),
            radial-gradient(ellipse at 50% 80%,var(--cerulean-soft),transparent 70%),var(--bg-base);
        }
        .anomaly-flash { background:#fffafd }
        .anomaly-dial {
          position:absolute; inset:0; display:grid; place-content:center; justify-items:center;
          opacity:0; font-family:"ExoLight",sans-serif;
        }
        .anomaly-dial svg { width:min(70vw,50vh,390px); color:var(--sakura); grid-area:1/1; align-self:center }
        .anomaly-dial time {
          grid-area:1/1; align-self:center; font-size:clamp(1.65rem,6vmin,3.6rem);
          font-variant-numeric:tabular-nums; letter-spacing:.07em;
          text-shadow:-2px 0 var(--sakura-soft),2px 0 var(--cerulean-soft);
        }
        .anomaly-dial p {
          font:400 .95rem/1.6 "Inter",var(--font-sans-cjk);
          letter-spacing:.2em; color:var(--text-secondary);
        }
        .anomaly-scene button {
          position:absolute; bottom:max(24px,env(safe-area-inset-bottom)); right:6%;
          background:var(--surface-strong); color:var(--text-primary); padding:9px 18px;
          border:1px solid var(--border-hover); border-radius:30px; cursor:pointer;
        }
      </style>
      <div class="anomaly-veil"></div>
      <div class="anomaly-dial">
        <svg viewBox="-160 -160 320 320" aria-hidden="true" fill="none" stroke="currentColor">
          <circle r="144" opacity=".32"/><circle r="114" opacity=".2"/>
          <g class="anomaly-ticks">
            <circle r="132" pathLength="60" stroke-dasharray=".09 .91" stroke-width="6" opacity=".56"/>
            <circle r="131" pathLength="12" stroke-dasharray=".035 .965" stroke-width="13"/>
            <path d="M-4-144 0-152 4-144 0-136Z" fill="currentColor"/>
          </g>
          <path class="anomaly-symbol" transform="translate(0 -69)" stroke-width="1.6" stroke-linejoin="round" fill="var(--sakura-soft)"/>
          <path d="M-60 62H-8L0 56 8 62H60M-8 62 0 68 8 62" stroke="var(--cerulean)"/>
        </svg>
        <time></time><p></p>
      </div>
      <div class="anomaly-flash"></div>
      <button type="button" autofocus></button>`;
    const find = selector => dialog.querySelector(selector);
    find("button").textContent = skip;
    find("p").textContent = caption;
    find(".anomaly-symbol").setAttribute("d", motifs[season] || motifs.spring);
    const date = find("time");
    const startDate = document.getElementById("clock-date").textContent;
    const target = Date.UTC(2026, 11, 11);
    const from = Date.parse(startDate.replaceAll(".", "-")) || Date.now();
    const animations = [];
    let frame, timer, done = false;
    const originalScroll = window.scrollY;
    function animate(node, frames, duration, delay = 0, easing = "ease-in-out") {
      animations.push(node.animate(frames, { duration, delay, easing, fill: "forwards" }));
    }

    return new Promise(resolve => {
      function finish(proceed = true) {
        if (done) return;
        done = true;
        clearTimeout(timer);
        cancelAnimationFrame(frame);
        window.removeEventListener("pagehide", leave);
        root.removeAttribute("data-rewind");
        for (const a of animations) a.cancel();
        if (dialog.open) dialog.close();
        dialog.remove();
        window.scrollTo({ top: originalScroll, behavior: "instant" });
        resolve(proceed);
      }
      function leave() { finish(false); }
      dialog.addEventListener("cancel", event => { event.preventDefault(); finish(); });
      dialog.addEventListener("keydown", event => event.stopPropagation());
      find("button").addEventListener("click", () => finish());
      window.addEventListener("pagehide", leave, { once: true });
      document.body.append(dialog);
      try {
        dialog.showModal();
        root.setAttribute("data-rewind", "");
        window.scrollTo({ top: 0, behavior: "smooth" });
        const started = performance.now();
        const ease = "cubic-bezier(.58,0,.22,1)";
        animate(find(".anomaly-veil"), { opacity: [0, .94] }, 1350, 1550);
        animate(find(".anomaly-dial"), { opacity: [0, 1], transform: ["scale(1.12)", "scale(1)"] }, 820, 2050);
        animate(find(".anomaly-ticks"), { transform: ["rotate(0deg)", "rotate(-390deg)"] }, 1550, 1950, ease);
        const settled = 3350;
        const hold = 1500;
        const fadeIn = 800;
        animate(find(".anomaly-flash"), { opacity: [0, 1] }, fadeIn, settled + hold);
        animate(find("button"), { opacity: [1, 0] }, fadeIn, settled + hold);
        const title = document.getElementById("profile-name");
        animate(title, { textShadow: ["0 0 transparent", "-3px 0 var(--sakura),3px 0 var(--cerulean)", "0 0 transparent"] }, 1250, 650);
        document.querySelectorAll(".explore-card").forEach((card, i) => {
          animate(card, { opacity: [1, 0], transform: ["none", "translateY(-18px) scale(.92)"] }, 720, 1230 + i * 120);
        });
        animate(document.getElementById("top"), { transform: ["scale(1)", "scale(.78)"], opacity: [1, 0] }, 1150, 1710, ease);
        animate(document.querySelector(".topbar"), { opacity: [1, 0] }, 750, 1300);
        timer = setTimeout(() => finish("complete"), settled + hold + fadeIn);
        let last = -100;
        function tick(now) {
          const ms = now - started;
          if (ms <= 1050) fade(Math.max(0, 1 - ms / 1000));
          if (ms >= 1900 && ms - last >= 70) {
            last = ms;
            const t = Math.max(0, (3320 - ms) / 1420);
            date.textContent = new Date(target + (from - target) * t * t).toISOString().slice(0, 10).replaceAll("-", ".");
          }
          if (ms < settled) frame = requestAnimationFrame(tick);
          else date.textContent = "2026.12.11";
        }
        frame = requestAnimationFrame(tick);
      } catch { finish(); }
    });
  };
})();
