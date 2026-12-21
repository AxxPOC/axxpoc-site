(function(){
  var KEY='bc0a3f87-df25-4a97-9532-0fd807411ddf';
  document.querySelectorAll('form.axxform').forEach(function(f){
    f.addEventListener('submit',function(e){
      e.preventDefault();
      var b=f.querySelector('button[type=submit]');var t=b?b.textContent:'';
      if(b){b.disabled=true;b.textContent='Sending…';}
      var d={access_key:KEY,subject:f.dataset.subject||'AxxPOC website request',from_name:'AxxPOC Website'};
      new FormData(f).forEach(function(v,k){d[k]=v;});
      fetch('https://api.web3forms.com/submit',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(d)}).then(function(r){return r.json();}).then(function(j){
        if(j.success){f.reset();var o=f.querySelector('.ok');if(o){o.style.display='block';o.textContent=f.dataset.done||'Got it. Dispatch will follow up shortly.';}}
        else{alert('Could not send. Please call (719) 425-5297.');}
      }).catch(function(){alert('Could not send. Please call (719) 425-5297.');}).finally(function(){if(b){b.disabled=false;b.textContent=t;}});
    });
  });
})();
