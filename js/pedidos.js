/* ===================== PEDIDOS ===================== */
const OVIEWS=[["open","Em andamento"],["done","Concluídos"],["canceled","Cancelados"]];
const OSTATUS={open:"novo",done:"concluido",canceled:"cancelado"};
const OEMPTY={open:"Nenhum pedido em andamento. Novos pedidos aparecem aqui.",done:"Nenhum pedido concluído ainda.",canceled:"Nenhum pedido cancelado."};
const dlvLabel=v=>v==="entrega"?"Entrega":v==="retirada"?"Retirada":"";
function vPedidos(){
  const counts={open:0,done:0,canceled:0}; store.orders.forEach(o=>counts[Object.keys(OSTATUS).find(k=>OSTATUS[k]===o.status)]++);
  const orders=store.orders.filter(o=>o.status===OSTATUS[A.ov]).sort((a,b)=>b.created_at.localeCompare(a.created_at));
  const cur=orders.find(o=>o.id===A.openId);
  return `<h1 class="title">Pedidos</h1>
  <div class="seg" role="group" aria-label="Filtrar pedidos">${OVIEWS.map(([id,l])=>`<button type="button" data-act="ov" data-v="${id}" aria-pressed="${A.ov===id}">${l} (${counts[id]})</button>`).join("")}</div>
  <div class="orders${cur?" with-ticket":""}">
   <section class="panel orders-list" aria-label="Lista de pedidos">${orders.length===0?`<p class="muted">${OEMPTY[A.ov]}</p>`:`<ul>${orders.map(o=>`
    <li class="${o.id===A.openId?"active":""}"><button type="button" class="order-main" data-act="open-order" data-id="${o.id}" aria-pressed="${o.id===A.openId}" aria-label="Ver detalhes do pedido ${o.id}, ${esc(o.customer_name)}">
      <span class="thumbs" aria-hidden="true">${o.items.slice(0,3).map(i=>`<img src="${i.image}" alt="">`).join("")}${o.items.length>3?`<span class="more">+${o.items.length-3}</span>`:""}</span>
      <span class="order-info"><strong>#${o.id} · ${esc(o.customer_name)}</strong><span class="order-items">${esc(summary(o))}</span>
      <span class="order-meta">${fmtWhen(o.created_at)} · ${money(o.total_cents)}${o.delivery_type?` · ${dlvLabel(o.delivery_type)}`:""}${o.delivery_at?` · agendado ${fmtWhen(o.delivery_at)}`:""}${o.status==="cancelado"&&o.cancel_loss?" · prejuízo registrado":""}</span></span>
      ${o.delivery_at?'<span class="order-badge">Agendado</span>':""}</button>
     <span class="order-actions">${A.ov==="open"?`<button type="button" class="green" data-act="set-status" data-id="${o.id}" data-s="concluido">Concluir pedido</button><button type="button" class="danger-btn" data-act="cancel-order" data-id="${o.id}">Cancelar</button>`:`<button type="button" class="link" data-act="set-status" data-id="${o.id}" data-s="novo">Reabrir</button>`}</span></li>`).join("")}</ul>`}</section>
   ${cur?ticket(cur):""}</div>`;
}
function ticket(o){
  const pm=o.payment_method==="cartao"?(o.delivery_type==="entrega"?"Cartão na entrega":"Cartão na retirada"):o.payment_method==="dinheiro"?(o.delivery_type==="entrega"?"Dinheiro na entrega":"Dinheiro na retirada"):"PIX";
  const ps=o.payment_status==="paid"?"Pago":o.payment_status==="na_entrega"?"A pagar na entrega":"A pagar na retirada";
  return `<aside class="ticket" aria-label="Pedido ${o.id}"><div class="ticket-top"><h2>Pedido #${o.id}</h2><button type="button" class="icon-btn" data-act="close-ticket" aria-label="Fechar detalhes">×</button></div>
   <p class="ticket-meta">${fmtWhen(o.created_at)}</p>
   ${o.status==="cancelado"?`<p class="cancel-note" role="status">Pedido cancelado. ${o.cancel_loss?"O custo foi contado como prejuízo.":"Nenhum custo foi contado."}</p>`:""}
   <dl class="client"><div><dt>Cliente</dt><dd>${esc(o.customer_name)}</dd></div><div><dt>Telefone</dt><dd><a href="https://wa.me/55${o.customer_phone.replace(/^55/,"")}" target="_blank" rel="noreferrer">${phoneFmt(o.customer_phone)}</a></dd></div></dl>
   <dl class="delivery"><div><dt>Pagamento</dt><dd>${pm}</dd></div><div><dt>Status do pagamento</dt><dd>${ps}</dd></div></dl>
   ${(o.delivery_at||o.delivery_type||o.delivery_address)?`<dl class="delivery">${o.delivery_at?`<div><dt>Agendado para</dt><dd>${fmtWhen(o.delivery_at)}</dd></div>`:""}${o.delivery_type?`<div><dt>Forma de recebimento</dt><dd>${dlvLabel(o.delivery_type)}</dd></div>`:""}${o.delivery_address?`<div class="wide"><dt>Endereço de entrega</dt><dd>${esc(o.delivery_address)}</dd></div>`:""}</dl>`:""}
   <ul class="prod-list">${o.items.map(i=>`<li><img src="${i.image}" alt=""><div><strong><span class="qty">${i.qty}×</span> ${esc(i.name)}</strong>${i.addons.length?`<p class="adds">Adicionais: ${i.addons.map(a=>esc(a.name)).join(", ")}</p>`:""}${i.note?`<p class="note"><b>Observação:</b> ${esc(i.note)}</p>`:""}</div><span class="line-total">${money(lineTotal(i))}</span></li>`).join("")}</ul>
   <p class="ticket-total"><span>Total</span><strong>${money(o.total_cents)}</strong></p>
   ${o.status==="novo"?`<button type="button" class="green" data-act="set-status" data-id="${o.id}" data-s="concluido">Concluir pedido</button><button type="button" class="danger-btn wide" data-act="cancel-order" data-id="${o.id}">Cancelar pedido</button>`:`<button type="button" class="link" data-act="set-status" data-id="${o.id}" data-s="novo">Reabrir pedido</button>`}</aside>`;
}
function setOrderStatus(id,status,loss=false){
  const o=store.orders.find(x=>x.id===id); if(!o) return;
  if(status==="cancelado"&&!loss) o.items.forEach(i=>{ const p=store.products.find(x=>x.id===i.product_id); if(p&&p.stock!==null) p.stock+=i.qty; });
  o.status=status; o.cancel_loss=status==="cancelado"&&loss;
  if(A.openId===id) A.openId=null; drawTab();
}
ACT["ov"]=a=>{ A.ov=a.dataset.v; A.openId=null; drawTab(); };
ACT["open-order"]=a=>{ const id=+a.dataset.id; A.openId=A.openId===id?null:id; drawTab(); };
ACT["close-ticket"]=()=>{ A.openId=null; drawTab(); };
ACT["set-status"]=a=>setOrderStatus(+a.dataset.id,a.dataset.s);
ACT["cancel-order"]=a=>{
  const o=store.orders.find(x=>x.id===+a.dataset.id);
  openDlg(`${dlgTop(`Cancelar pedido #${o.id}?`)}<p>${esc(o.customer_name)}: ${esc(summary(o))}</p>
    <label class="check"><input type="checkbox" id="cx-lost"><span>O pedido já foi produzido: contar o custo como prejuízo</span></label>
    <p class="muted small" id="cx-note">Se o produto controla estoque, as unidades voltam ao estoque.</p>
    <div class="row"><button type="button" class="danger-btn solid" data-cx-ok>Cancelar pedido</button><button type="button" class="link" data-dx>Voltar</button></div>`,
    e=>{ if(e.target.id==="cx-lost") $("#cx-note").textContent=e.target.checked?"O custo dos itens entra como prejuízo no Administrativo e o estoque não volta.":"Se o produto controla estoque, as unidades voltam ao estoque.";
         if(e.target.closest("[data-cx-ok]")){ const lost=$("#cx-lost").checked; adlg.close(); setOrderStatus(o.id,"cancelado",lost); } });
};

