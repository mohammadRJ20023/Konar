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
