/* ASMI tool flow mock-ups: real 2025 data, all calculation in the browser. Sample flow only. */
(function(){
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function get(u){return fetch(u).then(function(r){if(!r.ok)throw new Error(u+' '+r.status);return r.json()})}
function n(v){return Number(v).toLocaleString('en-IN')}
function lakh(v){return '₹'+(v/100000).toFixed(1).replace(/\.0$/,'')+' lakh'}
function clear(b){b.textContent=''}
function gate(box,what){var g=el('div','tgate');g.appendChild(el('h3',null,'Get the full '+what+' report'));
 g.appendChild(el('p',null,'College names, fees, cutoffs and a counsellor-checked summary, sent to your WhatsApp.'));
 var f=el('form','tform');var i=el('input');i.placeholder='Mobile number';i.inputMode='numeric';var b=el('button','btn primary','Send my report');b.type='submit';f.appendChild(i);f.appendChild(b);
 f.onsubmit=function(e){e.preventDefault();clear(g);g.appendChild(el('h3',null,'Sample only'));g.appendChild(el('p',null,'In the real flow, OTP verification and the report delivery happen here (Phase 4). Nothing was sent.'));var a=el('a','btn','See packages');a.href='/redesign/packages/';g.appendChild(a)};
 g.appendChild(f);box.appendChild(g)}
function bar(label,pct,cls,txt){var r=el('div','tbar');r.appendChild(el('span','tl',label));var t=el('div','tt'),f=el('div','tf '+cls);f.style.width=pct+'%';t.appendChild(f);r.appendChild(t);r.appendChild(el('b',null,txt));return r}

/* ---------- MEDICAL ---------- */
var med=document.getElementById('flow-med');
if(med){var out=med.querySelector('.tout'),st={};
 function fail(box,err){med._err=err;clear(box);box.appendChild(el('p','terr','Could not load the cutoff data ('+(err&&err.message?err.message:err)+'). Please refresh; if this stays, tell the ASMI web team.'))}
 med.querySelector('form').onsubmit=function(e){e.preventDefault();if(med._err){fail(out,med._err);return}clear(out);out.appendChild(el('p',null,'Loading cutoff data...'))};
 Promise.all([get('/data/neet_2026_rank_score.json'),get('/data/closing_ranks_2025.json'),get('/data/colleges.json')]).then(function(r){
 var table=r[0],mcc=r[1].MCC,mh=r[1].MH,cols=r[2];
 function air(score){/* table rows: [rank,score] sorted by score desc; interpolate */
  var t=table,i;for(i=0;i<t.length;i++){if(t[i][1]<=score)break}
  if(i===0)return t[0][0];if(i>=t.length)return t[t.length-1][0];
  var a=t[i-1],b=t[i];if(a[1]===b[1])return b[0];return Math.round(a[0]+(b[0]-a[0])*(a[1]-score)/(a[1]-b[1]))}
 var groups=[['AIIMS and JIPMER',['AIIMS_MBBS','JIPMER_MBBS']],['Government MBBS (All India quota)',['GOVT_MBBS','CENTRAL_MBBS']],['Deemed MBBS',['DEEMED_MBBS']],['BDS (Government and Deemed)',['GOVT_BDS','DEEMED_BDS','CENTRAL_BDS']]];
 med.querySelector('form').onsubmit=function(e){e.preventDefault();
  var score=+med.querySelector('[name=score]').value,cat=med.querySelector('[name=cat]').value,bud=+med.querySelector('[name=bud]').value;
  clear(out);if(!(score>=0&&score<=720)){out.appendChild(el('p','terr','Enter a NEET score between 0 and 720.'));return}
  var rk=air(score),lo=Math.round(rk*0.85),hi=Math.round(rk*1.15);
  var head=el('div','tcard');head.appendChild(el('small',null,'Your estimated All India Rank'));head.appendChild(el('b','big','~'+n(lo)+' to '+n(hi)));
  head.appendChild(el('p',null,'Estimated from the 2026 score-to-rank table (central value about '+n(rk)+'). The real rank depends on the paper\'s difficulty, so treat this as a range.'));out.appendChild(head);
  var tot=0,best=null,box=el('div','tcard');box.appendChild(el('h3',null,'Your chances by college type'));
  var isMH=med.querySelector('[name=state]').value==='MH';
  var mccCat={SEBC:'OPEN',VJ:'OBC',NT1:'OBC',NT2:'OBC',NT3:'OBC'}[cat]||cat;
  var gl=groups.map(function(g){return{label:g[0],src:mcc,key:'institution_type',vals:g[1],cat:mccCat}});
  if(isMH){gl.push({label:'Maharashtra Govt MBBS (state quota)',src:mh,key:'quota',vals:['GOVT_MBBS'],cat:cat});gl.push({label:'Maharashtra Private MBBS (state quota)',src:mh,key:'quota',vals:['PRIVATE_MBBS'],cat:cat});gl.push({label:'Maharashtra BDS (state quota)',src:mh,key:'quota',vals:['GOVT_BDS','PRIVATE_BDS'],cat:cat})}
  gl.forEach(function(g){var rows=g.src.filter(function(x){return g.vals.indexOf(x[g.key])>-1&&x.category===g.cat&&x.closing_rank});
   var hiC=rows.filter(function(x){return hi<=x.closing_rank}),mid=rows.filter(function(x){return rk<=x.closing_rank&&hi>x.closing_rank}),lw=rows.filter(function(x){return rk>x.closing_rank&&lo<=x.closing_rank*1.25});
   var pct=rows.length?Math.round(100*(hiC.length+mid.length*0.5)/rows.length):0;tot+=hiC.length+mid.length;
   var lvl=hiC.length>=3?'High':(hiC.length+mid.length>0?'Medium':(lw.length?'Low':'Very low'));
   box.appendChild(bar(g.label,Math.max(pct,4),lvl==='High'?'g':(lvl==='Medium'?'a':'r'),lvl+' · '+(hiC.length+mid.length)+' options'));
   if(!best&&hiC.length)best=g.label});
  box.appendChild(el('p','tnote','Counts use 2025 closing ranks: MCC All India counselling for the '+mccCat+' category'+(mccCat!==cat?' (the nearest central category to '+cat+')':'')+(isMH?', plus Maharashtra state-quota rounds for '+cat+' (all-India-rank basis)':'. Choose Maharashtra as home state to add the Maharashtra state quota')+'. Other states\' quotas and private management seats are not counted, so your real options are usually more.'));out.appendChild(box);
  var fit=cols.filter(function(c){return c.annual_fees&&c.annual_fees*4.5<=bud*100000&&(c.type==='Private'||c.type==='Deemed')});
  var bc=el('div','tcard');bc.appendChild(el('h3',null,'Within your budget of '+lakh(bud*100000)));
  bc.appendChild(el('p',null,fit.length+' private and deemed colleges have a 5-year tuition (about 4.5 years of annual fees) within this budget.'));
  var gov=cols.filter(function(c){return c.type==='Government'&&c.annual_fees}).length;bc.appendChild(el('p','tnote','Government colleges ('+gov+' in our data) cost far less, typically under ₹1 lakh a year, but need a stronger rank.'));out.appendChild(bc);
  var v=el('div','tcard tverdict');v.appendChild(el('small',null,'ASMI first read'));
  v.appendChild(el('b',null,tot>0?'You have real government and deemed options. The strategy now is the order of choices, not whether you get a seat.':'A government seat looks hard at this score in All India counselling. Your best routes are state quota, deemed and private options. A counsellor can map them.'));out.appendChild(v);
  var lk=el('div','locked-list');['College name hidden','College name hidden','College name hidden','College name hidden'].forEach(function(t,i){var r=el('div','lrow');r.appendChild(el('span',null,(i+1)+'. '+t));r.appendChild(el('span',null,'closing rank'));r.appendChild(el('span',null,'fees'));lk.appendChild(r)});
  var wrap=el('div','tcard tlocked');wrap.appendChild(el('h3',null,'Your shortlist'));wrap.appendChild(lk);gate(wrap,'medical');out.appendChild(wrap);
  out.scrollIntoView({behavior:'smooth',block:'start'})}}).catch(function(e){var o=document.querySelector('#flow-med .tout');fail(o,e)})}

/* ---------- ENGINEERING ---------- */
var eng=document.getElementById('flow-eng');
if(eng){var eo=eng.querySelector('.tout');
 function failE(err){eng._err=err;clear(eo);eo.appendChild(el('p','terr','Could not load the cutoff data ('+(err&&err.message?err.message:err)+'). Please refresh; if this stays, tell the ASMI web team.'))}
 eng.querySelector('form').onsubmit=function(e){e.preventDefault();if(eng._err){failE(eng._err);return}clear(eo);eo.appendChild(el('p',null,'Loading cutoff data...'))};
 Promise.all([get('/data/branchFamilies.json')].concat(['OPEN','EWS','OBC-NCL','SC','ST'].map(function(c){return get('/data/cutoffs/JOSAA/2025/all-india/'+c+'/all.json')}),['OPEN','EWS','OBC-NCL','SC','ST'].map(function(c){return get('/data/cutoffs/JOSAA/2025/other-state/'+c+'/all.json')}))).then(function(r){
 var fam=r[0],data={},cats=['OPEN','EWS','OBC-NCL','SC','ST'];cats.forEach(function(c,i){var os=r[6+i].colleges.filter(function(x){return x.type==='NIT'});data[c]={colleges:r[1+i].colleges.concat(os)}});
 var fs=eng.querySelector('[name=fam]');fam.forEach(function(f){var o=el('option',null,f.label);o.value=f.id;fs.appendChild(o)});
 function famOf(p){var s=p.toLowerCase();for(var i=0;i<fam.length;i++){var f=fam[i];if(f.id==='others')continue;for(var k=0;k<f.keywords.length;k++){if(s.indexOf(f.keywords[k])>-1)return f.id}}return'others'}
 function close(c){var best=0;Object.keys(c.rounds).forEach(function(k){var a=c.rounds[k].AIR;if(a&&a>best)best=a});return best}
 function short(p){return p.replace(/ \(.*$/,'')}
 eng.querySelector('form').onsubmit=function(e){e.preventDefault();
  var exam=eng.querySelector('[name=exam]').value,rank=+eng.querySelector('[name=rank]').value,cat=eng.querySelector('[name=cat]').value,pri=eng.querySelector('[name=pri]').value,fid=fs.value;
  clear(eo);if(!(rank>0)){eo.appendChild(el('p','terr','Enter your rank.'));return}
  var list=data[cat].colleges.map(function(c){return{inst:c.name,prog:short(c.program),type:c.type,close:close(c),fam:famOf(c.program)}}).filter(function(x){return x.close>=rank&&(exam==='adv'?x.type==='IIT':x.type!=='IIT')});
  var head=el('div','tcard');head.appendChild(el('small',null,'Seats open to you in 2025 (IIT/IIIT/GFTI All India quota, plus NITs as an out-of-state candidate, '+cat+')'));head.appendChild(el('b','big',n(list.length)+' programmes'));
  head.appendChild(el('p',null,'At '+n(list.length?new Set(list.map(function(x){return x.inst})).size:0)+' institutes. You will almost certainly get an engineering seat. The real decision is where and which branch.'));eo.appendChild(head);
  if(!list.length){eo.appendChild(el('p','terr','No All India seats matched in 2025 data. State quota, home-state and private colleges would still apply; a counsellor can map them.'));return}
  var byBrand=list.slice().sort(function(a,b){return a.close-b.close}),byFam=list.filter(function(x){return x.fam===fid}).sort(function(a,b){return a.close-b.close});
  function card(t,sub,x,note){var c=el('div','card');c.appendChild(el('small',null,t));c.appendChild(el('h3',null,x?x.inst:'None in your range'));c.appendChild(el('p',null,x?x.prog:sub));if(x)c.appendChild(el('p','tnote','Closed at rank '+n(x.close)+' in the last JoSAA round. '+note));return c}
  var g=el('div','cards c2');var famL=fam.filter(function(f){return f.id===fid})[0].label.split(' (')[0];
  g.appendChild(card('Brand first','',byBrand[0],'Best-ranked institute you can reach, in whichever branch is open.'));
  g.appendChild(card('Branch first: '+famL,'No '+famL+' seats in your range at this quota',byFam[0],'Best institute you can reach in your chosen branch.'));
  var tr=el('div','tcard');tr.appendChild(el('h3',null,pri==='brand'?'You chose brand first. Your top 5 reachable institutes':'You chose branch first. Your top 5 '+famL+' options'));
  var rows=(pri==='brand'?byBrand:byFam).slice(0,5);if(!rows.length)tr.appendChild(el('p',null,'No matching seats in your range.'));
  rows.forEach(function(x,i){var r=el('div','lrow');r.appendChild(el('span',null,(i+1)+'. '+x.inst));r.appendChild(el('span',null,x.prog));r.appendChild(el('span',null,'closing '+n(x.close)));tr.appendChild(r)});
  eo.appendChild(g);eo.appendChild(tr);
  var wrap=el('div','tcard tlocked');wrap.appendChild(el('h3',null,'Your ordered preference list'));wrap.appendChild(el('p',null,list.length+' options ranked by your priorities, with round-wise risk.'));var lk=el('div','locked-list');for(var i=0;i<4;i++){var rr=el('div','lrow');rr.appendChild(el('span',null,(i+1)+'. Institute and branch hidden'));rr.appendChild(el('span',null,'risk'));rr.appendChild(el('span',null,'round'));lk.appendChild(rr)}wrap.appendChild(lk);gate(wrap,'engineering');eo.appendChild(wrap);
  eo.scrollIntoView({behavior:'smooth',block:'start'})}}).catch(failE)}
})();

/* finder boxes: prefill and run the tool flow on the same page */
(function(){document.querySelectorAll('form.finder[data-flow]').forEach(function(f){
 f.addEventListener('submit',function(e){e.preventDefault();
  var tool=document.getElementById('tool');var home=!!document.querySelector('.tabs[data-tabs=tp]');
  var val=f.querySelector('input').value;var msg=f.querySelector('.fmsg');if(!msg){msg=document.createElement('p');msg.className='fmsg terr';msg.style.gridColumn='1/-1';f.appendChild(msg)}msg.textContent=val?'':'Enter your score or rank first.';if(!val){f.querySelector('input').focus();return}var cat=f.querySelectorAll('select')[2]?f.querySelectorAll('select')[2].value:'Open';
  var isEng=document.getElementById('flow-eng')&&!document.getElementById('flow-med');
  var flow=isEng?document.getElementById('flow-eng'):document.getElementById('flow-med');
  if(flow){var inp=flow.querySelector(isEng?'[name=rank]':'[name=score]');if(val)inp.value=val;
   var cs=flow.querySelector('[name=cat]');var want=isEng&&cat==='OBC'?'OBC-NCL':cat.toUpperCase();for(var i=0;i<cs.options.length;i++){if(cs.options[i].value===want)cs.value=want}
   if(val&&inp.checkValidity())flow.querySelector('button[type=submit]').click()}
  if(tool)tool.scrollIntoView({behavior:'smooth',block:'start'})})})})();
