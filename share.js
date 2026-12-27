"use strict";
const PantryShare=(()=>{
  const format="pantry-pocket-shopping-list";
  const key=name=>name.trim().replace(/\s+/g," ").toLowerCase();
  const allowed=(qty)=>Number.isFinite(qty)&&typeof qty==="number"&&qty>0&&qty<=999999;
  const units=["pcs","packs","kg","g","L","ml","bottles","jars","boxes","bags","tubes","bunches"];
  const validCategory=value=>typeof value==="string"&&value.trim().length>0&&value.trim().length<=50&&!/[\x00-\x1f\x7f]/.test(value);
  function exportList(items){
    return {format,version:1,createdAt:new Date().toISOString(),items:items.filter(i=>i.buy!==null&&!i.checked).map(i=>({name:i.name,category:i.category,unit:i.unit,quantity:i.buy}))};
  }
  function parse(data){
    if(!data||data.format!==format||data.version!==1||!Array.isArray(data.items)||data.items.length<1||data.items.length>5000)throw Error("Choose a shopping-list file exported from Pantry Pocket.");
    const names=new Set();
    return data.items.map(i=>{
      if(!i||typeof i.name!=="string"||!i.name.trim()||i.name.length>80||!units.includes(i.unit)||!allowed(i.quantity)||!validCategory(i.category))throw Error("This list contains an invalid item.");
      if(names.has(key(i.name)))throw Error("This file contains duplicate item names.");
      names.add(key(i.name));
      return {name:i.name.trim(),category:i.category.trim().replace(/\s+/g," "),unit:i.unit,quantity:i.quantity};
    });
  }
  function convert(quantity,from,to){
    if(from===to)return quantity;
    const factors={kg:{g:1000},g:{kg:0.001},L:{ml:1000},ml:{L:0.001}};
    const factor=factors[from]?.[to];
    return factor?Number((quantity*factor).toPrecision(14)):null;
  }
  function plan(current,received){
    const existing=new Map(current.map(i=>[key(i.name),i]));
    return received.map(r=>{
      const old=existing.get(key(r.name));
      if(!old)return {...r,action:"new",result:r.quantity,resultUnit:r.unit};
      if(old.checked&&old.buy!==null)return {...r,action:"skip-checked",oldId:old.id,oldUnit:old.unit};
      const proposed=convert(r.quantity,r.unit,old.unit);
      if(proposed===null||!allowed(proposed))return {...r,action:"skip-unit",oldId:old.id,oldUnit:old.unit};
      return {...r,action:old.buy===null?"queue":old.buy<proposed?"increase":"keep",oldId:old.id,result:Math.max(old.buy??0,proposed),resultUnit:old.unit};
    });
  }
  function apply(current,planned,createId){
    const updated=current.map(i=>({...i}));
    const byId=new Map(updated.map(i=>[i.id,i]));
    planned.forEach(p=>{
      if(p.action==="new")updated.push({id:createId(),name:p.name,category:p.category,unit:p.unit,stock:null,buy:p.result,checked:false,refilledAt:null});
      else if(p.action==="queue"||p.action==="increase"||p.action==="keep"){const old=byId.get(p.oldId);if(old){old.buy=p.result;old.checked=false}}
    });
    return updated;
  }
  return {exportList,parse,plan,apply};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=PantryShare;
