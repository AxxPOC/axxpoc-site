/* AxxPOC services + stations data and the "Get service" station finder. */
(function(){
  var API='https://axx-express-pay.jacobuslucasbrandt.workers.dev';
  var STATIONS=[
    {slug:'vanguard',id:'station-0001',num:'Station 0001',name:'Vanguard Station',area:'Greater Colorado Springs — El Paso, Teller, Elbert and Douglas counties',lat:38.8339,lng:-104.8214,note:'45-minute response guarantee for roadside assistance in our service area.',services:['roadside','community-response','security','key-holding','locksmith']},
    {slug:'frontier',id:'station-0002',num:'Station 0002',name:'Frontier Station',area:'Greater Pueblo — Pueblo, Otero, Fremont, Las Animas, Huerfano, Crowley and Bent counties',lat:38.2544,lng:-104.6091,note:'Currently roadside assistance only; no 45-minute guarantee at this station yet.',services:['roadside']}
  ];
  var SERVICES=[
    {slug:'roadside',name:'Roadside Assistance & Towing',blurb:'Jump starts, tire changes, fuel delivery, lockouts and emergency towing, any hour.',stations:['vanguard','frontier']},
    {slug:'community-response',name:'Community Response',blurb:'Civilian Community Response Officers for disabled-vehicle support, traffic control and welfare checks.',stations:['vanguard']},
    {slug:'security',name:'Security & Investigations',blurb:'Private security coordination by our Community Response Unit and private investigations by our Private Investigations Unit.',stations:['vanguard']},
    {slug:'key-holding',name:'Key Holding',blurb:'Keep a spare key or access code securely on file for alarm response, property checks, contractor access and lockouts.',stations:['vanguard']},
    {slug:'locksmith',name:'Locksmith',blurb:'Lockouts, rekeys, lock changes and repair for homes, businesses and vehicles, coordinated any hour.',stations:['vanguard']}
  ];
  function svc(slug){for(var i=0;i<SERVICES.length;i++)if(SERVICES[i].slug===slug)return SERVICES[i];return null;}
  function stn(slug){for(var i=0;i<STATIONS.length;i++)if(STATIONS[i].slug===slug)return STATIONS[i];return null;}
  function distMiles(a,b,c,d){var R=3958.8,t=Math.PI/180,dLat=(c-a)*t,dLng=(d-b)*t,h=Math.sin(dLat/2)*Math.sin(dLat/2)+Math.cos(a*t)*Math.cos(c*t)*Math.sin(dLng/2)*Math.sin(dLng/2);return 2*R*Math.asin(Math.sqrt(h));}
  function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
  function stationCard(s,dist){
    var d=dist!=null?'<div class="lbl">about '+dist+' miles from you (approximate)</div>':'<div class="lbl"></div>';
    return '<div class="card" data-stn="'+s.slug+'"><h3>'+esc(s.name)+' &middot; '+esc(s.num)+'</h3>'+d+'<p>'+esc(s.area)+'</p><p style="color:var(--muted);font-size:13.5px">'+esc(s.note)+'</p><div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:10px"><a class="btn ghost" href="tel:+17194255297">Contact dispatch</a><a class="btn" href="/schedule.html?service='+encodeURIComponent(currentService())+'&amp;station='+s.slug+'">Schedule service</a></div></div>';
  }
  function currentService(){var m=document.currentScript||document.querySelector('script[src="/js/services.js"]');return (m&&m.getAttribute('data-service'))||'';}
  function renderList(box,slugs){
    var list=STATIONS.filter(function(s){return slugs.indexOf(s.slug)>=0;});
    var html='';
    for(var i=0;i<list.length;i++)html+=stationCard(list[i],null);
    box.innerHTML=html;
    if(!navigator.geolocation)return;
    navigator.geolocation.getCurrentPosition(function(p){
      var la=p.coords.latitude,lo=p.coords.longitude;
      var sorted=list.slice().sort(function(a,b){return distMiles(la,lo,a.lat,a.lng)-distMiles(la,lo,b.lat,b.lng);});
      var h='';
      for(var j=0;j<sorted.length;j++)h+=stationCard(sorted[j],Math.round(distMiles(la,lo,sorted[j].lat,sorted[j].lng)));
      box.innerHTML=h;
      var note=document.getElementById('stnNote');if(note)note.textContent='';
    },function(){var note=document.getElementById('stnNote');if(note)note.textContent='Location was not shared, so stations are listed in default order. Allow location access to sort by distance.';},{timeout:8000,maximumAge:600000});
  }
  function initFinder(){
    var box=document.getElementById('stnlist');if(!box)return;
    var slug=currentService();var sv=svc(slug);
    renderList(box,sv?sv.stations:STATIONS.map(function(s){return s.slug;}));
  }
  function initSchedule(){
    var f=document.getElementById('svcForm');if(!f)return;
    var q=new URLSearchParams(location.search);
    var sel=document.getElementById('f_service'),stnSel=document.getElementById('f_station');
    var pre=q.get('service')||'';if(pre&&!svc(pre))pre='';
    var preStn=q.get('station')||'';
    function fillStations(){
      var sv=svc(sel.value);
      var allowed=STATIONS.filter(function(s){return !sv||sv.stations.indexOf(s.slug)>=0;});
      var keep=stnSel.value;
      stnSel.innerHTML='<option value="">No preference</option>'+allowed.map(function(s){return '<option value="'+s.slug+'">'+esc(s.name)+' ('+esc(s.num)+')</option>';}).join('');
      if(preStn&&allowed.some(function(s){return s.slug===preStn;})){stnSel.value=preStn;}
      else if(keep&&allowed.some(function(s){return s.slug===keep;})){stnSel.value=keep;}
      else if(allowed.length===1){stnSel.value=allowed[0].slug;}
      preStn='';
    }
    if(pre)sel.value=pre;
    fillStations();
    sel.onchange=fillStations;
    var asap=document.getElementById('f_asap'),when=document.getElementById('whenRow');
    function syncWhen(){when.style.display=asap.checked?'none':'';}
    asap.onchange=syncWhen;syncWhen();asap.checked=true;
    f.onsubmit=function(ev){
      ev.preventDefault();
      var err=document.getElementById('f_err');err.textContent='';err.hidden=true;
      var btn=document.getElementById('f_go');btn.disabled=true;btn.textContent='Submitting...';
      var addr=[document.getElementById('f_addr').value.trim(),document.getElementById('f_city').value.trim(),document.getElementById('f_zip').value.trim()].filter(Boolean).join(', ');
      var body={
        service:sel.value,station:(function(){var s=stn(stnSel.value);return s?s.slug:'';})(),
        asap:asap.checked,date:document.getElementById('f_date').value||'',window:document.getElementById('f_window').value||'',
        first:document.getElementById('f_first').value.trim(),last:document.getElementById('f_last').value.trim(),
        phone:document.getElementById('f_phone').value.trim(),email:document.getElementById('f_email').value.trim(),
        addr:addr,vehYear:document.getElementById('f_vyear').value.trim(),vehMake:document.getElementById('f_vmake').value.trim(),
        vehModel:document.getElementById('f_vmodel').value.trim(),vehColor:document.getElementById('f_vcolor').value.trim(),
        vehPlate:document.getElementById('f_vplate').value.trim(),details:document.getElementById('f_details').value.trim(),
        company:document.getElementById('f_company').value
      };
      fetch(API+'/api/cad/servicerequest',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}).then(function(r){return r.json().then(function(j){return {s:r.status,j:j};});}).then(function(o){
        if(o.s===200&&o.j&&o.j.ok){
          document.getElementById('formWrap').hidden=true;
          var d=document.getElementById('doneWrap');d.hidden=false;
          document.getElementById('doneCfs').textContent=o.j.cfs;
          d.scrollIntoView({behavior:'smooth',block:'start'});
        }else{
          btn.disabled=false;btn.textContent='Submit request';
          err.textContent=(o.j&&o.j.error)||'Something went wrong. Please call dispatch at (719) 425-5297.';err.hidden=false;
        }
      }).catch(function(){
        btn.disabled=false;btn.textContent='Submit request';
        err.textContent='We could not reach dispatch. Please call dispatch at (719) 425-5297.';err.hidden=false;
      });
    };
  }
  if(document.readyState==='loading'){document.addEventListener('DOMContentLoaded',function(){initFinder();initSchedule();});}else{initFinder();initSchedule();}
  window.AXXSVC={SERVICES:SERVICES,STATIONS:STATIONS,svc:svc,stn:stn};
})();
