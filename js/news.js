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
  function byline(a){return '<div class="byline"><img src="'+esc(writerImg(a.writer))+'" alt=""><span>'+esc(a.writer)+'</span><em>'+esc(a.date)+' &middot; '+a.read+' min read</em></div>'}
  function writerImg(n){var w=D.writers||{};for(var k in w){if(w[k].name===n)return w[k].img}return '/assets/logo.jpg'}
  function card(a){
    var el=document.createElement('article');el.className='card newscard';
    el.innerHTML='<a href="#/'+a.slug+'" class="newscard-img"><img src="'+esc(a.image)+'" alt="'+esc(a.title)+'" loading="lazy"></a>'+
      '<div class="newsmeta"><span class="newscat c-'+esc(a.category)+'">'+esc(CATN[a.category]||a.category)+'</span><span>'+esc(a.date)+'</span><span>'+a.read+' min</span></div>'+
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
  function article(a){
    var f=document.getElementById('news-feed'),art=document.getElementById('news-article');
    f.style.display='none';art.style.display='';art.innerHTML='';
    var body=a.body.map(function(p){return '<p>'+esc(p)+'</p>'}).join('');
    var rel=D.articles.filter(function(x){return x.slug!==a.slug&&(x.category===a.category||x.station.some(function(s){return a.station.indexOf(s)>=0}))}).slice(-3).reverse();
    art.innerHTML='<a href="#" class="newsback">&larr; All stories</a>'+
      '<div class="newsmeta"><span class="newscat c-'+esc(a.category)+'">'+esc(CATN[a.category]||a.category)+'</span><span>'+esc(a.date)+'</span><span>'+a.read+' min read</span></div>'+
      '<h1>'+esc(a.title)+'</h1><p class="newsdek">'+esc(a.dek)+'</p>'+byline(a)+
      '<img class="newshero" src="'+esc(a.image)+'" alt="'+esc(a.title)+'">'+
      '<div class="newsbody">'+body+'</div>'+
      '<div class="newsrelated"><h2>More from AxxPOC News</h2><div class="grid g3">'+rel.map(function(r){return '<a class="card relcard" href="#/'+r.slug+'"><img src="'+esc(r.image)+'" alt="" loading="lazy"><strong>'+esc(r.title)+'</strong><span>'+esc(r.date)+'</span></a>'}).join('')+'</div></div>';
    window.scrollTo(0,0);
  }
  function route(){
    var m=location.hash.match(/^#\/(.+)$/);
    if(m&&D){var a=D.articles.filter(function(x){return x.slug===m[1]})[0];if(a){article(a);return}}
    feed();
  }
  function render(){chipRow(document.getElementById('news-cats'),CATS,Q.cat);chipRow(document.getElementById('news-stations'),[['all','All stations'],['vanguard','Vanguard (Springs)'],['frontier','Frontier (Pueblo)']],Q.st);route()}
  var q=document.getElementById('news-q');
  q.addEventListener('input',function(){Q.q=q.value;feed()});
  window.addEventListener('hashchange',route);
  fetch('news.json?v='+Date.now()).then(function(r){return r.json()}).then(function(d){
    D=d;document.getElementById('news-lead').textContent='Original reporting from our own newsroom: '+d.articles.length+' stories and counting. Search by topic, filter to your station, and read the full story right here.';
    render();
  }).catch(function(){document.getElementById('news-empty').textContent='News is loading. Refresh in a moment.';document.getElementById('news-empty').hidden=false});
  var staff=document.getElementById('news-staff');
  fetch('news.json?v='+Date.now()).then(function(r){return r.json()}).then(function(d){
    var h='';for(var k in d.writers){var w=d.writers[k];h+='<div class="card staffcard"><img src="'+esc(w.img)+'" alt="'+esc(w.name)+'"><h3>'+esc(w.name)+'</h3><p class="staffbeat">'+esc(w.title)+'</p><p>'+esc(w.bio)+'</p></div>'}
    staff.innerHTML=h;
  }).catch(function(){});
})();
