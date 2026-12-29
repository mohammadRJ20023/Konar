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
    document.querySelectorAll('form[data-demo]:not(#comment-form)').forEach(f => f.addEventListener('submit', e => {
    e.preventDefault();
    window.showToast(f.dataset.demo);
    f.reset();
}));
});

document.addEventListener("DOMContentLoaded", function () {

    const tabs = document.querySelectorAll("[data-dashboard-target]");
    const sections = document.querySelectorAll("[data-dashboard-section]");

    function activateTab(tabName) {

        tabs.forEach(tab => {
            const active = tab.dataset.dashboardTarget === tabName;

            tab.classList.toggle("bg-violet/20", active);
            tab.classList.toggle("text-white", active);
            tab.classList.toggle("text-zinc-400", !active);
        });

        sections.forEach(section => {
            const active = section.dataset.dashboardSection === tabName;

            section.classList.toggle("hidden", !active);
        });
    }

    tabs.forEach(tab => {
        tab.addEventListener("click", function (event) {
            event.preventDefault();

            const target = this.dataset.dashboardTarget;

            activateTab(target);

            history.replaceState(null, "", "#" + target);
        });
    });

    const initialTab = window.location.hash === "#settings"
        ? "settings"
        : "profile";

    activateTab(initialTab);

});
