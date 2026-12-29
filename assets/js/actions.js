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

// Keep inner links from triggering their parent card
document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('[data-stop-propagation]').forEach(el =>
        el.addEventListener('click', e => e.stopPropagation()));
});
document.addEventListener('click', (e) => {
    const replyBtn = e.target.closest('.comment-reply-btn');
    const parentInput = document.getElementById('comment-parent');
    const banner = document.getElementById('reply-banner');
    const targetName = document.getElementById('reply-target-name');
    const textarea = document.querySelector('#comment-form textarea');

    if (replyBtn && parentInput) {
        parentInput.value = replyBtn.dataset.commentId || '';
        if (targetName) targetName.textContent = replyBtn.dataset.commentAuthor || '';
        banner?.classList.remove('hidden');
        banner?.classList.add('flex');
        textarea?.focus();
        textarea?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    if (e.target.closest('#cancel-reply-btn') && parentInput) {
        parentInput.value = '';
        banner?.classList.add('hidden');
        banner?.classList.remove('flex');
    }
});
