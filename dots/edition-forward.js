(function(){
 var from='sophia';
 var to='suanming';
 function go(){
  var path=location.pathname;
  var edition=new RegExp('/editions/'+from+'-(\\d{4}-\\d{2}-\\d{2})/?$');
  var found=path.match(edition);
  if(found){
   var item=location.hash.replace(new RegExp('^#'+from+'-'), '#'+to+'-');
   location.replace(path.replace(edition, '/editions/'+to+'-'+found[1]+'/')+location.search+item);
   return;
  }
  var hash=location.hash, next=hash;
  if(hash==='#'+from) next='#'+to;
  else if(hash==='#board-'+from) next='#board-'+to;
  else if(hash.indexOf('#edition/'+from+'-')===0) next='#edition/'+to+hash.slice(('#edition/'+from).length);
  else if(hash.indexOf('#'+from+'-')===0) next='#'+to+hash.slice(('#'+from).length);
  if(next!==hash) history.replaceState(null,'',location.pathname+location.search+next);
 }
 go();
 window.addEventListener('hashchange', go);
})();
