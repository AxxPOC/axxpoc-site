(function(){
  var API='https://axx-express-pay.jacobuslucasbrandt.workers.dev/shop-checkout';
  var CATS=[['all','All'],['tactical','5A Tactical'],['fidget','Fidgets & Sensory'],['holiday','Holiday'],['toys','Toys & Games'],['home','Home & Auto'],['apparel','Apparel'],['other','Everything Else']];
  var RULES=[['tactical',/\b5a\b|5a /i],['fidget',/needoh|squish|fidget|nice cube|nice ice|teenie/i],['holiday',/christmas|holiday|santa|ornament|wreath|stocking|wrapping|tissue|gift wrap/i],['home',/vacuum|wiper|cleaner|towel|blanket|bottle|mug|mat|organiz|storage|light|lamp|candle/i],['toys',/toy|lego|puzzle|game|plush|dinosaur|car\b|truck|figure|doll|build/i],['apparel',/shirt|hoodie|pant|skirt|dress|jacket|onesie|sock|hat\b|cap\b|costume/i]];
  function catOf(n){for(var i=0;i<RULES.length;i++){if(RULES[i][1].test(n))return RULES[i][0];}return 'other';}
  var items=[],cat='all',q='';
  function money(c){return '$'+(c/100).toFixed(2);}
  function card(x){
    var d=document.createElement('div');d.className='pcard';
    d.innerHTML='<img loading="lazy" alt="'+x.name.replace(/"/g,'&quot;')+'" src="'+x.img+'"><div class="body"><h3>'+x.name+'</h3><div class="price">'+money(x.price)+'</div><div class="buy"><select aria-label="Quantity">'+[1,2,3,4,5,6,8,10].map(function(n){return '<option'+(n===1?' selected':'')+'>'+n+'</option>';}).join('')+'</select><button class="btn small" data-id="'+x.slug+'">Buy</button></div></div>';
    d.querySelector('h3').addEventListener('click',function(){openP(x);});
    d.querySelector('img').addEventListener('click',function(){openP(x);});
    d.querySelector('button').addEventListener('click',function(){buy(x,parseInt(d.querySelector('select').value,10));});
    return d;
  }
  function openP(x){
    var m=document.getElementById('pm');
    m.querySelector('img').src=x.img;m.querySelector('img').alt=x.name;
    m.querySelector('h3').textContent=x.name;
    m.querySelector('.price').textContent=money(x.price);
    m.querySelector('.desc').textContent=x.desc||'';
    m.querySelector('select').value='1';
    m.classList.add('open');
    m.querySelector('button.btn').onclick=function(){buy(x,parseInt(m.querySelector('select').value,10));};
  }
  function buy(x,qty){
    var btns=document.querySelectorAll('[data-id="'+x.slug+'"]');
    btns.forEach(function(b){b.disabled=true;b.textContent='Starting…';});
    fetch(API,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({items:[{id:x.slug,qty:qty}]})}).then(function(r){return r.json();}).then(function(j){
      if(j&&j.url){location.href=j.url;}
      else{alert(j&&j.error?j.error:'Checkout could not start. Call dispatch at (719) 425-5297.');reset();}
    }).catch(function(){alert('Checkout could not start. Try again or call dispatch.');reset();});
    function reset(){btns.forEach(function(b){b.disabled=false;b.textContent='Buy';});}
  }
  function render(){
    var l=document.getElementById('plist');l.innerHTML='';
    var list=items.filter(function(x){
      var okC=(cat==='all')||(catOf(x.name)===cat);
      var okQ=!q||x.name.toLowerCase().indexOf(q)>=0||(x.desc||'').toLowerCase().indexOf(q)>=0;
      return okC&&okQ;
    });
    document.getElementById('pcount').textContent=list.length+' item'+(list.length===1?'':'s');
    if(!list.length){l.innerHTML='<p style="color:var(--muted)">Nothing matches that search.</p>';return;}
    list.forEach(function(x){l.appendChild(card(x));});
  }
  fetch('catalog.json').then(function(r){return r.json();}).then(function(j){
    items=j.map(function(x){x.price=Math.round(Number(x.price)*100);return x;});
    var bar=document.getElementById('chips');
    CATS.forEach(function(c){
      var n=c[0]==='all'?items.length:items.filter(function(x){return catOf(x.name)===c[0];}).length;
      if(!n&&c[0]!=='all'&&c[0]!=='other')return;
      var b=document.createElement('button');b.className='chip'+(c[0]==='all'?' on':'');b.textContent=c[1]+(n?' ('+n+')':'');
      b.addEventListener('click',function(){cat=c[0];bar.querySelectorAll('.chip').forEach(function(z){z.classList.remove('on');});b.classList.add('on');render();});
      bar.appendChild(b);
    });
    render();
  });
  var s=document.getElementById('psearch');
  if(s){s.addEventListener('input',function(){q=s.value.toLowerCase().trim();render();});}
  var m=document.getElementById('pm');
  if(m){m.querySelector('.close').addEventListener('click',function(){m.classList.remove('open');});
  m.addEventListener('click',function(e){if(e.target===m)m.classList.remove('open');});}
  if(new URLSearchParams(location.search).get('paid')){
    var bn=document.getElementById('paidbanner');if(bn)bn.style.display='block';
  }
})();
