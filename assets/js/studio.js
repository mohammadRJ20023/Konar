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
    const audio = new Audio();
    let isPlaying = false;
    let simTimer = null;

    const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

    function setPlayingState(playing) {
        isPlaying = playing;
        dock?.classList.toggle('playing', playing);
        if (playBtn) {
            playBtn.innerHTML = playing
                ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>'
                : '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>';
        }
        const vinyl = document.getElementById('heroVinyl');
        if (vinyl) vinyl.classList.toggle('paused-spin', !playing);
    }

    function playTrack(title, artist, src) {
        if (titleEl) titleEl.textContent = title || 'طنین شبانه';
        if (artistEl) artistEl.textContent = artist || 'آرش سپهری';
        if (src) {
            audio.src = src;
            audio.play().catch(() => {});
        }
        if (progressEl) progressEl.value = 0;
        clearInterval(simTimer);
        simTimer = setInterval(() => {
            if (!isPlaying || !progressEl) return;
            const next = (parseFloat(progressEl.value) + 0.5) % 100;
            progressEl.value = next;
            if (curTimeEl) curTimeEl.textContent = fmt((next / 100) * 224);
        }, 400);
        setPlayingState(true);
        window.showToast(`در حال پخش: ${title || 'طنین شبانه'}`);
    }

    playBtn?.addEventListener('click', () => {
        if (isPlaying) {
            audio.pause();
            setPlayingState(false);
        } else {
            if (audio.src) audio.play().catch(() => {});
            setPlayingState(true);
        }
    });

    document.getElementById('heroPlayBtn')?.addEventListener('click', () => {
        playTrack('طنین شبانه', 'آرش سپهری', '');
    });

    document.addEventListener('click', (e) => {
        const trigger = e.target.closest('[data-play-track]');
        if (!trigger) return;
        playTrack(trigger.dataset.title, trigger.dataset.artist, trigger.dataset.src || '');
    });

    progressEl?.addEventListener('input', () => {
        const pct = parseFloat(progressEl.value);
        if (audio.src && audio.duration) audio.currentTime = (pct / 100) * audio.duration;
        if (curTimeEl) curTimeEl.textContent = fmt((pct / 100) * 224);
    });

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

// Mobile menu, song filter/search, demo forms
document.addEventListener('DOMContentLoaded', () => {
    const nav = document.querySelector('header nav');
    const links = nav?.querySelector('div.hidden');
    if (links) {
        const menu = document.createElement('div');
        menu.className = 'lg:hidden hidden max-w-7xl mx-auto mt-2 glass-panel rounded-2xl p-2 flex-col gap-1';
        menu.innerHTML = links.innerHTML + '<a href="admin.html" class="px-4 py-2 text-sm text-zinc-400 sm:hidden">ادمین</a>';
        nav.after(menu);
        const btn = document.createElement('button');
        btn.className = 'lg:hidden w-9 h-9 rounded-xl border border-white/10 bg-white/[0.04] text-white flex items-center justify-center';
        btn.textContent = '☰';
        btn.setAttribute('aria-label', 'منو');
        btn.onclick = () => { menu.classList.toggle('hidden'); menu.classList.toggle('flex'); };
        nav.lastElementChild.append(btn);
    }

    const rows = document.querySelectorAll('tr[data-genre]');
    const search = document.querySelector('input[name="q"]');
    let genre = 'all';
    const apply = () => {
        const q = search?.value.trim() || '';
        let shown = 0;
        rows.forEach(r => {
            const ok = (genre === 'all' || r.dataset.genre === genre) && r.textContent.includes(q);
            r.hidden = !ok;
            if (ok) shown++;
        });
        document.getElementById('noResult')?.classList.toggle('hidden', shown > 0);
    };
    const filters = document.querySelectorAll('[data-filter]');
    filters.forEach(b => b.onclick = () => {
        genre = b.dataset.filter;
        filters.forEach(x => {
            const on = x === b;
            x.classList.toggle('bg-white', on);
            x.classList.toggle('text-obsidian', on);
            x.classList.toggle('bg-white/[0.04]', !on);
            x.classList.toggle('text-zinc-400', !on);
        });
        apply();
    });
    search?.addEventListener('input', apply);

    // Remove data-demo when the Django views are connected
    document.querySelectorAll('form[data-demo]').forEach(f => f.addEventListener('submit', e => {
        e.preventDefault();
        window.showToast(f.dataset.demo);
        f.reset();
    }));
});

// Download, copy, dock cover, genre from URL, lyrics expand
document.addEventListener('DOMContentLoaded', () => {
    const copyText = async (text, okMsg = 'متن کپی شد') => {
        try {
            await navigator.clipboard.writeText(text);
            window.showToast(okMsg);
            return true;
        } catch {
            const area = document.createElement('textarea');
            area.value = text;
            area.style.position = 'fixed';
            area.style.opacity = '0';
            document.body.append(area);
            area.select();
            const ok = document.execCommand('copy');
            area.remove();
            window.showToast(ok ? okMsg : 'کپی نشد؛ متن را دستی انتخاب کنید');
            return ok;
        }
    };
    window.konarCopyText = copyText;

    document.addEventListener('click', async (e) => {
        const play = e.target.closest('[data-play-track]');
        if (play) {
            const src = play.dataset.cover || (play.closest('tr') || play).querySelector('img')?.getAttribute('src');
            const dockImg = document.querySelector('#playerDock img');
            if (src && dockImg) dockImg.src = src;
        }

        // Set data-download to the file URL, e.g. {{ track.audio.url }}
        const d = e.target.closest('[data-download]');
        if (d) {
            if (!d.dataset.download) return window.showToast('فایل این آهنگ هنوز بارگذاری نشده است');
            const a = document.createElement('a');
            a.href = d.dataset.download;
            a.download = d.dataset.title || '';
            document.body.append(a);
            a.click();
            a.remove();
            window.showToast('دانلود شروع شد');
        }

        const c = e.target.closest('[data-copy]');
        if (c) {
            const el = document.querySelector(c.dataset.copy);
            if (!el) return;
            await copyText(el.innerText.trim(), c.dataset.copyMsg || 'متن کپی شد');
        }

        // Lyrics expand / collapse toggle
        const lt = e.target.closest('[data-lyrics-toggle]');
        if (lt) {
            const box = document.querySelector(lt.dataset.lyricsToggle);
            if (!box) return;
            const expanded = box.classList.toggle('expanded');
            lt.setAttribute('aria-expanded', String(expanded));
            const textEl = lt.querySelector('span');
            if (textEl) textEl.textContent = expanded ? 'نمایش خلاصه متن ↑' : 'نمایش کامل متن ↓';
            if (!expanded) box.scrollTop = 0;
        }
    });

    const g = new URLSearchParams(location.search).get('genre');
    if (g) document.querySelector(`[data-filter="${CSS.escape(g)}"]`)?.click();
});

// Blog Like, Share, and Comments (localStorage demo; connect to Django API later)
document.addEventListener('DOMContentLoaded', () => {
    const readStore = (k, fallback) => {
        try { return JSON.parse(localStorage.getItem(k) || 'null') ?? fallback; } catch { return fallback; }
    };
    const writeStore = (k, v) => {
        try { localStorage.setItem(k, JSON.stringify(v)); } catch {}
    };

    // Like buttons (on blog cards & blog detail)
    const likedMap = readStore('konar_liked_posts', {});
    document.querySelectorAll('[data-like-btn]').forEach(btn => {
        const id = btn.dataset.postId || location.pathname;
        const baseCount = Number(btn.dataset.count || 0);
        const countEl = btn.querySelector('[data-like-count]');
        const render = () => {
            const liked = Boolean(likedMap[id]);
            btn.classList.toggle('is-liked', liked);
            btn.setAttribute('aria-pressed', String(liked));
            if (countEl) countEl.textContent = (baseCount + (liked ? 1 : 0)).toLocaleString('fa');
        };
        render();
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            likedMap[id] = !likedMap[id];
            writeStore('konar_liked_posts', likedMap);
            render();
            window.showToast(likedMap[id] ? 'مقاله پسندیده شد' : 'پسندیدن لغو شد');
        });
    });

    // Share buttons (popover menu on detail, direct copy/share on cards)
    document.querySelectorAll('[data-share-btn]').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            e.preventDefault();
            e.stopPropagation();
            const menuId = btn.dataset.shareMenu;
            if (menuId) {
                const menu = document.getElementById(menuId);
                menu?.classList.toggle('hidden');
                return;
            }
            const url = new URL(btn.dataset.shareUrl || location.href, location.href).href;
            const title = btn.dataset.shareTitle || document.title;
            if (navigator.share) {
                try {
                    await navigator.share({ title, url });
                    return;
                } catch (err) {
                    if (err?.name === 'AbortError') return;
                }
            }
            window.konarCopyText?.(url, 'لینک مقاله کپی شد');
        });
    });

    // Share popover internal actions
    document.querySelectorAll('[data-share-copy]').forEach(btn => {
        btn.addEventListener('click', () => {
            window.konarCopyText?.(location.href, 'لینک مقاله کپی شد');
            btn.closest('.share-menu')?.classList.add('hidden');
        });
    });
    document.querySelectorAll('[data-share-platform]').forEach(link => {
        const url = encodeURIComponent(location.href);
        const text = encodeURIComponent(document.querySelector('article h1')?.textContent.trim() || document.title);
        const p = link.dataset.sharePlatform;
        if (p === 'telegram') link.href = `https://t.me/share/url?url=${url}&text=${text}`;
        if (p === 'x') link.href = `https://twitter.com/intent/tweet?url=${url}&text=${text}`;
        if (p === 'whatsapp') link.href = `https://wa.me/?text=${text}%20${url}`;
    });
    document.addEventListener('click', (e) => {
        if (!e.target.closest('[data-share-wrapper]')) {
            document.querySelectorAll('.share-menu').forEach(m => m.classList.add('hidden'));
        }
    });

    // Blog comments interactive list & form
    const commentForm = document.getElementById('blogCommentForm');
    const commentList = document.getElementById('blogCommentsList');
    if (commentForm && commentList) {
        const storageKey = `konar_blog_comments_${commentForm.dataset.postId || 'default'}`;
        const saved = readStore(storageKey, []);
        const updateCounters = () => {
            const total = commentList.querySelectorAll('[data-comment-item]').length;
            document.querySelectorAll('[data-comment-count]').forEach(el => {
                el.textContent = total.toLocaleString('fa');
            });
        };
        const esc = (s) => s.replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
        const createCommentHTML = ({ name, body, date, likes = 0 }) => `
            <div data-comment-item class="glass-panel rounded-2xl p-5 border border-white/[0.07] space-y-3 comment-enter">
                <div class="flex items-center justify-between gap-3">
                    <div class="flex items-center gap-3">
                        <div class="w-10 h-10 rounded-full bg-gradient-to-tr from-violet to-cyan p-[1.5px] shrink-0">
                            <div class="w-full h-full rounded-full bg-obsidian flex items-center justify-center text-sm font-black text-white">${esc(name.trim().charAt(0) || 'ک')}</div>
                        </div>
                        <div>
                            <div class="font-bold text-sm text-white">${esc(name)}</div>
                            <div class="text-[11px] text-zinc-500">${esc(date)}</div>
                        </div>
                    </div>
                    <button type="button" data-comment-like data-count="${likes}" class="btn-like inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-xs text-zinc-400 hover:text-white">
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
                        <span data-like-count>${likes.toLocaleString('fa')}</span>
                    </button>
                </div>
                <p class="text-sm text-zinc-300 leading-7">${esc(body)}</p>
            </div>`;

        saved.forEach(item => commentList.insertAdjacentHTML('afterbegin', createCommentHTML(item)));
        updateCounters();

        commentList.addEventListener('click', (e) => {
            const likeBtn = e.target.closest('[data-comment-like]');
            if (!likeBtn) return;
            const liked = likeBtn.classList.toggle('is-liked');
            const base = Number(likeBtn.dataset.count || 0);
            const cEl = likeBtn.querySelector('[data-like-count]');
            if (cEl) cEl.textContent = (base + (liked ? 1 : 0)).toLocaleString('fa');
        });

        commentForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = commentForm.querySelector('[name="author"]').value.trim();
            const body = commentForm.querySelector('[name="body"]').value.trim();
            if (!name || !body) return;
            const entry = { name, body, date: 'همین الان', likes: 0 };
            saved.push(entry);
            writeStore(storageKey, saved);
            commentList.insertAdjacentHTML('afterbegin', createCommentHTML(entry));
            updateCounters();
            commentForm.reset();
            window.showToast('نظر شما با موفقیت ثبت شد');
        });
    }
});

// Genres: add one line here and it appears on the home page and in the song filters
const GENRES = [
    ['ambient', 'آمبینت'], ['electronic', 'الکترونیک'], ['alternative', 'آلترناتیو'], ['fusion', 'تلفیقی'],
    ['pop', 'پاپ'], ['rock', 'راک'], ['jazz', 'جَز'], ['classical', 'کلاسیک'],
    ['traditional', 'سنتی'], ['hiphop', 'هیپ‌هاپ'], ['folk', 'محلی'], ['lofi', 'لو-فای']
];
(() => {
    const colors = ['from-violet/30', 'from-cyan/30', 'from-amber/25', 'from-emerald-500/25'];
    const list = document.querySelector('[data-genre-list]');
    if (list) list.innerHTML = GENRES.map(([k, n], i) =>
        `<a href="songs.html?genre=${k}" class="track-card shrink-0 w-40 sm:w-52 rounded-3xl p-6 !bg-gradient-to-bl ${colors[i % colors.length]} to-charcoal"><h3 class="text-lg font-black text-white">${n}</h3></a>`).join('');

    const filters = document.querySelector('[data-genre-filters]');
    if (filters) filters.innerHTML = [['all', 'همه'], ...GENRES].map(([k, n]) =>
        `<button type="button" data-filter="${k}" class="shrink-0 px-4 py-1.5 rounded-xl text-xs font-medium border border-white/[0.07] ${k === 'all' ? 'bg-white text-obsidian' : 'bg-white/[0.04] text-zinc-400'}">${n}</button>`).join('');

    // Pagination: previous, previous number, current, next number, next
    const TOTAL = 6; // sample value, Django: page_obj.paginator.num_pages
    const params = new URLSearchParams(location.search);
    const page = Math.min(TOTAL, Math.max(1, parseInt(params.get('page'), 10) || 1));
    const url = p => { params.set('page', p); return `?${params}`; };
    const base = 'px-3 py-1.5 rounded-lg border border-white/[0.07] bg-white/[0.04]';
    const link = (p, label) => `<li><a href="${url(p)}" class="${base} text-zinc-300 hover:border-violet/50 hover:text-white transition">${label}</a></li>`;
    const off = label => `<li><span class="${base} text-zinc-600" aria-disabled="true">${label}</span></li>`;

    document.querySelectorAll('nav[aria-label^="صفحه‌بندی"]').forEach(nav => {
        const info = nav.querySelector('div');
        if (info) info.textContent = `صفحه ${page.toLocaleString('fa')} از ${TOTAL.toLocaleString('fa')}`;
        nav.querySelector('ul').innerHTML =
            (page > 1 ? link(page - 1, 'قبلی') + link(page - 1, page - 1) : off('قبلی')) +
            `<li><span aria-current="page" class="px-3 py-1.5 rounded-lg bg-violet text-white font-bold shadow-[0_0_16px_rgba(124,92,255,0.45)]">${page}</span></li>` +
            (page < TOTAL ? link(page + 1, page + 1) + link(page + 1, 'بعدی') : off('بعدی'));
    });
})();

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
