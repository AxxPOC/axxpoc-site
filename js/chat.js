/* AxxPOC public dispatch chat widget v2: proactive greeting + end chat */
(function(){
  if(document.getElementById('axxchat-btn'))return;
  var API='https://axx-express-pay.jacobuslucasbrandt.workers.dev';
  var CID='axxchat_cid',NAME='axxchat_name',SEEN='axxchat_seen',pollT=null,slowT=null,unread=0;
  function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v);}catch(e){return null}}
  function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function linkify(s){return s.replace(/(https?:\/\/[^\s<]+)/g,'<a href="$1" target="_blank" rel="noopener">$1</a>')}
  var btn=document.createElement('button');btn.id='axxchat-btn';btn.type='button';btn.setAttribute('aria-label','Chat with dispatch');
  btn.innerHTML='<span>Chat</span><em id="axxchat-badge" hidden></em>';
  var panel=document.createElement('div');panel.id='axxchat-panel';panel.setAttribute('role','dialog');panel.setAttribute('aria-label','AxxPOC dispatch chat');
  panel.innerHTML='<div class="axxchat-head"><strong>AxxPOC Dispatch</strong><span class="axxchat-headbtns"><button id="axxchat-end" type="button" title="End this chat and start fresh">End chat</button><button id="axxchat-close" type="button" aria-label="Close chat">&times;</button></span></div>'+
  '<div class="axxchat-note">For non-emergencies. In an emergency, always call 911.</div>'+
  '<div class="axxchat-msgs" id="axxchat-msgs"></div>'+
  '<div class="axxchat-form"><input id="axxchat-name" placeholder="Your name (optional)" maxlength="40">'+
  '<input id="axxchat-text" placeholder="Type a message" maxlength="500"><button id="axxchat-send">Send</button></div>';
  document.body.appendChild(btn);document.body.appendChild(panel);
  var msgs=document.getElementById('axxchat-msgs'),badge=document.getElementById('axxchat-badge');
  function add(m){
    if(!m||!m.text)return;
    var d=document.createElement('div');d.className='axxchat-msg '+(m.from==='visitor'?'me':'them');
    d.innerHTML=(m.from!=='visitor'&&m.name?'<em>'+esc(m.name)+'</em> ':'')+linkify(esc(m.text));
    msgs.appendChild(d);msgs.scrollTop=msgs.scrollHeight;
    if(m.from!=='visitor'&&/988/.test(m.text))crisis();
  }
  function crisis(){if(document.getElementById('axxchat-crisis'))return;var c=document.createElement('div');c.className='axxchat-crisis';c.innerHTML='<strong>Crisis support is here</strong><span>Free and confidential, 24/7. One tap connects you.</span><a href="tel:988">Call 988 now</a><a href="sms:988">Text 988 now</a><a href="sms:741741">Text HOME to 741741</a>';msgs.appendChild(c);msgs.scrollTop=msgs.scrollHeight;}
  function sys(t){var d=document.createElement('div');d.className='axxchat-sys';d.textContent=t;msgs.appendChild(d);msgs.scrollTop=msgs.scrollHeight;}
  function bump(n){unread=n;badge.textContent=n>9?'9+':String(n);badge.hidden=!n;}
  function greet(){
    fetch(API+'/api/chat/oncall').then(function(r){return r.json()}).then(function(d){
      var n=(d&&d.name)||'Dispatch';
      add({from:'dispatch',name:n,text:"Thank you for visiting the AxxPOC's website. My name is "+n+" and I am one of the dispatchers. Please let me know if you have any questions or need assistance."});
      if(!panel.classList.contains('open'))bump(1);
    }).catch(function(){
      add({from:'dispatch',name:'Dispatch',text:"Thank you for visiting the AxxPOC's website. I am one of the dispatchers on duty. Please let me know if you have any questions or need assistance."});
      if(!panel.classList.contains('open'))bump(1);
    });
  }
  function markSeen(){var kid=msgs.lastChild;var ids=msgs.querySelectorAll('.axxchat-msg');if(ids.length)ls(SEEN,ids.length);}
  function thread(){
    var cid=ls(CID);if(!cid)return;
    fetch(API+'/api/chat/thread?cid='+encodeURIComponent(cid)).then(function(r){return r.json()}).then(function(d){
      if(d&&d.ok&&d.messages){
        if(d.messages.length)msgs.innerHTML='';
        d.messages.forEach(add);
        if(!panel.classList.contains('open')){
          var seen=parseInt(ls(SEEN)||'0',10)||0;
          var nv=d.messages.filter(function(m){return m.from!=='visitor'}).length;
          if(nv>seen)bump(nv-seen);
        }else markSeen();
      }
    }).catch(function(){});
  }
  function open(){
    panel.classList.add('open');btn.style.display='none';bump(0);
    if(!msgs.children.length&&ls(CID))thread();
    if(pollT)clearInterval(pollT);pollT=setInterval(thread,12000);
  }
  function close(){
    panel.classList.remove('open');btn.style.display='';
    if(pollT){clearInterval(pollT);pollT=null;}
    markSeen();
  }
  function endChat(){
    var cid=ls(CID);
    if(cid){fetch(API+'/api/chat/end',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({cid:cid})}).catch(function(){});}
    ls(CID,'');ls(SEEN,'');msgs.innerHTML='';bump(0);
    sys('Chat ended. Start a new conversation anytime.');
    greet();
    document.getElementById('axxchat-text').focus();
  }
  btn.addEventListener('click',open);
  document.getElementById('axxchat-close').addEventListener('click',close);
  document.getElementById('axxchat-end').addEventListener('click',endChat);
  function send(){
    var t=document.getElementById('axxchat-text').value.trim();
    if(!t)return;
    var name=document.getElementById('axxchat-name').value.trim();
    if(name)ls(NAME,name);
    var b={text:t,name:name,cid:ls(CID)||''};
    document.getElementById('axxchat-text').value='';
    fetch(API+'/api/chat/send',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)}).then(function(r){return r.json()}).then(function(d){
      if(d&&d.ok){if(!ls(CID))ls(CID,d.cid);add({from:'visitor',text:t});markSeen();}
      else{add({from:'dispatch',name:'Dispatch',text:(d&&d.error)||'Could not send, try again.'});}
    }).catch(function(){add({from:'dispatch',name:'Dispatch',text:'Could not send, try again.'})});
  }
  document.getElementById('axxchat-send').addEventListener('click',send);
  document.getElementById('axxchat-text').addEventListener('keydown',function(e){if(e.key==='Enter')send()});
  var sv=ls(NAME);if(sv)document.getElementById('axxchat-name').value=sv;
  if(!ls(CID))greet();
  slowT=setInterval(function(){if(ls(CID)&&!panel.classList.contains('open'))thread();},20000);
  window.axxchatOpen=open;
})();
