'use strict';
const $=id=>document.getElementById(id),langs=['en','ps','fa'];
Object.assign(labels,siteWords);
function update(language){
 const i=Math.max(0,langs.indexOf(language)),lang=langs[i];document.documentElement.lang=lang;document.documentElement.dir=i?'rtl':'ltr';$('lang').value=lang;
 document.querySelectorAll('[data-i]').forEach(el=>el.textContent=labels[el.dataset.i][i]);
 $('founderPhoto').alt=labels.person[i];
 document.title=labels.person[i]+' · '+labels.founderTag[i];
 document.querySelectorAll('header a[href^="index.html"]').forEach(el=>el.href='index.html?lang='+lang+el.hash);
 themeLabel(lang)
}
$('lang').onchange=()=>{const lang=$('lang').value;history.replaceState(null,'','?lang='+lang+location.hash);update(lang)};
$('theme').onclick=()=>{const dark=document.documentElement.classList.toggle('night');try{localStorage.setItem('pashto-ai:dark',JSON.stringify(dark))}catch{}themeLabel($('lang').value)};
update(new URLSearchParams(location.search).get('lang'));
