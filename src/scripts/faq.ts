/** FAQ accordion: Webflow's "FAQ 1 accordion" open/close, 400ms CSS ease. */
import { gsap } from 'gsap';
import { cssEase } from './ease';

export function initFaq() {
  document.querySelectorAll<HTMLElement>('[data-faq-question]').forEach((q) => {
    const answer = q.parentElement?.querySelector<HTMLElement>('.faq1_answer');
    const icon = q.querySelector<HTMLElement>('.faq1_icon-wrapper');
    if (!answer) return;
    let open = false;

    const toggle = () => {
      open = !open;
      q.setAttribute('aria-expanded', String(open));
      gsap.to(answer, { height: open ? 'auto' : 0, duration: 0.4, ease: cssEase });
      if (icon) gsap.to(icon, { rotation: open ? 180 : 0, duration: 0.4, ease: cssEase });
    };

    q.addEventListener('click', toggle);
    q.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggle();
      }
    });
  });
}
