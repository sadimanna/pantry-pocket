"use strict";
const PantryCategories=(()=>{
  // To ship more built-in categories, add [name, emoji] entries here.
  const defaults=[
    ["Food","🍽️"],["Breakfast & dairy","🥛"],["Grains & staples","🌾"],["Vegetables & fruit","🥬"],["Pulses & legumes","🫘"],["Meat & seafood","🍗"],
    ["Spices & seasonings","🌶️"],["Oils & condiments","🫙"],["Snacks & nuts","🥜"],["Toiletries","🪥"],["Medicine","💊"],["Household","🧼"],["Other","📦"]
  ];
  const maxCustom=100;
  function name(value){
    if(typeof value!=="string"||/[\x00-\x1f\x7f]/.test(value))throw Error("Enter a valid category name.");
    const cleaned=value.trim().replace(/\s+/g," ");
    if(!cleaned||cleaned.length>50)throw Error("Category names must contain 1–50 characters.");
    return cleaned;
  }
  const key=value=>name(value).toLowerCase();
  function collect(custom=[],fromItems=[]){
    if(!Array.isArray(custom)||!Array.isArray(fromItems))throw Error("Invalid category data.");
    const known=new Set(defaults.map(([label])=>key(label))),result=[];
    for(const value of [...custom,...fromItems]){
      const clean=name(value),k=key(clean);
      if(!known.has(k)){if(result.length>=maxCustom)throw Error("Your pantry has reached the 100 custom category limit.");known.add(k);result.push(clean)}
    }
    return result;
  }
  function all(custom=[]){
    const rows=collect(custom).map(label=>[label,"📦"]);
    return [...defaults.filter(([label])=>label!=="Other"),...rows,["Other",defaults.find(([label])=>label==="Other")?.[1]??"📦"]];
  }
  function canonical(value,custom=[]){
    const k=key(value);
    return all(custom).find(([label])=>key(label)===k)?.[0];
  }
  return {defaults,maxCustom,name,key,collect,all,canonical};
})();
if(typeof module!=="undefined"&&module.exports)module.exports=PantryCategories;
