/* Pure data transformations; no browser or network required. */
const fs = require("fs"), vm = require("vm"), assert = require("assert");
let code = fs.readFileSync("docs/modules.js","utf8");
code=code.replace("window.ProsvjetarModules={open,edit};","window.ProsvjetarModules={open,edit}; window.test={readSources,summaryLocal,SCHEMA,GENERAL,REPORTS,defaultDates,safeURL};");
const ctx=vm.createContext({window:{},URL,Date,console});
vm.runInContext(code,ctx);
const spaces=[
 {profile:["Nastavnik","Škola A","Matematika","2026/2027"],rows:[
  {id:1,k:11,d:"2026-10-04",v:["Dodatna","Dodatna nastava","","","","","","7"]},
  {id:2,k:7,d:"2026-10-03",v:["Učenik – tajni identifikator"],body:"private"},
  {id:3,k:15,d:"2027-04-03",v:["Kasnije takmičenje","Kantonalno"]},
  {id:4,k:23,d:"2026-12-12",v:["Razgovor s roditeljima","Roditeljski","Realiziran","osjetljiv dnevni red","zaključci"],moduleKind:"meeting"}]},
 {profile:["Nastavnik","Škola A","Fizika","2026/2027"],rows:[{id:5,k:16,d:"2026-12-07",v:["Seminar","Seminar","","","","Izvan škole","","","","Mostar"]}]},
 {profile:["Nastavnik","Škola B","Jezik","2026/2027"],rows:[{id:6,k:11,d:"2026-12-07",v:["Dopunska","Dopunska nastava"]}]}
];
const names=Array(26).fill("Evidencija");names[11]="Vannastavne aktivnosti";names[16]="Ogledni sati i edukacije";
ctx.window.initProsvjetarModules({state:()=>({spaces,common:{rows:[]}}),space:()=>spaces[0],profile:()=>spaces[0].profile,names,fields:Array(26).fill("Naslov|Vrsta")});
const t=ctx.window.test;
const list=t.readSources("2026-09-01","2026-12-31","Odabrana škola · svi predmeti");
assert.equal(list.length,4);
assert(list.some(s=>s.subject==="Fizika"));
assert(!list.some(s=>s.school==="Škola B"));
assert(!list.some(s=>s.title.includes("Kasnije")));
assert(!list.find(s=>s.row?.k===7).summary.includes("tajni"));
assert.equal(list.find(s=>s.row?.k===7).body,"");
assert(!list.find(s=>s.row?.k===23).summary.includes("osjetljiv"));
const d=t.summaryLocal(list,t.SCHEMA);
assert.equal(d.length,24);assert.equal(d[0][0][0],"Matematika");assert.equal(d[0][0][1],"");assert.equal(d[7][0][1],"Seminar");assert.equal(d[22][0][0],"Roditeljski");
assert.equal(t.defaultDates(t.REPORTS[0])[0],"2026-09-01");assert.equal(t.defaultDates(t.REPORTS[1])[0],"2027-01-01");
assert(t.safeURL("https://teams.microsoft.com/l/meetup-join/abc",true));assert(!t.safeURL("https://teams.microsoft.com.evil.example/x",true));assert(!t.safeURL("javascript:alert(1)"));
console.log("PASS school/year/period scope, privacy, schema, prefill, Teams URL");
