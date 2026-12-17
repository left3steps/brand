(() => {
  'use strict';
  const $ = (selector, parent = document) => parent.querySelector(selector);
  const all = (selector, parent = document) => Array.from(parent.querySelectorAll(selector));
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const feature = $('.feature');
  if (feature) {
    const slides = all('.frame');
    const selectors = all('.strip button');
    const [prev, next] = all('.pager button');
    const hotArea = $('.feature-link');
    const caption = $('.caption a');
    const header = $('.mast');
    const count = $('.count b');
    let selected = 0;
    function show(n) {
      selected = (n + slides.length) % slides.length;
      slides.forEach((item,i) => {
        item.classList.toggle('active', i === selected);
        selectors[i].setAttribute('aria-pressed', i === selected);
      });
      const {href,title,scope} = selectors[selected].dataset;
      hotArea.href = caption.href = href;
      hotArea.setAttribute('aria-label',title+' 프로젝트 보기');
      $('span', caption).textContent = title;
      $('.caption p').textContent = scope;
      count.textContent = String(selected+1).padStart(2,'0');
    }
    prev.addEventListener('click', () => show(selected-1));
    next.addEventListener('click', () => show(selected+1));
    selectors.forEach((el,i) => el.addEventListener('click', () => show(i)));
    document.addEventListener('keydown', event => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || event.defaultPrevented) return;
      if (feature.getBoundingClientRect().bottom < innerHeight * .5) return;
      const delta = { ArrowLeft:-1, ArrowRight:1 }[event.key];
      if (!delta) return;
      event.preventDefault();
      show(selected+delta);
      if (selectors.includes(document.activeElement)) selectors[selected].focus({preventScroll:true});
    });
    let start, swipedAt = -Infinity;
    hotArea.addEventListener('pointerdown', event => {
      if (event.isPrimary && event.pointerType !== 'mouse') start = [event.clientX,event.clientY];
    });
    hotArea.addEventListener('pointercancel', () => { start=null; });
    hotArea.addEventListener('pointerup', event => {
      if (!start || !event.isPrimary) return;
      const dx = event.clientX - start[0], dy = event.clientY - start[1];
      start = null;
      if (Math.abs(dx)>42 && Math.abs(dx)>Math.abs(dy)*1.4) {
        swipedAt = performance.now();
        show(selected+(dx>0 ? -1:1));
      }
    });
    hotArea.addEventListener('click', event => {
      if (performance.now()-swipedAt<400) event.preventDefault();
    });
    function shadeHeader(){
      document.body.classList.toggle('past', feature.getBoundingClientRect().bottom <= header.offsetHeight + 2);
    }
    ['pageshow','resize','scroll'].forEach(type=>window.addEventListener(type,shadeHeader,{passive:true}));
    shadeHeader();
    const works = $('.works');
    const views = all('[data-view]');
    const filters = all('[data-filter]');
    const cards = all('li',works);
    for (const button of views) button.addEventListener('click',() => {
      works.dataset.mode = button.dataset.view;
      views.forEach(v => v.setAttribute('aria-pressed', v === button));
    });
    for (const button of filters) button.addEventListener('click',() => {
      const category = button.dataset.filter;
      filters.forEach(f=>f.setAttribute('aria-pressed', f === button));
      let visible = 0;
      cards.forEach(item=>{
        item.hidden = category!=='All' && !item.dataset.tags.split(', ').includes(category);
        if (!item.hidden) visible++;
      });
      $('.archive-title sup').textContent = '('+String(visible).padStart(2,'0')+')';
    });
  }
  const videos = all('.project video');
  if (videos.length && 'IntersectionObserver' in window) {
    const observed = new WeakSet();
    const observer = new IntersectionObserver(entries => {
      entries.forEach(({target:v,intersectionRatio})=>{
        if (intersectionRatio < .05) {
          if (!v.paused) v.pause();
        } else if (intersectionRatio >= .35 && !observed.has(v) && !reduceMotion.matches && !navigator.connection?.saveData) {
          observed.add(v);
          v.play().catch(()=>{});
        }
      });
    }, {threshold:[0,.05,.35,.75]});
    for (const v of videos) {
      observer.observe(v);
      v.addEventListener('play',()=>observed.add(v));
    }
  }
  const copy = $('[data-copy]');
  if (copy) {
    const label = $('span',copy);
    const initial = label.textContent;
    let timer;
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(copy.dataset.copy);
        label.textContent='복사했습니다';
      } catch {
        const range=document.createRange();
        range.selectNodeContents($('.mail a'));
        const selection=window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        label.textContent='선택한 주소를 복사해 주세요';
      }
      clearTimeout(timer);
      timer=setTimeout(()=>{label.textContent=initial;},2600);
    });
  }
})();
