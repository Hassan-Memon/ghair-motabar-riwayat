/* Review board helpers — progressive enhancement only.
   The phone frames are static HTML/CSS and never depend on this file. */
(() => {
  const nav = document.querySelector('.board-nav');
  const links = nav ? [...nav.querySelectorAll('a[href^="#"]')] : [];
  const targets = links
    .map((a) => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);

  // Highlight the nav item for the section currently in view.
  if (targets.length && 'IntersectionObserver' in window) {
    const setActive = (id) => {
      links.forEach((a) => a.classList.toggle('hot', a.getAttribute('href') === `#${id}`));
    };
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActive(visible.target.id);
      },
      { rootMargin: '-80px 0px -55% 0px', threshold: [0.05, 0.25, 0.6] },
    );
    targets.forEach((t) => io.observe(t));
    setActive('foundations');
  }

  // Copy token values from the swatches.
  const toast = document.createElement('div');
  toast.setAttribute('role', 'status');
  toast.style.cssText =
    'position:fixed;left:50%;bottom:22px;transform:translate(-50%,12px);opacity:0;pointer-events:none;' +
    'background:#0b3d47;color:#fff;font:600 12.5px/1.4 "Segoe UI",system-ui,sans-serif;' +
    'padding:8px 14px;border-radius:999px;box-shadow:0 10px 26px rgba(8,40,40,.3);' +
    'transition:opacity .16s ease-out,transform .16s ease-out;z-index:200;direction:ltr';
  document.body.appendChild(toast);
  let timer;
  const flash = (msg) => {
    toast.textContent = msg;
    toast.style.opacity = '1';
    toast.style.transform = 'translate(-50%,0)';
    clearTimeout(timer);
    timer = setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translate(-50%,12px)';
    }, 1500);
  };

  document.querySelectorAll('.sw').forEach((sw) => {
    const code = sw.querySelector('b')?.textContent?.trim() ?? '';
    if (!/^#[0-9a-f]{6}$/i.test(code)) return;
    sw.style.cursor = 'copy';
    sw.title = `Copy ${code}`;
    sw.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(code);
        flash(`Copied ${code}`);
      } catch {
        flash(code);
      }
    });
  });
})();
