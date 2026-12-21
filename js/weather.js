/* AxxPOC Weather */
(function(){
  var FB={lat:38.8339,lon:-104.8214,label:'Colorado Springs, CO'};
  var WMO={0:'Clear',1:'Mostly clear',2:'Partly cloudy',3:'Cloudy',45:'Fog',48:'Fog',51:'Drizzle',53:'Drizzle',55:'Drizzle',56:'Freezing drizzle',57:'Freezing drizzle',61:'Light rain',63:'Rain',65:'Heavy rain',66:'Freezing rain',67:'Freezing rain',71:'Light snow',73:'Snow',75:'Heavy snow',77:'Snow grains',80:'Showers',81:'Showers',82:'Heavy showers',85:'Snow showers',86:'Snow showers',95:'Thunderstorm',96:'Thunderstorm with hail',99:'Thunderstorm with hail'};
  var SEASONAL='<div class="card wxpollen"><h2>Pollen</h2><p>Pollen counts across the Pikes Peak region are typically minimal in winter. Our daily pollen tracker returns with allergy season in spring.</p><p class="wxtracked">Currently tracked by our desk: maple, elm, cottonwood, alder, birch, ash, pine, oak, juniper, grasses and ragweed.</p></div>';
  function el(id){return document.getElementById(id)}
  function cond(c){return WMO[c]||'Update pending'}
  function dn(iso){var d=new Date(iso+'T12:00:00');return d.toLocaleDateString('en-US',{weekday:'short'})}
  function fm(iso){var d=new Date(iso+'T12:00:00');return d.toLocaleDateString('en-US',{month:'short',day:'numeric'})}
  function status(t){var s=el('wx-status');if(s)s.textContent=t||''}
  function pollen(lat,lon){
    var box=el('wx-pollen');
    fetch('https://air-quality-api.open-meteo.com/v1/air-quality?latitude='+lat+'&longitude='+lon+'&hourly=alder_pollen,birch_pollen,grass_pollen,ragweed_pollen,mugwort_pollen,olive_pollen').then(function(r){return r.json()}).then(function(a){
      var h=(a&&a.hourly)||{};var ks=['alder_pollen','birch_pollen','grass_pollen','ragweed_pollen','mugwort_pollen','olive_pollen'];var tot=0,any=false;
      for(var i=0;i<24&&!any;i++){for(var j=0;j<ks.length;j++){var v=h[ks[j]]&&h[ks[j]][i];if(v!=null&&v>0){any=true;tot+=v}}}
      if(any){box.innerHTML='<div class="card wxpollen"><h2>Pollen</h2><p>Combined pollen level near you right now: <strong>'+(tot>20?'High':tot>5?'Moderate':'Low')+'</strong> ('+tot.toFixed(1)+' grains/m3). Reported by the AxxPOC weather desk.</p></div>'}
      else{box.innerHTML=SEASONAL}
    }).catch(function(){box.innerHTML=SEASONAL});
  }
  function load(lat,lon,label){
    status('Loading the forecast for '+(label||'your location')+'…');
    var u='https://api.open-meteo.com/v1/forecast?latitude='+lat+'&longitude='+lon+'&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,snowfall_sum,wind_speed_10m_max,wind_gusts_10m_max,weathercode&current=temperature_2m,weather_code,wind_speed_10m,apparent_temperature&temperature_unit=fahrenheit&wind_speed_unit=mph&precipitation_unit=inch&timezone=auto&forecast_days=10';
    fetch(u).then(function(r){return r.json()}).then(function(d){
      el('wx-label').textContent=label||('Your location ('+lat.toFixed(2)+', '+lon.toFixed(2)+')');
      status('');
      var c=d.current;
      el('wx-now').innerHTML='<div class="wx-temp">'+Math.round(c.temperature_2m)+'&deg;F</div><div class="wx-cond">'+cond(c.weather_code)+'</div><div class="wx-sub">Feels like '+Math.round(c.apparent_temperature)+'&deg;F &middot; Wind '+Math.round(c.wind_speed_10m)+' mph</div>';
      var g=el('wx-days');g.innerHTML='';var t=d.daily;
      for(var i=0;i<t.time.length;i++){
        var card=document.createElement('div');card.className='card wxday';
        card.innerHTML='<div class="wxd-day">'+(i===0?'Today':dn(t.time[i]))+'</div><div class="wxd-date">'+fm(t.time[i])+'</div><div class="wxd-cond">'+cond(t.weathercode[i])+'</div><div class="wxd-hl"><span class="hi">'+Math.round(t.temperature_2m_max[i])+'&deg;</span> <span class="sep">/</span> <span class="lo">'+Math.round(t.temperature_2m_min[i])+'&deg;</span></div><dl class="wxd-rows"><div><dt>Wind</dt><dd>'+Math.round(t.wind_speed_10m_max[i])+' mph'+(t.wind_gusts_10m_max[i]?' (gusts '+Math.round(t.wind_gusts_10m_max[i])+')':'')+'</dd></div><div><dt>Precip</dt><dd>'+(t.precipitation_sum[i]||0)+' in</dd></div><div><dt>Snow</dt><dd>'+(t.snowfall_sum[i]||0)+' in</dd></div></dl>';
        g.appendChild(card);
      }
      pollen(lat,lon);
    }).catch(function(){status('The forecast did not load. Refresh to try again.')});
  }
  function mets(){
    fetch('news.json?v='+Date.now()).then(function(r){return r.json()}).then(function(d){
      var names=[];for(var k in d.writers){var w=d.writers[k];if(w.beat==='weather'){names.push(w.name+' ('+(w.shift==='day'?'day shift':'night shift')+')')}}
      if(names.length)el('wx-mets').textContent=names.join(' and ');
    }).catch(function(){});
  }
  function locate(){
    if(!navigator.geolocation){load(FB.lat,FB.lon,FB.label);return}
    status('Finding your location…');
    navigator.geolocation.getCurrentPosition(function(p){load(p.coords.latitude,p.coords.longitude,'your location')},function(){load(FB.lat,FB.lon,FB.label)},{timeout:6000,maximumAge:600000});
  }
  var q=new URLSearchParams(location.search);
  if(q.get('lat')&&q.get('lon')){load(parseFloat(q.get('lat')),parseFloat(q.get('lon')),q.get('label')||'your location')}
  else{locate()}
  mets();
  var btn=el('wx-locate');if(btn)btn.addEventListener('click',locate);
})();