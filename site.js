/* Both pages remain readable without JavaScript. */
(() => {
  'use strict';
  const find = (selector) => document.querySelector(selector);
  const all = (selector) => [...document.querySelectorAll(selector)];

  function setupResearch() {
    const papers = all('.paper-group article');
    const groups = all('.paper-group');
    const buttons = all('.filters button');
    const query = find('#query');
    const normalize = s => s.toLowerCase().normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, '').replace(/[‐‑–—-]/g, ' ');
    const conference = {
      WINE: 'Conference on Web and Internet Economics',
      ISAAC: 'International Symposium on Algorithms and Computation',
      EC: 'ACM Conference on Economics and Computation',
      IJCAI: 'International Joint Conference on Artificial Intelligence',
      AAMAS: 'Autonomous Agents and Multiagent Systems'
    };
    const entries = papers.map(paper => {
      const title = paper.querySelector('h3');
      const link = paper.querySelector('.links a');
      const titleLink = document.createElement('a');
      titleLink.href = link.href;
      titleLink.textContent = title.textContent;
      title.replaceChildren(titleLink);
      paper.querySelectorAll('.links a').forEach(a => {
        a.setAttribute('aria-label', a.textContent + ' — ' + title.textContent);
      });
      const venue = paper.querySelector('cite').textContent;
      const index = normalize([paper.textContent, conference[venue] || ''].join(' '));
      return {paper, kind:paper.dataset.kind, index};
    });
    let category = 'all';
    function update() {
      const words = normalize(query.value.trim()).split(/\s+/).filter(Boolean);
      const matches = entries.filter(e => words.every(word => e.index.includes(word)));
      const shown = new Set(matches.filter(e => category === 'all' || e.kind === category));
      for (const e of entries) e.paper.hidden = !shown.has(e);
      for (const group of groups) {
        group.hidden = !group.querySelector('article:not([hidden])');
      }
      for (const button of buttons) {
        const kind = button.dataset.kind;
        button.setAttribute('aria-pressed', String(kind === category));
        button.querySelector('span').textContent = matches.filter(e => kind === 'all' || e.kind === kind).length;
      }
      find('#summary').textContent = shown.size + (shown.size === 1 ? ' paper' : ' papers');
      find('#empty').hidden = shown.size !== 0;
    }
    buttons.forEach(b => b.addEventListener('click', () => {
      category = b.dataset.kind;
      update();
    }));
    query.addEventListener('input', update);
    find('#clear').addEventListener('click', () => {
      category = 'all';
      query.value = '';
      update();
      query.focus();
    });
    update();
    window.addEventListener('pageshow', update);
    document.documentElement.classList.add('enhanced');
  }

  function setupHome() {
    // Preserve links to the previous one-page layout.
    if (location.hash === '#publications') {
      location.replace('research.html');
      return;
    }
    const nav = all('nav a[href^="#"]');
    const sections = nav.map(a => find(a.hash));
    function highlight() {
      const offset = find('header').offsetHeight + 48;
      let index = 0;
      sections.forEach((section, i) => {
        if (section.getBoundingClientRect().top <= offset) index = i;
      });
      if (window.scrollY > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 3) index = nav.length - 1;
      nav.forEach((a, i) => {
        if (i === index) a.setAttribute('aria-current', 'location');
        else a.removeAttribute('aria-current');
      });
    }
    window.addEventListener('scroll', highlight, {passive:true});
    window.addEventListener('resize', highlight);
    window.addEventListener('pageshow', highlight);
    highlight();
  }

  if (find('#research')) setupResearch();
  else setupHome();
})();
