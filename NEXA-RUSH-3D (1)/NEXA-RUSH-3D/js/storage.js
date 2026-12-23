const KEY='nexaRush3d';
const base={auto:true,map:0,car:0,stage:1,skin:0,skins:[0],tutorial:false,endless:0,coins:0,owned:[0],sound:true,quality:window.matchMedia?.('(pointer:coarse)').matches?'low':'medium',level:1,best:null,wins:0};
let data={...base};
try{data={...base,...JSON.parse(localStorage.getItem(KEY))}}catch{}
if(!data.owned.includes(data.car))data.car=0;
function save(){try{localStorage.setItem(KEY,JSON.stringify(data))}catch{}}
