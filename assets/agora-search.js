/* Client-side only: no fetch, analytics, storage, external libraries or HTML injection. */
(()=>{'use strict';
 const controls=document.getElementById('search-controls'),query=document.getElementById('query'),category=document.getElementById('category'),reset=document.getElementById('reset'),list=document.getElementById('results'),status=document.getElementById('result-count'),empty=document.getElementById('empty');
 if(!controls||!query||!category||!reset||!list||!status||!empty)return;
 const norm=s=>String(s).normalize('NFD').replace(/\p{M}/gu,'').toLocaleLowerCase('it').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
 const items=Array.from(list.querySelectorAll('.search-card')).map((el,i)=>({el,i,category:el.dataset.category,title:norm(el.querySelector('h2').textContent),slug:norm(el.querySelector('a').getAttribute('href').split('/').filter(Boolean).at(-1)||''),text:norm(el.textContent+' '+el.querySelector('a').getAttribute('href'))}));
 function apply(){
  const q=norm(query.value),terms=[...new Set(q.split(/\s+/).filter(Boolean))],area=category.value;
  const ranked=items.map(x=>({x,match:(!area||x.category===area)&&terms.every(t=>x.text.includes(t)),score:terms.reduce((s,t)=>s+(x.title.includes(t)?3:0),0)+(q&&x.title.includes(q)?5:0)+(q&&x.slug===q?10:0)})).sort((a,b)=>b.score-a.score||a.x.i-b.x.i);
  let count=0;for(const {x,match} of ranked){x.el.hidden=!match;if(match)count++;list.append(x.el);}
  status.textContent=count===1?'1 risorsa':count+' risorse';empty.hidden=count!==0;
 }
 query.addEventListener('input',apply);category.addEventListener('change',apply);
 reset.addEventListener('click',()=>{query.value='';category.value='';apply();query.focus();});
 controls.hidden=false;apply();
})();
