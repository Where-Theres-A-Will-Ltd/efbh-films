/** Testimonials carousel (same Swiper settings as the Webflow site) and its arrow hover. */
import Swiper from 'swiper';
import { Navigation } from 'swiper/modules';
import 'swiper/css';
import { gsap } from 'gsap';

export function initTestimonials() {
  const el = document.querySelector<HTMLElement>('.swiper.is-team');
  if (!el) return;

  new Swiper(el, {
    modules: [Navigation],
    loop: true,
    slidesPerView: 1,
    spaceBetween: 32,
    allowTouchMove: true,
    navigation: { nextEl: '.swiper-btn-next', prevEl: '.swiper-btn-prev' },
    breakpoints: { 480: { slidesPerView: 3 } },
  });

  // Arrow hover: ring shrinks and turns 45deg while the arrow slides through.
  document.querySelectorAll<HTMLElement>('.swiper-button').forEach((btn) => {
    const border = btn.querySelector('.swiper-button__border');
    const a1 = btn.querySelector('.swiper-button__arrow.is-1');
    const a2 = btn.querySelector('.swiper-button__arrow.is-2');
    if (!border || !a1 || !a2) return;

    gsap.set(border, { rotation: 0, scale: 1 });
    gsap.set(a1, { opacity: 1, xPercent: 0 });
    gsap.set(a2, { opacity: 0, xPercent: -50 });

    btn.addEventListener('mouseenter', () => {
      const v = { duration: 0.6, ease: 'expo.out', overwrite: true };
      gsap.to(border, { ...v, scale: 0.9, rotation: 45 });
      gsap.to(a1, { ...v, opacity: 0, xPercent: 50 });
      gsap.to(a2, { ...v, opacity: 1, xPercent: 0 });
    });
    btn.addEventListener('mouseleave', () => {
      const v = { duration: 0.4, ease: 'power3.inOut', overwrite: true };
      gsap.to(border, { ...v, scale: 1, rotation: 0 });
      gsap.to(a1, { ...v, opacity: 1, xPercent: 0 });
      gsap.to(a2, { ...v, opacity: 0, xPercent: -50 });
    });
  });
}
