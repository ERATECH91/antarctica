// Turns the phones a little in 3D as the page scrolls, and with the mouse at the top. Nothing is sent or stored.
{
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const phones = [...document.querySelectorAll('.stand')].map(stand => ({
    stand, phone: stand.firstElementChild, side: stand.classList.contains('back') ? 1 : -1,
    top: !!stand.closest('.hero'), now: null
  }));
  let mouse = 0, frame = 0;

  // Where a phone wants to be: t runs from 1 (coming in below) through 0 (middle of the window) to -1 (gone above).
  const aim = p => {
    const box = p.stand.getBoundingClientRect(), h = innerHeight;
    if (p.top) {
      const t = clamp(scrollY / h, 0, 1);
      return { ry: p.side * -16 + mouse * 9 + t * 18 * p.side, rx: 4 + t * 8, mix: 0, shine: -.5 + t + mouse * .5 };
    }
    const t = clamp((box.top + Math.min(box.height, 380) / 2 - h / 2) / (h * .6), -1, 1);
    return { ry: -15 - t * 15, rx: 3 + t * 6, mix: t < .02 ? 1 : 0, shine: -t };
  };
  const draw = () => {
    frame = 0;
    let moving = false;
    for (const p of phones) {
      const to = aim(p);
      p.now ??= p.top ? { ...to, ry: to.ry - 45 * p.side } : { ...to };
      for (const k in to) {
        const gap = to[k] - p.now[k];
        p.now[k] = Math.abs(gap) < .003 ? to[k] : p.now[k] + gap * .09;
        if (p.now[k] !== to[k]) moving = true;
        p.phone.style.setProperty('--' + k, p.now[k].toFixed(3));
      }
    }
    if (moving) wake();
  };
  const wake = () => { frame ||= requestAnimationFrame(draw); };
  if (!still.matches) {
    addEventListener('scroll', wake, { passive: true });
    addEventListener('resize', wake);
    addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && scrollY < innerHeight) { mouse = e.clientX / innerWidth - .5; wake(); } }, { passive: true });
    wake();
  }
}
