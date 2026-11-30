/* Painel administrativo: núcleo (estado, login, navegação, eventos) */
const DAYS = [["SEG",1,"Segunda-feira"],["TER",2,"Terça-feira"],["QUA",3,"Quarta-feira"],["QUI",4,"Quinta-feira"],["SEX",5,"Sexta-feira"],["SAB",6,"Sábado"],["DOM",0,"Domingo"]];
const TABS = ["Pedidos","Empresa","Categorias","Produtos","Administrativo"];
const A = { user:false, tab:"Pedidos", ov:"open", openId:null, q:"", sel:null, form:null, base:null, msg:"", err:"", discard:null,
  adm:{preset:"30",from:"",to:"",status:"all",cat:"all",prod:"all",q:"",view:"order",sort:{k:"day",dir:"desc"},shown:200,chart:"time",metric:"rev",costView:"time"} };
const root = $("#admin-root"), adlg = $("#adlg");

const fmtWhen = iso => new Date(iso).toLocaleString("pt-BR",{timeZone:TZ,day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"});
const lineTotal = i => i.qty*(i.unit_price_cents+i.addons.reduce((s,a)=>s+a.price_cents,0));
const summary = o => o.items.map(i=>`${i.qty}× ${i.name}`).join(", ");
const phoneFmt = p => p.length>=10 ? `(${p.slice(-11,-9)}) ${p.slice(-9,-4)}-${p.slice(-4)}` : p;
const toCents = s => { let t=String(s).replace(/[R$\s]/g,""); if(!t) return null; t=t.includes(",")?t.replace(/\./g,"").replace(",","."):t; const n=Number(t); return Number.isFinite(n)&&n>=0?Math.round(n*100):null; };
const fromCents = c => (c/100).toFixed(2).replace(".",",");
const num = n => n.toLocaleString("pt-BR");

/* ---------- modo loja / painel ---------- */
function setMode(admin){
  document.body.classList.toggle("is-admin",admin);
  $("#admin").hidden=!admin;
  if(admin){ drawAdmin(); window.scrollTo(0,0); } else { renderMenu(); }
}
function syncHash(){ const on=location.hash==="#admin"; if(on!==document.body.classList.contains("is-admin")) setMode(on); }
addEventListener("hashchange",syncHash);
$("#open-admin").addEventListener("click",e=>{ e.preventDefault(); location.hash="admin"; });

/* ---------- moldura ---------- */
function drawAdmin(){
  if(!A.user){
    root.innerHTML=`<div class="login"><form id="login-form"><img src="${IMG_LOGO}" alt="Delícias Gourmet"><h1>Entrar no gerenciamento</h1>
      <label>Usuário ou e-mail<input id="lg-user" type="text" required autocomplete="username" value="admin"></label>
      <label>Senha<input id="lg-pass" type="password" required autocomplete="current-password" value="admin"></label>
      <p class="hint">Demonstração: usuário <b>admin</b>, senha <b>admin</b>.</p>
      <p class="error" id="lg-err" role="alert"></p>
      <button class="primary">Entrar</button><a class="link" href="#" id="lg-back">Voltar ao site</a></form></div>`;
    return;
  }
  root.innerHTML=`<div class="bar"><a class="brand" href="#" id="adm-home" aria-label="Delícias Gourmet: voltar para a página inicial"><img src="${IMG_LOGO}" alt=""></a>
    <nav aria-label="Áreas do gerenciamento">${TABS.map(t=>`<button data-tab="${t}" ${t===A.tab?'aria-current="page"':""}>${t}</button>`).join("")}<button data-act="logout">Sair</button></nav></div>
    <div class="wrap${A.tab==="Administrativo"?" wide":""}" id="adm-main"></div>`;
  drawTab();
}
function drawTab(){
  $("#adm-main").className="wrap"+(A.tab==="Administrativo"?" wide":"");
  const m={Pedidos:vPedidos,Empresa:vEmpresa,Categorias:vCategorias,Produtos:vProdutos,Administrativo:vAdm}[A.tab];
  $("#adm-main").innerHTML=m();
  if(A.tab==="Empresa") drawEmpList();
  if(A.tab==="Administrativo") drawAdmBody();
  document.querySelectorAll("#adm-main .bar-nav").forEach(()=>{});
}
function openDlg(html,handler){ adlg.innerHTML=html; adlg.onsubmit=null; adlg.onclick=e=>{ if(e.target===adlg||e.target.closest("[data-dx]")) { adlg.close(); return; } handler&&handler(e); }; adlg.onchange=null; if(!adlg.open) adlg.showModal(); }
const dlgTop = title => `<div class="picker-top"><h2>${title}</h2><button type="button" class="icon-btn" data-dx aria-label="Fechar">×</button></div>`;

/* ---------- eventos globais do painel ---------- */
root.addEventListener("submit",e=>{
  if(e.target.id==="login-form"){ e.preventDefault(); if($("#lg-user").value.trim()==="admin"&&$("#lg-pass").value==="admin"){ A.user=true; drawAdmin(); } else $("#lg-err").textContent="Usuário ou senha incorretos."; }
});
root.addEventListener("click",e=>{
  const t=e.target;
  if(t.closest("#lg-back")||t.closest("#adm-home")){ e.preventDefault(); location.hash=""; setMode(false); return; }
  const tab=t.closest("[data-tab]"); if(tab){ A.tab=tab.dataset.tab; A.msg=A.err=""; A.discard=null; drawAdmin(); return; }
  if(t.closest('[data-act="logout"]')){ A.user=false; drawAdmin(); return; }
  const a=t.closest("[data-act]"); if(a){ const fn=ACT[a.dataset.act]; fn&&fn(a,e); }
});
root.addEventListener("input",e=>{ const t=e.target; const fn=INP[t.id]||INP[t.dataset.inp]; fn&&fn(t); });
root.addEventListener("change",e=>{ const t=e.target; const fn=CHG[t.id]||CHG[t.dataset.chg]; fn&&fn(t,e); });
const ACT={}, INP={}, CHG={};

