
(() => {
  if (!('IntersectionObserver' in window) || !window.matchMedia('(prefers-reduced-motion: no-preference)').matches) return;
  const headings = document.querySelectorAll('.experience-section > .wrap > h2, #archive > .wrap > h2, #story > h2, #shops > h2, #faq .faq-heading > h2');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('v62-line-visible');
        observer.unobserve(entry.target);
      }
    });
  }, {threshold: 0.2});
  headings.forEach(heading => { heading.classList.add('v62-line-ready'); observer.observe(heading); });
})();
