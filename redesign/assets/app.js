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
