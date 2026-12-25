/* Sample data: replace with the Django album context */
(() => {
  const A = [
    {
      title: 'شب‌های بی‌پایان', artist: 'آرش سپهری', year: '۱۴۰۵', genre: 'آمبینت / الکترونیک',
      duration: '16:16', label: 'کنار موزیک', master: 'آرام و شبانه',
      desc: 'روایتی شبانه از شهر، با سینت‌های گرم و ضرب‌های آرام.',
      about: 'آلبوم «شب‌های بی‌پایان» حاصل هشت ماه ضبط میدانی و طراحی صدای آنالوگ در شب‌های تهران است. در این مجموعه، صدای باران، متروهای آخر شب و بافت‌های سینتی‌سایزر ماژولار در کنار هم قرار گرفته‌اند تا فضایی سینمایی و آرامش‌بخش بسازند. هر ترک به‌صورت پیوسته طراحی شده تا تجربه‌ی شنیدن یک‌جا و بی‌وقفه را تقویت کند.',
      quote: '«هدف این بود که شنونده بتواند در شلوغی شهر، یک اتاق ساکت و روشن برای خودش پیدا کند.»',
      tracks: [['طنین شبانه','3:44'],['چراغ‌های دور','4:02'],['خیابان خالی','3:19'],['سپیده','5:11']]
    },
    {
      title: 'شهر شیشه‌ای', artist: 'نیلا راد', year: '۱۴۰۵', genre: 'آلترناتیو / الکترونیک',
      duration: '12:36', label: 'کنار موزیک', master: 'شهری و رؤیایی',
      desc: 'ترانه‌هایی درباره فاصله، بازتاب و زندگی میان برج‌ها.',
      about: '«شهر شیشه‌ای» با نگاهی شاعرانه به زندگی مدرن و انعکاس نورها روی برج‌های شیشه‌ای ساخته شده است. تنظیم‌های مینیمال و وکال نزدیک به میکروفون باعث می‌شود کوچک‌ترین جزئیات نفس و صدا در هدفون کاملاً شنیده شوند.',
      quote: '«هر پنجره در این شهر، قصه‌ای است که تنها از دور می‌درخشد.»',
      tracks: [['سکوت نئون','4:12'],['پنجره‌ها','3:36'],['مترو آخر','4:48']]
    },
    {
      title: 'موج‌های سرد', artist: 'سروش کاویانی', year: '۱۴۰۴', genre: 'آمبینت / تلفیقی',
      duration: '14:04', label: 'کنار موزیک', master: 'خنک و تمرکزی',
      desc: 'آمبینتی خنک و گسترده، ساخته‌شده از صدای باد و دریا.',
      about: 'تمامی بافت‌های اصلی «موج‌های سرد» در سواحل شمالی و در فصل زمستان ضبط شده‌اند. این آلبوم با لایه‌های عمیق ریورب و سازهای آکوستیک کم‌حجم، فضایی وسیع و تأمل‌برانگیز خلق می‌کند که برای تمرکز و مطالعه‌ی طولانی ایده‌آل است.',
      quote: '«وقتی صداهای طبیعت را با صبر گوش کنی، خودش ریتم می‌سازد.»',
      tracks: [['فرکانس خاکستری','3:28'],['باد شمال','4:31'],['مه ساحلی','6:05']]
    },
    {
      title: 'انعکاس', artist: 'مهسا تهرانی', year: '۱۴۰۴', genre: 'آلترناتیو / لو-فای',
      duration: '13:15', label: 'کنار موزیک', master: 'صمیمی و احساسی',
      desc: 'صدای نزدیک و تنظیم‌های کم‌حجم.',
      about: 'در آلبوم «انعکاس»، مهسا تهرانی با تکیه بر پیانوی آپرایت و ضبط روی نوار آنالوگ، مجموعه‌ای صمیمی و احساسی ارائه می‌دهد. گرمای طبیعی نوار و صدای گرم و زنده سازها، حس حضور در یک اجرای زنده و کوچک را به شنونده منتقل می‌کند.',
      quote: '«سادگی همیشه سخت‌ترین راه برای رسیدن به عمق است.»',
      tracks: [['انعکاس','5:06'],['آینه‌ی بارانی','3:52'],['بازگشت','4:17']]
    }
  ];
  const i = Math.max(0, A.findIndex((_, n) => String(n + 1) === new URLSearchParams(location.search).get('id')));
  const a = A[i];
  const $ = id => document.getElementById(id);
  const cover = n => `assets/images/cover-0${n + 1}.svg`;
  document.title = `${a.title} | کنار`;
  $('alCover').src = cover(i);
  $('alTitle').textContent = a.title;
  $('alArtist').textContent = a.artist;
  $('alMeta').textContent = `، ${a.year}، ${a.tracks.length.toLocaleString('fa')} ترک`;
  $('alDesc').textContent = a.desc;
  $('alAbout').textContent = a.about;
  $('alQuote').textContent = a.quote;
  $('alGenre').textContent = a.genre;
  $('alDuration').textContent = a.duration;
  $('alLabel').textContent = a.label;
  $('alMaster').textContent = a.master;
  Object.assign($('alPlay').dataset, { title: a.tracks[0][0], artist: a.artist, cover: cover(i) });
  $('alTracks').innerHTML = a.tracks.map(([t, d], idx) => `<li class="flex items-center gap-3 p-2.5 sm:p-3"><span class="font-mono text-xs text-zinc-500 w-6 text-center shrink-0">0${idx + 1}</span><button type="button" class="flex-1 flex items-center gap-4 text-right p-1.5 rounded-xl" data-play-track data-title="${t}" data-artist="${a.artist}" data-cover="${cover(i)}"><img src="${cover(i)}" alt="" class="w-11 h-11 rounded-lg"><b class="flex-1 text-sm text-white">${t}</b><span class="font-mono text-xs text-zinc-500">${d}</span></button><button type="button" class="w-9 h-9 rounded-full bg-white/[0.04] border border-white/10 text-zinc-300 hover:text-white hover:border-violet flex items-center justify-center shrink-0" data-download="" data-title="${t}" aria-label="دانلود ${t}"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/></svg></button></li>`).join('');
  $('alMore').innerHTML = A.map((x, n) => n === i ? '' : `<a href="album-detail.html?id=${n + 1}" class="track-card rounded-2xl p-3"><img src="${cover(n)}" alt="" class="w-full rounded-xl mb-2"><b class="block text-sm text-white">${x.title}</b><span class="text-xs text-zinc-400">${x.artist}</span></a>`).join('');
  $('alDownload').onclick = () => {
    const ready = [...document.querySelectorAll('#alTracks [data-download]')].filter(b => b.dataset.download);
    if (!ready.length) return window.showToast('فایل‌های این آلبوم هنوز بارگذاری نشده‌اند');
    ready.forEach((b, n) => setTimeout(() => b.click(), n * 600));
  };
})();
