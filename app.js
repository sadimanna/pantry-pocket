"use strict";
const PORTABLE=document.body.dataset.portable==="true";
const KEY=PORTABLE?"pantry-pocket:portable:v1":"pantry-pocket:v1";
let firstRun=false;
let customCategories=[];
let categories=PantryCategories.all(customCategories);
const units=["pcs","packs","kg","g","L","ml","bottles","jars","boxes","bags","tubes","bunches"];
const categoryMap=new Map(categories);
function setCategories(custom){
  customCategories=PantryCategories.collect(custom);
  categories=PantryCategories.all(customCategories);
  categoryMap.clear();categories.forEach(([name,icon])=>categoryMap.set(name,icon));
}
const seedRows=[
  ["Breakfast & dairy",[
    ["Granola","packs",2],["Paneer","packs",2],["Milk","packs",2],["Roti","packs",1],["Oats","packs"],["Butter","packs"],["Tea","packs"]]],
  ["Grains & staples",[
    ["Atta","kg"],["Maida","kg"],["Rice","kg"],["Sugar","packs",1],["Besan","packs",1],["Cornflour","packs"],["Pasta","packs"],["Atop chal","kg"],["Gobindobhog","kg"],["Baking soda","packs"]]],
  ["Vegetables & fruit",[
    ["Aloo (potato)","kg",1],["Onion","kg",1],["Ginger","g"],["Garlic","g"],["Chilli","g"],["Capsicum","pcs"],["Carrots","kg"],["Tomato","kg"],["Green peas","g"],["Coriander","bunches"],["Banana","pcs"]]],
  ["Pulses & legumes",[
    ["Moong dal","kg"],["Masoor dal","kg"],["Chana dal","kg"],["Matar dal","kg"],["Kabuli chana","kg"]]],
  ["Meat & seafood",[
    ["Chicken","kg"],["Mutton","kg"],["Pomfret","kg"],["Pabda","kg"],["Prawn","kg"]]],
  ["Spices & seasonings",[
    ["Chilli powder","packs"],["Coriander powder","packs"],["Cumin powder","packs"],["Black pepper","packs"],["Cardamom","packs"],["Chicken masala","packs"],["Kasuri methi","packs"],["BBQ powder","packs"],["Turmeric powder","packs"],["Cumin","packs"],["Cinnamon","packs"],["Tej pata (bay leaf)","packs"],["Sukno lonka (dried chilli)","packs"],["Chaat masala","packs"],["Dhone seeds (coriander seeds)","packs"]]],
  ["Oils & condiments",[
    ["Mustard oil","bottles",1],["Refined oil","bottles"],["Ghee","jars"],["Honey","jars"],["Schezwan chutney","jars"],["Pickle","jars"]]],
  ["Snacks & nuts",[
    ["Peanut butter","jars"],["Good Day biscuits","packs"],["Cocoa powder","packs"],["Kaju (cashews)","packs"],["Raisins","packs"],["Almonds","packs"],["Nutella","jars"]]],
  ["Toiletries",[["Toothpaste","tubes"]]],
  ["Household",[["Surf Excel","packs"],["Softener","bottles"]]]
];
const itemIcons={"Granola":"🥣","Paneer":"🧀","Milk":"🥛","Roti":"🫓","Oats":"🥣","Butter":"🧈","Tea":"🍵","Aloo (potato)":"🥔","Onion":"🧅","Ginger":"🫚","Garlic":"🧄","Chilli":"🌶️","Capsicum":"🫑","Carrots":"🥕","Tomato":"🍅","Green peas":"🫛","Coriander":"🌿","Banana":"🍌","Chicken":"🍗","Mutton":"🥩","Pomfret":"🐟","Pabda":"🐟","Prawn":"🦐","Rice":"🍚","Honey":"🍯","Good Day biscuits":"🍪","Pasta":"🍝","Cocoa powder":"🍫","Toothpaste":"🪥"};
function makeSeed(){let idx=0;return seedRows.flatMap(([category,rows])=>rows.map(([name,unit,buy])=>({id:"seed-"+ ++idx,name,category,unit,stock:null,buy:buy??null,checked:false,refilledAt:null})))}
function validQty(v,positive=false){return typeof v==="number"&&Number.isFinite(v)&&v>=0&&(!positive||v>0)&&v<=999999}
function normalizeItems(input,custom){
  if(!Array.isArray(input)||input.length>5000)throw Error("Invalid backup list");
  const ids=new Set(),names=new Set();
  return input.map(i=>{
    if(!i||typeof i.id!=="string"||!/^[a-zA-Z0-9_-]{1,100}$/.test(i.id)||ids.has(i.id)||typeof i.name!=="string"||!i.name.trim()||i.name.length>80||names.has(i.name.trim().toLowerCase())||!PantryCategories.canonical(i.category,custom)||!units.includes(i.unit)||!(i.stock===null||validQty(i.stock))||!(i.buy===null||validQty(i.buy,true)))throw Error("Invalid backup item");
    ids.add(i.id);names.add(i.name.trim().toLowerCase());
    return {id:i.id,name:i.name.trim(),category:PantryCategories.canonical(i.category,custom),unit:i.unit,stock:i.stock,buy:i.buy,checked:i.buy!==null&&i.checked===true,refilledAt:typeof i.refilledAt==="number"&&Number.isFinite(i.refilledAt)?i.refilledAt:null};
  })
}
function readState(data){
  if(!data||![1,2].includes(data.version)||!Array.isArray(data.items))throw Error("Invalid backup data");
  const custom=PantryCategories.collect(data.customCategories??[],data.items.map(i=>i?.category));
  return {items:normalizeItems(data.items,custom),custom};
}
let storageWarning=false;
function load(){try{
  const data=localStorage.getItem(KEY);
  if(data!==null){const state=readState(JSON.parse(data));setCategories(state.custom);return state.items}
  firstRun=true;
}catch(e){storageWarning=true;firstRun=true}
return []}

let items=load();
let tab="pantry",filter="all",categoryFilter="",query="",editingId=null,buyingId=null,confirmCallback=null,toastTimer=0;
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const numberFormat=new Intl.NumberFormat("en-IN",{maximumFractionDigits:3});
const qty=(n,unit)=>numberFormat.format(n)+" "+(n===1?({pcs:"pc",packs:"pack",bottles:"bottle",jars:"jar",boxes:"box",bags:"bag",tubes:"tube",bunches:"bunch"}[unit]||unit):unit);
const find=id=>items.find(i=>i.id===id);
const recent=i=>i.stock>0&&i.refilledAt&&Date.now()-i.refilledAt>=0&&Date.now()-i.refilledAt<7*86400000;
const round=n=>Math.round(n*1000)/1000;
const defaultBuy=i=>i.unit==="g"?100:i.unit==="ml"?250:1;
function save(){
  try{localStorage.setItem(KEY,JSON.stringify({version:2,customCategories,items}));storageWarning=false}
  catch(e){storageWarning=true}
  document.querySelector(".device-note").innerHTML=storageWarning?"Changes could not be saved. Export a backup in Settings.":"<span aria-hidden=\"true\">●</span> Your changes are saved on this device.";
}
function changed(){save();render()}
function toast(message){clearTimeout(toastTimer);$("toast").textContent=message;$("toast").classList.toggle("has-checkout",tab==="shopping");$("toast").hidden=false;toastTimer=setTimeout(()=>$("toast").hidden=true,3000)}
function tabTo(value,selectedFilter="all"){tab=value;filter=selectedFilter;categoryFilter="";$("category-filter").value="";query="";$("search").value="";render();if(value==="pantry"){const filters=$("pantry-filters");filters.scrollLeft=selectedFilter==="refilled"?filters.scrollWidth:0}window.scrollTo({top:0,behavior:"instant"})}
function updateSummary(){
  const queued=items.filter(i=>i.buy!==null),checked=queued.filter(i=>i.checked),stocked=items.filter(i=>i.stock>0).length;
  $("pantry-count").textContent=items.length;$("shopping-count").textContent=queued.length;
  $("overview-title").textContent=tab==="pantry"?"My pantry":"Need to buy";
  $("overview-icon").textContent=tab==="pantry"?"🫙":"🧺";
  $("overview-subtitle").textContent=tab==="pantry"?"Update stock as you use or refill items.":queued.length?"Check off items as you shop.":"You're all caught up.";
  const values=tab==="pantry"?[[items.length,"Pantry items"],[stocked,"In stock"],[queued.length,"To buy"]]:[[queued.length,"On your list"],[queued.length-checked.length,"To pick up"],[checked.length,"Bought"]];
  $("metrics").innerHTML=values.map(([value,label])=>'<div class="metric"><strong>'+value+'</strong><span>'+label+'</span></div>').join("");
  for(const btn of document.querySelectorAll("[data-tab]")){const active=btn.dataset.tab===tab;btn.classList.toggle("active",active);if(active)btn.setAttribute("aria-current","page");else btn.removeAttribute("aria-current")}
  $("list-title").textContent=tab==="pantry"?({all:"All items",stocked:"In stock",out:"Out of stock",unknown:"Stock not set",queued:"To buy",refilled:"Recently refilled"}[filter]):"Shopping items";
  $("search").placeholder=tab==="pantry"?"Search your pantry":"Search shopping list";
  $("pantry-filters").hidden=tab!=="pantry";
  $("list-transfer").hidden=tab!=="shopping";
  $("share-list-btn").disabled=!queued.some(i=>!i.checked);
  $("shopping-tools").hidden=tab!=="shopping"||!queued.length;
  $("progress-label").textContent=checked.length+" of "+queued.length+" checked";
  $("select-all").textContent=checked.length===queued.length?"Uncheck all":"Check all";
  for(const btn of document.querySelectorAll("[data-filter]")){const active=btn.dataset.filter===filter;btn.classList.toggle("selected",active);btn.setAttribute("aria-pressed",String(active))}
  $("checkout-bar").hidden=tab!=="shopping"||!queued.length;
  $("checkout-btn").disabled=!checked.length;
  $("checkout-count").textContent=checked.length+" item"+(checked.length===1?"":"s")+" ready";
  document.body.classList.toggle("shopping-view",tab==="shopping");
}
function matches(i){return (!categoryFilter||i.category===categoryFilter)&&(!query||[i.name,i.category].some(t=>t.toLowerCase().includes(query)))}
function pantryMatch(i){switch(filter){case "stocked":return i.stock>0;case "out":return i.stock===0;case "unknown":return i.stock===null;case "queued":return i.buy!==null;case "refilled":return recent(i);default:return true}}
function pantryRow(i){
  const stockText=i.stock===null?"Stock not set":i.stock===0?"Out of stock":qty(i.stock,i.unit)+" in stock";
  const cls=i.stock===null?"":i.stock===0?"out":"in";
  return '<div class="item-row"><span class="item-icon" aria-hidden="true">'+(itemIcons[i.name]||categoryMap.get(i.category))+'</span><div class="item-details"><div class="item-name">'+esc(i.name)+'</div><div class="item-sub"><span class="stock-status '+cls+'"><i class="stock-dot"></i>'+esc(stockText)+'</span>'+(recent(i)?'<span class="refill-tag">· Refilled</span>':'')+'</div></div><button class="buy-btn '+(i.buy!==null?'queued':'')+'" data-action="buy" data-id="'+i.id+'" aria-label="'+esc(i.buy===null?"Add "+i.name+" to shopping list":"Edit shopping quantity for "+i.name)+'">'+(i.buy===null?'+ Buy':esc(qty(i.buy,i.unit))+' to buy')+'</button><button class="item-edit" data-action="edit" data-id="'+i.id+'" aria-label="'+esc("Edit "+i.name)+'" title="Edit item"><span aria-hidden="true">⋯</span></button></div>'
}
function shoppingRow(i){
  return '<div class="item-row shop-row '+(i.checked?"checked":"")+'"><button class="check-hit" data-action="check" data-id="'+i.id+'" role="checkbox" aria-checked="'+i.checked+'" aria-label="'+esc(i.name)+ ' purchased"><span class="check-square" aria-hidden="true">✓</span></button><div class="item-details"><div class="item-name">'+esc(i.name)+'</div><div class="item-sub">'+(i.checked?"Ready to refill":i.stock===null?"Stock not set":i.stock===0?"Out of stock":esc(qty(i.stock,i.unit))+" at home")+'</div></div><button class="quantity-button" data-action="buy" data-id="'+i.id+'" aria-label="'+esc("Edit quantity for "+i.name)+'">'+esc(qty(i.buy,i.unit))+'</button><button class="item-edit" data-action="remove-buy" data-id="'+i.id+'" aria-label="'+esc("Remove "+i.name+" from shopping list")+'"><span aria-hidden="true">×</span></button></div>'
}
function renderList(){
  const visible=items.filter(i=>matches(i)&&(tab==="pantry"?pantryMatch(i):i.buy!==null));
  if(!visible.length){
    const isSearch=!!query||!!categoryFilter||tab==="pantry"&&filter!=="all";
    $("list").innerHTML='<div class="empty"><div class="empty-icon" aria-hidden="true">'+(isSearch?"🔎":tab==="shopping"?"🧺":"🫙")+'</div><h3>'+(isSearch?"No matching items":tab==="shopping"?"Your list is empty":"Your pantry is empty")+'</h3><p>'+(isSearch?"Try another search or filter.":tab==="shopping"?"Add items you need to buy from your pantry.":"Add your first pantry item to get started.")+'</p><button class="primary" data-action="'+(isSearch?"clear":tab==="shopping"?"go-pantry":"new")+'">'+(isSearch?"Clear filters":tab==="shopping"?"View pantry":"Add item")+'</button></div>';
    return;
  }
  $("list").innerHTML=categories.map(([name,icon])=>{
    const rows=visible.filter(i=>i.category===name);
    if(!rows.length)return "";
    if(tab==="shopping")rows.sort((a,b)=>Number(a.checked)-Number(b.checked));
    return '<section class="group"><h3 class="group-head"><span class="category-icon" aria-hidden="true">'+icon+'</span><span>'+esc(name)+'</span><span class="group-count">'+rows.length+'</span></h3><div class="group-list">'+rows.map(tab==="pantry"?pantryRow:shoppingRow).join("")+'</div></section>'
  }).join("");
}
function render(){updateSummary();renderList()}
function closeDialog(id){const d=$(id);if(d.open)d.close()}
function openItem(id=null){
  editingId=id;const i=id?find(id):null;if(id&&!i)return;
  $("item-context").textContent=tab==="shopping"?"NEED TO BUY":"PANTRY";
  $("item-dialog-title").textContent=i?"Edit item":"Add item";
  $("item-name").value=i?.name||"";
  $("item-category").value=i?.category||"Other";$("item-unit").value=i?.unit||"pcs";
  $("item-stock").value=i?.stock??"";$("item-buy").value=i?.buy??(tab==="shopping"&&!i?1:"");
  $("delete-item").hidden=!i;$("item-error").hidden=true;
  $("save-item").textContent=i?"Save changes":tab==="shopping"?"Add to shopping list":"Add item";
  $("item-dialog").showModal();
}
function showError(text){$("item-error").textContent=text;$("item-error").hidden=false}
function makeId(){return globalThis.crypto?.randomUUID?.()||"id-"+Date.now().toString(36)+"-"+Math.random().toString(36).slice(2)}
function openBuy(id){const i=find(id);if(!i)return;buyingId=id;$("buy-title").textContent=i.name;$("buy-unit").textContent="("+i.unit+")";$("buy-qty").value=i.buy??defaultBuy(i);$("remove-buy").hidden=i.buy===null;$("save-buy").textContent=i.buy===null?"Add to list":"Update quantity";$("buy-dialog").showModal()}
function removeBuy(id){const i=find(id);if(!i)return;i.buy=null;i.checked=false;changed();toast(i.name+" removed from shopping list")}
function confirmation(title,description,label,callback){$("confirm-title").textContent=title;$("confirm-text").textContent=description;$("confirm-action").textContent=label;confirmCallback=callback;$("confirm-dialog").showModal()}
function checkout(){
  const checked=items.filter(i=>i.buy!==null&&i.checked);if(!checked.length)return;
  if(checked.some(i=>(i.stock??0)+i.buy>999999)){toast("A quantity would exceed the supported limit. Edit it first.");return}
  const time=Date.now();
  checked.forEach(i=>{i.stock=Number(((i.stock??0)+i.buy).toPrecision(14));i.buy=null;i.checked=false;i.refilledAt=time});
  save();tabTo("pantry","refilled");toast(checked.length+" item"+(checked.length===1?"":"s")+" refilled in your pantry");
}
function refreshCategoryControls(preferredCategory){
  const current=preferredCategory??$("item-category").value;
  const options=categories.map(([name])=>'<option value="'+esc(name)+'">'+esc(name)+'</option>').join("");
  $("item-category").innerHTML=options;
  $("item-category").value=categoryMap.has(current)?current:"Other";
  $("category-filter").innerHTML='<option value="">All categories</option>'+options;
  if(categoryFilter&&!categoryMap.has(categoryFilter))categoryFilter="";
  $("category-filter").value=categoryFilter;
}
refreshCategoryControls();
$("category-filter").addEventListener("change",e=>{categoryFilter=e.target.value;renderList()});

$("item-unit").innerHTML=units.map(unit=>'<option value="'+unit+'">'+unit+'</option>').join("");
const refillFilter=document.createElement("button");refillFilter.className="filter";refillFilter.dataset.filter="refilled";refillFilter.setAttribute("aria-pressed","false");refillFilter.textContent="Refilled";$("pantry-filters").appendChild(refillFilter);
document.querySelector(".tabs").addEventListener("click",e=>{const btn=e.target.closest("[data-tab]");if(btn)tabTo(btn.dataset.tab)});
$("pantry-filters").addEventListener("click",e=>{const btn=e.target.closest("[data-filter]");if(btn){filter=btn.dataset.filter;render()}});
$("search").addEventListener("input",e=>{query=e.target.value.trim().toLowerCase();renderList()});
$("add-btn").addEventListener("click",()=>openItem());
$("settings").addEventListener("click",()=>$("settings-dialog").showModal());
$("list").addEventListener("click",e=>{
  const btn=e.target.closest("[data-action]");if(!btn)return;
  const id=btn.dataset.id;const i=find(id);
  switch(btn.dataset.action){
    case "edit":openItem(id);break;
    case "buy":openBuy(id);break;
    case "check":if(i){i.checked=!i.checked;changed();document.querySelector('[data-action="check"][data-id="'+id+'"]')?.focus({preventScroll:true})}break;
    case "remove-buy":removeBuy(id);break;
    case "clear":query="";$("search").value="";filter="all";categoryFilter="";$("category-filter").value="";render();break;
    case "go-pantry":tabTo("pantry");break;
    case "new":openItem();break;
  }
});
$("item-form").addEventListener("submit",e=>{
  e.preventDefault();const name=$("item-name").value.trim(),unit=$("item-unit").value,category=$("item-category").value,stock=$("item-stock").value===""?null:Number($("item-stock").value),buy=$("item-buy").value===""?null:Number($("item-buy").value);
  if(!name){showError("Enter an item name.");return}
  if(!categoryMap.has(category)){showError("Select a category.");return}
  if(items.some(i=>i.id!==editingId&&i.name.toLowerCase()===name.toLowerCase())){showError("This item is already in your pantry. Edit the existing item instead.");return}
  if(stock!==null&&!validQty(stock)||buy!==null&&!validQty(buy)){showError("Enter valid quantities.");return}
  if(tab==="shopping"&&!editingId&&!(buy>0)){showError("Enter a quantity to buy.");return}
  const existing=editingId?find(editingId):null;
  if(existing){
    if(unit!==existing.unit&&(existing.stock!==null||existing.buy!==null)){
      confirmation("Change unit?","Quantities are not automatically converted. The numbers entered will be used in "+unit+".","Change unit",()=>applyItem(existing));return
    }
    applyItem(existing);
  }else applyItem(null);
  function applyItem(old){
    const next={id:old?.id||makeId(),name,category,unit,stock,buy:buy>0?buy:null,checked:!!old&&old.buy===buy&&old.unit===unit&&old.checked,refilledAt:old&&old.stock===stock&&old.unit===unit?old.refilledAt:null};
    if(old)items=items.map(i=>i.id===old.id?next:i);else items.push(next);
    closeDialog("item-dialog");query="";$("search").value="";filter="all";categoryFilter="";$("category-filter").value="";changed();toast(name+(old?" updated":" added"));
  }
});
$("delete-item").addEventListener("click",()=>{const i=find(editingId);if(!i)return;confirmation("Delete "+i.name+"?","This removes the item from your pantry and your shopping list.","Delete",()=>{items=items.filter(x=>x.id!==i.id);closeDialog("item-dialog");changed();toast(i.name+" deleted")})});
$("buy-form").addEventListener("submit",e=>{e.preventDefault();const i=find(buyingId),n=Number($("buy-qty").value);if(!i||!validQty(n,true))return;i.buy=n;i.checked=false;closeDialog("buy-dialog");changed();toast(i.name+" added to shopping list")});
$("buy-minus").addEventListener("click",()=>{const i=find(buyingId);if(i){const step=defaultBuy(i);$("buy-qty").value=round(Math.max(step,Number($("buy-qty").value||step)-step))}});
$("buy-plus").addEventListener("click",()=>{const i=find(buyingId);if(i){$("buy-qty").value=round(Math.min(999999,Number($("buy-qty").value||0)+defaultBuy(i)))}});
$("remove-buy").addEventListener("click",()=>{closeDialog("buy-dialog");removeBuy(buyingId)});
$("select-all").addEventListener("click",()=>{const list=items.filter(i=>i.buy!==null);const next=!list.every(i=>i.checked);list.forEach(i=>i.checked=next);changed()});
$("checkout-btn").addEventListener("click",checkout);
document.body.addEventListener("click",e=>{const button=e.target.closest("[data-close]");if(button)closeDialog(button.dataset.close)});
for(const dialog of document.querySelectorAll("dialog"))dialog.addEventListener("click",e=>{if(e.target===dialog&&dialog.id!=="welcome-dialog"){const rect=dialog.getBoundingClientRect();if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)dialog.close()}});
$("confirm-action").addEventListener("click",()=>{const callback=confirmCallback;confirmCallback=null;closeDialog("confirm-dialog");callback?.()});
$("export-btn").addEventListener("click",()=>{const b=new Blob([JSON.stringify({app:"Pantry Pocket",version:2,customCategories,items},null,2)],{type:"application/json"});const url=URL.createObjectURL(b);const a=document.createElement("a");a.href=url;a.download="pantry-pocket-backup-"+new Date().toISOString().slice(0,10)+".json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);toast("Backup exported")});
$("import-btn").addEventListener("click",()=>$("import-file").click());
$("import-file").addEventListener("change",async e=>{const f=e.target.files?.[0];e.target.value="";if(!f)return;try{if(f.size>2_000_000)throw Error();const data=JSON.parse(await f.text());const restored=readState(data);confirmation("Restore this backup?","Your current pantry and shopping list will be replaced with "+restored.items.length+" items and the categories from the backup.","Restore",()=>{items=restored.items;setCategories(restored.custom);refreshCategoryControls();closeDialog("settings-dialog");save();tabTo("pantry");toast("Backup restored")})}catch(err){toast("Invalid Pantry Pocket backup file.")}});
if(storageWarning)document.querySelector(".device-note").textContent="Stored data could not be loaded. Review your list before saving.";
render();
if(!PORTABLE&&"serviceWorker"in navigator&&location.protocol==="https:")navigator.serviceWorker.register("./sw.js").catch(()=>{});

// Shopping-list files deliberately contain no pantry stock, IDs, or checked items.
let pendingList=null,sharePayload=null;
function dateStamp(){const now=new Date();return now.getFullYear()+"-"+String(now.getMonth()+1).padStart(2,"0")+"-"+String(now.getDate()).padStart(2,"0")}
function filename(){return "pantry-pocket-shopping-"+dateStamp()+".json"}
function downloadJSON(data,name){
  const blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"});
  const url=URL.createObjectURL(blob),a=document.createElement("a");
  a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),10000);
}
function shareFile(){return new File([JSON.stringify(sharePayload,null,2)],filename(),{type:"application/json"})}
function canNativeShare(){try{return typeof navigator.share==="function"&&typeof navigator.canShare==="function"&&navigator.canShare({files:[shareFile()]})}catch(e){return false}}
$("share-list-btn").addEventListener("click",()=>{
  sharePayload=PantryShare.exportList(items);
  if(!sharePayload.items.length){toast("No unchecked items to share");return}
  $("share-description").textContent=sharePayload.items.length+" item"+(sharePayload.items.length===1?"":"s")+" remaining to buy. Share the file with another Pantry Pocket user.";
  $("share-preview").innerHTML=sharePayload.items.map(i=>'<div class="transfer-row"><span class="transfer-row-name">'+esc(i.name)+'</span><span class="transfer-row-qty">'+esc(qty(i.quantity,i.unit))+'</span></div>').join("");
  $("native-share").hidden=!canNativeShare();$("share-dialog").showModal();
});
$("download-list").addEventListener("click",()=>{if(!sharePayload)return;downloadJSON(sharePayload,filename());closeDialog("share-dialog");toast("Shopping-list file downloaded")});
$("native-share").addEventListener("click",async()=>{try{await navigator.share({files:[shareFile()],title:"Pantry Pocket shopping list"});closeDialog("share-dialog")}catch(e){if(e.name!=="AbortError"){closeDialog("share-dialog");downloadJSON(sharePayload,filename());toast("Share unavailable. Shopping-list file downloaded.")}}});
$("import-list-btn").addEventListener("click",()=>$("import-list-file").click());
$("import-list-file").addEventListener("change",async e=>{
  const file=e.target.files?.[0];e.target.value="";if(!file)return;
  try{
    if(file.size>2_000_000)throw Error("This file is too large.");
    let data;try{data=JSON.parse(await file.text())}catch(e){throw Error("Choose a shopping-list JSON file exported from Pantry Pocket.")}
    pendingList=PantryShare.parse(data);
    const planned=PantryShare.plan(items,pendingList);
    PantryCategories.collect(customCategories,planned.filter(i=>i.action==="new").map(i=>i.category));
    const skipped=planned.filter(i=>i.action.startsWith("skip")).length,ready=planned.length-skipped;
    $("import-list-summary").textContent=ready+" of "+planned.length+" item"+(planned.length===1?"":"s")+" ready to merge"+(skipped?". "+skipped+" skipped (see details below).":".");
    $("import-list-preview").innerHTML=planned.map(i=>{
      const conflict=i.action.startsWith("skip");
      const details={new:"New pantry item; stock not set",queue:"Add to shopping list",increase:"Increase shopping quantity",keep:"Keep current quantity", "skip-unit":"Skipped: existing unit is "+(i.oldUnit||""), "skip-checked":"Skipped: already checked; check out first"}[i.action];
      return '<div class="transfer-row '+(conflict?"conflict":"")+'"><div class="transfer-row-name">'+esc(i.name)+'<div class="transfer-row-detail">'+esc(details)+'</div></div><span class="transfer-row-qty">'+esc(qty(conflict?i.quantity:i.result,conflict?i.unit:i.resultUnit))+'</span></div>'
    }).join("");
    $("confirm-list-import").disabled=ready===0;$("list-import-dialog").showModal()
  }catch(err){pendingList=null;toast(err.message||"Invalid shopping-list file")}
});
$("confirm-list-import").addEventListener("click",()=>{
  if(!pendingList)return;
  const plan=PantryShare.plan(items,pendingList);
  const ready=plan.filter(i=>!i.action.startsWith("skip")).length;
  if(!ready)return;
  const merged=PantryShare.apply(items,plan,makeId);
  try{
    const custom=PantryCategories.collect(customCategories,merged.map(i=>i.category));
    const next=merged.map(i=>({...i,category:PantryCategories.canonical(i.category,custom)}));
    setCategories(custom);items=next;refreshCategoryControls();
  }catch(err){toast(err.message||"Could not import the list");return}

  pendingList=null;closeDialog("list-import-dialog");save();tabTo("shopping");
  toast(ready+" item"+(ready===1?"":"s")+" merged into your shopping list");
});
if(PORTABLE){
  $("portable-download").hidden=true;
  $("install-tip").innerHTML="<strong>Using the standalone file</strong><p>Keep this HTML file and open it in the same browser. Local-file storage support varies. Export a backup regularly. To share the app itself, send the HTML file as a document.</p>";
}
if(firstRun){
  $("welcome-dialog").addEventListener("cancel",e=>e.preventDefault());
  $("welcome-dialog").showModal();
  const start=useSample=>{items=useSample?makeSeed():[];closeDialog("welcome-dialog");changed();firstRun=false};
  $("start-empty").addEventListener("click",()=>start(false));
  $("start-sample").addEventListener("click",()=>start(true));
}
// Custom categories are stored on this device and included in full backups.
let categoryFromItem=false,renameCategory=null;
function categoryError(message){$("category-error").textContent=message;$("category-error").hidden=false}
function resetCategoryForm(){
  renameCategory=null;$("category-name").value="";$("category-form-label").textContent="New category name";
  $("save-category").textContent="Add category";$("cancel-category-rename").hidden=true;$("category-error").hidden=true;
}
function renderCategoryManager(){
  $("custom-category-list").innerHTML=customCategories.length?customCategories.map(name=>{
    const count=items.filter(i=>i.category===name).length;
    return '<div class="transfer-row"><div class="transfer-row-name">'+esc(name)+'<div class="transfer-row-detail">'+count+' item'+(count===1?"":"s")+'</div></div><div class="category-manager-actions"><button type="button" class="category-manager-btn" data-category-action="rename" data-category="'+esc(name)+'" aria-label="'+esc("Rename "+name)+'">Rename</button><button type="button" class="category-manager-btn delete" data-category-action="delete" data-category="'+esc(name)+'" aria-label="'+esc("Delete "+name)+'">Delete</button></div></div>';
  }).join(""):'<p class="category-empty">No custom categories yet.</p>';
  $("default-category-list").innerHTML=PantryCategories.defaults.map(([label,icon])=>'<span>'+esc(icon+" "+label)+'</span>').join("");
}
function openCategoryManager(fromItem){
  categoryFromItem=fromItem;resetCategoryForm();renderCategoryManager();$("categories-dialog").showModal();
}
$("manage-categories-btn").addEventListener("click",()=>openCategoryManager(false));
$("item-new-category").addEventListener("click",()=>openCategoryManager(true));
$("cancel-category-rename").addEventListener("click",resetCategoryForm);
$("category-form").addEventListener("submit",e=>{
  e.preventDefault();
  try{
    const name=PantryCategories.name($("category-name").value),key=PantryCategories.key(name);
    const conflict=categories.some(([label])=>PantryCategories.key(label)===key&&label!==renameCategory);
    if(conflict)throw Error("A category with that name already exists.");
    const old=renameCategory;
    if(old){
      const next=customCategories.map(label=>label===old?name:label);
      setCategories(next);items=items.map(i=>i.category===old?{...i,category:name}:i);
      if(categoryFilter===old)categoryFilter=name;
      refreshCategoryControls($("item-category").value===old?name:undefined);
    }else{
      setCategories([...customCategories,name]);refreshCategoryControls(categoryFromItem?name:undefined);
    }
    resetCategoryForm();renderCategoryManager();changed();
    if(categoryFromItem){$("item-category").value=name;closeDialog("categories-dialog")}
    else toast(old?"Category renamed":"Category added");
  }catch(err){categoryError(err.message||"Unable to save category.")}
});
$("custom-category-list").addEventListener("click",e=>{
  const btn=e.target.closest("[data-category-action]");if(!btn)return;
  const name=btn.dataset.category;if(!customCategories.includes(name))return;
  if(btn.dataset.categoryAction==="rename"){
    renameCategory=name;$("category-name").value=name;$("category-form-label").textContent="Rename category";$("save-category").textContent="Save name";$("cancel-category-rename").hidden=false;$("category-error").hidden=true;$("category-name").focus();
  }else{
    const count=items.filter(i=>i.category===name).length;
    confirmation("Delete "+name+"?",count?count+" item"+(count===1?"":"s")+" will move to Other. Their quantities will stay unchanged.":"This removes the empty category.","Delete category",()=>{
      items=items.map(i=>i.category===name?{...i,category:"Other"}:i);
      setCategories(customCategories.filter(label=>label!==name));if(categoryFilter===name)categoryFilter="";refreshCategoryControls();
      resetCategoryForm();renderCategoryManager();changed();toast("Category removed");
    });
  }
});
