/* ===================== CATEGORIAS ===================== */
function vCategorias(){
  const cs=[...store.categories].sort((a,b)=>a.sort-b.sort);
  return `<h1 class="title">Gerenciamento Delícias Gourmet</h1><h2 class="section-title">Categorias</h2>
  <p class="hint">Cada produto pertence a uma categoria. A ordem abaixo é a ordem em que as seções aparecem no cardápio.</p>
  <form class="box" id="cat-form"><div class="fields"><label class="f-name">Nova categoria<input id="cat-new" required maxlength="40" placeholder="Ex.: Bebidas"></label></div><div class="actions"><button class="primary">ADICIONAR CATEGORIA</button></div></form>
  <p class="st" role="status" aria-live="polite">${A.err?`<span class="error">${esc(A.err)}</span>`:esc(A.msg)}</p>
  <section class="panel" aria-label="Categorias">${cs.length===0?'<p class="muted">Nenhuma categoria cadastrada.</p>':`<ul class="addon-list">${cs.map(c=>{const n=store.products.filter(p=>p.category_id===c.id).length;
   return `<li class="addon-row">${A.catEdit===c.id?`<form class="addon-new" data-form="cat-save" data-id="${c.id}"><label>Nome<input name="n" maxlength="40" value="${esc(c.name)}" autofocus></label><label>Ordem<input name="s" type="number" min="0" value="${c.sort}"></label><div class="row"><button class="primary small">Salvar</button><button type="button" class="link" data-act="cat-cancel">Cancelar</button></div></form>`
   :A.catDel===c.id?`<div class="info"><strong>${esc(c.name)}</strong></div><span class="confirm" role="alert">Excluir esta categoria? <button type="button" class="link danger" data-act="cat-del-ok" data-id="${c.id}">Excluir</button><button type="button" class="link" data-act="cat-cancel">Cancelar</button></span>`
   :`<div class="info"><strong>${esc(c.name)}</strong><span class="muted">${n===1?"1 produto":`${n} produtos`} · /${esc(c.slug)}</span></div><button type="button" class="link" data-act="cat-edit" data-id="${c.id}">Renomear</button><button type="button" class="link danger" ${n>0?'disabled title="Mova os produtos para outra categoria antes de excluir."':""} data-act="cat-del" data-id="${c.id}">Excluir</button>`}</li>`}).join("")}</ul>`}</section>`;
}
root.addEventListener("submit",e=>{
  if(e.target.id==="cat-form"){ e.preventDefault(); const name=$("#cat-new").value.trim(); if(!name){A.err="Informe o nome da categoria.";A.msg="";return drawTab();}
    store.categories.push({id:Math.max(0,...store.categories.map(c=>c.id))+1,name,slug:slugify(name),sort:Math.max(-1,...store.categories.map(c=>c.sort))+1}); A.err="";A.msg="Categoria criada."; drawTab(); }
  if(e.target.dataset.form==="cat-save"){ e.preventDefault(); const c=store.categories.find(x=>x.id===+e.target.dataset.id); const n=e.target.n.value.trim();
    if(!n){A.err="Informe o nome da categoria.";A.msg="";return drawTab();} c.name=n; c.slug=slugify(n); c.sort=Number(e.target.s.value)||0; A.catEdit=null;A.err="";A.msg="Categoria atualizada."; drawTab(); }
});
ACT["cat-edit"]=a=>{ A.catEdit=+a.dataset.id; A.catDel=null; drawTab(); };
ACT["cat-cancel"]=()=>{ A.catEdit=A.catDel=null; drawTab(); };
ACT["cat-del"]=a=>{ A.catDel=+a.dataset.id; A.catEdit=null; drawTab(); };
ACT["cat-del-ok"]=a=>{ store.categories=store.categories.filter(c=>c.id!==+a.dataset.id); A.catDel=null; A.err="";A.msg="Categoria excluída."; drawTab(); };

