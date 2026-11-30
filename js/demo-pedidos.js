/* ---------- pedidos de demonstração (últimos 25 dias) ---------- */
(function seedOrders(){
  let seed=11; const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const names=["Mariana Souza","João Pereira","Camila Rocha","Rafael Lima","Beatriz Alves","Lucas Ferreira","Patrícia Gomes","Diego Martins","Fernanda Costa","Thiago Ribeiro"];
  let id=0;
  for(let d=25; d>=0; d--){
    const n = d===0?3:1+Math.floor(rnd()*3);
    for(let k=0;k<n;k++){
      const dt=new Date(Date.now()-d*864e5); dt.setHours(11+Math.floor(rnd()*10),Math.floor(rnd()*60),0,0);
      if(d===0 && dt>new Date()) dt.setTime(Date.now()-(k+1)*20*60000);
      const items=[]; const pcount=1+Math.floor(rnd()*3);
      for(let j=0;j<pcount;j++){
        const pr=view(store.products[Math.floor(rnd()*store.products.length)]);
        const ads=pr.addons.length&&rnd()<0.35?[pr.addons[Math.floor(rnd()*pr.addons.length)]]:[];
        items.push({id:j+1,product_id:pr.id,name:pr.name,image:pr.image,category:pr.category_id,category_name:pr.category_name,qty:1+Math.floor(rnd()*3),
          unit_price_cents:pr.price_cents,unit_cost_cents:pr.cost_cents,note:rnd()<0.12?"Sem cebola":"",addons:ads.map(a=>({name:a.name,price_cents:a.price_cents,cost_cents:a.cost_cents}))});
      }
      const total=items.reduce((s,i)=>s+lineTotal(i),0);
      let status = d===0?"novo":(rnd()<0.9?"concluido":"cancelado");
      const delivery=rnd()<0.3;
      store.orders.push({id:++id,customer_name:names[Math.floor(rnd()*names.length)],customer_phone:"4599"+String(1000000+Math.floor(rnd()*8999999)),created_at:dt.toISOString(),status,
        cancel_loss:status==="cancelado"&&rnd()<0.5,payment_method:rnd()<0.5?"dinheiro":"cartao",payment_status:delivery?"na_entrega":"na_retirada",delivery_type:delivery?"entrega":"retirada",
        delivery_at:null,delivery_address:delivery?"Rua das Palmeiras, 120, Centro":null,note:"",items,total_cents:total});
    }
  }
  const last=store.orders[store.orders.length-1]; last.delivery_at=new Date(Date.now()+3*3600e3).toISOString();
})();

