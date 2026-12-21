(function(){
  var API='https://axx-express-pay.jacobuslucasbrandt.workers.dev/invoice';
  var k=document.getElementById('ikey');
  try{var s=localStorage.getItem('apocinv');if(s)k.value=s;}catch(e){}
  document.getElementById('invform').addEventListener('submit',function(e){
    e.preventDefault();
    try{localStorage.setItem('apocinv',k.value);}catch(e2){}
    var b=document.querySelector('#invform button[type=submit]');b.disabled=true;b.textContent='Creating…';
    fetch(API,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({
      key:k.value,to:document.getElementById('ito').value,amount:document.getElementById('iamt').value,
      desc:document.getElementById('idesc').value,ref:document.getElementById('iref').value})})
    .then(function(r){return r.json();}).then(function(j){
      b.disabled=false;b.textContent='Create payment link';
      var o=document.getElementById('iok');
      if(j&&j.url){o.style.display='block';o.style.background='#152307';o.style.borderColor='#33511a';o.textContent='Link created.';
        var res=document.getElementById('iresult');res.style.display='block';
        var a=document.createElement('a');a.href=j.url;a.textContent=j.url;var il=document.getElementById('ilink');il.innerHTML='';il.appendChild(a);
        window.__url=j.url;}
      else{o.style.display='block';o.style.background='#2a1512';o.style.borderColor='#5a1f18';o.textContent=(j&&j.error)?j.error:'Could not create the link.';}
    }).catch(function(){b.disabled=false;b.textContent='Create payment link';alert('Network error.');});
  });
  document.getElementById('icopy').addEventListener('click',function(){
    var t=window.__url||'';
    if(navigator.clipboard)navigator.clipboard.writeText(t);
    this.textContent='Copied';
  });
  document.getElementById('ifill').addEventListener('click',function(){
    var u=window.__url||'';
    if(!u){alert('Create the link first.');return;}
    var a='Hi, here is the secure payment link for your AxxPOC invoice:\n\n'+u+'\n\nCard, Klarna, Affirm, Afterpay and PayPal Pay Later are accepted. This is a no-reply number; reply to dispatch at (719) 425-5297 with questions.';
    document.getElementById('imailto').href='mailto:?subject='+encodeURIComponent('Your AxxPOC invoice')+'&body='+encodeURIComponent(a);
    window.location.href=document.getElementById('imailto').href;
  });
})();
