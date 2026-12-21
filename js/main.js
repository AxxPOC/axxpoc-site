(function(){
  var b=document.querySelector('.burger'),n=document.querySelector('.navlinks');
  if(b&&n){
    b.addEventListener('click',function(){n.classList.toggle('open');});
    var x=document.createElement('button');x.className='navclose';x.type='button';x.setAttribute('aria-label','Close menu');x.innerHTML='&times;';
    n.insertBefore(x,n.firstChild);
    x.addEventListener('click',function(){n.classList.remove('open');});
    n.addEventListener('click',function(e){if(e.target.tagName==='A')n.classList.remove('open');});
  }
  var y=document.getElementById('yr');if(y){y.textContent=new Date().getFullYear();}
})();

(function(){
  if(/(^|\/)alerts\.html$/.test(location.pathname))return;
  var el=document.getElementById('bannerAlerts');
  if(!el)return;
  fetch('/alerts.json?v='+Date.now()).then(function(r){return r.ok?r.json():null}).then(function(d){
    var now=Date.now();var list=d&&d.alerts?d.alerts.filter(function(a){return !a.ends||new Date(a.ends).getTime()>now}):[];var n=list.length;
    if(!n)return;
    el.textContent=n+(n===1?' active emergency alert':' active emergency alerts')+' \u00b7 view alerts';
    el.removeAttribute('hidden');
  }).catch(function(){});
})();
/* chat CTA buttons open the dispatch chat */
document.addEventListener('click',function(e){var t=e.target;while(t&&t!==document.body){if(t.classList&&t.classList.contains('chatcta')){e.preventDefault();if(window.axxchatOpen){window.axxchatOpen();return}return}t=t.parentNode}});
