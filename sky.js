// Night sky: still stars + an occasional shooting star.
(function () {
    const STAR_COUNT = 90;
    const INTERVAL = 9000; // average ms between shooting stars

    const canvas = document.createElement("canvas");
    canvas.className = "sky";
    // Inline too, so the canvas never pushes the page down even if an old cached style.css is used.
    canvas.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:-1";
    document.body.prepend(canvas);
    const ctx = canvas.getContext("2d");

    const stars = Array.from({ length: STAR_COUNT }, () => ({
        x: Math.random(),
        y: Math.random(),
        r: 0.4 + Math.random() * 1.0,
        a: 0.3 + Math.random() * 0.6,
    }));

    let w, h;
    function resize() {
        const dpr = window.devicePixelRatio || 1;
        w = innerWidth;
        h = innerHeight;
        canvas.width = w * dpr;
        canvas.height = h * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener("resize", resize);

    let shooting = null;
    let nextShot = performance.now() + INTERVAL * (0.3 + Math.random() * 0.5);

    function spawn() {
        const fromLeft = Math.random() < 0.5;
        const speed = 9 + Math.random() * 5;
        const angle = (25 + Math.random() * 20) * (Math.PI / 180);
        shooting = {
            x: w * (fromLeft ? 0.05 + Math.random() * 0.4 : 0.55 + Math.random() * 0.4),
            y: h * Math.random() * 0.35,
            vx: Math.cos(angle) * speed * (fromLeft ? 1 : -1),
            vy: Math.sin(angle) * speed,
            life: 1,
        };
    }

    function frame(t) {
        ctx.clearRect(0, 0, w, h);

        for (const s of stars) {
            ctx.globalAlpha = s.a;
            ctx.fillStyle = "#dfe9ff";
            ctx.beginPath();
            ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
            ctx.fill();
        }

        if (!shooting && t >= nextShot) spawn();
        if (shooting) {
            const s = shooting;
            s.x += s.vx;
            s.y += s.vy;
            s.life -= 0.018;
            const tail = 14;
            const grad = ctx.createLinearGradient(s.x, s.y, s.x - s.vx * tail, s.y - s.vy * tail);
            grad.addColorStop(0, "rgba(255,255,255,0.95)");
            grad.addColorStop(1, "rgba(255,255,255,0)");
            ctx.globalAlpha = Math.max(s.life, 0);
            ctx.strokeStyle = grad;
            ctx.lineWidth = 1.6;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(s.x, s.y);
            ctx.lineTo(s.x - s.vx * tail, s.y - s.vy * tail);
            ctx.stroke();
            if (s.life <= 0) {
                shooting = null;
                nextShot = t + INTERVAL * (0.6 + Math.random() * 0.8);
            }
        }
        ctx.globalAlpha = 1;
        requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
})();
