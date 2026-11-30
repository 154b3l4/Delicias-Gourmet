/* ===================== PRODUTOS ===================== */
const BLANK={name:"",category_id:"",price:"",cost:"0,00",track:false,stock:"0",available:true,featured:false,addons:[],image:""};
const toForm=p=>({name:p.name,category_id:String(p.category_id),price:fromCents(p.price_cents),cost:fromCents(p.cost_cents),track:p.stock!==null,stock:String(p.stock??0),available:p.available,featured:!!p.featured,addons:p.addons.map(a=>({...a})),image:p.image});
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function stats(pid){ let sold=0,rev=0,cost=0; for(const o of store.orders){ if(o.status!=="concluido") continue; for(const i of o.items){ if(i.product_id!==pid) continue;
  sold+=i.qty; rev+=i.qty*(i.unit_price_cents+i.addons.reduce((s,a)=>s+a.price_cents,0)); cost+=i.qty*(i.unit_cost_cents+i.addons.reduce((s,a)=>s+a.cost_cents,0)); } } return {sold,rev,cost}; }
function pcard(p,active){ return `<article class="pcard${active?" active":""}${p.available?"":" off"}"><img src="${p.image}" alt=""><div class="pcard-cap"><div><strong>${esc(p.name)}</strong><span>${money(p.price_cents)}</span></div><button type="button" class="edit" data-act="prod-edit" data-id="${p.id}" aria-label="Editar ${esc(p.name)}" aria-pressed="${active}">EDITAR</button></div></article>`; }
function vProdutos(){
  const ps=[...store.products].sort((a,b)=>a.sort-b.sort);
  return `<h1 class="title">Gerenciamento Delícias Gourmet</h1><section class="panel big" aria-label="Produtos"><div class="pgrid">${ps.map(p=>pcard(p,p.id===A.sel)).join("")}</div>
   ${A.sel===null?`<div class="empty"><p class="muted">Escolha um produto em “Editar” para alterar preço, adicionais e estoque.</p><button type="button" class="gold" data-act="prod-new">ADICIONAR PRODUTO <b aria-hidden="true">+</b></button></div>`:editor()}</section>`;
}
function numbersHtml(){
  const f=A.form, pc=toCents(f.price), cc=toCents(f.cost), up=pc!==null&&cc!==null?pc-cc:null, cur=store.products.find(p=>p.id===A.sel), st=cur?stats(cur.id):null;
  return `<div><dt>Valor bruto (unidade)</dt><dd>${pc!==null?money(pc):"—"}</dd></div><div><dt>Lucro líquido (unidade)</dt><dd class="${up<0?"neg":""}">${up!==null?money(up):"—"}</dd></div>
   ${st?`<div><dt>Produtos vendidos</dt><dd>${st.sold}</dd></div><div><dt>Total valor bruto</dt><dd>${money(st.rev)}</dd></div><div><dt>Total soma dos custos</dt><dd>${money(st.cost)}</dd></div><div><dt>Lucro líquido total</dt><dd class="${st.rev-st.cost<0?"neg":""}">${money(st.rev-st.cost)}</dd></div>`:""}`;
}
function editor(){
  const f=A.form, cur=store.products.find(p=>p.id===A.sel), pc=toCents(f.price);
  const chosen=f.addons.map(l=>{const a=store.addons.find(x=>x.id===l.addon_id);return a?{...a,...l}:null}).filter(Boolean);
  const dirty=!same(f,A.base);
  return `<div class="editor" id="editor"><div class="pcard preview">${f.image?`<img id="pv-img" src="${f.image}" alt="">`:'<div class="no-photo" id="pv-img">Sem foto</div>'}<div class="pcard-cap"><div><strong id="pv-name">${esc(f.name||"Novo produto")}</strong><span id="pv-price">${pc!==null?money(pc):"—"}</span></div></div></div>
  <form class="box" id="prod-form" novalidate><h2>${A.sel==="new"?"Novo produto":`Editando: ${esc(cur.name)}`}</h2>
   <div class="fields"><label class="f-name">Nome do produto<input id="pf-name" required maxlength="80" value="${esc(f.name)}"></label>
    <label>Categoria<select id="pf-cat">${store.categories.length===0?'<option value="">Cadastre uma categoria</option>':""}${store.categories.map(c=>`<option value="${c.id}" ${String(c.id)===f.category_id?"selected":""}>${esc(c.name)}</option>`).join("")}</select></label>
    <label>Preço de venda (R$)<input id="pf-price" inputmode="decimal" placeholder="0,00" value="${esc(f.price)}"></label>
    <label>Custo por unidade (R$)<input id="pf-cost" inputmode="decimal" placeholder="0,00" value="${esc(f.cost)}"></label>
    <div class="f-name photo-field"><span>Foto do produto</span><div class="photo-row"><label class="gold file-btn">${f.image?"Trocar foto":"Escolher foto"}<input type="file" class="file-input" id="pf-photo" accept="image/jpeg,image/png,image/webp"></label><span class="muted">JPG, PNG ou WebP. A foto é reduzida automaticamente. Vale ao salvar.</span></div></div></div>
   <div class="group"><div class="group-head"><h3 id="add-h">Adicionais</h3><button type="button" class="round-add" data-act="pick-addons" aria-label="Escolher adicionais deste produto"><b aria-hidden="true">+</b></button></div>
    ${chosen.length?`<ul class="chips" aria-labelledby="add-h">${chosen.map(a=>`<li>${esc(a.name)} <em>${a.priced?`+${money(a.price_cents)}`:"(a definir)"}</em></li>`).join("")}</ul>`:'<p class="muted">Nenhum adicional neste produto.</p>'}</div>
   <div class="group"><h3>Estoque</h3><label class="check"><input type="checkbox" id="pf-track" ${f.track?"checked":""}> <span>Controlar estoque deste produto</span></label>
    ${f.track?`<div class="stepper"><button type="button" data-act="stk-" aria-label="Diminuir estoque">−</button><input id="pf-stock" aria-label="Unidades em estoque" inputmode="numeric" value="${esc(f.stock)}"><button type="button" data-act="stk+" aria-label="Aumentar estoque">+</button><span class="muted">unidades. Pedidos baixam o estoque e, em 0, o produto sai do cardápio.</span></div>`:'<p class="muted">Sem controle: o produto aparece enquanto estiver disponível.</p>'}
    <label class="switch"><input type="checkbox" role="switch" id="pf-av" ${f.available?"checked":""}><span>${f.available?"Disponível no cardápio":"Indisponível no cardápio"}</span></label>
    <label class="switch"><input type="checkbox" role="switch" id="pf-ft" ${f.featured?"checked":""}><span>${f.featured?"Em destaque na página inicial":"Sem destaque"}</span></label></div>
   <dl class="numbers" id="pf-numbers">${numbersHtml()}</dl>
   <p class="st" role="status" aria-live="polite">${A.err?`<span class="error">${esc(A.err)}</span>`:esc(A.msg)}</p>
   <div class="actions"><button type="button" class="gold" data-act="prod-new">ADICIONAR PRODUTO <b aria-hidden="true">+</b></button><button class="primary save" ${!dirty&&A.sel!=="new"?"disabled":""}>SALVAR</button></div></form></div>`;
}
function openProd(id,f){ A.sel=id; A.form=f; A.base=JSON.parse(JSON.stringify(f)); A.msg=A.err=""; A.discard=null; drawTab(); setTimeout(()=>$("#editor")?.scrollIntoView({behavior:"smooth",block:"nearest"}),0); }
function guard(target){ if(!A.form||same(A.form,A.base)||A.discard===target) return true; A.discard=target; A.err="Há alterações não salvas. Clique de novo para descartá-las."; A.msg=""; drawTab(); return false; }
ACT["prod-edit"]=a=>{ const id=+a.dataset.id; if(id===A.sel) return; if(guard(id)) openProd(id,toForm(store.products.find(p=>p.id===id))); };
ACT["prod-new"]=()=>{ if(!guard("new")) return; const c=[...store.categories].sort((x,y)=>x.sort-y.sort)[0]; openProd("new",{...BLANK,category_id:c?String(c.id):""}); };
ACT["stk-"]=()=>{ A.form.stock=String(Math.max(0,(Number(A.form.stock)||0)-1)); drawTab(); };
ACT["stk+"]=()=>{ A.form.stock=String((Number(A.form.stock)||0)+1); drawTab(); };
const liveNums=()=>{ $("#pf-numbers").innerHTML=numbersHtml(); const pc=toCents(A.form.price); $("#pv-price").textContent=pc!==null?money(pc):"—"; };
INP["pf-name"]=t=>{ A.form.name=t.value; $("#pv-name").textContent=t.value||"Novo produto"; };
INP["pf-price"]=t=>{ A.form.price=t.value; liveNums(); };
INP["pf-cost"]=t=>{ A.form.cost=t.value; liveNums(); };
INP["pf-stock"]=t=>{ A.form.stock=t.value; };
CHG["pf-cat"]=t=>{ A.form.category_id=t.value; };
CHG["pf-track"]=t=>{ A.form.track=t.checked; drawTab(); };
CHG["pf-av"]=t=>{ A.form.available=t.checked; drawTab(); };
CHG["pf-ft"]=t=>{ A.form.featured=t.checked; drawTab(); };
CHG["pf-photo"]=t=>{
  const file=t.files&&t.files[0]; t.value=""; if(!file) return;
  if(!/^image\/(jpeg|png|webp)$/.test(file.type)){ A.err="Use uma foto JPG, PNG ou WebP."; A.msg=""; return drawTab(); }
  const fr=new FileReader(); fr.onload=()=>{ const im=new Image(); im.onload=()=>{
    const k=Math.min(1,1200/Math.max(im.width,im.height)), c=document.createElement("canvas"); c.width=Math.round(im.width*k); c.height=Math.round(im.height*k);
    const x=c.getContext("2d"); x.fillStyle="#fff"; x.fillRect(0,0,c.width,c.height); x.drawImage(im,0,0,c.width,c.height);
    A.form.image=c.toDataURL("image/jpeg",0.86); A.err=""; drawTab(); }; im.onerror=()=>{ A.err="Não foi possível ler essa imagem."; drawTab(); }; im.src=fr.result; };
  fr.readAsDataURL(file);
};
root.addEventListener("submit",e=>{
  if(e.target.id!=="prod-form") return; e.preventDefault();
  const f=A.form, pc=toCents(f.price), cc=toCents(f.cost), stock=f.track?Number(f.stock):null;
  const bad = !f.name.trim()?"Informe o nome do produto.":pc===null?"Informe um preço válido.":cc===null?"Informe um custo válido.":!f.image?"Escolha a foto do produto.":!f.category_id?"Escolha a categoria do produto.":
    (f.track&&!(Number.isInteger(stock)&&stock>=0))?"O estoque deve ser um número inteiro.":"";
  if(bad){ A.err=bad; A.msg=""; return drawTab(); }
  const data={name:f.name.trim(),category_id:Number(f.category_id),price_cents:pc,cost_cents:cc,stock,available:f.available,featured:f.featured,addons:f.addons.map(a=>({...a})),image:f.image};
  let p;
  if(A.sel==="new"){ p={id:Math.max(0,...store.products.map(x=>x.id))+1,sort:Math.max(-1,...store.products.map(x=>x.sort))+1,...data}; store.products.push(p); }
  else { p=store.products.find(x=>x.id===A.sel); Object.assign(p,data); }
  A.sel=p.id; A.form=toForm(p); A.base=JSON.parse(JSON.stringify(A.form)); A.err=""; A.msg=A.msg==="__new"?"":"Alterações salvas."; drawTab();
});

/* seletor de adicionais */
function pickerSuggestions(){
  const cid=Number(A.form.category_id), ids=new Set(); if(!cid) return ids;
  store.products.forEach(p=>{ if(p.category_id!==cid||p.id===A.sel) return; p.addons.forEach(a=>ids.add(a.addon_id)); }); return ids;
}
function addonRow(a){
  const link=A.form.addons.find(l=>l.addon_id===a.id), on=!!link;
  return `<li class="addon-row"><label class="check"><input type="checkbox" data-chg="ad-toggle" data-id="${a.id}" ${on?"checked":""}><span>${esc(a.name)}</span></label>
   ${on?`<label class="addon-price"><span class="sr">Valor de ${esc(a.name)}</span>R$ <input inputmode="decimal" placeholder="0,00" data-chg="ad-price" data-id="${a.id}" value="${link.priced?fromCents(link.price_cents):""}"></label>
   <label class="addon-price"><span class="sr">Custo de ${esc(a.name)}</span>Custo R$ <input inputmode="decimal" placeholder="0,00" data-chg="ad-cost" data-id="${a.id}" value="${link.cost_cents?fromCents(link.cost_cents):""}"></label>`:""}
   ${A.adDel===a.id?`<span class="confirm" role="alert">Excluir de todos os produtos? <button type="button" class="link danger" data-pk="del-ok" data-id="${a.id}">Excluir</button><button type="button" class="link" data-pk="del-no">Cancelar</button></span>`
   :`<button type="button" class="icon-btn" aria-label="Excluir adicional ${esc(a.name)}" data-pk="del" data-id="${a.id}"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg></button>`}
   ${on&&!link.priced?'<small class="muted">Defina o valor para aparecer ao cliente.</small>':""}</li>`;
}
function drawPicker(){
  const sug=pickerSuggestions(), s=store.addons.filter(a=>sug.has(a.id)), o=store.addons.filter(a=>!sug.has(a.id)), cn=(store.categories.find(c=>c.id===Number(A.form.category_id))||{}).name;
  adlg.innerHTML=`${dlgTop(`Adicionais de ${esc(A.form.name||"novo produto")}`)}<p class="muted">Marque os adicionais deste produto e defina o valor/custo.</p>
   <div class="addon-groups"><section class="addon-group"><h3>Sugestões${cn?` · ${esc(cn)}`:""}</h3><p class="muted small">Adicionais já usados em outros produtos da mesma categoria.</p>
    <ul class="addon-list">${s.length?s.map(addonRow).join(""):'<li class="muted">Nenhum adicional sugerido para esta categoria ainda.</li>'}</ul></section>
   <section class="addon-group"><h3>Adicionais existentes</h3><p class="muted small">${s.length?"Todos os demais adicionais já cadastrados.":"Todos os adicionais já cadastrados."}</p>
    <ul class="addon-list">${o.length?o.map(addonRow).join(""):`<li class="muted">${store.addons.length?"Todos os adicionais já aparecem nas sugestões.":"Nenhum adicional criado ainda."}</li>`}</ul></section></div>
   ${A.adNew?`<form class="addon-new" id="ad-form"><label>Nome do adicional<input id="ad-name" maxlength="60" autofocus></label><div class="row"><button class="primary small">Criar adicional</button><button type="button" class="link" data-pk="new-no">Cancelar</button></div><p class="error" id="ad-err" role="alert"></p></form>`
   :`<button type="button" class="round-add with-label" data-pk="new"><b aria-hidden="true">+</b> Criar novo adicional</button>`}
   <button type="button" class="primary" data-dx>Concluir</button>`;
}
ACT["pick-addons"]=()=>{ A.adNew=false; A.adDel=null; drawPicker(); adlg.onclick=e=>{
  if(e.target===adlg||e.target.closest("[data-dx]")){ adlg.close(); drawTab(); return; }
  const b=e.target.closest("[data-pk]"); if(!b) return; const id=+b.dataset.id, k=b.dataset.pk;
  if(k==="new") A.adNew=true; else if(k==="new-no") A.adNew=false; else if(k==="del") A.adDel=id; else if(k==="del-no") A.adDel=null;
  else if(k==="del-ok"){ store.addons=store.addons.filter(a=>a.id!==id); store.products.forEach(p=>p.addons=p.addons.filter(l=>l.addon_id!==id)); A.form.addons=A.form.addons.filter(l=>l.addon_id!==id); A.base.addons=A.base.addons.filter(l=>l.addon_id!==id); A.adDel=null; }
  drawPicker(); };
  adlg.onchange=e=>{ const t=e.target, id=+t.dataset.id, link=A.form.addons.find(l=>l.addon_id===id);
    if(t.dataset.chg==="ad-toggle"){ if(link) A.form.addons=A.form.addons.filter(l=>l.addon_id!==id); else A.form.addons.push({addon_id:id,price_cents:0,cost_cents:0,priced:false}); }
    else if(t.dataset.chg==="ad-price"&&link){ const c=toCents(t.value); link.priced=t.value.trim()!==""&&c!==null; link.price_cents=c??0; }
    else if(t.dataset.chg==="ad-cost"&&link){ link.cost_cents=toCents(t.value)??0; }
    drawPicker(); };
  adlg.onsubmit=e=>{ if(e.target.id!=="ad-form") return; e.preventDefault(); const name=$("#ad-name").value.trim(); if(!name) return $("#ad-err").textContent="Informe o nome do adicional.";
    const a={id:Math.max(0,...store.addons.map(x=>x.id))+1,name}; store.addons.push(a); A.form.addons.push({addon_id:a.id,price_cents:0,cost_cents:0,priced:false}); A.adNew=false; drawPicker(); };
  if(!adlg.open) adlg.showModal(); };

