/**
 * Mobile menu (tablet and below), matching Webflow's navbar:
 * the menu drops down from under the bar over 400ms with CSS "ease".
 */
const DURATION = 400;
const EASE = 'ease';

export function initNav() {
  const nav = document.querySelector<HTMLElement>('.w-nav');
  const button = nav?.querySelector<HTMLButtonElement>('.w-nav-button');
  const menu = nav?.querySelector<HTMLElement>('.w-nav-menu');
  if (!nav || !button || !menu) return;

  const home = menu.parentElement!;
  const homeNext = menu.nextSibling;
  const overlay = document.createElement('div');
  overlay.className = 'w-nav-overlay';
  overlay.setAttribute('data-wf-ignore', '');
  nav.appendChild(overlay);

  let open = false;
  let anim: Animation | null = null;

  const setOpen = (next: boolean) => {
    if (next === open) return;
    open = next;
    button.classList.toggle('w--open', open);
    button.setAttribute('aria-expanded', String(open));
    anim?.cancel();

    if (open) {
      overlay.appendChild(menu);
      menu.setAttribute('data-nav-menu-open', '');
      overlay.style.display = 'block';
      const h = menu.offsetHeight;
      overlay.style.height = `${h}px`;
      anim = menu.animate([{ transform: `translateY(-${h}px)` }, { transform: 'translateY(0)' }], {
        duration: DURATION,
        easing: EASE,
      });
    } else {
      const h = menu.offsetHeight;
      anim = menu.animate([{ transform: 'translateY(0)' }, { transform: `translateY(-${h}px)` }], {
        duration: DURATION,
        easing: EASE,
      });
      anim.onfinish = () => {
        menu.removeAttribute('data-nav-menu-open');
        overlay.style.display = 'none';
        overlay.style.height = '';
        home.insertBefore(menu, homeNext);
      };
    }
  };

  button.addEventListener('click', () => setOpen(!open));
  menu.addEventListener('click', (e) => {
    if ((e.target as Element).closest('a')) setOpen(false);
  });
  document.addEventListener('click', (e) => {
    if (open && !nav.contains(e.target as Node)) setOpen(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setOpen(false);
  });
  window.matchMedia('(min-width: 992px)').addEventListener('change', (e) => {
    if (e.matches) setOpen(false);
  });
}
