"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const vm=require("node:vm");
const root=path.resolve(__dirname,"..");
const appRoot=fs.existsSync(path.join(root,"dist","index.html"))?path.join(root,"dist"):root;
const categories=require(path.join(appRoot,"categories.js"));
const share=require(path.join(appRoot,"share.js"));

assert.deepEqual(categories.collect(["Pet supplies","pet  supplies","Medicine"],["Stationery"]),["Pet supplies","Stationery"]);
assert.equal(categories.canonical(" toiletries "), "Toiletries");
assert.throws(()=>categories.name(" "));
assert.throws(()=>categories.name("a".repeat(51)));
assert.throws(()=>categories.collect(["a\nb"]));

const old=[
  {id:"1",name:"Rice",category:"Grains & staples",unit:"kg",stock:2,buy:1,checked:false,refilledAt:123},
  {id:"2",name:"Milk",category:"Breakfast & dairy",unit:"packs",stock:1,buy:2,checked:true},
  {id:"3",name:"Honey",category:"Oils & condiments",unit:"jars",stock:3,buy:null,checked:false},
  {id:"4",name:"Sugar",category:"Food",unit:"kg",stock:null,buy:4,checked:false},
  {id:"5",name:"Onion",category:"Vegetables & fruit",unit:"kg",stock:0,buy:2,checked:false},
];
const exported=share.exportList(old);
assert.equal(exported.items.length,3);
assert.deepEqual(Object.keys(exported.items[0]).sort(),["category","name","quantity","unit"]);
assert(!JSON.stringify(exported).includes("stock"));
assert(!JSON.stringify(exported).includes("Milk"));
const received=share.parse({format:exported.format,version:1,items:[
  {name:"Rice",category:"Grains & staples",unit:"g",quantity:1500},
  {name:"Milk",category:"Breakfast & dairy",unit:"packs",quantity:3},
  {name:"Honey",category:"Oils & condiments",unit:"g",quantity:25},
  {name:"Sugar",category:"Food",unit:"kg",quantity:2},
  {name:"Bandages",category:"First aid",unit:"packs",quantity:1},
]});
const planned=share.plan(old,received);
assert.deepEqual(planned.map(p=>p.action),["increase","skip-checked","skip-unit","keep","new"]);
let counter=6;
const updated=share.apply(old,planned,()=>String(counter++));
assert.equal(updated.length,6);
assert.equal(updated[0].buy,1.5);
assert.equal(updated[0].stock,2);
assert.equal(updated[0].refilledAt,123);
assert.equal(updated[1].checked,true);
assert.equal(updated[2].buy,null);
assert.equal(updated[3].buy,4);
assert.equal(updated[4].buy,2);
assert.equal(updated[5].stock,null);
assert.equal(updated[5].category,"First aid");
assert.equal(updated[5].buy,1);
assert.throws(()=>share.parse({version:1,items:old}));
assert.throws(()=>share.parse({format:exported.format,version:1,items:[...exported.items,exported.items[0]]}));
assert.throws(()=>share.parse({format:exported.format,version:1,items:[{name:"Rice",category:" ",unit:"kg",quantity:1}]}));

/* The following uses a minimal simulated DOM to exercise real app event handlers.
   It does not replace testing on a physical Android/iOS browser. */
const html=fs.readFileSync(path.join(appRoot,"Pantry-Pocket.html"),"utf8");
const script=html.match(/<script>\n([\s\S]*?)\n<\/script>/)[1];
assert(!/<(?:script|link)[^>]+(?:src|href)="(?!data:)[^"]+"/i.test(html),"Standalone file should not load external assets.");
class MockNode{
  constructor(id=""){this.id=id;this.listeners={};this.dataset={};this.classList={toggle(){}};this.value="";this.hidden=false;this.innerHTML="";this.open=false;this.textContent="";this.disabled=false;this.scrollWidth=0;this.children=[]}
  addEventListener(name,fn){(this.listeners[name]??=[]).push(fn)}
  async fire(name,event={}){for(const fn of this.listeners[name]??[])await fn({target:this,preventDefault(){},...event})}
  setAttribute(){} removeAttribute(){} appendChild(n){this.children.push(n)} remove(){} click(){this.fire("click")} showModal(){this.open=true} close(){this.open=false} focus(){}
}
function mockApp(existing){
  const nodes=new Map([...html.matchAll(/id="([^"]+)"/g)].map(m=>[m[1],new MockNode(m[1])]));
  const body=new MockNode("body");body.dataset.portable="true";
  const note=new MockNode("device-note"),tabs=new MockNode("tabs");
  const doc={body,getElementById:id=>nodes.get(id),querySelector:s=>s===".tabs"?tabs:s===".device-note"?note:null,
    querySelectorAll:s=>s==="dialog"?[...nodes.values()].filter(n=>n.id.endsWith("-dialog")):[],
    createElement:()=>new MockNode()};
  const db=new Map(),storageKey="pantry-pocket:portable:v1";
  if(existing)db.set(storageKey,JSON.stringify(existing));
  const sandbox=vm.createContext({document:doc,localStorage:{getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v)},window:{scrollTo(){}},navigator:{},location:{protocol:"file:"},crypto:require("node:crypto").webcrypto,console,Blob,File:globalThis.File,URL,setTimeout:()=>0,clearTimeout:()=>{},Date,Intl,Map,Set});
  vm.runInContext(script,sandbox);
  const node=id=>{assert(nodes.has(id),"Missing id "+id);return nodes.get(id)};
  const state=()=>JSON.parse(db.get(storageKey));
  const click=async(id)=>node(id).fire("click");
  const categoryAction=async(action,category)=>node("custom-category-list").fire("click",{target:{closest:()=>({dataset:{categoryAction:action,category}})}});
  const itemAction=async(action,id)=>node("list").fire("click",{target:{closest:()=>({dataset:{action,id}})}});
  return {node,state,click,categoryAction,itemAction};
}
async function integration(){
  const app=mockApp();
  const {node,state,click,categoryAction,itemAction}=app;
  assert(node("welcome-dialog").open);
  await click("start-empty");assert.equal(node("pantry-count").textContent,0);
  assert(!node("welcome-dialog").open);
  await click("add-btn");await click("item-new-category");
  node("category-name").value="Pet supplies";await node("category-form").fire("submit");
  assert.equal(node("item-category").value,"Pet supplies");
  node("item-name").value="Pet food";node("item-unit").value="packs";
  node("item-stock").value="2";node("item-buy").value="1";
  await node("item-form").fire("submit");
  assert.equal(state().items[0].category,"Pet supplies");
  assert.equal(state().items[0].stock,2);
  assert.deepEqual(state().customCategories,["Pet supplies"]);
  node("category-filter").value="Medicine";await node("category-filter").fire("change");
  assert(node("list").innerHTML.includes("No matching items"));
  node("category-filter").value="Pet supplies";await node("category-filter").fire("change");
  assert(node("list").innerHTML.includes("Pet food"));
  await click("manage-categories-btn");await categoryAction("rename","Pet supplies");
  node("category-name").value="Pets";await node("category-form").fire("submit");
  assert.equal(state().items[0].category,"Pets");
  assert.deepEqual(state().customCategories,["Pets"]);
  await categoryAction("delete","Pets");await click("confirm-action");
  assert.equal(state().items[0].category,"Other");
  assert.equal(state().items[0].stock,2);
  assert.equal(state().items[0].buy,1);
  assert.deepEqual(state().customCategories,[]);
  await itemAction("check",state().items[0].id);await click("checkout-btn");
  assert.equal(state().items[0].stock,3);
  assert.equal(state().items[0].buy,null);
  const payload={format:"pantry-pocket-shopping-list",version:1,items:[{name:"Bandages",category:"First aid",unit:"packs",quantity:2}]};
  await node("import-list-file").fire("change",{target:{files:[{size:150,text:async()=>JSON.stringify(payload)}],value:""}});
  assert(node("list-import-dialog").open);
  await click("confirm-list-import");
  assert.equal(state().items[1].stock,null);assert.equal(state().items[1].buy,2);
  assert.deepEqual(state().customCategories,["First aid"]);
  await click("share-list-btn");assert(node("share-dialog").open);
  assert(node("share-preview").innerHTML.includes("Bandages"));
  const migrated=mockApp({version:1,items:[old[0]]});
  assert(!migrated.node("welcome-dialog").open);
  assert.equal(migrated.node("pantry-count").textContent,1);
  // Persist the old data using an empty new custom category.
  await migrated.click("manage-categories-btn");
  migrated.node("category-name").value="Cleaning supplies";
  await migrated.node("category-form").fire("submit");
  assert.equal(migrated.state().version,2);
  assert.equal(migrated.state().items[0].stock,2);
  assert.equal(migrated.state().items[0].buy,1);
  assert.deepEqual(migrated.state().customCategories,["Cleaning supplies"]);
  const fresh=mockApp();await fresh.click("start-sample");assert.equal(fresh.state().items.length,69);assert.equal(fresh.state().items.filter(i=>i.buy!==null).length,9);
  console.log("PASS: categories, file validation, merge, custom-category UI, checkout, version-1 migration and starter list");
}
integration().catch(err=>{console.error(err);process.exitCode=1});
