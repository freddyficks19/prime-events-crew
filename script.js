const ROLES=["Sound","Lighting (LX)","AV / Video","Stage crew","Rigging","Event coordinator","Host / Promoter","Catering","Photography","Security","Other"];
const $=id=>document.getElementById(id), f=$("f");
let rows=[], col=null, editing=null;
const el=(tag,text,cls)=>{const e=document.createElement(tag);e.textContent=text;if(cls)e.className=cls;return e};
let role="";
f.role.append(...ROLES.map(r=>new Option(r)));
function link(text,href){const l=el("a",text);l.href=href;l.target="_blank";l.rel="noopener";return l}
function render(){
  const q=$("q").value.toLowerCase(), a=$("avail").value, by=$("sort").value;
  $("chips").replaceChildren(...["",...ROLES.filter(r=>r===role||rows.some(x=>x.role===r))].map(r=>{
    const n=r?rows.filter(x=>x.role===r).length:rows.length, c=el("button",(r||"All")+" ("+n+")");
    c.setAttribute("aria-pressed",r===role);c.onclick=()=>{role=r;render()};return c}));
  const shown=rows.filter(x=>(!role||x.role===role)&&(!a||x.avail===a)&&[x.name,x.role,x.city,x.notes].join(" ").toLowerCase().includes(q))
    .sort((x,y)=>(by==="rating"?(y.rating||0)-(x.rating||0):by==="rate"?(Number(x.rate)||1e9)-(Number(y.rate)||1e9):0)||String(x.name).localeCompare(String(y.name)));
  $("list").replaceChildren(...shown.map(x=>{
    const li=document.createElement("li");li.style.setProperty("--tone",["#6d4aff","#c2367a","#0b7f99","#b4530a","#2f6fd6","#0d7a55","#9c3fc4","#b83a3a","#4a5bd0","#44546a","#6b6880"][ROLES.indexOf(x.role)]||"#6b6880");
    const who=el("div","","who"), edit=el("button","Edit"), top=el("div","","row"), act=el("div","","row");
    const ini=String(x.name||"?").trim().split(/\s+/).slice(0,2).map(w=>w[0]).join("").toUpperCase();
    who.append(el("b",x.name),el("span",[x.role,x.city].filter(Boolean).join(", ")));
    edit.onclick=()=>open(x);
    const stars=Math.min(5,Math.max(0,Math.round(x.rating)||0));
    top.append(el("span",x.avail,"pill"+(x.avail==="Available"?" ok":"")),el("span",stars?"★".repeat(stars)+"☆".repeat(5-stars):"Not rated"),el("strong",x.rate?"R"+x.rate+" a day":"Rate not set"));
    li.append(el("div",ini,"av"),who,edit,top);
    if(x.notes)li.append(el("p",x.notes,"full"));
    const num=String(x.phone||"").replace(/[^\d+]/g,"");
    if(num)act.append(link("Call","tel:"+num),link("WhatsApp","https://wa.me/"+num.replace(/^\+/,"").replace(/^0/,"27")));
    if(x.email)act.append(link("Email","mailto:"+encodeURIComponent(x.email).replace("%40","@")));
    if(act.children.length)li.append(act);
    return li}));
  if(col)$("status").textContent=!rows.length?"No freelancers yet. Add your first one.":!shown.length?"No matches. Clear the search or filters.":shown.length+" of "+rows.length+" freelancers, "+rows.filter(x=>x.avail==="Available").length+" available";
}
function open(x){
  editing=x?x.id:null;f.reset();$("err").textContent="";
  if(x)for(const k of ["name","role","phone","email","city","rate","avail","rating","notes"])f[k].value=x[k]??"";
  $("del").hidden=!x;$("del").textContent="Delete";$("dlg").showModal();
}
const fail=()=>$("err").textContent="That didn’t save. Your browser may be blocking storage.";
f.onsubmit=async e=>{
  e.preventDefault();
  const data=Object.fromEntries(new FormData(f));
  const b=f.querySelector(".primary");b.disabled=true;b.textContent="Saving…";
  try{await col.doc(editing||Date.now().toString(36)+Math.random().toString(36).slice(2,7)).set(data);$("dlg").close()}catch{fail()}
  finally{b.disabled=false;b.textContent="Save freelancer"}
};
$("del").onclick=async()=>{
  if($("del").textContent==="Delete"){$("del").textContent="Tap again to delete";return}
  try{await col.doc(editing).delete();$("dlg").close()}catch{fail()}
};
$("add").onclick=()=>open();
$("cancel").onclick=()=>$("dlg").close();
$("q").oninput=$("sort").onchange=$("avail").onchange=render;
// Saves in this browser only. Swap this block for a hosted database to share data.
const KEY="primeCrew";
const read=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch{return {}}};
const refresh=()=>{rows=Object.entries(read()).map(([id,d])=>({...d,id}));render()};
const write=(id,data)=>{const all=read();if(data)all[id]=data;else delete all[id];localStorage.setItem(KEY,JSON.stringify(all));refresh()};
col={doc:id=>({set:async d=>write(id,d),delete:async()=>write(id)})};
$("add").disabled=false;
addEventListener("storage",refresh);
refresh();
