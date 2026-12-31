'use strict';
Object.assign(labels,siteWords);
const $=id=>document.getElementById(id), repo='https://github.com/fidamuhammadkhan/f-paidi';
const langs=['en','ps','fa'], params=new URLSearchParams(location.search);
const compact=window.matchMedia('(max-width:830px)');
let lang=langs.includes(params.get('lang'))?params.get('lang'):'en';
const t=k=>Object.hasOwn(labels,k)?labels[k][langs.indexOf(lang)]:k;
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function save(k,v){try{localStorage.setItem('pashto-ai:'+k,JSON.stringify(v))}catch{}}
function read(k,v){try{return JSON.parse(localStorage.getItem('pashto-ai:'+k))??v}catch{return v}}
const fields=['language','type','task','license','status','host','year'], icons={
 dataset:'M3 6Q12 0 21 6Q12 12 3 6V18Q12 24 21 18V6M3 12Q12 18 21 12',
 model:'M12 2 3 7v10l9 5 9-5V7L12 2M3 7l9 5 9-5M12 12v10',
 paper:'M5 2h10l4 4v16H5ZM9 10h6m-6 4h6m-6 4h4',
 code:'M7 6l-5 6 5 6m10-12 5 6-5 6M14 3l-4 18',
 benchmark:'M3 3v18h18M7 17v-6m5 6V4m5 13V8',save:'M5 3h14v18l-7-5-7 5Z'};
const icon=k=>'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="'+(icons[k]||icons.paper)+'"/></svg>';
let checked=false,extra=[],rows=[],mode='home',limit=7,loading=false,failed=false,chosen=[],book=read('saved',[]),filter={};
if(!Array.isArray(book))book=[];
const normalize=s=>s.normalize('NFC').toLowerCase().replace(/[\u064B-\u065F\u0640]/g,'').replace(/ك/g,'ک').replace(/ي/g,'ی');

const types=['dataset','corpus','model','paper','article','tool','code','benchmark','journal'];
icons.corpus=icons.dataset;icons.article=icons.journal=icons.paper;icons.tool=icons.code;
const searchCache=new WeakMap();
function searchText(r){
 if(!searchCache.has(r))searchCache.set(r,normalize([r.title,r.creator,r.license,r.url,r.year,r.keywords,r.doi,r.origin,
 ...[r.language,r.task,r.type].flatMap(k=>[k,...(Object.hasOwn(labels,k)?labels[k]:[])]),
 ...(r.notes||[]),...(r.language==='both'?[...labels.ps,...labels.fa]:[]),
 ({corpus:'corpora dataset',code:'tools github',tool:'tools',article:'Pashto articles research papers پښتو څېړنې',paper:'research papers',model:'models',dataset:'datasets'})[r.type]||'',
 ({speech:'speech recognition ASR',tts:'speech synthesis',llm:'LLMs',lexicon:'dictionary',ocr:'optical character recognition'})[r.task]||''
 ].join(' ')));
 return searchCache.get(r)
}
function updateLink(){
 for(const k of fields)if(filter[k])params.set(k,filter[k]);else params.delete(k);
 try{history.replaceState(null,'','?'+params+location.hash)}catch{}
}
function searchHint(){
 $('query').placeholder=t(compact.matches?'refine':'hint');
 $('query').title=t('hint');
}
function translate(){
 document.documentElement.lang=lang;document.documentElement.dir=lang==='en'?'ltr':'rtl';$('lang').value=lang;
 document.querySelectorAll('[data-i]').forEach(e=>e.innerHTML=t(e.dataset.i));
 document.title='F-PAIDI • '+t('hero').replace('<br>',' ');
 searchHint();$('query').ariaLabel=t('search');$('theme').ariaLabel=t('theme');$('close').ariaLabel=$('clear').ariaLabel=t('close');$('order').ariaLabel=t('order');
 $('download').title=$('json').title=t('export');$('bar').title=t('pick');$('theme').textContent=document.documentElement.classList.contains('night')?'☼':'☾';
 const groups=types.map(k=>[k,curated.filter(x=>x.type===k).length]);
 $('chart').innerHTML=groups.map(([k,n])=>'<div><span>'+t(k)+'</span><i style="width:'+100*n/Math.max(...groups.map(g=>g[1]))+'%"></i>'+n+'</div>').join('');
 $('kinds').ariaLabel=t('overview');
 $('kinds').innerHTML=groups.map(([k,n])=>'<button data-kind="'+k+'">'+t(k)+' <b>'+n+'</b></button>').join('');
 $('refine').placeholder=$('refine').ariaLabel=t('refine');$('dismiss').ariaLabel=t('close');$('sample').ariaLabel=t('benchTitle');analyze();themeLabel(lang);exercise();options();render();
}
function pool(){return mode==='home'?curated:mode==='extra'?extra:[...curated,...extra].filter(x=>book.includes(x.url))}
function options(){
 const all=pool();
 $('filters').innerHTML=fields.map(k=>{
 const values=k==='language'?['ps','fa']:[...new Set(all.map(d=>d[k]))].filter(Boolean).sort((a,b)=>k==='year'?b.localeCompare(a):String(t(a)).localeCompare(String(t(b)),lang));
 if(!values.includes(filter[k]))filter[k]='';
 return '<label>'+t(k)+'<select id="'+k+'"><option value="">'+t('any')+'</option>'+values.map(v=>'<option value="'+esc(v)+'" '+(filter[k]===v?'selected':'')+'>'+esc(t(v))+'</option>').join('')+'</select></label>';
 }).join('');
 for(const k of fields)$(k).onchange=()=>{filter[k]=$(k).value;limit=7;render()};
}
function external(r,txt){return '<a target="_blank" rel="noopener noreferrer" href="'+esc(r.url)+'">'+esc(txt)+' ↗</a>'}
function card(r,i){
 const picked=chosen.some(d=>d.url===r.url), saved=book.includes(r.url);
 return '<article class="row"><span class="badge '+(Object.hasOwn(icons,r.type)?r.type:'')+'">'+icon(r.type)+'</span><div class="body"><div class="kind"><b>'+esc(t(r.type))+'</b> · <bdi>'+esc([r.creator,r.year].filter(Boolean).join(' · '))+'</bdi></div><h3 dir="auto">'+external(r,r.title)+'</h3>'+
 (r.notes?'<p>'+esc(r.notes[langs.indexOf(lang)])+'</p>':'')+'<div class="tags">'+[t(r.language),t(r.task),r.license||t('terms'),r.creator===r.host?'':r.host].filter(Boolean).map(s=>'<span>'+esc(s)+'</span>').join('')+'<span class="flag">'+esc(t(r.status))+'</span></div><button class="recordlink" data-detail="'+i+'">'+t('details')+' ＋</button></div><div class="icons">'+
 '<button aria-pressed="'+saved+'" aria-label="'+t(saved?'remove':'save')+' '+esc(r.title)+'" data-mark="'+i+'">'+icon('save')+'</button><label><input type="checkbox" data-pick="'+i+'" '+(picked?'checked':chosen.length===3?'disabled':'')+'> '+t('compare')+'</label></div></article>'
}
function render(){
 $('refine').value=$('query').value;
 $('summary').textContent=pool().length.toLocaleString(lang)+' '+t('listings')+'   ·   '+new Set(pool().map(r=>r.host)).size+' '+t('sites');
 const terms=normalize($('query').value.trim()).split(/\s+/);
 rows=pool().filter(r=>fields.every(k=>!filter[k]||filter[k]===r[k]||k==='language'&&r.language==='both')&&terms.every(term=>searchText(r).includes(term)));
 if($('order').value==='latest')rows.sort((a,b)=>b.year.localeCompare(a.year));
 for(const el of document.querySelectorAll('[data-kind]'))el.setAttribute('aria-pressed',mode==='home'&&el.dataset.kind===filter.type);
 $('response').textContent=loading?t('loading'):failed?t('unavailable'):checked?t('complete')+' · '+extra.length:'';
 $('refresh').disabled=loading;updateLink();
 if($('order').value==='az')rows.sort((a,b)=>a.title.localeCompare(b.title));
 for(const m of ['home','extra','saved'])$(m).setAttribute('aria-pressed',mode===m);
 $('saved').textContent=t('saved')+' ('+book.length+')';
 $('count').textContent=rows.length+' '+t('matches');$('info').hidden=mode!=='extra';
 $('results').innerHTML=rows.slice(0,limit).map(card).join('')||(mode==='extra'&&!extra.length?'':'<p>'+t('nothing')+'</p>');
 $('more').hidden=rows.length<=limit;$('json').disabled=$('download').disabled=!rows.length;
 $('bar').hidden=!chosen.length;$('picked').textContent=chosen.length+' / 3';$('vs').disabled=chosen.length<2;
}
function reset(){filter={};limit=7;$('query').value='';$('order').value='featured';options();render()}

const known=new Set(curated.map(r=>r.url.toLowerCase().replace(/\/$/,'')));
function liveRow(item,group){
 const id=item?.id;
 if(typeof id!=='string'||!/^[-A-Za-z0-9_][A-Za-z0-9_.-]*\/[-A-Za-z0-9_][A-Za-z0-9_.-]*$/.test(id)||id.length>210)return;
 const url='https://huggingface.co/'+(group==='datasets'?'datasets/':'')+id;
 if(known.has(url.toLowerCase()))return;
 const tags=Array.isArray(item.tags)?item.tags.filter(x=>typeof x==='string'&&x.length<90):[];
 const task=Object.entries({'automatic-speech-recognition':'speech','text-to-speech':'tts','text-generation':'llm','translation':'translation','text-classification':'classification','fill-mask':'text','question-answering':'qa'}).find(([k])=>item.pipeline_tag===k||tags.includes(k))?.[1]||'nlp';
 return {id:group+'/'+id,title:id,creator:id.split('/')[0],url,language:'ps',type:group==='datasets'?'dataset':'model',task,license:tags.find(x=>x.startsWith('license:'))?.slice(8)||'',host:'huggingface.co',origin:'Hugging Face',status:'check',year:String(item.createdAt||'').match(/^20[0-9]{2}/)?.[0]||''}
}
async function loadExtra(){
 if(loading)return;
 loading=true;failed=false;render();
 const requests=['models','datasets'].flatMap(group=>['search=pashto','filter=ps'].map(async query=>{
  const res=await fetch('https://huggingface.co/api/'+group+'?'+query+'&limit=500&sort=lastModified&direction=-1',{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(16000)});
  if(!res.ok)throw Error('Listing unavailable');
  const items=await res.json();
  return items.slice(0,500).map(x=>liveRow(x,group)).filter(Boolean)
 }));
 const found=new Map(extra.map(r=>[r.url.toLowerCase(),r]));
 for(const result of await Promise.allSettled(requests)){
  if(result.status==='rejected'){failed=true;continue}
  for(const row of result.value)found.set(row.url.toLowerCase(),row)
 }
 extra=[...found.values()];loading=false;checked=true;options();render()
}
$('refresh').onclick=loadExtra;
for(const m of ['home','extra','saved'])$(m).onclick=()=>{mode=m;reset()};
$('kinds').onclick=e=>{
 const button=e.target.closest('[data-kind]');if(!button)return;
 const type=button.dataset.kind,clear=mode==='home'&&filter.type===type;
 mode='home';filter.type=clear?'':type;limit=7;options();render()
};
$('results').onclick=e=>{
 const detail=e.target.closest('[data-detail]');if(detail){showRecord(rows[detail.dataset.detail]);return}const b=e.target.closest('[data-mark]');
 if(!b)return;const u=rows[b.dataset.mark].url;
 book=book.includes(u)?book.filter(x=>x!==u):[...book,u];save('saved',book);save('liveBookmarks',extra.filter(r=>book.includes(r.url)).map(r=>({id:r.title,group:r.type==='dataset'?'datasets':'models'})));if(mode==='saved')options();render();
};
$('results').onchange=e=>{
 const r=rows[e.target.dataset.pick];if(!r)return;
 chosen=chosen.filter(x=>x.url!==r.url);if(e.target.checked&&chosen.length<3)chosen.push(r);render();
};
function fieldValue(r,k){return esc(t(r[k])||(k==='license'?t('terms'):'—'))}
$('vs').onclick=()=>{
 const headings=chosen.map(r=>'<th scope="col">'+external(r,r.title)+'</th>').join('');
 const body=['creator',...fields].map(k=>{
  const cells=chosen.map(r=>'<td><bdi>'+fieldValue(r,k)+'</bdi></td>').join('');
  return '<tr><th scope="row">'+t(k==='creator'?'publisher':k)+'</th>'+cells+'</tr>';
 }).join('');
 $('matrix').innerHTML='<table><thead><tr><th>'+t('compare')+'</th>'+headings+'</tr></thead><tbody>'+body+'</tbody></table><p>'+t('notice')+'</p>';
 $('table').showModal();$('table').scrollTop=0;
};
$('close').onclick=()=>$('table').close();$('clear').onclick=()=>{chosen=[];render()};
$('reset').onclick=reset;$('more').onclick=()=>{limit+=12;render()};$('order').onchange=render;$('query').oninput=()=>{limit=7;render()};
$('find').onsubmit=e=>{e.preventDefault();render();$('catalog').scrollIntoView()};
document.querySelectorAll('[data-task]').forEach(el=>el.onclick=()=>{mode='home';limit=7;filter.task=el.dataset.task;options();render();$('catalog').scrollIntoView()});

$('lang').onchange=()=>{lang=$('lang').value;params.set('lang',lang);try{history.replaceState(null,'','?'+params+location.hash)}catch{}translate()};
$('theme').onclick=()=>{save('dark',document.documentElement.classList.toggle('night'));translate()};
function exportRows(json){
 const cols=['title','creator','url',...fields,'origin','doi','keywords'],quote=s=>'"'+String(s||'').replace(/^\s*[=+@\-\t\r]/,"'$&").replaceAll('"','""')+'"';
 const output=json?JSON.stringify(rows,null,2):'\uFEFF'+[cols.join(','),...rows.map(r=>cols.map(k=>quote(r[k])).join(','))].join('\r\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([output],{type:json?'application/json':'text/csv;charset=utf-8'}));a.download='f-paidi.'+(json?'json':'csv');a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
$('download').onclick=()=>exportRows(false);$('json').onclick=()=>exportRows(true);
function exercise(){
 const values=['one','two'].map((id,i)=>{let v=$(id).value;if($('norm').checked)v=v.replace(/ك/g,'ک').replace(/ي/g,'ی');$(i?'b':'a').textContent=[...v].map(c=>'U+'+c.codePointAt(0).toString(16).padStart(4,'0').toUpperCase()).join(' ');return v});
 $('answer').textContent=t(values[0]===values[1]?'same':'diff')
}
for(const id of ['one','two','norm'])$(id).oninput=exercise;

const stored=read('liveBookmarks',[]);
if(Array.isArray(stored))extra=stored.map(r=>liveRow(r,r?.group==='datasets'?'datasets':'models')).filter(r=>r&&book.includes(r.url));
for(const k of fields)filter[k]=params.get(k)||'';

$('refine').oninput=()=>{$('query').value=$('refine').value;$('query').oninput()};
$('dismiss').onclick=()=>$('record').close();
function analyze(){
 const all=$('sample').value.normalize('NFC').match(/[\p{L}\p{M}\u200c]+/gu)||[],freq=new Map();
 for(const token of all)freq.set(token,(freq.get(token)||0)+1);
 $('metrics').textContent=all.length+' '+t('words')+'  ·  '+freq.size+' '+t('distinct');
 $('freq').innerHTML=[...freq].sort((a,b)=>b[1]-a[1]).slice(0,6).map(([k,n])=>'<span dir="rtl">'+esc(k)+' × '+n+'</span>').join('');
}
$('sample').oninput=analyze;
$('clean').onclick=()=>{$('sample').value=$('sample').value.normalize('NFC').replace(/ك/g,'ک').replace(/ي/g,'ی');analyze()};
function cite(r){
 const [person,venue]=r.creator.split(' · '), authors=venue?person.split(', '):[];
 const x={title:r.title,author:authors.join(' and '),year:r.year,howpublished:venue||r.creator,url:r.url,doi:r.doi};
 const bib='@misc{f-paidi'+r.id.replace(/\W/g,'')+',\n'+Object.entries(x).filter(([,v])=>v).map(([k,v])=>'  '+k+' = {'+v.replace(/[\\{}]/g,'').replace(/[&%_#$]/g,'\\$&')+'}').join(',\n')+'\n}';
 const ris=['TY  - '+(r.type==='paper'?'JOUR':'GEN'),'TI  - '+r.title,...authors.map(a=>'AU  - '+a),venue?'T2  - '+venue:'',r.year?'PY  - '+r.year:'',r.doi?'DO  - '+r.doi:'','UR  - '+r.url,'ER  - '].filter(Boolean).join('\r\n');
 return {bib,ris}
}
function showRecord(r){
 const peers=curated.filter(x=>x.task===r.task&&x.url!==r.url).slice(0,3);
 const hf=r.host==='huggingface.co'&&/^https:\/\/huggingface\.co\/(?:datasets\/)?[\w.-]+\/[\w.-]+\/?$/.test(r.url);
 const title=r.title,link=r.doi?'https://doi.org/'+r.doi:r.url, citations=cite(r);
 $('facts').innerHTML='<h2 id="rtitle" dir="auto">'+esc(title)+'</h2><p dir="auto">'+esc(r.creator)+'</p>'+
 '<div class="links">'+external(r,t('source'))+(hf?external({url:r.url.replace(/\/$/,'')+'/tree/main'},t('files')):'')+(r.doi?external({url:link},'DOI'):'')+'</div>'+
 '<dl>'+fields.map(k=>'<div><dt>'+t(k)+'</dt><dd dir="auto">'+fieldValue(r,k)+'</dd></div>').join('')+'</dl>'+
 (r.notes?'<p>'+esc(r.notes[langs.indexOf(lang)])+'</p>':'')+'<small>'+t('notice')+'</small>'+
 (hf?'<p><button id="verifyMeta" class="lined">'+t('verify')+'</button></p><output id="metaOut"></output>':'')+
 '<hr><strong>'+t('details')+'</strong><p dir="auto">'+esc(r.creator+' ('+(r.year||'n.d.')+'). '+title+'. '+link)+'</p><small>'+t('draft')+'</small>'+
 Object.entries(citations).map(([key,value])=>'<details><summary>'+ (key==='bib'?'BibTeX':'RIS')+'</summary><pre dir="ltr">'+esc(value)+'</pre><a download="f-paidi.'+key+'" href="data:text/plain;charset=utf-8,'+encodeURIComponent(value)+'">↓ '+key.toUpperCase()+'</a></details>').join('')+
 '<hr><b>'+t('related')+'</b>'+peers.map(x=>'<p dir="auto">'+external(x,x.title)+'</p>').join('')+
 external({url:repo+'/issues/new?title='+encodeURIComponent('Review '+r.title)+'&body='+encodeURIComponent(r.url)},t('report'));
 if(hf)$('verifyMeta').onclick=async()=>{
 const el=$('metaOut');el.textContent=t('loading');
 try{
 const path=r.url.split('huggingface.co/')[1];
 const res=await fetch('https://huggingface.co/api/'+(path.startsWith('datasets/')?'':'models/')+path,{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(11000)});
 if(!res.ok)throw Error();
 const d=await res.json(),tags=d.tags||[];
 el.textContent=[tags.includes('ps')||tags.includes('pus')?t('evidence'):t('uncertain'),tags.find(x=>x.startsWith('license:')),d.pipeline_tag,d.lastModified?.slice(0,10)].filter(Boolean).join(' · ');
 }catch{el.textContent=t('offline')}
 };
 $('record').showModal();$('record').scrollTop=0
}
$('filterbox').open=!compact.matches;
compact.addEventListener?.('change',()=>{
 $('filterbox').open=!compact.matches;
 searchHint();
});
translate();
