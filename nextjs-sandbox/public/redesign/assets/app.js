(function(){
var b=document.body;
function setReview(on){b.classList.toggle('review',on);var t=document.getElementById('rv');if(t)t.textContent=on?'Review mode: ON':'Review mode';}
if(/[?&]review=1/.test(location.search))setReview(true);
var rv=document.getElementById('rv');if(rv)rv.onclick=function(){setReview(!b.classList.contains('review'))};
var bg=document.getElementById('burger');if(bg)bg.onclick=function(){document.getElementById('menu').classList.toggle('open')};
document.querySelectorAll('[data-tabs]').forEach(function(g){
 g.querySelectorAll('button').forEach(function(btn){btn.onclick=function(){
  g.querySelectorAll('button').forEach(function(x){x.classList.remove('on')});btn.classList.add('on');
  var k=btn.dataset.k;document.querySelectorAll('[data-for="'+g.dataset.tabs+'"]').forEach(function(p){p.hidden=p.dataset.k!==k});
 }})});
})();
/* ---- shared helpers ---- */
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function getJSON(u){return fetch(u).then(function(r){return r.json()}).catch(function(){return []})}
/* ---- notification ticker ---- */
(function(){var t=document.querySelector('.ticker');if(!t)return;var s=t.dataset.stream,tr=t.querySelector('.track');
Promise.all([s==='eng'?[]:getJSON('/data/events.json'),s==='med'?[]:getJSON('/data/engineeringEvents.json')]).then(function(r){
 var all=[];(r[0]||[]).forEach(function(e){e.s='Medical';all.push(e)});(r[1]||[]).forEach(function(e){e.s='Engineering';all.push(e)});
 var now=Date.now();all.forEach(function(e){var end=e.expiry_date?Date.parse(e.expiry_date):Date.parse(e.date+'T23:59:00');e.t=end;e.live=end>=now});
 var live=all.filter(function(e){return e.live}).sort(function(a,b){return a.t-b.t}).slice(0,16);
 var list=live.length?live:all.sort(function(a,b){return b.t-a.t}).slice(0,10);
 tr.textContent='';if(!list.length){tr.appendChild(el('span','tkload','No notifications right now.'));return}
 function item(e){var a=el('a',e.live?'':'past');a.href=e.link||'#';a.target='_blank';a.rel='noopener';
  if(s==='all')a.appendChild(el('span','st',e.s));a.appendChild(el('b','tg',e.tag||'NOTICE'));a.appendChild(document.createTextNode(e.title));
  if(e.display_date){var m=el('em',null,(e.live?'':'Ended. ')+e.display_date.split(',')[0]);a.appendChild(m)}return a}
 var n=list.length;for(var k=0;k<2;k++)list.forEach(function(e){tr.appendChild(item(e))});
 tr.style.setProperty('--dur',Math.max(40,n*9)+'s');});})();
/* ---- college directory ---- */
(function(){var ctl=document.querySelectorAll('[data-college]');if(!ctl.length)return;
var LINKED={'maulana-azad-medical-college-new-delhi':'/redesign/college/maulana-azad-medical-college-new-delhi/','iit-bombay':'/redesign/college/iit-bombay/'};
function fee(v){return v&&v<100000?('₹'+v.toLocaleString('en-IN')+'/yr'):v?('₹'+(v/100000).toFixed(v>=1000000?1:2).replace(/\.?0+$/,'')+' lakh/yr'):''}
ctl.forEach(function(c){var panel=c.parentNode,url=c.dataset.college,list=panel.querySelector('.clist'),cnt=panel.querySelector('.ccount'),more=panel.querySelector('.cmore');
 var q=c.querySelector('.cq'),st=c.querySelector('.cs'),ty=c.querySelector('.ct'),data=[],shown=40,cur=[];
 function uniq(k){var o={};data.forEach(function(d){if(d[k])o[d[k]]=1});return Object.keys(o).sort()}
 function draw(){list.textContent='';cur.slice(0,shown).forEach(function(d){var card=el('div','card');
  if(d.photo&&d.slug){var ph=el('div','cph');ph.style.background=d.photo_placeholder_color||'#d9f2f3';var im=document.createElement('img');im.loading='lazy';im.decoding='async';im.width=360;im.height=240;im.alt=d.name;im.src='/redesign/assets/thumbs/'+d.slug+'.webp';im.onerror=function(){im.remove()};ph.appendChild(im);card.appendChild(ph)}
  card.appendChild(el('h3',null,d.name));
  card.appendChild(el('p',null,[d.city,d.state].filter(Boolean).join(', ')+(d.type?' · '+d.type:'')));
  var meta=[d.course,d.seats?d.seats+' seats':'',fee(d.annual_fees)].filter(Boolean).join(' · ');if(meta)card.appendChild(el('p',null,meta));
  if(d.asmi_recommended){var b=el('span','miss','ASMI recommended');b.style.background='#d9f2f3';b.style.color='#006167';b.style.border='0';card.appendChild(b)}
  if(LINKED[d.slug]){var a=el('a','btn primary','View details');a.href=LINKED[d.slug];a.style.marginTop='12px';a.style.display='inline-block';card.appendChild(a)}
  list.appendChild(card)});
  cnt.textContent=cur.length+' colleges found';more.style.display=cur.length>shown?'':'none'}
 function filt(){var qq=q.value.trim().toLowerCase();cur=data.filter(function(d){return(!qq||(d.name+' '+(d.city||'')).toLowerCase().indexOf(qq)>-1)&&(!st.value||d.state===st.value)&&(!ty.value||d.type===ty.value)});shown=40;draw()}
 getJSON(url).then(function(d){data=d;uniq('state').forEach(function(x){var o=el('option',null,x);o.value=x;st.appendChild(o)});uniq('type').forEach(function(x){var o=el('option',null,x);o.value=x;ty.appendChild(o)});filt()});
 q.oninput=filt;st.onchange=filt;ty.onchange=filt;more.onclick=function(){shown+=40;draw()}})})();
/* ---- seminars ---- */
(function(){var box=document.getElementById('sem-list');if(!box)return;
getJSON('/data/seminars.json').then(function(r){box.textContent='';if(!r.length){box.appendChild(el('div','card','No seminars scheduled right now.'));return}
 r.forEach(function(s){var past=Date.parse(s.date+'T23:59:00')<Date.now();var c=el('div','card sem');c.appendChild(el('span','tag2',past?'Past seminar':'Upcoming'));
  c.appendChild(el('h3',null,s.title));if(s.subtitle)c.appendChild(el('p',null,s.subtitle));
  c.appendChild(el('p',null,(s.display_date||s.date)+(s.day?' ('+s.day+')':'')+((s.slots&&s.slots[0])?' · '+s.slots[0].time:'')));
  c.appendChild(el('p',null,[s.venue,s.city].filter(Boolean).join(', ')));var p=el('p');p.style.marginTop='10px';
  if(s.venue_maps){var a=el('a','btn sm','Directions');a.href=s.venue_maps;a.target='_blank';a.rel='noopener';p.appendChild(a);p.appendChild(document.createTextNode(' '))}
  var b=el('a','btn primary sm','Register or ask on WhatsApp');b.href='https://wa.me/'+(s.whatsapp||'917410019074');b.target='_blank';b.rel='noopener';p.appendChild(b);c.appendChild(p);box.appendChild(c)})})})();
