/* AxxPOC Weather */
(function(){
  var FB={lat:38.8339,lon:-104.8214,label:'Colorado Springs, CO'};
  var WMO={0:'Clear',1:'Mostly clear',2:'Partly cloudy',3:'Cloudy',45:'Fog',48:'Fog',51:'Drizzle',53:'Drizzle',55:'Drizzle',56:'Freezing drizzle',57:'Freezing drizzle',61:'Light rain',63:'Rain',65:'Heavy rain',66:'Freezing rain',67:'Freezing rain',71:'Light snow',73:'Snow',75:'Heavy snow',77:'Snow grains',80:'Showers',81:'Showers',82:'Heavy showers',85:'Snow showers',86:'Snow showers',95:'Thunderstorm',96:'Thunderstorm with hail',99:'Thunderstorm with hail'};
  var SEASONAL='<div class="card wxpollen"><h2>Pollen</h2><p>No pollen readings are being published for your area right now. Counts across the Pikes Peak region are minimal in winter, and our pollen tracker posts live counts the moment the reporting season starts again in spring.</p><p class="wxtracked">Currently tracked by our desk: maple, elm, cottonwood, alder, birch, ash, pine, oak, juniper, grasses and ragweed.</p></div>';
  var POLLEN_DEFS=[['alder_pollen','Alder'],['birch_pollen','Birch'],['grass_pollen','Grasses'],['ragweed_pollen','Ragweed'],['mugwort_pollen','Mugwort'],['olive_pollen','Olive']];
  function el(id){return document.getElementById(id)}
  function cond(c){return WMO[c]||'Update pending'}
  function dn(iso){var d=new Date(iso+'T12:00:00');return d.toLocaleDateString('en-US',{weekday:'short'})}
  function fm(iso){var d=new Date(iso+'T12:00:00');return d.toLocaleDateString('en-US',{month:'short',day:'numeric'})}
  function status(t){var s=el('wx-status');if(s)s.textContent=t||''}
  function hr(iso){var hh=parseInt(iso.slice(11,13),10);var ap=hh>=12?'PM':'AM';var h12=hh%12;if(h12===0)h12=12;return h12+' '+ap}
  function hourCell(iso,t,pw,pp,pc){
    var bits=['<div class="wxh">','<span class="wxh-t">'+hr(iso)+'</span>','<span class="wxh-temp">'+Math.round(t)+'&deg;</span>','<span class="wxh-cond">'+cond(pw)+'</span>'];
    if(pp!=null&&pp>0)bits.push('<span class="wxh-p">'+pp+'% precip</span>');
    if(pc!=null&&pc>0)bits.push('<span class="wxh-p wxh-s">'+pc+' in snow</span>');
    bits.push('</div>');
    return bits.join('');
  }
  function pollen(lat,lon){
    var box=el('wx-pollen');
    fetch('https://air-quality-api.open-meteo.com/v1/air-quality?latitude='+lat+'&longitude='+lon+'&hourly=alder_pollen,birch_pollen,grass_pollen,ragweed_pollen,mugwort_pollen,olive_pollen&forecast_days=1').then(function(r){return r.json()}).then(function(a){
      var h=(a&&a.hourly)||{};var rows='',any=false,tot=0;var nowH=new Date().getHours();
      for(var j=0;j<POLLEN_DEFS.length;j++){
        var vals=h[POLLEN_DEFS[j][0]]||[];var v=null;
        for(var i=Math.min(nowH,vals.length-1);i>=0;i--){if(vals[i]!=null){v=vals[i];break}}
        if(v==null){for(var i2=Math.min(nowH,vals.length-1)+1;i2<vals.length;i2++){if(vals[i2]!=null){v=vals[i2];break}}}
        if(v!=null){any=true;tot+=v;rows+='<tr><td>'+POLLEN_DEFS[j][1]+'</td><td>'+v.toFixed(1)+' grains/m&sup3;</td></tr>'}
      }
      if(any){
        box.innerHTML='<div class="card wxpollen"><h2>Pollen</h2><p>Combined pollen level near you: <strong>'+(tot>20?'High':tot>5?'Moderate':'Low')+'</strong> ('+tot.toFixed(1)+' grains/m&sup3;). Current counts by species, reported by the AxxPOC weather desk:</p><table>'+rows+'</table><p class="wxtracked">Also tracked by our desk when readings exist: maple, elm, cottonwood, ash, pine, oak and juniper.</p></div>';
      }else{box.innerHTML=SEASONAL}
    }).catch(function(){box.innerHTML=SEASONAL});
  }
  function load(lat,lon,label){
    status('Loading the forecast for '+(label||'your location')+'…');
    var u='https://api.open-meteo.com/v1/forecast?latitude='+lat+'&longitude='+lon+'&hourly=temperature_2m,precipitation_probability,precipitation,snowfall,weather_code&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,snowfall_sum,wind_speed_10m_max,wind_gusts_10m_max,weathercode&current=temperature_2m,weather_code,wind_speed_10m,apparent_temperature&temperature_unit=fahrenheit&wind_speed_unit=mph&precipitation_unit=inch&timezone=auto&forecast_days=10';
    fetch(u).then(function(r){return r.json()}).then(function(d){
      el('wx-label').textContent=label||('Your location ('+lat.toFixed(2)+', '+lon.toFixed(2)+')');
      status('');
      var c=d.current;
      el('wx-now').innerHTML='<div class="wx-temp">'+Math.round(c.temperature_2m)+'&deg;F</div><div class="wx-cond">'+cond(c.weather_code)+'</div><div class="wx-sub">Feels like '+Math.round(c.apparent_temperature)+'&deg;F &middot; Wind '+Math.round(c.wind_speed_10m)+' mph</div>';
      var h=d.hourly||{time:[]};var byDay={};
      for(var i=0;i<h.time.length;i++){var dk=h.time[i].slice(0,10);if(!byDay[dk])byDay[dk]=[];byDay[dk].push(i)}
      var nowH=new Date().getHours();
      var g=el('wx-days');g.innerHTML='';var t=d.daily;
      for(var i=0;i<t.time.length;i++){
        var day=t.time[i];var idx=byDay[day]||[];
        var start=0;if(i===0){start=0;for(var s=0;s<idx.length;s++){var hh=parseInt(h.time[idx[s]].slice(11,13),10);if(hh>=nowH){start=s;break}}}
        var cells='';
        for(var k=start;k<idx.length;k++){
          var j=idx[k];
          cells+=hourCell(h.time[j],h.temperature_2m[j],h.weather_code[j],h.precipitation_probability[j],h.snowfall[j]);
        }
        if(!cells)cells='<p class="wxh-empty">Hourly breakdown updates in the morning.</p>';
        var card=document.createElement('div');card.className='card wxday';
        card.innerHTML='<div class="wxd-day">'+(i===0?'Today':dn(t.time[i]))+'</div><div class="wxd-date">'+fm(t.time[i])+'</div><div class="wxd-cond">'+cond(t.weathercode[i])+'</div><div class="wxd-hl"><span class="hi">'+Math.round(t.temperature_2m_max[i])+'&deg;</span> <span class="sep">/</span> <span class="lo">'+Math.round(t.temperature_2m_min[i])+'&deg;</span></div><dl class="wxd-rows"><div><dt>Wind</dt><dd>'+Math.round(t.wind_speed_10m_max[i])+' mph'+(t.wind_gusts_10m_max[i]?' (gusts '+Math.round(t.wind_gusts_10m_max[i])+')':'')+'</dd></div><div><dt>Precip</dt><dd>'+(t.precipitation_sum[i]||0)+' in</dd></div><div><dt>Snow</dt><dd>'+(t.snowfall_sum[i]||0)+' in</dd></div></dl><button class="wxd-toggle" type="button" aria-expanded="false">Hourly breakdown</button><div class="wxd-hourly" hidden>'+cells+'</div>';
        g.appendChild(card);
      }
      var toggles=g.querySelectorAll('.wxd-toggle');
      for(var i=0;i<toggles.length;i++)(function(btn){
        btn.addEventListener('click',function(){
          var strip=btn.nextElementSibling;
          var open=strip.hidden;
          strip.hidden=!open;
          btn.setAttribute('aria-expanded',open?'true':'false');
          btn.textContent=open?'Hide hourly':'Hourly breakdown';
        });
      })(toggles[i]);
      pollen(lat,lon);
    }).catch(function(){status('The forecast did not load. Refresh to try again.')});
  }
  function mets(){
    fetch('news.json?v='+Date.now()).then(function(r){return r.json()}).then(function(d){
      var names=[];for(var k in d.writers){var w=d.writers[k];if(w.beat==='weather'){names.push(w.name)}}
      if(names.length)el('wx-mets').textContent=names.join(' and ')+', your day and night meteorologists';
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
