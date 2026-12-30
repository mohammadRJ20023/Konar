/* Konar Studio Interactive Engine - Django Ready */
document.addEventListener('DOMContentLoaded', () => {
    // 1. Scroll Reveal
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(e => {
            if (e.isIntersecting) {
                e.target.classList.add('visible');
                observer.unobserve(e.target);
            }
        });
    }, { threshold: 0.1 });
    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

    // 2. Magnetic Card Glow
    document.querySelectorAll('.track-card').forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            card.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
            card.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
        });
    });

    // 2b. Universal Button Click Ripple Effect
    const prefersReduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!prefersReduced) {
        document.addEventListener('click', (e) => {
            const target = e.target.closest('button, a.bg-violet, .btn-fx');
            if (!target || target.disabled) return;
            if (target.matches('[data-play-track].w-full, [data-play-track].flex-1')) return;
            const rect = target.getBoundingClientRect();
            const size = Math.max(rect.width, rect.height) * 1.1;
            const ripple = document.createElement('span');
            ripple.className = 'btn-ripple';
            ripple.style.width = ripple.style.height = `${size}px`;
            ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
            ripple.style.top = `${e.clientY - rect.top - size / 2}px`;
            target.appendChild(ripple);
            setTimeout(() => ripple.remove(), 620);
        });
    }

    // 3. 3D Hero Vinyl Tilt
    const hero3D = document.getElementById('hero3DObject');
    const heroStage = document.querySelector('.hero-stage');
    if (hero3D && heroStage) {
        heroStage.addEventListener('mousemove', (e) => {
            const r = heroStage.getBoundingClientRect();
            const x = (e.clientX - r.left) / r.width - 0.5;
            const y = (e.clientY - r.top) / r.height - 0.5;
            hero3D.style.transform = `rotateY(${x * 22}deg) rotateX(${-y * 22}deg)`;
        });
        heroStage.addEventListener('mouseleave', () => {
            hero3D.style.transform = 'rotateY(0deg) rotateX(0deg)';
        });
    }

    // 4. Queue Drawer Toggle
    const queueDrawer = document.getElementById('queueDrawer');
    const openQueueBtns = [document.getElementById('topQueueBtn'), document.getElementById('dockQueueBtn')];
    const closeQueueBtn = document.getElementById('closeQueueBtn');
    openQueueBtns.forEach(btn => btn?.addEventListener('click', () => queueDrawer?.classList.toggle('open')));
    closeQueueBtn?.addEventListener('click', () => queueDrawer?.classList.remove('open'));

    // 5. Like / Save Toggles
    document.querySelectorAll('[data-toggle-label]').forEach(btn => {
        btn.addEventListener('click', () => {
            const active = btn.classList.toggle('is-active');
            btn.classList.toggle('bg-violet', active);
            btn.classList.toggle('text-white', active);
            if (!btn.dataset.off) btn.dataset.off = btn.innerHTML;
            const labelEl = btn.querySelector('[data-label-text]');
            if (labelEl) {
                if (!btn.dataset.offText) btn.dataset.offText = labelEl.textContent.trim();
                labelEl.textContent = active ? (btn.dataset.on || 'فعال شد') : btn.dataset.offText;
            } else {
                btn.innerHTML = active ? (btn.dataset.on || 'فعال شد') : btn.dataset.off;
            }
            window.showToast(active ? (btn.dataset.on || 'انجام شد') : 'لغو شد');
        });
    });

    // 6. Auth Tab Switcher
    document.querySelectorAll('[data-tab-target]').forEach(tab => {
        tab.addEventListener('click', () => {
            const target = tab.dataset.tabTarget;
            document.querySelectorAll('[data-tab-target]').forEach(t => {
                t.classList.remove('bg-white', 'text-obsidian');
                t.classList.add('text-zinc-400');
            });
            document.querySelectorAll('[data-tab-panel]').forEach(p => p.classList.add('hidden'));
            tab.classList.add('bg-white', 'text-obsidian');
            tab.classList.remove('text-zinc-400');
            document.getElementById(target)?.classList.remove('hidden');
        });
    });

    // 7. Persistent Player Dock
    const dock = document.getElementById('playerDock');
    const playBtn = document.getElementById('dockPlayBtn');
    const titleEl = document.getElementById('dockTitle');
    const artistEl = document.getElementById('dockArtist');
    const progressEl = document.getElementById('dockProgress');
    const curTimeEl = document.getElementById('dockCurTime');
    const durEl = document.getElementById('dockDuration');
    const queueList = document.getElementById('queueList');
    const audio = new Audio();

    const ICON_PLAY = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>';
    const ICON_PAUSE = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>';

    const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

    // Queue: built from the tracks on the current page
    const queue = [];
    document.querySelectorAll('[data-play-track]').forEach(el => {
        const { title, artist = '', src = '' } = el.dataset;
        const cover = el.dataset.cover || (el.closest('tr') || el).querySelector('img')?.getAttribute('src') || '';
        if (title && !queue.some(t => t.title === title && t.artist === artist && t.src === src)) queue.push({ title, artist, src, cover });
    });

    if (queueList) {
        queueList.textContent = queue.length ? '' : 'آهنگی در صف نیست';
        queue.forEach(track => {
            const item = document.createElement('button');
            item.type = 'button';
            item.className = 'w-full p-3 rounded-xl bg-white/[0.03] border border-white/[0.05] flex items-center gap-3 text-right hover:border-violet/40 transition';
            item.setAttribute('data-play-track', '');
            Object.assign(item.dataset, track);

            const img = document.createElement('img');
            img.src = track.cover || '';
            img.alt = '';
            img.className = 'w-10 h-10 rounded-lg object-cover shrink-0';

            const info = document.createElement('span');
            info.className = 'flex-1 min-w-0';
            const name = document.createElement('b');
            name.className = 'block text-white truncate';
            name.textContent = track.title;
            const by = document.createElement('span');
            by.className = 'block text-zinc-400 truncate';
            by.textContent = track.artist;

            info.append(name, by);
            item.append(img, info);
            queueList.append(item);
        });
    }

    function setPlayingState(playing) {
        dock?.classList.toggle('playing', playing);
        if (playBtn) playBtn.innerHTML = playing ? ICON_PAUSE : ICON_PLAY;
        document.getElementById('heroVinyl')?.classList.toggle('paused-spin', !playing);
    }

    function playTrack(title, artist, src) {
        if (titleEl) titleEl.textContent = title;
        if (artistEl) artistEl.textContent = artist || '';
        if (progressEl) progressEl.value = 0;
        if (curTimeEl) curTimeEl.textContent = '0:00';
        if (durEl) durEl.textContent = '0:00';
        if (!src) {
            audio.pause();
            audio.removeAttribute('src');
            return window.showToast('فایل این آهنگ هنوز بارگذاری نشده است');
        }
        audio.src = src;
        audio.play()
            .then(() => window.showToast(`در حال پخش: ${title}`))
            .catch(() => {});
    }

    // Play through the page's first track / the queue
    const startQueue = () => {
        const first = queueList?.querySelector('[data-play-track]');
        if (first) first.click();
        else window.showToast('آهنگی برای پخش نیست');
    };

    playBtn?.addEventListener('click', () => {
        if (!audio.src) return startQueue();
        if (audio.paused) audio.play().catch(() => {});
        else audio.pause();
    });

    document.getElementById('heroPlayBtn')?.addEventListener('click', startQueue);

    document.addEventListener('click', (e) => {
        // Links inside a card (like the track title) should just navigate
        const trigger = e.target.closest('[data-play-track]');
        const link = e.target.closest('a');
        if (!trigger || (link && link !== trigger && trigger.contains(link))) return;
        playTrack(trigger.dataset.title, trigger.dataset.artist, trigger.dataset.src);
    });

    audio.addEventListener('play', () => setPlayingState(true));
    audio.addEventListener('pause', () => setPlayingState(false));
    audio.addEventListener('error', () => window.showToast('پخش این فایل ممکن نشد'));
    audio.addEventListener('loadedmetadata', () => {
        if (durEl) durEl.textContent = fmt(audio.duration);
    });
    audio.addEventListener('timeupdate', () => {
        if (!audio.duration) return;
        if (progressEl) progressEl.value = (audio.currentTime / audio.duration) * 100;
        if (curTimeEl) curTimeEl.textContent = fmt(audio.currentTime);
    });
    audio.addEventListener('ended', () => {
        const i = queue.findIndex(t => new URL(t.src, location.href).href === audio.src);
        if (i >= 0) queueList?.querySelectorAll('[data-play-track]')[i + 1]?.click();
    });

    progressEl?.addEventListener('input', () => {
        if (audio.duration) audio.currentTime = (progressEl.value / 100) * audio.duration;
    });

    // Keep the current track across page loads
    const STORE = 'konar_player';
    const dockImg = dock?.querySelector('img');

    window.addEventListener('pagehide', () => {
        if (!audio.src) return;
        sessionStorage.setItem(STORE, JSON.stringify({
            src: audio.src,
            title: titleEl?.textContent,
            artist: artistEl?.textContent,
            cover: dockImg?.getAttribute('src'),
            time: audio.currentTime,
            playing: !audio.paused
        }));
    });

    let saved = null;
    try { saved = JSON.parse(sessionStorage.getItem(STORE)); } catch {}
    if (saved?.src) {
        if (titleEl) titleEl.textContent = saved.title;
        if (artistEl) artistEl.textContent = saved.artist;
        if (dockImg && saved.cover) dockImg.src = saved.cover;
        audio.addEventListener('loadedmetadata', () => { audio.currentTime = saved.time || 0; }, { once: true });
        audio.src = saved.src;
        // The browser may block autoplay; the play button still resumes from here
        if (saved.playing) audio.play().catch(() => {});
    }

    // Toast
    window.showToast = (msg) => {
        let box = document.getElementById('toastBox');
        if (!box) {
            box = document.createElement('div');
            box.id = 'toastBox';
            box.className = 'fixed top-24 left-6 z-[120] space-y-2 pointer-events-none';
            document.body.appendChild(box);
        }
        const el = document.createElement('div');
        el.className = 'glass-panel px-4 py-2.5 rounded-xl text-xs text-white shadow-2xl border border-violet/35 comment-enter';
        el.textContent = msg;
        box.appendChild(el);
        setTimeout(() => {
            el.style.transition = 'opacity 0.25s ease, transform 0.25s ease';
            el.style.opacity = '0';
            el.style.transform = 'translateY(-6px)';
            setTimeout(() => el.remove(), 260);
        }, 2400);
    };
});
