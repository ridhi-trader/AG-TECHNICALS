"""The AG calculators (JavaScript). Sent only to members with an open Calculator Pack window (see calc_module.py).
Kept in a .py file on purpose: nginx never serves .py files, so the code cannot be fetched without a valid login token."""

CALC_JS = r'''
(function(){
"use strict";
var host=document.getElementById('calcApp'); if(!host) return;
var PRE={
 EURUSD:{n:'EUR/USD',c:100000,p:0.0001,b:0,px:1.08},
 GBPUSD:{n:'GBP/USD',c:100000,p:0.0001,b:0,px:1.27},
 AUDUSD:{n:'AUD/USD',c:100000,p:0.0001,b:0,px:0.66},
 NZDUSD:{n:'NZD/USD',c:100000,p:0.0001,b:0,px:0.60},
 USDJPY:{n:'USD/JPY',c:100000,p:0.01,b:1,px:150},
 USDCHF:{n:'USD/CHF',c:100000,p:0.0001,b:1,px:0.90},
 USDCAD:{n:'USD/CAD',c:100000,p:0.0001,b:1,px:1.36},
 XAUUSD:{n:'Gold (XAU/USD)',c:100,p:0.1,b:0,px:2000},
 XAGUSD:{n:'Silver (XAG/USD)',c:5000,p:0.01,b:0,px:25},
 BTCUSD:{n:'Bitcoin (BTC/USD)',c:1,p:1,b:0,px:60000},
 US30:{n:'US30 (index CFD)',c:1,p:1,b:0,px:40000},
 CUSTOM:{n:'Custom (fill below)',c:100000,p:0.0001,b:0,px:1}
};
var css='#calcApp{--g:#f5c542;--bd:#262626;--cd:#0b0b0b;--mu:#bdbdbd;color:#fff;font-family:Inter,sans-serif}'
+'#calcApp .tabs{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:18px}'
+'#calcApp .tab{background:#0b0b0b;border:1px solid var(--bd);color:var(--mu);border-radius:99px;padding:9px 16px;font:600 13px Inter,sans-serif;cursor:pointer}'
+'#calcApp .tab[aria-selected=true]{background:var(--g);color:#000;border-color:var(--g)}'
+'#calcApp .pn{background:var(--cd);border:1px solid var(--bd);border-radius:16px;padding:22px}'
+'#calcApp .pn h3{font:800 20px "Space Grotesk",Inter,sans-serif;margin-bottom:4px}'
+'#calcApp .pn p.d{color:var(--mu);font-size:13px;line-height:1.6;margin-bottom:16px}'
+'#calcApp .g{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;margin-bottom:14px}'
+'#calcApp label{display:block;font-size:12px;font-weight:600;color:var(--mu);margin-bottom:5px}'
+'#calcApp input,#calcApp select{width:100%;background:#0d0c11;border:1px solid var(--bd);border-radius:10px;padding:11px 12px;color:#fff;font-size:15px;font-family:inherit;outline:none}'
+'#calcApp input:focus,#calcApp select:focus{border-color:var(--g)}'
+'#calcApp .out{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;margin-top:6px}'
+'#calcApp .o{background:#100e06;border:1px solid rgba(245,197,66,.28);border-radius:12px;padding:12px 14px}'
+'#calcApp .o small{display:block;color:var(--mu);font-size:11px;font-weight:600;letter-spacing:.4px;text-transform:uppercase;margin-bottom:4px}'
+'#calcApp .o b{font:800 20px "Space Grotesk",Inter,sans-serif;color:var(--g)}'
+'#calcApp .o.w b{color:#ff8a8a}'
+'#calcApp .note{color:#8a8a8a;font-size:12px;line-height:1.6;margin-top:14px}'
+'#calcApp .err{color:#ff8a8a;font-size:13px;margin-top:8px}'
+'#calcApp table{width:100%;border-collapse:collapse;margin-top:10px;font-size:14px}'
+'#calcApp th,#calcApp td{padding:9px 8px;border-bottom:1px solid var(--bd);text-align:right}'
+'#calcApp th:first-child,#calcApp td:first-child{text-align:left}'
+'#calcApp th{color:var(--mu);font-size:11px;text-transform:uppercase;letter-spacing:.4px}';
var st=document.createElement('style'); st.textContent=css; document.head.appendChild(st);

function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function N(id){var e=host.querySelector('#'+id);var v=e?parseFloat(String(e.value).replace(/,/g,'')):NaN;return v;}
function S(id){var e=host.querySelector('#'+id);return e?e.value:'';}
function fm(x,d){if(!isFinite(x))return '–';d=(d==null)?2:d;return Number(x).toLocaleString('en-IN',{minimumFractionDigits:d,maximumFractionDigits:d});}
function fld(id,label,val,step){return '<div><label for="'+id+'">'+label+'</label><input id="'+id+'" type="number" inputmode="decimal" step="'+(step||'any')+'" value="'+val+'"></div>';}
function sel(id,label,opts,cur){return '<div><label for="'+id+'">'+label+'</label><select id="'+id+'">'+opts.map(function(o){return '<option value="'+esc(o[0])+'"'+(o[0]===cur?' selected':'')+'>'+esc(o[1])+'</option>';}).join('')+'</select></div>';}
function out(label,val,warn){return '<div class="o'+(warn?' w':'')+'"><small>'+label+'</small><b>'+val+'</b></div>';}
var instOpts=Object.keys(PRE).map(function(k){return [k,PRE[k].n];});
function instFields(pfx){
  return sel(pfx+'inst','Instrument',instOpts,'EURUSD')
   +fld(pfx+'px','Current price','1.08')
   +fld(pfx+'con','Contract size (units per 1 lot)','100000')
   +fld(pfx+'pip','Pip / point size','0.0001')
   +sel(pfx+'base','Quote currency',[['0','USD is the quote (EUR/USD, XAU/USD...)'],['1','USD is the base (USD/JPY, USD/CHF...)']],'0');
}
function acctFields(pfx){
  return sel(pfx+'ac','Account currency',[['USD','USD'],['INR','INR']],'USD')+fld(pfx+'fx','USD to INR rate (used for INR accounts)','88');
}
function pipUSD(pfx){var c=N(pfx+'con'),p=N(pfx+'pip'),px=N(pfx+'px'),b=S(pfx+'base')==='1';
  if(!(c>0&&p>0)) return NaN; if(b){ if(!(px>0)) return NaN; return p*c/px; } return p*c;}
function toAcct(usd,pfx){return S(pfx+'ac')==='INR'?usd*N(pfx+'fx'):usd;}
function fromAcct(a,pfx){return S(pfx+'ac')==='INR'?a/N(pfx+'fx'):a;}
function sym(pfx){return S(pfx+'ac')==='INR'?'₹':'$';}
function bindInst(pfx,cb){
  var s=host.querySelector('#'+pfx+'inst');
  s.addEventListener('change',function(){var p=PRE[s.value]; host.querySelector('#'+pfx+'con').value=p.c; host.querySelector('#'+pfx+'pip').value=p.p; host.querySelector('#'+pfx+'px').value=p.px; host.querySelector('#'+pfx+'base').value=String(p.b); cb();});
}
var TABS=[
 {id:'size',t:'Position size',build:function(){return '<h3>Position size / lot size</h3><p class="d">How many lots keep your loss at the risk amount you choose if the stop-loss is hit.</p>'
   +'<div class="g">'+instFields('s_')+acctFields('s_')+'</div><div class="g">'+fld('s_bal','Account balance','10000')+fld('s_risk','Risk per trade (%)','1')+fld('s_sl','Stop-loss distance (pips / points)','20')+fld('s_step','Lot step','0.01')+'</div>'
   +'<div class="out" id="s_out"></div><div class="err" id="s_err"></div><p class="note">Contract size, pip size and price differ between brokers. Check your broker\'s contract specification and edit the fields. Prices shown are examples, type the live price you see.</p>';},
  calc:function(){var o=host.querySelector('#s_out'),er=host.querySelector('#s_err');er.textContent='';
   var bal=N('s_bal'),r=N('s_risk'),sl=N('s_sl'),stp=N('s_step')||0.01,pv=pipUSD('s_');
   if(!(bal>0&&r>0&&sl>0&&pv>0)){o.innerHTML='';er.textContent='Fill balance, risk %, stop-loss and instrument values.';return;}
   var riskAcct=bal*r/100, riskUSD=fromAcct(riskAcct,'s_'), raw=riskUSD/(sl*pv), lots=Math.floor(raw/stp+1e-9)*stp, sy=sym('s_');
   var realRiskUSD=lots*sl*pv, pvAcct=toAcct(pv,'s_');
   o.innerHTML=out('Risk amount',sy+fm(riskAcct))+out('Exact lot size',fm(raw,3))+out('Lot size (rounded down)',fm(lots,2))+out('Units / contracts',fm(lots*N('s_con'),0))
    +out('Pip value per 1 lot',sy+fm(pvAcct))+out('Real risk at this lot',sy+fm(toAcct(realRiskUSD,'s_')))+out('Real risk %',fm(toAcct(realRiskUSD,'s_')/bal*100)+'%');
   if(lots<=0) er.textContent='Risk amount is too small for this stop-loss with the lot step. Increase risk, reduce the stop-loss, or use a smaller lot step.';}},
 {id:'pip',t:'Pip value',build:function(){return '<h3>Pip value</h3><p class="d">How much one pip (or point) is worth for the lot size you trade.</p>'
   +'<div class="g">'+instFields('p_')+acctFields('p_')+'</div><div class="g">'+fld('p_lots','Lot size','0.10')+fld('p_pips','Move in pips / points','10')+'</div><div class="out" id="p_out"></div><div class="err" id="p_err"></div>';},
  calc:function(){var o=host.querySelector('#p_out'),er=host.querySelector('#p_err');er.textContent='';var pv=pipUSD('p_'),l=N('p_lots'),m=N('p_pips');
   if(!(pv>0&&l>0)){o.innerHTML='';er.textContent='Fill the instrument values and lot size.';return;}var sy=sym('p_'),a=toAcct(pv*l,'p_');
   o.innerHTML=out('Pip value, 1 lot',sy+fm(toAcct(pv,'p_')))+out('Pip value, your lot',sy+fm(a))+(m>0?out(fm(m,1)+' pips = ',sy+fm(a*m)):'')+out('Value per 1 price unit',sy+fm(toAcct(pv*l/N('p_pip'),'p_')));}},
 {id:'margin',t:'Margin',build:function(){return '<h3>Margin required</h3><p class="d">Margin your broker blocks to open a position. Compare with your free margin.</p>'
   +'<div class="g">'+instFields('m_')+acctFields('m_')+'</div><div class="g">'+fld('m_lots','Lot size','1')+fld('m_lev','Leverage (1 : x)','100')+fld('m_bal','Account balance (optional)','10000')+'</div><div class="out" id="m_out"></div><div class="err" id="m_err"></div>'
   +'<p class="note">Brokers use their own margin rules for some instruments. This is the standard formula: position value divided by leverage.</p>';},
  calc:function(){var o=host.querySelector('#m_out'),er=host.querySelector('#m_err');er.textContent='';var c=N('m_con'),px=N('m_px'),l=N('m_lots'),lev=N('m_lev'),b=S('m_base')==='1';
   if(!(c>0&&px>0&&l>0&&lev>0)){o.innerHTML='';er.textContent='Fill price, contract size, lot size and leverage.';return;}
   var notional=b?l*c:l*c*px, mg=notional/lev, sy=sym('m_'), bal=N('m_bal'), mgA=toAcct(mg,'m_');
   o.innerHTML=out('Position value',sy+fm(toAcct(notional,'m_')))+out('Margin required',sy+fm(mgA))+(bal>0?out('Margin / balance',fm(mgA/bal*100)+'%',mgA/bal>0.5)+out('Free after opening',sy+fm(bal-mgA),bal-mgA<0):'');}},
 {id:'rr',t:'Reward : Risk',build:function(){return '<h3>Reward : Risk and trade cost</h3><p class="d">Enter your own planned levels to see the distances, money values and the win rate needed just to break even.</p>'
   +'<div class="g">'+instFields('r_')+acctFields('r_')+'</div><div class="g">'+fld('r_en','Entry price','1.0800')+fld('r_sl','Stop-loss price','1.0780')+fld('r_tp','Take-profit price','1.0840')+fld('r_lots','Lot size','0.10')+fld('r_spr','Spread (pips)','1')+fld('r_com','Commission per lot (round trip, in account currency)','0')+'</div>'
   +'<div class="out" id="r_out"></div><div class="err" id="r_err"></div><p class="note">Maths on levels you supply. It does not say whether a trade is good.</p>';},
  calc:function(){var o=host.querySelector('#r_out'),er=host.querySelector('#r_err');er.textContent='';var en=N('r_en'),sl=N('r_sl'),tp=N('r_tp'),l=N('r_lots'),pip=N('r_pip'),pv=pipUSD('r_'),spr=N('r_spr')||0,com=N('r_com')||0;
   if(!(en>0&&sl>0&&tp>0&&l>0&&pip>0&&pv>0)){o.innerHTML='';er.textContent='Fill entry, stop-loss, take-profit, lot size and instrument values.';return;}
   var long=tp>en; if((long&&!(sl<en))||(!long&&!(sl>en&&tp<en))){o.innerHTML='';er.textContent='Stop-loss and take-profit must be on opposite sides of the entry price.';return;}
   var rp=Math.abs(en-sl)/pip, wp=Math.abs(tp-en)/pip, vA=toAcct(pv*l,'r_'), sy=sym('r_'), cost=spr*vA+com*l, loss=rp*vA+cost, win=wp*vA-cost, rr=win/loss;
   o.innerHTML=out('Direction',long?'Buy / long':'Sell / short')+out('Risk (pips)',fm(rp,1))+out('Reward (pips)',fm(wp,1))+out('Loss at stop-loss',sy+fm(loss),true)+out('Gain at target',sy+fm(win))
    +out('Reward : Risk (after costs)','1 : '+fm(rr,2))+out('Break-even win rate',fm(100/(1+rr),1)+'%')+out('Trade cost (spread + commission)',sy+fm(cost));}},
 {id:'ea',t:'EA risk planner',build:function(){return '<h3>EA / strategy risk planner</h3><p class="d">See what a losing streak does to your balance, and pick a risk % that keeps drawdown inside the limit you set.</p>'
   +'<div class="g">'+fld('e_bal','Account balance','10000')+fld('e_risk','Risk per trade (%)','1')+fld('e_dd','Max drawdown you accept (%)','10')+fld('e_n','Losses in a row to plan for','10')+'</div>'
   +'<div class="out" id="e_out"></div><div id="e_tbl"></div><div class="g" style="margin-top:18px">'+fld('e_bb','Lot scaling: reference balance','1000')+fld('e_bl','Lot size used at that balance','0.01')+'</div><div class="out" id="e_sc"></div><div class="err" id="e_err"></div>'
   +'<p class="note">Compounded loss streak: balance x (1 - risk)^n. Recovery needed = drawdown / (1 - drawdown). Planning maths only, not a forecast of results.</p>';},
  calc:function(){var er=host.querySelector('#e_err');er.textContent='';var bal=N('e_bal'),r=N('e_risk')/100,dd=N('e_dd')/100,n=Math.round(N('e_n'));
   if(!(bal>0&&r>0&&r<1&&dd>0&&dd<1&&n>=1)){host.querySelector('#e_out').innerHTML='';host.querySelector('#e_tbl').innerHTML='';er.textContent='Fill balance, risk % (below 100), max drawdown % and loss streak.';return;}
   var d1=1-Math.pow(1-r,n), maxR=(1-Math.pow(1-dd,1/n))*100;
   host.querySelector('#e_out').innerHTML=out('Drawdown after '+n+' losses',fm(d1*100)+'%',d1>dd)+out('Balance then',fm(bal*(1-d1)))+out('Recovery needed',fm(d1/(1-d1)*100)+'%')+out('Risk % that fits your limit',fm(maxR,2)+'%');
   var rows='';[3,5,8,10,15,20].forEach(function(k){var d=1-Math.pow(1-r,k);rows+='<tr><td>'+k+' losses</td><td>'+fm(d*100)+'%</td><td>'+fm(bal*(1-d))+'</td><td>'+fm(d/(1-d)*100)+'%</td></tr>';});
   host.querySelector('#e_tbl').innerHTML='<table><tr><th>Streak</th><th>Drawdown</th><th>Balance</th><th>Recovery needed</th></tr>'+rows+'</table>';
   var bb=N('e_bb'),bl=N('e_bl'),sc=host.querySelector('#e_sc');
   sc.innerHTML=(bb>0&&bl>0)?out('Lot size at your balance',fm(bal/bb*bl,3))+out('Rounded to 0.01',fm(Math.floor(bal/bb*bl*100+1e-9)/100,2)):'';}}
];
var cur=0;
function render(){
  var h='<div class="tabs" role="tablist">'+TABS.map(function(t,i){return '<button type="button" class="tab" role="tab" data-i="'+i+'" aria-selected="'+(i===cur)+'">'+t.t+'</button>';}).join('')+'</div>'
   +'<div class="pn">'+TABS[cur].build()+'</div><p class="note" style="text-align:center">These calculators only do arithmetic on the numbers you enter. They are not tips, signals or financial advice. Trading carries risk.</p>';
  host.innerHTML=h;
  var t=TABS[cur], run=function(){try{t.calc();}catch(e){}};
  host.querySelectorAll('.tab').forEach(function(b){b.addEventListener('click',function(){cur=parseInt(b.getAttribute('data-i'),10);render();});});
  host.querySelectorAll('.pn input,.pn select').forEach(function(e){e.addEventListener('input',run);e.addEventListener('change',run);});
  ['s_','p_','m_','r_'].forEach(function(p){if(host.querySelector('#'+p+'inst')) bindInst(p,run);});
  run();
}
render();
})();
'''
