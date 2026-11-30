/* ===================== EMPRESA ===================== */
const hrs = wd => store.hours.find(h=>h.weekday===wd);
function vEmpresa(){
  return `<h1 class="title">Gerenciamento Delícias Gourmet</h1><h2 class="section-title" id="disp">Disponibilidade</h2>
  <div class="days" role="group" aria-labelledby="disp">${DAYS.map(([s,wd,full])=>`<button class="day" data-act="toggle-day" data-wd="${wd}" aria-pressed="${hrs(wd).open}" aria-label="${full}: ${hrs(wd).open?"aberto":"fechado"}">${s}</button>`).join("")}</div>
  <p class="hint">Dias em vinho são dias de atendimento. Pedidos só são aceitos nesses dias, dentro do horário definido.</p>
  <ul class="ahours" aria-label="Horários de atendimento por dia">${DAYS.map(([,wd,full])=>{const d=hrs(wd);return `<li class="${d.open?"":"closed"}"><span>${full}</span><span class="hours-time">${d.open?`${d.open_time} – ${d.close_time}`:"Fechado"}</span><button type="button" class="link" data-act="edit-day" data-wd="${wd}">Editar horário</button></li>`}).join("")}</ul>
  <div class="search"><input id="emp-q" type="search" aria-label="Pesquisar produtos" placeholder="Pesquisar produtos" value="${esc(A.q)}"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M16 16l5 5"/></svg></div>
  <section class="panel" id="emp-list" aria-label="Produtos"></section>`;
}
function drawEmpList(){
  const shown=store.products.filter(p=>fold(p.name).includes(fold(A.q.trim())));
  $("#emp-list").innerHTML=shown.length===0?'<p class="muted">Nenhum produto encontrado.</p>':`<ul>${shown.map(p=>`<li><img src="${p.image}" alt=""><div class="info"><strong>${esc(p.name)}</strong><span>${money(p.price_cents)}</span></div>
    <label class="switch"><input type="checkbox" role="switch" data-chg="emp-av" data-id="${p.id}" ${p.available?"checked":""}><span>${p.available?"Disponível":"Indisponível"}</span></label></li>`).join("")}</ul>`;
}
INP["emp-q"]=t=>{ A.q=t.value; drawEmpList(); };
CHG["emp-av"]=t=>{ const p=store.products.find(x=>x.id===+t.dataset.id); p.available=t.checked; drawEmpList(); };
ACT["toggle-day"]=a=>{ const d=hrs(+a.dataset.wd); d.open=!d.open; drawTab(); };
ACT["edit-day"]=a=>{
  const d=hrs(+a.dataset.wd), full=DAYS.find(x=>x[1]===d.weekday)[2];
  openDlg(`${dlgTop(`Horário de ${full}`)}<form class="hours-form" id="day-form"><label class="check"><input type="checkbox" id="dy-open" ${d.open?"checked":""}><span>Aberto neste dia</span></label>
    <div class="time-grid"><label>Início<input type="time" id="dy-s" required value="${d.open_time}"></label><label>Término<input type="time" id="dy-e" required value="${d.close_time}"></label></div>
    <p class="hint">Use 00:00 no término para meia-noite. Pedidos fora do horário são recusados automaticamente.</p><p class="error" id="dy-err" role="alert"></p>
    <div class="row"><button class="primary">Salvar horário</button><button type="button" class="link" data-dx>Cancelar</button></div></form>`);
  $("#day-form").onsubmit=e=>{ e.preventDefault(); const s=$("#dy-s").value,en=$("#dy-e").value;
    if(en!=="00:00"&&en<=s) return $("#dy-err").textContent="O término deve ser depois do início (00:00 = meia-noite).";
    Object.assign(d,{open:$("#dy-open").checked,open_time:s,close_time:en}); adlg.close(); drawTab(); };
};

