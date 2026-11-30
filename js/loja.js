/* ===================== LOJA ===================== */
let lines = [], keySeq = 1;
let form = {name:"",phone:""}, when = {mode:"now",date:"",time:"",type:"retirada",address:""}, payment = "dinheiro";
let done = null, error = "";

(function(){
  let html = "";
  for (let i=0;i<260;i++){ const s=1.5+Math.random()*5; html+=`<span style="left:${(Math.random()*100).toFixed(1)}%;top:${(Math.random()*100).toFixed(1)}%;width:${s.toFixed(1)}px;height:${s.toFixed(1)}px;opacity:${(0.12+s/6.5*0.05+Math.random()*0.03).toFixed(3)}"></span>`; }
  $("#dots").innerHTML = html;
})();

function toast(msg){ const t=$("#toast"); t.textContent=msg; clearTimeout(toast.t); toast.t=setTimeout(()=>t.textContent="",2200); }

function card(p){
  return `<article class="product"><img src="${p.image}" alt="${esc(p.name)}" loading="lazy">
    <div class="product-content"><h4>${esc(p.name)}</h4>
    <div class="product-bottom"><strong>${money(p.price_cents)}</strong>
    <button class="button" data-add="${p.id}" aria-label="Adicionar ${esc(p.name)} ao carrinho">ADICIONAR</button></div></div></article>`;
}
function renderMenu(){
  const shown = store.products.filter(visible).sort((a,b)=>a.sort-b.sort);
  const featured = shown.filter(p=>p.featured);
  $("#featured").innerHTML = featured.length ? `<h2>Destaques</h2><div class="grid">${featured.map(card).join("")}</div>` : "";
  $("#featured").hidden = !featured.length;
  const cats = [...store.categories].sort((a,b)=>a.sort-b.sort);
  $("#menu").innerHTML = shown.length ? cats.map(c=>{
    const items = shown.filter(p=>p.category_id===c.id); if(!items.length) return "";
    return `<h3 class="category">${esc(c.name)}</h3><div class="grid">${items.map(card).join("")}</div>`;
  }).join("") : `<p class="menu-empty">Nenhum produto disponível no momento.</p>`;
}
document.addEventListener("click",e=>{ const b=e.target.closest("[data-add]"); if(!b) return; const p=P(+b.dataset.add); p.addons.length?openAddon(p):add(p.id); });

const unit = l => { const p=P(l.id); return p.price_cents + p.addons.filter(a=>l.addons.includes(a.id)).reduce((s,a)=>s+a.price_cents,0); };
const count = () => lines.reduce((s,l)=>s+l.qty,0);
function add(id,addons=[],note=""){
  const sig=[...addons].sort().join();
  const same=lines.find(l=>l.id===id&&[...l.addons].sort().join()===sig&&l.note===note);
  if(same) same.qty++; else lines.push({key:keySeq++,id,qty:1,addons,note});
  updateCount(); toast("Produto adicionado ao carrinho.");
}
function updateCount(){ $("#cart-link").textContent=`Carrinho (${count()})`; }

function pills(addons,selected,attr){
  if(!addons.length) return "";
  return `<p class="sub">Adicionais</p><div class="pills">${addons.map(a=>{
    const on=selected.includes(a.id);
    return `<button type="button" class="pill" aria-pressed="${on}" ${a.priced?"":"disabled"} ${attr}="${a.id}"><span>${esc(a.name)} (${!a.priced?"preço a definir":a.price_cents?"+"+money(a.price_cents):"grátis"})</span><b aria-hidden="true">${on?"✓":"+"}</b></button>`;}).join("")}</div>`;
}

function openAddon(p){
  const dlg=$("#dlg-addon"); let sel=[], note="";
  const draw=()=>{
    const total=p.price_cents+p.addons.filter(a=>sel.includes(a.id)).reduce((s,a)=>s+a.price_cents,0);
    dlg.innerHTML=`<div class="cart-top"><h2 id="addon-title">${esc(p.name)}</h2><button class="close" data-x aria-label="Fechar">×</button></div>
      <p>Preço: <strong>${money(p.price_cents)}</strong></p>${pills(p.addons,sel,"data-pill")}
      <label class="obs" for="addon-note">Observações</label>
      <textarea id="addon-note" class="obs-input" maxlength="200" placeholder="Ex: Sem cebola">${esc(note)}</textarea>
      <p class="total">Total: ${money(total)}</p><button class="button" data-ok>Adicionar ao Carrinho</button>`;
  };
  dlg.onclick=e=>{
    if(e.target===dlg||e.target.closest("[data-x]")) return dlg.close();
    const pill=e.target.closest("[data-pill]");
    if(pill){ note=$("#addon-note").value; const id=+pill.dataset.pill; sel=sel.includes(id)?sel.filter(x=>x!==id):[...sel,id]; draw(); return; }
    if(e.target.closest("[data-ok]")){ add(p.id,sel,$("#addon-note").value.trim()); dlg.close(); }
  };
  draw(); dlg.showModal();
}

const todaySP = () => ({Sun:0,Mon:1,Tue:2,Wed:3,Thu:4,Fri:5,Sat:6})[new Intl.DateTimeFormat("en-US",{timeZone:TZ,weekday:"short"}).format(new Date())];
$("#open-hours").onclick=()=>{
  const dlg=$("#dlg-hours"), today=todaySP();
  dlg.innerHTML=`<div class="cart-top"><h2 id="hours-title">Horários de atendimento</h2><button class="close" data-x aria-label="Fechar">×</button></div>
    <p>Pedidos imediatos só são aceitos nos dias e horários abaixo. Você também pode agendar para um horário de funcionamento.</p>
    <ul class="hours">${[1,2,3,4,5,6,0].map(wd=>{const d=store.hours.find(x=>x.weekday===wd);
      return `<li class="${(!d.open?"closed ":"")+(wd===today?"today":"")}"><span>${WEEKDAYS[wd]}${wd===today?'<em class="today-tag">hoje</em>':""}</span><span class="hours-time">${d.open?`${d.open_time} – ${d.close_time}`:"Fechado"}</span></li>`;}).join("")}</ul>
    <p><button class="button" data-x>Fechar</button></p>`;
  dlg.onclick=e=>{ if(e.target===dlg||e.target.closest("[data-x]")) dlg.close(); };
  dlg.showModal();
};

const pad=n=>String(n).padStart(2,"0");
const todayInput=()=>{const d=new Date();return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;};
const weekdayOf=v=>{const [y,m,d]=v.split("-").map(Number);return new Date(y,m-1,d).getDay();};
const minutesOf=v=>{const [h,m]=v.split(":").map(Number);return h*60+m;};
function insideHours(date,time){
  if(!date||!time) return true;
  const wd=weekdayOf(date), min=minutesOf(time);
  const openIn=(row,prev=false)=>{
    if(!row?.open) return false;
    const o=minutesOf(row.open_time), c=minutesOf(row.close_time);
    if(o===c) return false;
    if(o<c) return !prev&&min>=o&&min<c;
    return prev?min<c:min>=o;
  };
  return openIn(store.hours.find(h=>h.weekday===wd)) || openIn(store.hours.find(h=>h.weekday===(wd+6)%7),true);
}
// aberto agora (fuso de São Paulo)?
function openNow(){
  const parts=new Intl.DateTimeFormat("en-GB",{timeZone:TZ,hour:"2-digit",minute:"2-digit",hour12:false}).formatToParts(new Date());
  const t=`${parts.find(p=>p.type==="hour").value.replace("24","00")}:${parts.find(p=>p.type==="minute").value}`;
  const d=new Date(new Date().toLocaleString("en-US",{timeZone:TZ}));
  const key=`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
  return insideHours(key,t);
}

function renderCart(){
  lines = lines.filter(l=>store.products.some(p=>p.id===l.id));
  const p=$("#cartpanel"), c=count();
  const head=`<h1 class="cart-title"><span class="cart-icon" aria-hidden="true"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.6 12.4a1 1 0 0 0 1 .8H18a1 1 0 0 0 1-.8L20.6 8H6"/></svg>${c>0?`<span class="badge">${c}</span>`:""}</span>Meu carrinho</h1>`;
  if(done){
    const pay = done.payment==="cartao"?"cartão":"dinheiro";
    p.innerHTML=head+`<p class="success">Pedido #${done.id} recebido! Total: ${money(done.total)}.</p>
      <p class="success">Pagamento: ${pay} ${done.type==="entrega"?"na entrega":"na retirada"}.</p>
      <p class="success">${done.at?`Agendado para ${esc(done.at)}.`:"Vamos preparar o seu pedido o quanto antes."}</p>
      <a class="button" href="#cardapio" data-go="menu">Voltar ao cardápio</a>`;
    return;
  }
  if(!lines.length){ p.innerHTML=head+`<p>Seu carrinho está vazio.</p><a class="button" href="#cardapio" data-go="menu">Ver cardápio</a>`; return; }
  const total=lines.reduce((s,l)=>s+unit(l)*l.qty,0);
  const day = when.date ? store.hours.find(h=>h.weekday===weekdayOf(when.date)) : null;
  const dlv = when.type==="entrega"?"na entrega":"na retirada";
  p.innerHTML=head+`<form id="cartform" novalidate>
    ${lines.map(l=>{const pr=P(l.id);return `<div class="cart-item" data-key="${l.key}">
      <div class="cart-line"><div class="item-head"><img class="thumb" src="${pr.image}" alt=""><div><strong>${esc(pr.name)}</strong><div>Preço: ${money(unit(l))}</div></div></div>
      <div class="quantity"><button type="button" data-dec aria-label="Diminuir quantidade de ${esc(pr.name)}">−</button><span aria-live="polite">${l.qty}</span><button type="button" data-inc ${l.qty>=50?"disabled":""} aria-label="Aumentar quantidade de ${esc(pr.name)}">+</button></div>
      <strong>${money(unit(l)*l.qty)}</strong></div>
      ${pills(pr.addons,l.addons,"data-cpill")}
      <label class="obs" for="note-${l.key}">Observações</label>
      <textarea id="note-${l.key}" class="obs-input" data-note maxlength="200" placeholder="Ex: Sem cebola">${esc(l.note)}</textarea>
      <p><button type="button" class="link-btn" data-rm>Remover item</button></p></div>`;}).join("")}
    <p class="total">Total: ${money(total)}</p>
    <label class="field" for="f-name">Nome<input id="f-name" required autocomplete="name" maxlength="80" value="${esc(form.name)}"></label>
    <label class="field" for="f-phone">Telefone com DDD<input id="f-phone" required type="tel" autocomplete="tel" inputmode="tel" value="${esc(form.phone)}"></label>
    <section class="schedule" aria-labelledby="schedule-title"><h3 id="schedule-title">Quando receber?</h3>
      <div class="schedule-mode" role="group" aria-label="Horário do pedido">
        <button type="button" data-mode="now" aria-pressed="${when.mode==="now"}">O quanto antes</button>
        <button type="button" data-mode="later" aria-pressed="${when.mode==="later"}">Agendar</button></div>
      ${when.mode==="later"?`<div class="schedule-fields">
        <label class="field" for="f-date">Data<input id="f-date" type="date" min="${todayInput()}" value="${when.date}"></label>
        <label class="field" for="f-time">Horário<input id="f-time" type="time" value="${when.time}"></label></div>
        ${when.date?`<p class="schedule-hint" role="status">${day?.open?`${WEEKDAYS[day.weekday]}: atendemos das ${day.open_time} às ${day.close_time}.`:`${WEEKDAYS[weekdayOf(when.date)]}: fechado.`}</p>`:""}`:""}
      <fieldset class="choice-group"><legend>Forma de recebimento</legend>
        <label class="choice"><input type="radio" name="dt" value="retirada" ${when.type==="retirada"?"checked":""}>Retirada</label>
        <label class="choice"><input type="radio" name="dt" value="entrega" ${when.type==="entrega"?"checked":""}>Entrega</label></fieldset>
      <fieldset class="choice-group"><legend>Forma de pagamento</legend>
        <label class="choice"><input type="radio" name="pm" value="dinheiro" ${payment==="dinheiro"?"checked":""}>Dinheiro ${dlv}</label>
        <label class="choice"><input type="radio" name="pm" value="cartao" ${payment==="cartao"?"checked":""}>Cartão ${dlv}</label>
        <label class="choice muted" title="Aguardando configuração do PagBank"><input type="radio" name="pm" value="pix" disabled>PIX online (em configuração)</label>
        <p class="schedule-hint">O PIX será liberado assim que as credenciais do PagBank forem configuradas.</p></fieldset>
      ${when.type==="entrega"?`<label class="field" for="f-addr">Endereço de entrega<input id="f-addr" maxlength="255" placeholder="Rua, número, bairro e complemento" value="${esc(when.address)}"></label>`:""}
    </section>
    ${error?`<p class="error" role="alert">${esc(error)}</p>`:""}
    <p><button class="button" type="submit">${when.mode==="later"?"Agendar pedido":"Finalizar pedido"}</button></p></form>`;
}
const cartPanel=$("#cartpanel");
cartPanel.addEventListener("click",e=>{
  const item=e.target.closest("[data-key]"), l=item&&lines.find(x=>x.key===+item.dataset.key);
  const redraw=()=>{renderCart();updateCount();};
  if(e.target.closest("[data-inc]")&&l){ l.qty=Math.min(50,l.qty+1); redraw(); }
  else if(e.target.closest("[data-dec]")&&l){ l.qty>1?l.qty--:lines=lines.filter(x=>x!==l); redraw(); }
  else if(e.target.closest("[data-rm]")&&l){ lines=lines.filter(x=>x!==l); redraw(); }
  else if(e.target.closest("[data-cpill]")&&l){ const id=+e.target.closest("[data-cpill]").dataset.cpill; l.addons=l.addons.includes(id)?l.addons.filter(a=>a!==id):[...l.addons,id]; redraw(); }
  else if(e.target.closest("[data-mode]")){ when.mode=e.target.closest("[data-mode]").dataset.mode; error=""; renderCart(); }
});
cartPanel.addEventListener("input",e=>{
  const t=e.target;
  if(t.matches("[data-note]")) lines.find(x=>x.key===+t.closest("[data-key]").dataset.key).note=t.value;
  else if(t.id==="f-name") form.name=t.value; else if(t.id==="f-phone") form.phone=t.value;
  else if(t.id==="f-addr") when.address=t.value; else if(t.id==="f-time") when.time=t.value;
});
cartPanel.addEventListener("change",e=>{
  const t=e.target;
  if(t.id==="f-date"){ when.date=t.value; renderCart(); }
  else if(t.name==="dt"){ when.type=t.value; renderCart(); }
  else if(t.name==="pm") payment=t.value;
});
cartPanel.addEventListener("submit",e=>{
  e.preventDefault(); error="";
  const phone=form.phone.replace(/\D/g,"");
  if(!form.name.trim()||phone.length<10) error="Informe o nome e o telefone com DDD.";
  else if(when.mode==="later"&&(!when.date||!when.time)) error="Escolha a data e o horário do pedido.";
  else if(when.mode==="later"&&!insideHours(when.date,when.time)) error="Escolha um horário dentro dos nossos horários de funcionamento.";
  else if(when.mode==="now"&&!openNow()) error="Estamos fechados agora. Agende o pedido para um horário de funcionamento.";
  else if(when.type==="entrega"&&!when.address.trim()) error="Informe o endereço de entrega.";
  else {
    for(const l of lines){ const pr=store.products.find(x=>x.id===l.id); const qty=lines.filter(x=>x.id===l.id).reduce((s,x)=>s+x.qty,0);
      if(!visible(pr)) { error=`${pr.name} não está disponível no momento.`; break; }
      if(pr.stock!==null&&qty>pr.stock){ error=`Estoque insuficiente de ${pr.name} (restam ${pr.stock}).`; break; } }
  }
  if(error){ renderCart(); return; }
  const items=lines.map((l,i)=>{ const pr=P(l.id); const ads=pr.addons.filter(a=>l.addons.includes(a.id));
    return {id:i+1,product_id:pr.id,name:pr.name,image:pr.image,category:pr.category_id,category_name:pr.category_name,qty:l.qty,unit_price_cents:pr.price_cents,unit_cost_cents:pr.cost_cents,note:l.note,
      addons:ads.map(a=>({name:a.name,price_cents:a.price_cents,cost_cents:a.cost_cents}))}; });
  const total=lines.reduce((s,l)=>s+unit(l)*l.qty,0);
  lines.forEach(l=>{ const pr=store.products.find(x=>x.id===l.id); if(pr.stock!==null) pr.stock=Math.max(0,pr.stock-l.qty); });
  const id=Math.max(0,...store.orders.map(o=>o.id))+1;
  store.orders.push({id,customer_name:form.name.trim(),customer_phone:phone,created_at:new Date().toISOString(),status:"novo",cancel_loss:false,
    payment_method:payment,payment_status:when.type==="entrega"?"na_entrega":"na_retirada",delivery_type:when.type,
    delivery_at:when.mode==="later"?new Date(`${when.date}T${when.time}:00`).toISOString():null,
    delivery_address:when.type==="entrega"?when.address.trim():null,note:"",items,total_cents:total});
  const at = when.mode==="later" ? new Date(`${when.date}T${when.time}:00`).toLocaleString("pt-BR",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"}) : null;
  done={id,total,payment,type:when.type,at};
  lines=[]; updateCount(); renderCart(); renderMenu();
});

function showSite(v){
  const cart=v==="cart";
  $("#home").hidden=cart; $("#cartview").hidden=!cart;
  if(cart) renderCart(); else done=null;
}
function go(target){
  if(target==="cart"){ showSite("cart"); window.scrollTo(0,0); return; }
  showSite("home"); renderMenu();
  const id={home:"inicio",menu:"cardapio",about:"sobre",contact:"contato"}[target];
  requestAnimationFrame(()=>{ if(target==="home") window.scrollTo(0,0); else document.getElementById(id)?.scrollIntoView(); });
}
document.addEventListener("click",e=>{ const a=e.target.closest("[data-go]"); if(!a) return; e.preventDefault(); if(location.hash==="#admin") location.hash=""; setMode(false); go(a.dataset.go); });
function checkFooter(){
  const max=document.documentElement.scrollHeight-window.innerHeight, y=window.scrollY, f=$("#footrev");
  f.classList.toggle("revealed", max<=0 || y>=max*(f.classList.contains("revealed")?0.94:0.98));
}
addEventListener("scroll",checkFooter,{passive:true}); addEventListener("resize",checkFooter);
