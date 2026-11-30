/* ===================== ADMINISTRATIVO ===================== */
const local = iso => new Date(iso).toLocaleString("sv-SE",{timeZone:TZ});
const todayStr = () => local(new Date().toISOString()).slice(0,10);
const addDays = (d,n) => { const x=new Date(d+"T12:00:00Z"); x.setUTCDate(x.getUTCDate()+n); return x.toISOString().slice(0,10); };
const br = d => d.split("-").reverse().join("/");
const WEEK=["Dom","Seg","Ter","Qua","Qui","Sex","Sáb"];
const STATUS={novo:"Em andamento",concluido:"Concluído",cancelado:"Cancelado"};
const PRESETS=[["today","Hoje"],["7","7 dias"],["30","30 dias"],["month","Este mês"],["all","Tudo"],["custom","Período"]];
const METRICS=[["rev","Faturamento"],["profit","Lucro"],["loss","Prejuízo"],["qty","Itens"]];
const CHARTS=[["time","Por período"],["top","Mais vendidos"],["weekday","Dia da semana"],["hour","Horário"]];
const ORDER_COLS=[{k:"orderId",label:"Pedido",type:"num"},{k:"day",label:"Data",type:"date",sort:"ts"},{k:"time",label:"Hora"},{k:"customer",label:"Cliente"},{k:"phone",label:"Telefone",type:"phone"},{k:"itemsText",label:"Itens",type:"long"},{k:"qty",label:"Qtd",type:"num"},{k:"rev",label:"Valor bruto",type:"money"},{k:"cost",label:"Custo",type:"money"},{k:"loss",label:"Prejuízo",type:"money"},{k:"profit",label:"Lucro líquido",type:"money"},{k:"status",label:"Status",type:"status"}];
const ITEM_COLS=[{k:"orderId",label:"Pedido",type:"num"},{k:"day",label:"Data",type:"date",sort:"ts"},{k:"time",label:"Hora"},{k:"customer",label:"Cliente"},{k:"name",label:"Produto"},{k:"category",label:"Categoria",type:"cat"},{k:"qty",label:"Qtd",type:"num"},{k:"addons",label:"Adicionais",type:"long"},{k:"note",label:"Observação",type:"long"},{k:"unit",label:"Valor unitário",type:"money"},{k:"rev",label:"Valor bruto",type:"money"},{k:"cost",label:"Custo",type:"money"},{k:"loss",label:"Prejuízo",type:"money"},{k:"profit",label:"Lucro líquido",type:"money"},{k:"status",label:"Status",type:"status"}];
function range(preset,from,to){ const t=todayStr(); if(preset==="today") return [t,t]; if(preset==="7") return [addDays(t,-6),t]; if(preset==="30") return [addDays(t,-29),t]; if(preset==="month") return [t.slice(0,8)+"01",t]; if(preset==="custom") return [from||"0000-01-01",to||"9999-12-31"]; return ["0000-01-01","9999-12-31"]; }

function admLines(){
  const f=A.adm, [a,b]=range(f.preset,f.from,f.to), term=fold(f.q.trim()), out=[];
  for(const o of store.orders){
    if(o.status==="novo") continue; // só concluídos e cancelados entram nos números
    const L=local(o.created_at), day=L.slice(0,10);
    if(day<a||day>b||(f.status!=="all"&&o.status!==f.status)) continue;
    if(term&&!fold(`${o.id} ${o.customer_name} ${o.customer_phone}`).includes(term)) continue;
    for(const i of o.items){
      if((f.cat!=="all"&&i.category_name!==f.cat)||(f.prod!=="all"&&i.name!==f.prod)) continue;
      const ap=i.addons.reduce((s,x)=>s+x.price_cents,0), ac=i.addons.reduce((s,x)=>s+x.cost_cents,0), full=i.qty*(i.unit_cost_cents+ac), lost=o.status==="cancelado";
      const rev=lost?0:i.qty*(i.unit_price_cents+ap), cost=lost?0:full, loss=lost?(o.cancel_loss?full:0):0;
      out.push({key:`${o.id}-${i.id}`,orderId:o.id,day,time:L.slice(11,16),ts:L,hour:Number(L.slice(11,13)),wd:new Date(day+"T12:00:00Z").getUTCDay(),customer:o.customer_name,phone:o.customer_phone,status:o.status,name:i.name,category:i.category_name,qty:i.qty,sold:lost?0:i.qty,addons:i.addons.map(x=>x.name).join(", "),note:i.note||"",unit:i.unit_price_cents+ap,rev,cost,loss,profit:rev-cost-loss});
    }
  }
  return out;
}
function makeSeries(lines,kind,val,preset,from,to){
  if(!lines.length) return [];
  if(kind==="top"){ const m=new Map(); lines.forEach(l=>m.set(l.name,(m.get(l.name)||0)+val(l))); return [...m].map(([label,value])=>({label,value})).filter(d=>d.value!==0).sort((a,b)=>b.value-a.value).slice(0,8); }
  if(kind==="weekday"){ const a=WEEK.map(label=>({label,value:0})); lines.forEach(l=>{a[l.wd].value+=val(l)}); return a; }
  if(kind==="hour"){ const hs=lines.map(l=>l.hour), lo=Math.min(...hs), hi=Math.max(...hs); const a=Array.from({length:hi-lo+1},(_,i)=>({label:`${lo+i}h`,value:0})); lines.forEach(l=>{a[l.hour-lo].value+=val(l)}); return a; }
  const days=lines.map(l=>l.day).sort(); let [start,end]=[days[0],days[days.length-1]];
  if(preset!=="all"&&preset!=="custom") [start,end]=range(preset); if(preset==="custom"){ if(from) start=from; if(to) end=to; }
  const monthly=(new Date(end+"T12:00:00Z")-new Date(start+"T12:00:00Z"))/864e5>62, keys=[];
  if(monthly){ let [y,m]=start.slice(0,7).split("-").map(Number); const [ey,em]=end.slice(0,7).split("-").map(Number); while((y<ey||(y===ey&&m<=em))&&keys.length<120){ keys.push(`${y}-${String(m).padStart(2,"0")}`); if(++m>12){m=1;y++;} } }
  else for(let d=start; d<=end&&keys.length<70; d=addDays(d,1)) keys.push(d);
  const agg=new Map(keys.map(k=>[k,0])); lines.forEach(l=>{ const k=monthly?l.day.slice(0,7):l.day; if(agg.has(k)) agg.set(k,agg.get(k)+val(l)); });
  return keys.map(k=>({label:monthly?`${k.slice(5)}/${k.slice(2,4)}`:`${k.slice(8)}/${k.slice(5,7)}`,value:agg.get(k)}));
}
function vbar(data,fmt,label,tone=""){
  const W=440,H=230,pl=6,pr=6,pt=18,pb=30, vals=data.map(d=>d.value), max=Math.max(0,...vals), min=Math.min(0,...vals), span=max-min||1;
  const y=v=>pt+((H-pt-pb)*(max-v))/span, bw=(W-pl-pr)/data.length, step=Math.ceil(data.length/7);
  return `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img" aria-label="${esc(label)}"><text x="${pl}" y="11">${fmt(max)}</text><line x1="${pl}" x2="${W-pr}" y1="${y(0)}" y2="${y(0)}" class="axis"/>
   ${data.map((d,i)=>`<rect x="${pl+i*bw+bw*0.14}" width="${Math.max(1,bw*0.72)}" y="${Math.min(y(d.value),y(0))}" height="${Math.abs(y(d.value)-y(0))}" rx="2" class="bar ${d.value<0&&!tone?"neg":tone}"><title>${esc(d.label)}: ${fmt(d.value)}</title></rect>${i%step===0?`<text x="${pl+i*bw+bw/2}" y="${H-10}" text-anchor="middle">${esc(d.label)}</text>`:""}`).join("")}</svg>`;
}
function hbar(data,fmt,tone=""){ const max=Math.max(1,...data.map(d=>Math.abs(d.value)));
  return `<ol class="hbar">${data.map(d=>`<li><span class="hl" title="${esc(d.label)}">${esc(d.label)}</span><span class="track"><span class="fill ${tone}" style="width:${Math.max(0,d.value)/max*100}%"></span></span><span class="hv">${fmt(d.value)}</span></li>`).join("")}</ol>`; }

function csvCell(r,c){ const v=r[c.k]??""; if(c.type==="money") return (v/100).toFixed(2).replace(".",","); if(c.type==="date") return br(v); if(c.type==="status") return STATUS[v]||v; if(c.type==="phone") return phoneFmt(String(v)); const t=String(v); return c.type==="num"?t:/^[=+\-@\t\r]/.test(t)?"'"+t:t; }
function csvText(cols,rows){ const q=v=>`"${String(v).replace(/"/g,'""')}"`; return [cols.map(c=>q(c.label)),...rows.map(r=>cols.map(c=>q(csvCell(r,c))))].map(a=>a.join(";")).join("\r\n"); }

function vAdm(){ return `<h1 class="title">Administrativo</h1><section class="panel filters" id="adm-filters" aria-label="Filtros"></section><div class="adm" id="adm-body"></div>`; }
function drawFilters(lines0){
  const f=A.adm, items=store.orders.filter(o=>o.status!=="novo").flatMap(o=>o.items);
  const prods=[...new Set(items.map(i=>i.name))].sort((a,b)=>a.localeCompare(b,"pt-BR")), cats=[...new Set(items.map(i=>i.category_name))];
  $("#adm-filters").innerHTML=`<div class="seg" role="group" aria-label="Período">${PRESETS.map(([id,l])=>`<button type="button" data-act="af-preset" data-v="${id}" aria-pressed="${f.preset===id}">${l}</button>`).join("")}</div>
   ${f.preset==="custom"?`<label>De<input type="date" id="af-from" value="${f.from}" ${f.to?`max="${f.to}"`:""}></label><label>Até<input type="date" id="af-to" value="${f.to}" ${f.from?`min="${f.from}"`:""}></label>`:""}
   <label>Status<select id="af-status"><option value="all">Todos</option><option value="concluido" ${f.status==="concluido"?"selected":""}>Concluídos</option><option value="cancelado" ${f.status==="cancelado"?"selected":""}>Cancelados</option></select></label>
   <label>Categoria<select id="af-cat"><option value="all">Todas</option>${cats.map(c=>`<option ${f.cat===c?"selected":""}>${esc(c)}</option>`).join("")}</select></label>
   <label>Produto<select id="af-prod"><option value="all">Todos</option>${prods.map(p=>`<option ${f.prod===p?"selected":""}>${esc(p)}</option>`).join("")}</select></label>
   <label class="grow">Buscar<input type="search" id="af-q" placeholder="Cliente, telefone ou nº do pedido" value="${esc(f.q)}"></label>`;
}
function drawAdmBody(){
  const f=A.adm; drawFilters();
  const lines=admLines();
  const m=new Map(); for(const l of lines){ const r=m.get(l.orderId)||{key:l.orderId,orderId:l.orderId,day:l.day,time:l.time,ts:l.ts,customer:l.customer,phone:l.phone,status:l.status,items:[],qty:0,sold:0,rev:0,cost:0,loss:0}; r.items.push(`${l.qty}× ${l.name}`); r.qty+=l.qty; r.sold+=l.sold; r.rev+=l.rev; r.cost+=l.cost; r.loss+=l.loss; m.set(l.orderId,r); }
  const orderRows=[...m.values()].map(r=>({...r,itemsText:r.items.join(", "),profit:r.rev-r.cost-r.loss}));
  const cols=f.view==="order"?ORDER_COLS:ITEM_COLS, rows=f.view==="order"?orderRows:lines;
  const c0=cols.find(x=>x.k===f.sort.k)||cols[1], key=c0.sort||c0.k, dir=f.sort.dir==="asc"?1:-1;
  const sorted=[...rows].sort((a,b)=>{const x=a[key],y=b[key]; return (typeof x==="number"?x-y:String(x).localeCompare(String(y),"pt-BR",{numeric:true}))*dir||(b.ts>a.ts?1:-1);});
  A.admSorted={cols,sorted};
  const totals=rows.reduce((t,r)=>({qty:t.qty+r.sold,rev:t.rev+r.rev,cost:t.cost+r.cost,loss:t.loss+r.loss,profit:t.profit+r.profit}),{qty:0,rev:0,cost:0,loss:0,profit:0});
  const done=lines.filter(l=>l.status==="concluido"), lost=lines.filter(l=>l.status==="cancelado"), sum=(arr,k)=>arr.reduce((s,l)=>s+l[k],0);
  const orders=new Set(done.map(l=>l.orderId)).size, rev=sum(done,"rev"), cost=sum(done,"cost"), loss=sum(lost,"loss"), below=done.filter(l=>l.profit<0);
  const kpi={orders,qty:sum(done,"sold"),rev,cost,loss,profit:rev-cost-loss,avg:orders?Math.round(rev/orders):0,lostOrders:new Set(lost.map(l=>l.orderId)).size,belowCount:below.length,belowSum:-sum(below,"profit")};
  const fmt=f.metric==="qty"?num:money, val=l=>f.metric==="rev"?l.rev:f.metric==="profit"?l.profit:f.metric==="loss"?l.loss:l.sold;
  const chartData=makeSeries(lines,f.chart,val,f.preset,f.from,f.to), costData=makeSeries(lines,f.costView,l=>l.cost,f.preset,f.from,f.to);
  const best=chartData.length?chartData.reduce((a,b)=>b.value>a.value?b:a):null, mName=METRICS.find(x=>x[0]===f.metric)[1], cName=CHARTS.find(x=>x[0]===f.chart)[1];
  $("#adm-body").innerHTML=`<section class="panel sheet-panel" aria-label="Planilha de pedidos"><div class="sheet-bar"><div class="seg" role="group" aria-label="Agrupar planilha"><button type="button" data-act="af-view" data-v="order" aria-pressed="${f.view==="order"}">Por pedido</button><button type="button" data-act="af-view" data-v="item" aria-pressed="${f.view==="item"}">Por item</button></div>
    <span class="muted">${num(rows.length)} ${f.view==="order"?"pedidos":"itens"}</span><button type="button" class="gold" data-act="copy-csv" ${rows.length?"":"disabled"}>Copiar planilha (CSV)</button></div>
   ${rows.length===0?'<p class="muted">Nenhum pedido com esses filtros. Amplie o período ou limpe a busca.</p>':`<div class="sheet" tabindex="0" role="region" aria-label="Tabela de pedidos, role para ver mais"><table><thead><tr>${cols.map(c=>`<th scope="col" class="${c.type==="money"||c.type==="num"?"num":""}" aria-sort="${f.sort.k===c.k?(f.sort.dir==="asc"?"ascending":"descending"):"none"}"><button type="button" data-act="af-sort" data-k="${c.k}">${c.label}<span aria-hidden="true">${f.sort.k===c.k?(f.sort.dir==="asc"?" ▲":" ▼"):""}</span></button></th>`).join("")}</tr></thead>
    <tbody>${sorted.slice(0,f.shown).map(r=>`<tr>${cols.map(c=>{const v=r[c.k]; return c.type==="money"?`<td class="num${(c.k==="profit"&&v<0)||(c.k==="loss"&&v>0)?" neg":""}">${money(v)}</td>`:c.type==="num"?`<td class="num">${v}</td>`:c.type==="date"?`<td>${br(v)}</td>`:c.type==="phone"?`<td>${phoneFmt(v)}</td>`:c.type==="status"?`<td><span class="chip ${v}">${STATUS[v]||v}</span></td>`:`<td class="${c.type==="long"?"long":""}" ${c.type==="long"?`title="${esc(v)}"`:""}>${esc(v)}</td>`}).join("")}</tr>`).join("")}</tbody>
    <tfoot><tr>${cols.map((c,i)=>i===0?`<td>Total</td>`:totals[c.k]!==undefined?`<td class="num">${c.type==="money"?money(totals[c.k]):num(totals[c.k])}</td>`:"<td></td>").join("")}</tr></tfoot></table></div>
    ${f.shown<sorted.length?`<button type="button" class="link more-rows" data-act="af-more">Mostrar mais (${num(sorted.length-f.shown)} restantes)</button>`:""}`}</section>
   <aside class="panel charts" aria-label="Gráficos"><dl class="kpis"><div><dt>Pedidos concluídos</dt><dd>${num(kpi.orders)}</dd></div><div><dt>Itens vendidos</dt><dd>${num(kpi.qty)}</dd></div><div><dt>Ticket médio</dt><dd>${money(kpi.avg)}</dd></div>
    <div><dt>Faturamento</dt><dd>${money(kpi.rev)}</dd></div><div><dt>Custos</dt><dd>${money(kpi.cost)}</dd></div><div class="loss"><dt>Prejuízo</dt><dd>${money(kpi.loss)}</dd></div>
    <div class="wide-kpi"><dt>Lucro líquido (faturamento − custos − prejuízo)</dt><dd class="${kpi.profit<0?"neg":""}">${money(kpi.profit)}</dd></div></dl>
    ${kpi.lostOrders>0?`<p class="muted small">${num(kpi.lostOrders)} ${kpi.lostOrders===1?"pedido cancelado":"pedidos cancelados"} no período (só entra como prejuízo o que já tinha sido produzido).</p>`:""}
    ${kpi.belowCount>0?`<p class="error small">${num(kpi.belowCount)} ${kpi.belowCount===1?"item vendido":"itens vendidos"} abaixo do custo, perdendo ${money(kpi.belowSum)}. Confira o preço na aba Produtos.</p>`:""}
    <div class="chart-controls"><label>Gráfico<select id="af-chart">${CHARTS.map(([id,l])=>`<option value="${id}" ${f.chart===id?"selected":""}>${l}</option>`).join("")}</select></label>
     <div class="seg" role="group" aria-label="Medida do gráfico">${METRICS.map(([id,l])=>`<button type="button" data-act="af-metric" data-v="${id}" aria-pressed="${f.metric===id}">${l}</button>`).join("")}</div></div>
    <h2 class="chart-title">${mName}: ${cName.toLowerCase()}</h2>
    ${chartData.length===0?'<p class="muted">Sem dados para mostrar com esses filtros.</p>':`${f.chart==="top"?hbar(chartData,fmt):vbar(chartData,fmt,`${mName} ${cName.toLowerCase()}`)}${best&&best.value>0?`<p class="muted small">Maior: ${esc(best.label)} com ${fmt(best.value)}. Total no gráfico: ${fmt(chartData.reduce((s,d)=>s+d.value,0))}.</p>`:""}`}
    <div class="sub-chart"><div class="sub-head"><h2 class="chart-title">Custos</h2><span class="muted small">Total: ${money(costData.reduce((s,d)=>s+d.value,0))}</span></div>
     <div class="seg" role="group" aria-label="Agrupar custos"><button type="button" data-act="af-cv" data-v="time" aria-pressed="${f.costView==="time"}">Por período</button><button type="button" data-act="af-cv" data-v="top" aria-pressed="${f.costView==="top"}">Por produto</button></div>
     ${costData.length===0||costData.every(d=>d.value===0)?'<p class="muted small">Sem custos para mostrar. Cadastre o custo dos produtos na aba Produtos.</p>':f.costView==="top"?hbar(costData,money,"gold"):vbar(costData,money,"Custos por período","gold")}</div></aside>`;
}
ACT["af-preset"]=a=>{ A.adm.preset=a.dataset.v; drawAdmBody(); };
ACT["af-view"]=a=>{ A.adm.view=a.dataset.v; A.adm.shown=200; drawAdmBody(); };
ACT["af-sort"]=a=>{ const s=A.adm.sort, k=a.dataset.k; A.adm.sort={k,dir:s.k===k&&s.dir==="desc"?"asc":"desc"}; drawAdmBody(); };
ACT["af-more"]=()=>{ A.adm.shown+=200; drawAdmBody(); };
ACT["af-metric"]=a=>{ A.adm.metric=a.dataset.v; drawAdmBody(); };
ACT["af-cv"]=a=>{ A.adm.costView=a.dataset.v; drawAdmBody(); };
ACT["copy-csv"]=()=>{
  const {cols,sorted}=A.admSorted, txt=csvText(cols,sorted);
  const fallback=()=>{ openDlg(`${dlgTop("Planilha (CSV)")}<p class="muted">Selecione tudo, copie e cole no Excel ou Planilhas Google.</p><textarea id="csv-box" readonly rows="10" style="width:100%;font:12px monospace"></textarea><button type="button" class="primary" data-dx>Fechar</button>`); const t=$("#csv-box"); t.value=txt; t.focus(); t.select(); };
  try{ navigator.clipboard.writeText(txt).then(()=>toast("Planilha copiada."),fallback); }catch(e){ fallback(); }
};
const filterChg={"af-status":"status","af-cat":"cat","af-prod":"prod"};
Object.entries(filterChg).forEach(([id,k])=>{ CHG[id]=t=>{ A.adm[k]=t.value; A.adm.shown=200; drawAdmBody(); }; });
CHG["af-chart"]=t=>{ A.adm.chart=t.value; drawAdmBody(); };
CHG["af-from"]=t=>{ A.adm.from=t.value; drawAdmBody(); };
CHG["af-to"]=t=>{ A.adm.to=t.value; drawAdmBody(); };
INP["af-q"]=t=>{ A.adm.q=t.value; const pos=t.selectionStart; drawAdmBody(); const n=$("#af-q"); n.focus(); n.setSelectionRange(pos,pos); };

