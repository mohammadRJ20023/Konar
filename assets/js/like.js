// Like buttons: toggle with AJAX, no page reload
(() => {
    const paint = (url, { liked, count }) => {
        // every button for the same object stays in sync
        document.querySelectorAll(`[data-like-url="${url}"]`).forEach(btn => {
            btn.classList.toggle('is-liked', liked);
            btn.setAttribute('aria-pressed', String(liked));
            const countEl = btn.querySelector('[data-like-count]');
            if (countEl) countEl.textContent = count.toLocaleString('fa');
        });
    };

    document.addEventListener('click', async (e) => {
        const btn = e.target.closest('[data-like-url]');
        if (!btn) return;
        e.preventDefault();
        if (btn.dataset.busy) return;
        btn.dataset.busy = '1';

        const url = btn.dataset.likeUrl;
        try {
            const res = await fetch(url, {
                method: 'POST',
                credentials: 'same-origin',
                headers: {
                    'X-CSRFToken': document.querySelector('[name=csrfmiddlewaretoken]')?.value || '',
                    'X-Requested-With': 'XMLHttpRequest',
                },
            });
            if (res.status === 401) {
                const { login_url } = await res.json();
                window.showToast('برای پسندیدن ابتدا وارد شوید');
                setTimeout(() => { location.href = login_url; }, 900);
                return;
            }
            if (!res.ok) throw new Error(res.status);
            const data = await res.json();
            paint(url, data);
            window.showToast(data.liked ? 'پسندیده شد' : 'پسندیدن لغو شد');
        } catch {
            window.showToast('ثبت لایک انجام نشد؛ دوباره تلاش کنید');
        } finally {
            delete btn.dataset.busy;
        }
    });
})();
