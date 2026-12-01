/* Rewards settings from Admin > Rewards Settings. Cached in localStorage so pages can read them instantly. */
(function(){
  var D={prizes:[[0,18],[5,34],[10,28],[15,13],[20,7]],free_spin:true,spins_per_purchase:1,voucher_days:45,friend_pct:10,ref_credit_pct:10,max_refs:10,credit_days:45,credit_cap_pct:50,games_enabled:true,games_off:[],prices:{tvTech:15000,tvTrade:10000,algoTech:25000,algoTrade:25000}};
  function merge(c){ var o=JSON.parse(JSON.stringify(D)); if(c&&typeof c==='object'){ for(var k in o){ if(k==='prices'&&c.prices){ for(var p in o.prices){ if(+c.prices[p]>0) o.prices[p]=+c.prices[p]; } } else if(c[k]!==undefined&&c[k]!==null) o[k]=c[k]; } } return o; }
  var cached=null; try{ cached=JSON.parse(localStorage.getItem('ag_rwcfg')||'null'); }catch(e){}
  window.AGRW=merge(cached);
  window.agInr=function(n){ return '₹'+Number(n).toLocaleString('en-IN'); };
  try{ fetch('/api/config/ag_rewards_cfg?cb='+Date.now(),{cache:'no-store'}).then(function(r){return r.json();}).then(function(j){
    if(j&&j.ok&&j.value){ try{ localStorage.setItem('ag_rwcfg',j.value); }catch(e){} try{ window.AGRW=merge(JSON.parse(j.value)); if(window.agRwReady) window.agRwReady(window.AGRW); }catch(e){} }
  }).catch(function(){}); }catch(e){}
})();
