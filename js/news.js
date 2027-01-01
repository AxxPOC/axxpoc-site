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
  function rdt(r,suf){return (''+r).replace(/\s*min(\s*read)?\s*$/i,'')+suf}
  function byline(a){var k=writerKey(a.writer);var im='<img src="'+esc(writerImg(a.writer))+'" alt="">';var nm=k?'<a href="#/writer/'+k+'">'+esc(a.writer)+'</a>':'<span>'+esc(a.writer)+'</span>';return '<div class="byline">'+im+nm+'<em>'+esc(a.date)+' &middot; '+rdt(a.read,' min read')+' min read</em></div>'}
  function writerImg(n){var w=D.writers||{};for(var k in w){if(w[k].name===n)return w[k].img}return '/assets/logo.jpg'}
  function writerKey(n){var w=D.writers||{};for(var k in w){if(w[k].name===n)return k}return ''}
  function todayB(p){var d=new Date(p||'');return (!isNaN(d.getTime())&&(Date.now()-d.getTime())<864e5)?' <span class="newstoday">TODAY</span>':''}
function rib(p){var d=new Date(p||'');return (!isNaN(d.getTime())&&(Date.now()-d.getTime())<864e5)?'<span class="newstoday ribbon">Today</span>':''}
function card(a){
    var el=document.createElement('article');el.className='card newscard';
    el.innerHTML='<a href="#/'+a.slug+'" class="newscard-img"><img src="'+esc(a.image)+'" alt="'+esc(a.title)+'" loading="lazy">'+rib(a.pub)+'</a>'+
      '<div class="newsmeta"><span class="newscat c-'+esc(a.category)+'">'+esc(CATN[a.category]||a.category)+'</span><span>'+esc(a.date)+'</span><span>'+rdt(a.read,' min')+' min</span>'+'</div>'+
      '<h3><a href="#/'+a.slug+'">'+esc(a.title)+'</a></h3><p>'+esc(a.dek)+'</p>'+byline(a);
    return el;
  }
  function feed(){
    var f=document.getElementById('news-feed'),em=document.getElementById('news-empty'),art=document.getElementById('news-article');
    art.style.display='none';f.style.display='';f.innerHTML='';
    var list=D.articles.map(function(a,i){return{a:a,i:i}}).sort(function(x,y){var c=String(y.a.pub||'').localeCompare(String(x.a.pub||''));return c!==0?c:(y.i-x.i)}).map(function(e){return e.a}).filter(function(a){
      if(Q.cat!=='all'&&a.category!==Q.cat)return false;
      if(Q.st!=='all'&&(a.station||[]).indexOf(Q.st)<0)return false;
      if(Q.q){var hay=(a.title+' '+a.dek+' '+a.writer+' '+((a.counties||[]).join(' '))+' '+((a.tags||[]).join(' '))+' '+(Array.isArray(a.body)?a.body.join(' '):String(a.body||''))).toLowerCase();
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
    var bl=Array.isArray(a.body)?a.body:[String(a.body||'')];var body=bl.map(function(p){return '<p>'+esc(p)+'</p>'}).join('');
    var au=location.origin+location.pathname+'#/'+a.slug;
    var share='<div class="newsshare"><strong>Share</strong><button type="button" class="sbtn s-share" data-t="'+esc(a.title)+'" data-u="'+esc(au)+'">Share</button><button type="button" class="sbtn s-copy" data-u="'+esc(au)+'">Copy link</button><a class="sbtn" target="_blank" rel="noopener" href="https://twitter.com/intent/tweet?text='+encodeURIComponent(a.title)+'&url='+encodeURIComponent(au)+'">X</a><a class="sbtn" target="_blank" rel="noopener" href="https://www.facebook.com/sharer/sharer.php?u='+encodeURIComponent(au)+'">Facebook</a></div>';
    var ups='';if(a.updates&&a.updates.length){ups='<div class="newsupdates"><h2>Updates</h2>'+a.updates.map(function(u){return '<div class="newsupd"><strong>'+esc(u.ts||'')+'</strong><p>'+esc(u.text||'')+'</p></div>'}).join('')+'</div>'}
    function fmtT(v){var t=new Date(v);return isNaN(t)?esc(v||''):t.toLocaleString('en-US',{month:'short',day:'numeric',year:'numeric',hour:'numeric',minute:'2-digit'})}
    var updTs=a.upd||a.pub||a.pub||'';
    var foot='<div class="artmeta">Published '+fmtT(a.pub||'')+(updTs?' &middot; Last updated '+fmtT(updTs):'')+'</div>';
    var rel=D.articles.filter(function(x){return x.slug!==a.slug&&(x.category===a.category||(x.station||[]).some(function(s){return (a.station||[]).indexOf(s)>=0}))}).slice(-3).reverse();
    art.innerHTML='<a href="#" class="newsback">&larr; All stories</a>'+
      '<div class="newsmeta"><span class="newscat c-'+esc(a.category)+'">'+esc(CATN[a.category]||a.category)+'</span><span>'+esc(a.date)+'</span><span>'+rdt(a.read,' min read')+' min read</span>'+'</div>'+
      '<h1>'+esc(a.title)+'</h1><p class="newsdek">'+esc(a.dek)+'</p>'+byline(a)+
      '<div class="newshero-wrap"><img class="newshero" src="'+esc(a.image)+'" alt="'+esc(a.title)+'">'+'</div>'+
      '<div class="newsbody">'+body+'</div>'+share+ups+foot+
      '<div class="newsrelated"><h2>More from AxxPOC News</h2><div class="grid g3">'+rel.map(function(r){return '<a class="card relcard" href="#/'+r.slug+'"><img src="'+esc(r.image)+'" alt="" loading="lazy"><strong>'+esc(r.title)+'</strong><span>'+esc(r.date)+'</span></a>'}).join('')+'</div></div>';
    if(window.__axxEngage)window.__axxEngage(a,art);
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
  function loadJSON(ok,bad,attempt){attempt=attempt||0;fetch('news.json?v='+Date.now()).then(function(r){return r.json()}).then(ok).catch(function(){if(attempt<3){setTimeout(function(){loadJSON(ok,bad,attempt+1)},1500*(attempt+1))}else if(bad){bad()}})}
  loadJSON(function(d){
    D=d;var _nl=document.getElementById('news-lead');if(_nl)_nl.textContent='Original reporting from our own newsroom: '+d.articles.length+' stories and counting. Search by topic, filter to your station, and read the full story right here.';
    render();
  },function(){var _ne=document.getElementById('news-empty');if(_ne){_ne.textContent='News is loading. Refresh in a moment.';_ne.hidden=false}});
  var staff=document.getElementById('news-staff');
  loadJSON(function(d){
    var h='';var ORDER=['weather','traffic','public-safety','crime','events','community'];var byBeat={};for(var k in d.writers){var w=d.writers[k];(byBeat[w.beat]=byBeat[w.beat]||[]).push(k)}
    ORDER.forEach(function(b){var ks=(byBeat[b]||[]);ks.sort(function(a,c){var sa=d.writers[a].shift==='day'?0:1,sc=d.writers[c].shift==='day'?0:1;return sa-sc});ks.forEach(function(k){var w=d.writers[k];h+='<a class="card staffcard" href="#/writer/'+k+'"><img src="'+esc(w.img)+'" alt="'+esc(w.name)+'"><h3>'+esc(w.name)+'</h3><p class="staffbeat">'+esc(w.title)+'</p><p>'+esc(w.bio)+'</p></a>'})});
    staff.innerHTML=h;
  });
})();

/* AxxPOC Newsroom engagement: views, reactions, comments */
(function(){
  var API='https://axx-express-pay.jacobuslucasbrandt.workers.dev';
  var CSS=document.createElement('style');
  CSS.textContent='.engwrap{margin:18px 0 6px;display:flex;gap:10px;flex-wrap:wrap;align-items:center}'
    +'.engbtn{display:inline-flex;align-items:center;gap:7px;padding:8px 16px;border:1px solid rgba(255,255,255,.18);border-radius:999px;background:transparent;color:#fff;font:inherit;font-size:14px;font-weight:700;cursor:pointer}'
    +'.engbtn:hover{border-color:#fff}'
    +'.engbtn.on{border-color:#8bc34a;color:#8bc34a}'
    +'.engbtn.on.dn{border-color:#e05a5a;color:#e05a5a}'
    +'.engviews{display:inline-flex;align-items:center;gap:7px;color:#9aa3ab;font-size:13.5px;font-weight:600;padding:8px 4px}'
    +'.engsec{margin:26px 0 0;border-top:1px solid rgba(255,255,255,.1);padding-top:18px}'
    +'.engsec h2{font-size:19px;margin:0 0 12px}'
    +'.cmlist{display:flex;flex-direction:column;gap:12px;margin:0 0 16px}'
    +'.cmit{background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.1);border-radius:12px;padding:12px 14px}'
    +'.cmit .cmn{font-weight:700;font-size:13.5px;color:#fff}'
    +'.cmit .cmt{color:#9aa3ab;font-size:12px;margin-left:8px}'
    +'.cmit p{margin:6px 0 0;color:#d6dde3;font-size:14.5px;white-space:pre-wrap;word-break:break-word}'
    +'.cmempty{color:#9aa3ab;font-size:14px;margin:0 0 16px}'
    +'.cmform{display:flex;flex-direction:column;gap:10px;max-width:640px}'
    +'.cmform input,.cmform textarea{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.14);border-radius:10px;color:#fff;font:inherit;font-size:14.5px;padding:10px 12px}'
    +'.cmform textarea{min-height:88px;resize:vertical}'
    +'.cmform input:focus,.cmform textarea:focus{outline:none;border-color:#8bc34a}'
    +'.cmrow{display:flex;gap:10px;align-items:center;flex-wrap:wrap}'
    +'.cmpost{background:#8bc34a;color:#0c1204;font-weight:700;border:0;border-radius:999px;padding:10px 20px;font-size:14.5px;cursor:pointer}'
    +'.cmpost[disabled]{opacity:.55;cursor:wait}'
    +'.cmnote{color:#9aa3ab;font-size:12.5px}';
  document.head.appendChild(CSS);
  function esc(s){return String(s).replace(/[\u0026\u003c\u003e"']/g,function(c){return{'\u0026':'\u0026amp;','\u003c':'\u0026lt;','\u003e':'\u0026gt;','"':'\u0026quot;',"'":'\u0026#39;'}[c]})}
  function fmtT(v){var t=new Date(v);return isNaN(t)?'':t.toLocaleString('en-US',{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})}
  function nfmt(n){return (n||0).toLocaleString('en-US')}
  function toast(t){var d=document.getElementById('news-toast');if(!d){d=document.createElement('div');d.id='news-toast';document.body.appendChild(d)}d.textContent=t;d.className='on';setTimeout(function(){d.className=''},2200)}
  var cur='';
  function mount(a,art){
    if(cur===a.slug&&art.querySelector('.engwrap'))return;
    cur=a.slug;
    var old=art.querySelector('.engwrap,.engsec');
    while(old){old.parentNode.removeChild(old);old=art.querySelector('.engwrap,.engsec')}
    var share=art.querySelector('.newsshare');
    var bar=document.createElement('div');bar.className='engwrap';
    bar.innerHTML='<button type="button" class="engbtn up" aria-label="Like">\ud83d\udc4d <span class="c l">\u2014</span></button>'+
      '<button type="button" class="engbtn dn" aria-label="Dislike">\ud83d\udc4e <span class="c d">\u2014</span></button>'+
      '<span class="engviews">\ud83d\udc41 <span class="c v">\u2014</span> views</span>';
    var sec=document.createElement('div');sec.className='engsec';
    sec.innerHTML='<h2>Comments <span class="c nc"></span></h2>'+
      '<div class="cmlist"><div class="cmempty">Loading comments\u2026</div></div>'+
      '<form class="cmform" novalidate>'+
      '<input name="cmn" maxlength="40" placeholder="Name (optional)" autocomplete="off">'+
      '<textarea name="cmt" maxlength="500" placeholder="Add a comment\u2026" required></textarea>'+
      '<div class="cmrow"><button type="submit" class="cmpost">Post comment</button><span class="cmnote">Be kind. No links. Comments are public.</span></div>'+
      '</form>';
    if(share&&share.parentNode){share.parentNode.insertBefore(bar,share.nextSibling)}else{art.appendChild(bar)}
    var rel=art.querySelector('.newsrelated');
    if(rel&&rel.parentNode){rel.parentNode.insertBefore(sec,rel)}else{art.appendChild(sec)}
    wire(a,bar,sec);
  }
  function paint(bar,st,mine){
    var l=bar.querySelector('.c.l'),d=bar.querySelector('.c.d'),v=bar.querySelector('.c.v');
    if(l)l.textContent=nfmt(st.l);if(d)d.textContent=nfmt(st.d);if(v)v.textContent=nfmt(st.v);
    var up=bar.querySelector('.engbtn.up'),dn=bar.querySelector('.engbtn.dn');
    if(up)up.className='engbtn up'+(mine==='like'?' on':'');
    if(dn)dn.className='engbtn dn'+(mine==='dislike'?' on dn':'');
  }
  function drawC(sec,cs){
    var list=sec.querySelector('.cmlist'),nc=sec.querySelector('.c.nc');
    if(nc)nc.textContent='('+cs.length+')';
    if(!cs.length){list.innerHTML='<div class="cmempty">No comments yet. Be the first.</div>';return}
    list.innerHTML=cs.map(function(c){return '<div class="cmit"><span class="cmn">'+esc(c.n)+'</span><span class="cmt">'+esc(fmtT(c.ts))+'</span><p>'+esc(c.t)+'</p></div>'}).join('');
  }
  function wire(a,bar,sec){
    var kkey='axxvote:'+a.slug;
    var mine='';try{mine=localStorage.getItem(kkey)||''}catch(e){}
    fetch(API+'/api/engage/stats?slugs='+encodeURIComponent(a.slug)).then(function(r){return r.json()}).then(function(d){
      if(d&&d.stats&&d.stats[a.slug])paint(bar,d.stats[a.slug],mine);
    }).catch(function(){});
    try{if(!sessionStorage.getItem('axxview:'+a.slug)){sessionStorage.setItem('axxview:'+a.slug,'1');
      fetch(API+'/api/engage/view',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({slug:a.slug})}).then(function(r){return r.json()}).then(function(d){if(d&&d.stats)paint(bar,d.stats,mine)}).catch(function(){});
    }}catch(e){}
    bar.addEventListener('click',function(e){
      var b=e.target.closest('.engbtn');if(!b)return;
      var which=(b.className.indexOf(' up')>=0)?'like':'dislike';
      var prev='';try{prev=localStorage.getItem(kkey)||''}catch(e){}
      var r=which,next=which;
      if(prev===which){r='';next=''}
      fetch(API+'/api/engage/react',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({slug:a.slug,r:r,prev:prev})}).then(function(x){return x.json()}).then(function(d){
        if(d&&d.stats){paint(bar,d.stats,next);try{next?localStorage.setItem(kkey,next):localStorage.removeItem(kkey)}catch(e){}}
      }).catch(function(){toast('Could not save that reaction')});
    });
    function loadC(){
      fetch(API+'/api/engage/comments?slug='+encodeURIComponent(a.slug)).then(function(r){return r.json()}).then(function(d){drawC(sec,(d&&d.cs)||[])}).catch(function(){var li=sec.querySelector('.cmlist');if(li)li.innerHTML='<div class="cmempty">Comments are loading slowly. Refresh in a moment.</div>'});
    }
    loadC();
    sec.querySelector('form').addEventListener('submit',function(e){
      e.preventDefault();
      var f=e.target,tn=f.elements.cmt.value.trim(),nm=f.elements.cmn.value.trim();
      if(tn.length<2){toast('Write a little more first');return}
      var btn=f.querySelector('.cmpost');btn.disabled=true;
      fetch(API+'/api/engage/comment',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({slug:a.slug,name:nm,text:tn})}).then(function(r){return r.json()}).then(function(d){
        btn.disabled=false;
        if(d&&d.ok){f.elements.cmt.value='';drawC(sec,d.cs||[]);toast('Comment posted')}
        else{toast((d&&d.error)||'Could not post that comment')}
      }).catch(function(){btn.disabled=false;toast('Could not post that comment')});
    });
  }
  window.__axxEngage=function(a,art){try{mount(a,art)}catch(e){}};
})();
