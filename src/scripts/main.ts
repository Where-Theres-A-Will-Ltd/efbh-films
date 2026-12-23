import { runInteractions } from './ix/runner';
import { interactions } from './ix/timelines';
import { initNav } from './nav';
import { initFaq } from './faq';
import { initTestimonials } from './testimonials';
import { initContactForm } from './contact-form';

initNav();
initFaq();
initTestimonials();
initContactForm();

// Webflow started its interactions once the page had fully loaded.
const start = () => runInteractions(interactions);
if (document.readyState === 'complete') start();
else window.addEventListener('load', start, { once: true });

// The Webflow site always reopened at the top of the page.
window.addEventListener('beforeunload', () => window.scrollTo(0, 0));
