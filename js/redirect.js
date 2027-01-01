(function(){
  var p=location.pathname.toLowerCase();
  var map={stations:'/stations.html',watch:'/alerts.html',blotter:'/alerts.html','emergency-notifications':'/alerts.html','gift-card':'/gift-cards.html','self-help-center':'/self-help.html',dispatch:'/dispatch.html','reviews-testimonials':'/reviews.html','community-response':'/community-response.html','about-us':'/about.html','partner-enrollment':'/partners.html',careers:'/careers.html',menus:'/express.html',menu:'/express.html','book-online':'/rideship.html','service-page':'/rideship.html','product-page':'https://zavo.axxpoc.com',category:'https://zavo.axxpoc.com','pricing-plans':'/','tracker-page':'/','my-addresses':'/'};
  for(var k in map){if(p.indexOf('/'+k)===0){location.replace(map[k]);return;}}
})();
