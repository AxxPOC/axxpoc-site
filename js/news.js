/* AxxPOC Newsroom feed + reader */
(function(){
  var D=null,Q={q:'',cat:'all',st:'all'};
  var CATS=[['all','All stories'],['weather','Weather'],['traffic','Traffic'],['public-safety','Public Safety'],['crime','Crime'],['events','Events'],['community','Community']];
  var CATN={};CATS.forEach(function(c){CATN[c[0]]=c[1]});
  function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function slugify(s){return s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'')}
  function chipRow(el,items,cur,onp){
    el.innerHTML='';
    items.forEach(function(it){
      var b=document.createElement('button');b.className='chip'+(it[0]===cur?' on':'');b.type='button';b.textContent=it[1];
      b.addEventListener('click',function(){Q[el.id==='news-cats'?'cat':'st']=it[0];render()});
      el.appendChild(b);
    });
  }
  function byline(a){var k=writerKey(a.writer);var im='<img src="'+esc(writerImg(a.writer))+'" alt="">';var nm=k?'<a href="#/writer/'+k+'">'+esc(a.writer)+'</a>':'<span>'+esc(a.writer)+'</span>';return '<div class="byline">'+im+nm+'<em>'+esc(a.date)+' &middot; '+a.read+' min read</em></div>'}
  function writerImg(n){var w=D.writers||{};for(var k in w){if(w[k].name===n)return w[k].img}return '/assets/logo.jpg'}
  function writerKey(n){var w=D.writers||{};for(var k in w){if(w[k].name===n)return k}return ''}
  function todayB(p){var d=new Date(p||'');return (!isNaN(d.getTime())&&(Date.now()-d.getTime())<864e5)?' <span class="newstoday">TODAY</span>':''}
function rib(p){var d=new Date(p||'');return (!isNaN(d.getTime())&&(Date.now()-d.getTime())<864e5)?'<span class="newstoday ribbon">Today</span>':''}
function card(a){
    var el=document.createElement('article');el.className='card newscard';
    el.innerHTML='<a href="#/'+a.slug+'" class="newscard-img"><img src="'+esc(a.image)+'" alt="'+esc(a.title)+'" loading="lazy">'+rib(a.pub)+'</a>'+
      '<div class="newsmeta"><span class="newscat c-'+esc(a.category)+'">'+esc(CATN[a.category]||a.category)+'</span><span>'+esc(a.date)+'</span><span>'+a.read+' min</span>'+todayB(a.pub)+'</div>'+
      '<h3><a href="#/'+a.slug+'">'+esc(a.title)+'</a></h3><p>'+esc(a.dek)+'</p>'+byline(a);
    return el;
  }
  function feed(){
    var f=document.getElementById('news-feed'),em=document.getElementById('news-empty'),art=document.getElementById('news-article');
    art.style.display='none';f.style.display='';f.innerHTML='';
    var list=D.articles.slice().reverse().filter(function(a){
      if(Q.cat!=='all'&&a.category!==Q.cat)return false;
      if(Q.st!=='all'&&a.station.indexOf(Q.st)<0)return false;
      if(Q.q){var hay=(a.title+' '+a.dek+' '+a.writer+' '+a.counties.join(' ')+' '+(a.tags||[]).join(' ')+' '+a.body.join(' ')).toLowerCase();
        return Q.q.toLowerCase().split(/\s+/).every(function(w){return hay.indexOf(w)>=0})}
      return true;
    });
    em.hidden=list.length>0;
    list.forEach(function(a){f.appendChild(card(a))});
  }
  function writerPage(k){
    var f=document.getElementById('news-feed'),art=document.getElementById('news-article');
    f.style.display='none';art.style.display='';art.innerHTML='';
    var w=(D.writers||{})[k];if(!w){feed();return}
    var posts=D.articles.filter(function(a){return a.writer===w.name}).slice().reverse();
    art.innerHTML='<a href="#" class="newsback">&larr; All stories</a>'+
      '<div class="staffcard wpage"><img src="'+esc(w.img)+'" alt="'+esc(w.name)+'"><h1>'+esc(w.name)+'</h1><p class="staffbeat">'+esc(w.title)+'</p><p>'+esc(w.bio)+'</p></div>'+
      '<h2 class="wpageh">Stories by '+esc(w.name.split(' ')[0])+' ('+posts.length+')</h2><div class="grid g3">'+posts.map(function(a){return '<a class="card relcard" href="#/'+a.slug+'"><img src="'+esc(a.image)+'" alt="" loading="lazy"><strong>'+esc(a.title)+'</strong><span>'+esc(a.date)+'</span></a>'}).join('')+'</div>';
    window.scrollTo(0,0);
  }
  function article(a){
    var f=document.getElementById('news-feed'),art=document.getElementById('news-article');
    f.style.display='none';art.style.display='';art.innerHTML='';
    var body=a.body.map(function(p){return '<p>'+esc(p)+'</p>'}).join('');
    var au=location.origin+location.pathname+'#/'+a.slug;
    var share='<div class="newsshare"><strong>Share</strong><button type="button" class="sbtn s-share" data-t="'+esc(a.title)+'" data-u="'+esc(au)+'">Share</button><button type="button" class="sbtn s-copy" data-u="'+esc(au)+'">Copy link</button><a class="sbtn" target="_blank" rel="noopener" href="https://twitter.com/intent/tweet?text='+encodeURIComponent(a.title)+'&url='+encodeURIComponent(au)+'">X</a><a class="sbtn" target="_blank" rel="noopener" href="https://www.facebook.com/sharer/sharer.php?u='+encodeURIComponent(au)+'">Facebook</a></div>';
    var ups='';if(a.updates&&a.updates.length){ups='<div class="newsupdates"><h2>Updates</h2>'+a.updates.map(function(u){return '<div class="newsupd"><strong>'+esc(u.ts||'')+'</strong><p>'+esc(u.text||'')+'</p></div>'}).join('')+'</div>'}
    function fmtT(v){var t=new Date(v);return isNaN(t)?esc(v||''):t.toLocaleString('en-US',{month:'short',day:'numeric',year:'numeric',hour:'numeric',minute:'2-digit'})}
    var updTs=a.upd||a.pub||a.pub||'';
    var foot='<div class="artmeta">Published '+fmtT(a.pub||'')+(updTs?' &middot; Last updated '+fmtT(updTs):'')+'</div>';
    var rel=D.articles.filter(function(x){return x.slug!==a.slug&&(x.category===a.category||x.station.some(function(s){return a.station.indexOf(s)>=0}))}).slice(-3).reverse();
    art.innerHTML='<a href="#" class="newsback">&larr; All stories</a>'+
      '<div class="newsmeta"><span class="newscat c-'+esc(a.category)+'">'+esc(CATN[a.category]||a.category)+'</span><span>'+esc(a.date)+'</span><span>'+a.read+' min read</span>'+todayB(a.pub)+'</div>'+
      '<h1>'+esc(a.title)+'</h1><p class="newsdek">'+esc(a.dek)+'</p>'+byline(a)+
      '<div class="newshero-wrap"><img class="newshero" src="'+esc(a.image)+'" alt="'+esc(a.title)+'">'+rib(a.pub)+'</div>'+
      '<div class="newsbody">'+body+'</div>'+share+ups+foot+
      '<div class="newsrelated"><h2>More from AxxPOC News</h2><div class="grid g3">'+rel.map(function(r){return '<a class="card relcard" href="#/'+r.slug+'"><img src="'+esc(r.image)+'" alt="" loading="lazy"><strong>'+esc(r.title)+'</strong><span>'+esc(r.date)+'</span></a>'}).join('')+'</div></div>';
    window.scrollTo(0,0);
  }
  function route(){
    var w=location.hash.match(/^#\/writer\/([a-z0-9_-]+)$/);
    if(w&&D&&w[1]){writerPage(w[1]);return}
    var m=location.hash.match(/^#\/(.+)$/);
    if(m&&D){var a=D.articles.filter(function(x){return x.slug===m[1]})[0];if(a){article(a);return}}
    feed();
  }
  function render(){chipRow(document.getElementById('news-cats'),CATS,Q.cat);chipRow(document.getElementById('news-stations'),[['all','All stations'],['vanguard','Vanguard (Springs)'],['frontier','Frontier (Pueblo)']],Q.st);route()}
  function toast(t){var d=document.getElementById('news-toast');if(!d){d=document.createElement('div');d.id='news-toast';document.body.appendChild(d)}d.textContent=t;d.className='on';setTimeout(function(){d.className=''},2200)}
  function copyLink(u){try{navigator.clipboard.writeText(u).then(function(){toast('Link copied')},function(){toast('Long-press to copy: '+u)})}catch(e){toast('Long-press to copy: '+u)}}
  document.addEventListener('click',function(e){
    var b=e.target.closest?e.target.closest('.s-share'):null;
    if(b){var d={title:b.getAttribute('data-t'),text:b.getAttribute('data-t'),url:b.getAttribute('data-u')};
      if(navigator.share){navigator.share(d).catch(function(){copyLink(b.getAttribute('data-u'))})}else{copyLink(b.getAttribute('data-u'))}
      return}
    var c=e.target.closest?e.target.closest('.s-copy'):null;
    if(c){copyLink(c.getAttribute('data-u'))}
  });
  var q=document.getElementById('news-q');
  if(q){q.addEventListener('input',function(){Q.q=q.value;feed()});}
  window.addEventListener('hashchange',route);
  fetch('news.json?v='+Date.now()).then(function(r){return r.json()}).then(function(d){
    D=d;document.getElementById('news-lead').textContent='Original reporting from our own newsroom: '+d.articles.length+' stories and counting. Search by topic, filter to your station, and read the full story right here.';
    render();
  }).catch(function(){document.getElementById('news-empty').textContent='News is loading. Refresh in a moment.';document.getElementById('news-empty').hidden=false});
  var staff=document.getElementById('news-staff');
  fetch('news.json?v='+Date.now()).then(function(r){return r.json()}).then(function(d){
    var h='';var ORDER=['weather','traffic','public-safety','crime','events','community'];var byBeat={};for(var k in d.writers){var w=d.writers[k];(byBeat[w.beat]=byBeat[w.beat]||[]).push(k)}
    ORDER.forEach(function(b){var ks=(byBeat[b]||[]);ks.sort(function(a,c){var sa=d.writers[a].shift==='day'?0:1,sc=d.writers[c].shift==='day'?0:1;return sa-sc});ks.forEach(function(k){var w=d.writers[k];h+='<a class="card staffcard" href="#/writer/'+k+'"><img src="'+esc(w.img)+'" alt="'+esc(w.name)+'"><h3>'+esc(w.name)+'</h3><p class="staffbeat">'+esc(w.title)+'</p><p>'+esc(w.bio)+'</p></a>'})});
    staff.innerHTML=h;
  }).catch(function(){});
})();
