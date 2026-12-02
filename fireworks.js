// Simple canvas fireworks: rockets rise, burst into glowing sparks, fade out.
(function () {
    const COLORS = ["#ff5555", "#ff9999", "#f7e0e0", "#88c4ff", "#ffd27f", "#ffffff"];
    const GRAVITY = 0.04;

    function launchFireworks(durationMs) {
        const canvas = document.createElement("canvas");
        canvas.className = "fireworks";
        document.body.append(canvas);
        const ctx = canvas.getContext("2d");

        function resize() {
            const dpr = window.devicePixelRatio || 1;
            canvas.width = innerWidth * dpr;
            canvas.height = innerHeight * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }
        resize();
        window.addEventListener("resize", resize);

        const rockets = [];
        const sparks = [];
        const endLaunching = performance.now() + durationMs - 1500;
        let nextLaunch = 0;

        function launch() {
            rockets.push({
                x: innerWidth * (0.15 + Math.random() * 0.7),
                y: innerHeight,
                vy: -(innerHeight / 90) * (0.8 + Math.random() * 0.3),
                peak: innerHeight * (0.15 + Math.random() * 0.35),
                color: COLORS[Math.floor(Math.random() * COLORS.length)],
            });
        }

        function burst(r) {
            const count = 90 + Math.floor(Math.random() * 40);
            const power = 3 + Math.random() * 3;
            for (let i = 0; i < count; i++) {
                const angle = (Math.PI * 2 * i) / count;
                const speed = power * (0.5 + Math.random() * 0.5);
                sparks.push({
                    x: r.x,
                    y: r.y,
                    vx: Math.cos(angle) * speed,
                    vy: Math.sin(angle) * speed,
                    life: 1,
                    decay: 0.010 + Math.random() * 0.012,
                    color: Math.random() < 0.2 ? "#ffffff" : r.color,
                });
            }
        }

        function frame(t) {
            if (t < endLaunching && t >= nextLaunch) {
                launch();
                if (Math.random() < 0.4) launch();
                nextLaunch = t + 350 + Math.random() * 450;
            }

            // Fade the previous frame for light trails, keeping the canvas transparent.
            ctx.globalCompositeOperation = "destination-out";
            ctx.fillStyle = "rgba(0, 0, 0, 0.22)";
            ctx.fillRect(0, 0, innerWidth, innerHeight);
            ctx.globalCompositeOperation = "lighter";

            for (let i = rockets.length - 1; i >= 0; i--) {
                const r = rockets[i];
                r.y += r.vy;
                ctx.fillStyle = r.color;
                ctx.fillRect(r.x - 1.5, r.y, 3, 8);
                if (r.y <= r.peak) {
                    burst(r);
                    rockets.splice(i, 1);
                }
            }

            for (let i = sparks.length - 1; i >= 0; i--) {
                const s = sparks[i];
                s.vx *= 0.985;
                s.vy = s.vy * 0.985 + GRAVITY;
                s.x += s.vx;
                s.y += s.vy;
                s.life -= s.decay;
                if (s.life <= 0) {
                    sparks.splice(i, 1);
                    continue;
                }
                ctx.globalAlpha = s.life;
                ctx.fillStyle = s.color;
                ctx.beginPath();
                ctx.arc(s.x, s.y, 2.8, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.globalAlpha = 1;

            if (t < endLaunching || rockets.length || sparks.length) {
                requestAnimationFrame(frame);
            } else {
                window.removeEventListener("resize", resize);
                canvas.remove();
            }
        }
        requestAnimationFrame(frame);
    }

    window.launchFireworks = launchFireworks;
})();
