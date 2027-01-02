'use strict';
(() => {
  const params = new URLSearchParams(location.search);
  const html = document.documentElement;
  const read = (k, fallback) => {try {return JSON.parse(localStorage.getItem('pashto-ai:'+k)) ?? fallback} catch {return fallback}};
  const save = (k, v) => {try {localStorage.setItem('pashto-ai:'+k, JSON.stringify(v))} catch {}};
  const preferred = params.get('lang') || read('lang','en');
  const lang = ['ps','fa'].includes(preferred) ? preferred : 'en';
  html.lang = lang;
  html.dir = lang === 'en' ? 'ltr' : 'rtl';
  html.classList.toggle('night', !!read('dark',matchMedia('(prefers-color-scheme:dark)').matches));
  const routes = {catalog:'catalog',coverage:'catalog',lab:'research',research:'research',tools:'tools',bench:'tools','research-pilot':'tools','pashto-review':'tools','pashto-dictionary':'tools','pashto-spelling':'tools',about:'about',learn:'learn',contact:'contact',founder:'founder'};
  const anchor = location.hash.slice(1);
  let page = html.dataset.page;
  if(page === 'index' && (Object.hasOwn(routes,anchor) || ['q','type','task','license','language','year','host','status'].some(k=>params.has(k)))) {
    const route = Object.hasOwn(routes,anchor) ? routes[anchor] : 'catalog';
    location.replace(route+'.html'+location.search+(route==='tools' && anchor!=='tools' || anchor==='coverage'?location.hash:''));
  }
  if(page === 'founder' && anchor === 'contact')location.replace('contact.html'+location.search);
  document.addEventListener('DOMContentLoaded',()=>{
    const $ = id => document.getElementById(id), idx=['en','ps','fa'].indexOf(lang);
    const choose = (...items) => items[idx];
    const local = a=> a.querySelector('[lang="'+lang+'"]')?.textContent || a.textContent;
    document.title = (page==='index'?'AFAI':local($('nav').querySelector('[aria-current]'))+' · AFAI')+' | Afghanistan Artificial Intelligence';
    for(const link of document.querySelectorAll('a[href*=".html"]')){
      if(!/^[a-z]+\.html([?#]|$)/.test(link.getAttribute('href')))continue;
      const u=new URL(link.href);
      u.searchParams.set('lang',lang);
      if(u.pathname.endsWith('/index.html')){
        u.pathname=u.pathname.slice(0,-10);
        if(lang==='en' && read('lang','en')==='en')u.searchParams.delete('lang');
      }
      link.href=u.href;
    }
    $('lang').value=lang;
    $('lang').ariaLabel=choose('Language','ژبه','زبان');
    $('lang').onchange=()=>{
      const u=new URL(location.href);
      save('lang',$('lang').value);
      u.searchParams.set('lang',$('lang').value);
      try {const state={};for(const el of document.querySelectorAll('main textarea,main input[id]'))state[el.id]=el.type==='checkbox'?el.checked:el.value;
        sessionStorage.setItem('afai.switch.'+page,JSON.stringify(state))}catch{}
      location.assign(u);
    };
    try {
      const key='afai.switch.'+page, draft=JSON.parse(sessionStorage.getItem(key));
      sessionStorage.removeItem(key);
      for(const [id,val] of Object.entries(draft||{})){
        const el=$(id);if(!el)continue;
        if(el.type==='checkbox')el.checked=val;else el.value=val;
        el.dispatchEvent(new Event('input'));
      }
    }catch{}
    function themeName(){
      const dark=html.classList.contains('night');
      $('theme').ariaLabel=$('theme').title=dark?choose('Light mode','روښانه بڼه','حالت روشن'):choose('Dark mode','تیاره بڼه','حالت تاریک');
      $('tint').content=dark?'#0b1c1a':'#ffffff';
    }
    themeName();
    $('theme').onclick=()=>{save('dark',html.classList.toggle('night'));themeName()};
    const menu = $('menu');
    menu.ariaLabel=choose('Menu','غورنۍ','فهرست');
    const toggle = show => {menu.setAttribute('aria-expanded',String(show));$('nav').classList.toggle('open',show)};
    menu.onclick=()=>toggle(menu.getAttribute('aria-expanded')!=='true');
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){toggle(false);menu.focus()}});
    document.addEventListener('click',e=>{if(!e.target.closest('header'))toggle(false)});
    document.addEventListener('focusin',e=>{if(!e.target.closest('header'))toggle(false)});
    if($('find')){
      const narrow=matchMedia('(max-width:830px)');
      const hint=()=>{
        $('query').ariaLabel=choose('Search datasets, models and papers','ډېټاسېټونه، موډلونه او مقالې ولټوئ','جستجوی داده‌ها، مدل‌ها و مقاله‌ها');
        $('query').placeholder=narrow.matches?choose('Search the catalog','سرچینې ولټوئ','جستجوی منابع'):$('query').ariaLabel;
      };
      hint();narrow.addEventListener('change',hint);
      $('find').elements.namedItem('lang').value=lang;
    }
    if(page==='tools'){
      const links=[...document.querySelectorAll('.toolnav a')];
      function displayTool(){
        const target=links.find(a=>a.hash===location.hash)||links[0];
        for(const link of links){
          const active=link===target;
          $(link.hash.slice(1)).hidden=!active;
          if(active)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');
        }
      }
      displayTool();
      window.addEventListener('hashchange',()=>{displayTool();$('tools').scrollIntoView({block:'start'})});
      document.addEventListener('click',e=>{const a=e.target.closest('main a[href^="#"]');if(a&&links.some(x=>x.hash===a.hash)){e.preventDefault();if(location.hash!==a.hash){location.hash=a.hash;displayTool()}else $('tools').scrollIntoView({block:'start'})}});
    }
  });
})();
