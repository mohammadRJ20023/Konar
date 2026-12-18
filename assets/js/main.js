/* ==========================================================================
   کنار | Konar — main.js
   رفتارهای عمومی سایت: منوی موبایل، تب‌ها، تولید موج صوتی تزئینی
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initMobileNav();
  initTabs();
  generateWaveforms();
  initCounters();
  initCommentReplies();
  initDashboard();
  initPagination();
  initLikes();
});

/* ---------- منوی موبایل ---------- */
function initMobileNav() {
  const toggle = document.querySelector('.nav-toggle');
  const panel = document.querySelector('.mobile-nav-panel');
  if (!toggle || !panel) return;

  toggle.addEventListener('click', () => {
    panel.classList.toggle('is-open');
    const isOpen = panel.classList.contains('is-open');
    toggle.setAttribute('aria-expanded', String(isOpen));
  });

  panel.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => panel.classList.remove('is-open'));
  });
}

/* ---------- سیستم تب (لاگین/ثبت‌نام، جزئیات موزیک) ---------- */
function initTabs() {
  document.querySelectorAll('[data-tabs]').forEach((group) => {
    const buttons = [...group.querySelectorAll(':scope > .tab-btn')];
    // پنل‌های تب، فرزند مستقیم .tabs نیستند؛ خواهرِ آن هستند (هر دو زیرِ همان والد)
    const scope = group.parentElement || group;
    const panels = [...scope.querySelectorAll(':scope > .tab-panel')];
    if (!buttons.length || !panels.length) return;

    const activate = (target) => {
      buttons.forEach((btn) => {
        const active = btn.dataset.tabTarget === target;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));
      });
      panels.forEach((panel) => {
        const active = panel.dataset.tabPanel === target;
        panel.classList.toggle('is-active', active);
        panel.hidden = !active;
      });
    };

    buttons.forEach((btn) => {
      btn.type = 'button';
      btn.addEventListener('click', (event) => {
        event.preventDefault();
        activate(btn.dataset.tabTarget);
      });
    });

    const initial = buttons.find(b => b.classList.contains('is-active')) || buttons[0];
    activate(initial.dataset.tabTarget);
  });
}

/* ---------- تولید نوارهای موج صوتی ----------
   هر عنصر با data-waveform به تعداد مشخص، خط تولید می‌کند
   و درصدی از آن را به عنوان «پخش‌شده» علامت می‌زند (data-progress)
------------------------------------------------------------------ */
function generateWaveforms() {
  document.querySelectorAll('[data-waveform]').forEach((el) => {
    if (el.dataset.waveformBuilt) return;

    const barCount = parseInt(el.dataset.bars || '48', 10);
    const progress = parseFloat(el.dataset.progress || '0');
    const seed = hashString(el.dataset.seed || el.id || String(Math.random()));

    const bars = [];
    for (let i = 0; i < barCount; i++) {
      const bar = document.createElement('span');
      const h = 18 + Math.round(pseudoRandom(seed + i) * 82);
      bar.style.height = h + '%';
      if (i / barCount * 100 < progress) bar.classList.add('is-played');
      bars.push(bar);
      el.appendChild(bar);
    }

    el.dataset.waveformBuilt = 'true';
  });
}

function hashString(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

function pseudoRandom(seed) {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

/* ---------- شمارنده‌ی آماری ساده برای هیرو/داشبورد ---------- */
function initCounters() {
  document.querySelectorAll('[data-counter]').forEach((el) => {
    const target = parseInt(el.dataset.counter, 10);
    if (Number.isNaN(target)) return;
    let current = 0;
    const step = Math.max(1, Math.round(target / 40));
    const tick = () => {
      current = Math.min(target, current + step);
      el.textContent = current.toLocaleString('fa-IR');
      if (current < target) requestAnimationFrame(() => setTimeout(tick, 16));
    };
    tick();
  });
}


/* ---------- پاسخ به دیدگاه‌ها ---------- */
function initCommentReplies() {
  const form = document.querySelector('#comment-form');
  const parentInput = document.querySelector('#comment-parent');
  const bodyField = document.querySelector('#comment-form textarea, #comment-form [name="body"]');
  const replyButtons = document.querySelectorAll('.comment-reply-btn');

  if (!form || !parentInput || !replyButtons.length) return;

  replyButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const commentId = button.dataset.commentId;
      if (!commentId) return;

      // فقط مشخص می‌کنیم پاسخ متعلق به کدام کامنت است.
      // هیچ تغییری در ظاهر فرم ایجاد نمی‌شود.
      parentInput.value = commentId;

      // کاربر را به همان فرم معمولی کامنت می‌بریم.
      form.scrollIntoView({ behavior: 'smooth', block: 'center' });

      if (bodyField) {
        setTimeout(() => bodyField.focus(), 300);
      }
    });
  });
}


/* ---------- ناوبری پنل کاربری ---------- */
function initDashboard() {
  const dashboard = document.querySelector('.dashboard-wrap');
  if (!dashboard) return;

  const links = dashboard.querySelectorAll('[data-dashboard-target]');
  const sections = dashboard.querySelectorAll('[data-dashboard-section]');
  if (!links.length || !sections.length) return;

  const activate = (target) => {
    links.forEach(link => link.classList.toggle('is-active', link.dataset.dashboardTarget === target));
    sections.forEach(section => section.classList.toggle('is-active', section.dataset.dashboardSection === target));
  };

  links.forEach(link => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      activate(link.dataset.dashboardTarget);
      history.replaceState(null, '', `#${link.dataset.dashboardTarget}`);
    });
  });

  const hash = location.hash.replace('#', '');
  activate([...sections].some(s => s.dataset.dashboardSection === hash) ? hash : 'overview');
}

/* ---------- صفحه‌بندی لیست آهنگ‌ها ---------- */
function initPagination() {
  document.querySelectorAll('[data-pagination]').forEach((wrapper) => {
    const items = [...wrapper.querySelectorAll('[data-page-item]')];
    const controls = wrapper.querySelector('[data-pagination-controls]');
    const perPage = parseInt(wrapper.dataset.perPage || '6', 10);
    if (!items.length || !controls) return;

    let page = 1;
    const pages = Math.ceil(items.length / perPage);

    const render = () => {
      const visibleItems = items.filter(item => item.dataset.filtered !== '0');
      const totalPages = Math.max(1, Math.ceil(visibleItems.length / perPage));
      if (page > totalPages) page = totalPages;

      items.forEach(item => item.hidden = true);
      visibleItems.forEach((item, index) => {
        item.hidden = index < (page - 1) * perPage || index >= page * perPage;
      });

      controls.innerHTML = '';
      const addButton = (label, target, disabled = false, active = false) => {
        const button = document.createElement('button');
        button.className = active ? 'is-active' : '';
        button.type = 'button';
        button.textContent = label;
        button.disabled = disabled;
        button.addEventListener('click', () => { page = target; render(); });
        controls.appendChild(button);
      };

      addButton('→', page - 1, page === 1 || totalPages === 1);
      for (let i = 1; i <= totalPages; i++) addButton(String(i).padStart(2, '0'), i, false, i === page);
      addButton('←', page + 1, page === totalPages || totalPages === 1);
    };
    wrapper._renderPagination = render;
    render();
  });
}

/* ---------- لایک (AJAX) ----------
   هر دکمه‌ای با کلاس .like-btn و data-url کار می‌کند:
   <button class="like-btn" data-url="{% url 'music:like' 'track' track.pk %}">
     <i class="bi bi-heart"></i><span class="like-count"></span>
   </button>
   آدرس لاگین باید در قالب پایه، قبل از main.js تعریف شود:
   <script>window.LOGIN_URL = "{% url 'accounts:login' %}";</script>
------------------------------------------------------------------ */
function getCookie(name) {
  const match = document.cookie
    .split('; ')
    .find((row) => row.startsWith(name + '='));
  return match ? decodeURIComponent(match.split('=')[1]) : null;
}

function renderLike(btn, data) {
  btn.classList.toggle('liked', data.liked);
  btn.setAttribute('aria-pressed', String(data.liked));

  const icon = btn.querySelector('i');
  if (icon) icon.className = 'bi ' + (data.liked ? 'bi-heart-fill' : 'bi-heart');

  const count = btn.querySelector('.like-count');
  if (count) count.textContent = data.count.toLocaleString('fa-IR');
}

async function likeRequest(btn, method) {
  try {
    const res = await fetch(btn.dataset.url, {
      method,
      headers: {
        'X-CSRFToken': getCookie('csrftoken') || '',
        'X-Requested-With': 'XMLHttpRequest',
      },
      credentials: 'same-origin',
      redirect: 'manual',
    });
    // @login_required کاربر مهمان را ریدایرکت می‌کند
    if (res.type === 'opaqueredirect' || res.status === 302) return 'login';
    if (!res.ok) return null;
    return await res.json();
  } catch (err) {
    return null;
  }
}

function initLikes() {
  const buttons = document.querySelectorAll('.like-btn');
  if (!buttons.length) return;

  // ۱) هنگام لود صفحه: وضعیت پر/خالی بودن همه دکمه‌ها
  buttons.forEach(async (btn) => {
    const data = await likeRequest(btn, 'GET');
    if (data && data !== 'login') renderLike(btn, data);
  });

  // ۲) هنگام کلیک: لایک/آنلایک بدون رفرش
  document.addEventListener('click', async (event) => {
    const btn = event.target.closest('.like-btn');
    if (!btn || btn.dataset.busy === '1') return;
    event.preventDefault();

    btn.dataset.busy = '1';
    const data = await likeRequest(btn, 'POST');
    delete btn.dataset.busy;

    if (data === 'login') {
      const loginUrl = window.LOGIN_URL || '/accounts/login';
      window.location.href = loginUrl + '?next=' + encodeURIComponent(window.location.pathname);
      return;
    }
    if (data) renderLike(btn, data);
  });
}

/* ---------- انتخاب هنرمند در صفحه جزئیات ---------- */
function initArtistProfile() {
  if (!document.body.classList.contains('artist-page')) return;
  const params = new URLSearchParams(location.search);
  const artist = params.get('artist');
  if (!artist) return;

  const profiles = {
    'آرمان کیا': { avatar:'assets/images/avatar-01.svg', bio:'از هنرمندان نسل تازه موسیقی پاپ؛ روایت‌های شهری و ملودی‌های مینیمال، بخش مهمی از هویت آثار او را شکل می‌دهند.', tracks:'۶', albums:'۲', listeners:'۱۲۸K' },
    'نیلوفر راد': { avatar:'assets/images/avatar-02.svg', bio:'خواننده‌ای با تمرکز بر پاپ فارسی و تلفیق رنگ‌های صوتی مدرن با روایت‌های شخصی و شهری.', tracks:'۷', albums:'۱', listeners:'۹۶K' },
    'پویا صدر': { avatar:'assets/images/avatar-03.svg', bio:'آهنگساز و هنرمند حوزه الکترونیک و امبینت؛ شناخته‌شده برای فضاهای سینمایی و تنظیم‌های مینیمال.', tracks:'۵', albums:'۱', listeners:'۷۴K' },
    'بهراد مهر': { avatar:'assets/images/avatar-01.svg', bio:'هنرمندی در مرز پاپ و آکوستیک که روایت‌های صمیمی را با سازبندی گرم و ساده همراه می‌کند.', tracks:'۶', albums:'۲', listeners:'۶۸K' }
  };
  const profile = profiles[artist];
  if (!profile) return;
  const name = document.querySelector('#artist-name');
  const avatar = document.querySelector('#artist-avatar');
  const bio = document.querySelector('#artist-bio');
  const count = document.querySelector('#artist-track-count');
  const stats = document.querySelectorAll('.artist-stats strong');
  if (name) name.textContent = artist;
  if (avatar) { avatar.src = profile.avatar; avatar.alt = artist; }
  if (bio) bio.textContent = profile.bio;
  if (count) count.textContent = profile.tracks;
  if (stats[1]) stats[1].textContent = profile.albums;
  if (stats[2]) stats[2].textContent = profile.listeners;
  document.title = `${artist} | کنار`;
}

document.addEventListener('DOMContentLoaded', initArtistProfile);