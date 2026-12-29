(function(){
  var f=document.getElementById('recForm');if(!f)return;
  var out=document.getElementById('recOut'),btn=document.getElementById('recBtn');
  var API='https://axx-express-pay.jacobuslucasbrandt.workers.dev';
  f.addEventListener('submit',function(e){
    e.preventDefault();
    var g=function(id){var el=document.getElementById(id);return el?String(el.value||'').trim():'';};
    var data={type:g('rType'),cfs:g('rCfs'),name:g('rName'),dob:g('rDob'),addr:g('rAddr'),city:g('rCity'),state:g('rState'),zip:g('rZip'),phone:g('rPhone'),email:g('rEmail'),incdt:g('rIncdt'),iloc:g('rIloc'),others:g('rOthers'),desc:g('rDesc'),delivery:g('rDelivery'),certify:document.getElementById('rCert').checked};
    btn.disabled=true;out.style.display='inline';out.className='';out.textContent='Submitting your request...';
    fetch(API+'/api/records/submit',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}).then(function(r){return r.json().then(function(j){return {s:r.status,j:j};},function(){return {s:r.status,j:null};});}).then(function(x){
      if(x.j&&x.j.ok){out.className='ok';out.textContent='Request submitted. Your reference number is '+x.j.id+'. Dispatch will review it and follow up by your preferred delivery method.';f.reset();}
      else{out.className='err';out.textContent=(x.j&&x.j.error)||'Something went wrong. Please try again or contact dispatch at +1 (719) 425-5297.';}
      btn.disabled=false;
    }).catch(function(){out.className='err';out.textContent='Something went wrong. Please try again or contact dispatch at +1 (719) 425-5297.';btn.disabled=false;});
  });
})();
