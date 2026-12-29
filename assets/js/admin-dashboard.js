
document.addEventListener("DOMContentLoaded", function () {

    const tabs = document.querySelectorAll("[data-dashboard-target]");
    const sections = document.querySelectorAll("[data-dashboard-section]");

    function activateTab(name) {

        tabs.forEach(tab => {
            const active = tab.dataset.dashboardTarget === name;

            tab.classList.toggle("bg-violet/20", active);
            tab.classList.toggle("text-white", active);
            tab.classList.toggle("text-zinc-400", !active);
        });

        sections.forEach(section => {
            section.classList.toggle(
                "hidden",
                section.dataset.dashboardSection !== name
            );
        });
    }

    tabs.forEach(tab => {
        tab.addEventListener("click", function (event) {
            event.preventDefault();

            const name = this.dataset.dashboardTarget;

            activateTab(name);
            history.replaceState(null, "", "#" + name);
        });
    });

    const hash = window.location.hash.replace("#", "");

    const validTab = ["overview", "traffic", "tech", "users", "logs"];

    activateTab(validTab.includes(hash) ? hash : "overview");

});
