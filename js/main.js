(function(){
  var b=document.querySelector('.burger'),n=document.querySelector('.navlinks');
  if(b&&n){b.addEventListener('click',function(){n.classList.toggle('open');});}
  var y=document.getElementById('yr');if(y){y.textContent=new Date().getFullYear();}
})();
