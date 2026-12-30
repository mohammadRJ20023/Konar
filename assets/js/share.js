// Share: native sheet on phones, small menu elsewhere
(() => {
    const closeAll = (except) => {
        document.querySelectorAll('[data-share]').forEach(box => {
            if (box === except) return;
            box.querySelector('[data-share-panel]').classList.add('hidden');
            box.querySelector('[data-share-toggle]').setAttribute('aria-expanded', 'false');
        });
    };
    const absolute = path => new URL(path, location.origin).href;

    document.addEventListener('click', async (e) => {
        const toggle = e.target.closest('[data-share-toggle]');
        const copy = e.target.closest('[data-share-link]');
        const box = e.target.closest('[data-share]');
        closeAll(box);

        if (copy) {
            await window.konarCopyText(absolute(copy.dataset.shareLink), 'لینک کپی شد');
            return closeAll();
        }
        if (!toggle) return;

        if (navigator.share && matchMedia('(pointer: coarse)').matches) {
            try {
                return await navigator.share({ title: toggle.dataset.title, url: absolute(toggle.dataset.url) });
            } catch (err) {
                if (err.name === 'AbortError') return;
            }
        }
        const open = !box.querySelector('[data-share-panel]').classList.toggle('hidden');
        toggle.setAttribute('aria-expanded', String(open));
    });

    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeAll(); });
})();
