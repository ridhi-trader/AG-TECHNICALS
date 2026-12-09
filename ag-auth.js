/* AG Technicals: sends the member's login token with every /api/ request, so the server can check "this is really you". */
(function(){
  if(window.__agAuth) return; window.__agAuth=1;
  var of=window.fetch; if(!of) return;
  function tok(){ try{ var u=JSON.parse(localStorage.getItem('ag_user')); return (u&&u.token)||''; }catch(e){ return ''; } }
  window.fetch=function(input,init){
    try{
      var url=(typeof input==='string')?input:(input&&input.url)||'';
      if(url.indexOf('/api/')>-1){
        var t=tok();
        if(t){
          init=init||{};
          var h=new Headers(init.headers||((typeof input!=='string'&&input&&input.headers)||undefined));
          if(!h.has('X-User-Token')) h.set('X-User-Token',t);
          init.headers=h;
        }
      }
    }catch(e){}
    return of.call(this,input,init);
  };
})();
