/* AxxPOC public dispatch chat widget */
(function(){
  if(document.getElementById('axxchat-btn'))return;
  var API='https://axx-express-pay.jacobuslucasbrandt.workers.dev';
  var CID='axxchat_cid',NAME='axxchat_name',pollT=null;
  function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v);}catch(e){return null}}
  var btn=document.createElement('button');btn.id='axxchat-btn';btn.type='button';btn.setAttribute('aria-label','Chat with dispatch');
  btn.innerHTML='<span>Chat</span>';
  var panel=document.createElement('div');panel.id='axxchat-panel';panel.setAttribute('role','dialog');panel.setAttribute('aria-label','AxxPOC dispatch chat');
  panel.innerHTML='<div class="axxchat-head"><strong>AxxPOC Dispatch</strong><button id="axxchat-close" aria-label="Close chat">&times;</button></div>'+
  '<div class="axxchat-note">For non-emergencies. In an emergency, always call 911.</div>'+
  '<div class="axxchat-msgs" id="axxchat-msgs"></div>'+
  '<div class="axxchat-form"><input id="axxchat-name" placeholder="Your name (optional)" maxlength="40">'+
  '<input id="axxchat-text" placeholder="Type a message" maxlength="500"><button id="axxchat-send">Send</button></div>';
  document.body.appendChild(btn);document.body.appendChild(panel);
  var msgs=document.getElementById('axxchat-msgs');
  function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function add(m){
    if(!m||!m.text)return;
    var d=document.createElement('div');d.className='axxchat-msg '+(m.from==='visitor'?'me':'them');
    d.innerHTML=(m.from!=='visitor'&&m.name?'<em>'+esc(m.name)+'</em> ':'')+esc(m.text);
    msgs.appendChild(d);msgs.scrollTop=msgs.scrollHeight;
  }
  function thread(){
    var cid=ls(CID);if(!cid)return;
    fetch(API+'/api/chat/thread?cid='+encodeURIComponent(cid)).then(function(r){return r.json()}).then(function(d){
      if(d&&d.ok&&d.messages){if(d.messages.length)msgs.innerHTML='';d.messages.forEach(add);}
    }).catch(function(){});
  }
  function open(){panel.classList.add('open');btn.style.display='none';
    if(!msgs.children.length&&ls(CID))thread();
    if(pollT)clearInterval(pollT);pollT=setInterval(thread,12000);}
  function close(){panel.classList.remove('open');btn.style.display='';if(pollT){clearInterval(pollT);pollT=null;}}
  btn.addEventListener('click',open);
  document.getElementById('axxchat-close').addEventListener('click',close);
  function send(){
    var t=document.getElementById('axxchat-text').value.trim();
    if(!t)return;
    var name=document.getElementById('axxchat-name').value.trim();
    if(name)ls(NAME,name);
    var b={text:t,name:name,cid:ls(CID)||''};
    document.getElementById('axxchat-text').value='';
    fetch(API+'/api/chat/send',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)}).then(function(r){return r.json()}).then(function(d){
      if(d&&d.ok){if(!ls(CID))ls(CID,d.cid);add({from:'visitor',text:t});}
      else{add({from:'dispatch',name:'Dispatch',text:(d&&d.error)||'Could not send, try again.'});}
    }).catch(function(){add({from:'dispatch',name:'Dispatch',text:'Could not send, try again.'})});
  }
  document.getElementById('axxchat-send').addEventListener('click',send);
  document.getElementById('axxchat-text').addEventListener('keydown',function(e){if(e.key==='Enter')send()});
  var sv=ls(NAME);if(sv)document.getElementById('axxchat-name').value=sv;
})();
