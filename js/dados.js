/* ===================== DADOS (compartilhados entre a loja e o painel) ===================== */
const IMG = {
  "churros-especiais": "assets/produtos/churros-especiais.jpg",
  "churros-recheados": "assets/produtos/churros-recheados.jpg",
  "crepe-avela": "assets/produtos/crepe-avela.jpg",
  "crepe-dois-amores": "assets/produtos/crepe-dois-amores.jpg",
  "crepe-goiabada": "assets/produtos/crepe-goiabada.jpg",
  "crepe-leitinho": "assets/produtos/crepe-leitinho.jpg",
  "espetinho-doce": "assets/produtos/espetinho-doce.jpg",
  "mini-churros": "assets/produtos/mini-churros.jpg",
  "mini-pizzas": "assets/produtos/mini-pizzas.jpg",
  "misto-quente": "assets/produtos/misto-quente.jpg",
  "pao-de-queijo": "assets/produtos/pao-de-queijo.jpg",
  "pasteis": "assets/produtos/pasteis.jpg",
  "shawarma-carne": "assets/produtos/shawarma-carne.jpg",
};
const IMG_LOGO = "assets/logo.png";
const TZ = "America/Sao_Paulo";
const WEEKDAYS = ["Domingo","Segunda-feira","Terça-feira","Quarta-feira","Quinta-feira","Sexta-feira","Sábado"];
const $ = s => document.querySelector(s);
const money = c => (c/100).toLocaleString("pt-BR",{style:"currency",currency:"BRL"});
const esc = s => String(s ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fold = s => String(s).normalize("NFD").replace(/\p{M}/gu,"").toLowerCase();
const slugify = s => fold(s).trim().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");

const store = {
  categories:[{id:1,name:"Salgados",slug:"salgados",sort:0},{id:2,name:"Doces",slug:"doces",sort:1}],
  addons:[{id:1,name:"Batata extra"},{id:2,name:"Alface"},{id:3,name:"Tomate"},{id:4,name:"Frango"}],
  products:[], orders:[],
  // 0 = domingo. Padrão do seed: todos os dias abertos o dia todo.
  hours:[0,1,2,3,4,5,6].map(weekday=>({weekday,open:true,open_time:"00:00",close_time:"23:59"})),
};
const ADDON_PRICES = {1:[400,150],2:[0,30],3:[0,30],4:[500,250]}; // [venda, custo] em centavos (dados de demonstração)
(function seedProducts(){
  const raw=[["Shawarma de Carne",1,27,"shawarma-carne"],["Pastéis",1,8,"pasteis"],["Misto Quente",1,6,"misto-quente"],["Mini Pizzas",1,6,"mini-pizzas"],["Pão de Queijo",1,3,"pao-de-queijo"],
    ["Mini Churros",2,25,"mini-churros"],["Churros Recheados",2,35,"churros-recheados"],["Espetinho Doce",2,22,"espetinho-doce"],["Churros Especiais",2,28,"churros-especiais"],
    ["Crepe Avelã Confete",2,25,"crepe-avela"],["Crepe Leitinho c/ Bombom",2,35,"crepe-leitinho"],["Crepe Dois Amores",2,20,"crepe-dois-amores"],["Crepe Queijo e Goiabada",2,20,"crepe-goiabada"]];
  raw.forEach(([name,category_id,p,img],i)=>store.products.push({id:i+1,name,category_id,price_cents:p*100,cost_cents:Math.round(p*100*0.38),image:IMG[img],available:true,featured:i===0||i===6,stock:null,sort:i,
    addons:name==="Pão de Queijo"?[]:store.addons.map(a=>({addon_id:a.id,price_cents:ADDON_PRICES[a.id][0],cost_cents:ADDON_PRICES[a.id][1],priced:true}))}));
})();

// visão pública de um produto: adicionais já com nome
const view = p => p && ({...p, category_name:(store.categories.find(c=>c.id===p.category_id)||{}).name||"",
  addons:p.addons.map(l=>{const a=store.addons.find(x=>x.id===l.addon_id);return a?{id:a.id,name:a.name,price_cents:l.price_cents,cost_cents:l.cost_cents,priced:l.priced}:null}).filter(Boolean)});
const P = id => view(store.products.find(p=>p.id===id));
const visible = p => p.available && (p.stock===null || p.stock>0);

