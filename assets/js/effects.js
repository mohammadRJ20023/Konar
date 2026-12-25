// Navbar scroll depth (passive, lightweight)
(() => {
    const header = document.querySelector('header');
    if (!header) return;
    let ticking = false;
    const onScroll = () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
            header.classList.toggle('is-scrolled', window.scrollY > 18);
            ticking = false;
        });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
})();

// Lightweight 3D tilt on cards across all pages (desktop hover only, rAF-throttled)
if (matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) {
    document.querySelectorAll('.track-card').forEach(card => {
        let raf = 0;
        card.addEventListener('mousemove', e => {
            if (raf) return;
            raf = requestAnimationFrame(() => {
                const r = card.getBoundingClientRect();
                const x = (e.clientX - r.left) / r.width - 0.5;
                const y = (e.clientY - r.top) / r.height - 0.5;
                card.style.transform = `perspective(800px) rotateY(${x * 12}deg) rotateX(${-y * 12}deg) translateY(-6px) scale(1.015)`;
                raf = 0;
            });
        });
        card.addEventListener('mouseleave', () => {
            if (raf) { cancelAnimationFrame(raf); raf = 0; }
            card.style.transform = '';
        });
    });
}

// Genre strip: auto scroll (back and forth) + mouse drag and wheel
(() => {
    const el = document.querySelector('[data-genre-list]');
    if (!el) return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let pos = 0, dir = -1, hover = false, down = false, moved = false, startX = 0, startPos = 0;
    el.querySelectorAll('a').forEach(a => a.draggable = false);

    // RTL: scrollLeft runs from 0 (right end) down to -max
    const clamp = v => Math.max(el.clientWidth - el.scrollWidth, Math.min(0, v));
    const move = v => { pos = clamp(v); el.scrollLeft = pos; };

    let last = performance.now();
    const tick = now => {
        const dt = Math.min(50, now - last);
        last = now;
        if (!hover && !down && !el.contains(document.activeElement)) {
            if (Math.abs(el.scrollLeft - pos) > 2) pos = el.scrollLeft; // user swiped
            move(pos + dir * dt * 0.04);
            if (pos <= el.clientWidth - el.scrollWidth + 1) dir = 1;
            if (pos >= -1) dir = -1;
        } else pos = el.scrollLeft;
        requestAnimationFrame(tick);
    };
    if (!reduced) requestAnimationFrame(tick);

    el.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hover = true; });
    el.addEventListener('pointerleave', () => { hover = false; down = false; });
    el.addEventListener('pointerdown', e => {
        moved = false;
        down = true;
        startX = e.clientX;
        startPos = el.scrollLeft;
    });
    el.addEventListener('pointermove', e => {
        if (!down || e.pointerType !== 'mouse') return;
        const dx = e.clientX - startX;
        if (Math.abs(dx) > 5) moved = true;
        if (moved) move(startPos - dx);
    });
    addEventListener('pointerup', () => down = false);
    addEventListener('pointercancel', () => down = false);
    el.addEventListener('click', e => { if (moved) e.preventDefault(); }, true);
    el.addEventListener('wheel', e => {
        if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
        const next = clamp(el.scrollLeft - e.deltaY);
        if (next !== el.scrollLeft) { e.preventDefault(); move(next); }
    }, { passive: false });
})();

// Home stats: count up when visible
(() => {
    const items = document.querySelectorAll('[data-count]');
    const io = new IntersectionObserver(entries => entries.forEach(en => {
        if (!en.isIntersecting) return;
        io.unobserve(en.target);
        const total = Number(en.target.dataset.count);
        const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
        const t0 = performance.now();
        const step = now => {
            const p = still ? 1 : Math.min(1, (now - t0) / 1400);
            en.target.textContent = Math.round(total * (1 - (1 - p) ** 3)).toLocaleString('fa');
            if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
    }));
    items.forEach(i => io.observe(i));
})();
