(() => {
const $ = id => document.getElementById(id);
const KEY = "shownSavesData_v1";
const today = new Date();
let data = {transactions:[],budgets:{},goals:[],currency:"INR"};
try { const saved = JSON.parse(localStorage.getItem(KEY)); if(saved && typeof saved==="object") data={...data,...saved}; } catch {}
let deferredInstall = null;
const currencySymbols={INR:"₹",USD:"$",EUR:"€",GBP:"£",AED:"د.إ"};
const money = n => (currencySymbols[data.currency]||"₹") + Number(n||0).toLocaleString(undefined,{maximumFractionDigits:2});
const save = () => localStorage.setItem(KEY,JSON.stringify(data));
const monthKey = d => String(d||"").slice(0,7);
const thisMonth = today.toISOString().slice(0,7);
const sum = (items,type) => items.filter(t=>t.type===type).reduce((s,t)=>s+Number(t.amount),0);
const safe = s => String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function render(){
  const allIncome=sum(data.transactions,"income"), allExpenses=sum(data.transactions,"expense");
  const current=data.transactions.filter(t=>monthKey(t.date)===thisMonth);
  const inc=sum(current,"income"), exp=sum(current,"expense");
  $("balance").textContent=money(allIncome-allExpenses); $("income").textContent=money(inc);
  $("expenses").textContent=money(exp); $("savings").textContent=money(inc-exp);
  $("allIncome").textContent=money(allIncome); $("allExpenses").textContent=money(allExpenses); $("netSavings").textContent=money(allIncome-allExpenses);
  const q=$("search").value.toLowerCase(), filter=$("typeFilter").value;
  const list=data.transactions.filter(t=>(filter==="all"||t.type===filter)&&(`${t.description} ${t.category}`.toLowerCase().includes(q))).sort((a,b)=>b.date.localeCompare(a.date));
  $("transactions").innerHTML=list.map(t=>`<tr><td>${safe(t.description)}<br><span class="muted">${safe(t.category)}</span></td><td>${safe(t.date)}</td><td><span class="type-chip ${t.type}">${t.type}</span></td><td class="right amount-${t.type}">${t.type==="income"?"+":"−"}${money(t.amount)}</td><td><div class="row-actions"><button class="text-button" data-edit="${t.id}">Edit</button><button class="text-button" data-delete="${t.id}">Delete</button></div></td></tr>`).join("");
  $("emptyTransactions").hidden=list.length>0;
  renderBudgets(current); renderGoals(); renderCategories();
}
function renderBudgets(current){
  const spent={}; current.filter(t=>t.type==="expense").forEach(t=>spent[t.category]=(spent[t.category]||0)+Number(t.amount));
  const entries=Object.entries(data.budgets);
  $("budgets").innerHTML=entries.length?entries.map(([cat,limit])=>{const used=spent[cat]||0,pct=Math.min(100,used/limit*100);return `<div class="progress-item"><div class="progress-top"><strong>${safe(cat)}</strong><span>${money(used)} / ${money(limit)} <button class="text-button" data-budget-delete="${safe(cat)}">×</button></span></div><div class="progress-track"><div class="progress-fill ${used>limit?"over":""}" style="width:${pct}%"></div></div></div>`}).join(""):'<p class="muted empty">No budgets set yet.</p>';
}
function renderGoals(){
  $("goals").innerHTML=data.goals.length?data.goals.map(g=>{const pct=Math.min(100,g.saved/g.target*100);return `<div class="progress-item"><div class="progress-top"><strong>${safe(g.name)}</strong><span>${money(g.saved)} / ${money(g.target)} <button class="text-button" data-goal-delete="${g.id}">×</button></span></div><div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div><button class="text-button" data-goal-add="${g.id}">＋ Add savings</button></div>`}).join(""):'<p class="muted empty">Add a goal to track your progress.</p>';
}
function renderCategories(){
 const sums={}; data.transactions.filter(t=>t.type==="expense").forEach(t=>sums[t.category]=(sums[t.category]||0)+Number(t.amount));
 const entries=Object.entries(sums).sort((a,b)=>b[1]-a[1]).slice(0,6);
 $("categoryReport").innerHTML=entries.map(([k,v])=>`<div class="category-row">${safe(k)}<strong>${money(v)}</strong></div>`).join("")||'<p class="muted">Your category breakdown will appear here.</p>';
}
function openDialog(t){
 $("transactionForm").reset(); $("transactionId").value=t?.id||""; $("dialogTitle").textContent=t?"Edit transaction":"Add transaction";
 $("description").value=t?.description||""; $("amount").value=t?.amount||""; $("transactionType").value=t?.type||"expense";
 $("category").value=t?.category||"Food"; $("transactionDate").value=t?.date||today.toISOString().slice(0,10);
 $("transactionDialog").showModal();
}
$("newTransactionBtn").addEventListener("click",()=>openDialog()); $("closeDialog").onclick=$("cancelDialog").onclick=()=>$("transactionDialog").close();
$("transactionForm").addEventListener("submit",e=>{e.preventDefault();const id=$("transactionId").value||crypto.randomUUID();const item={id,description:$("description").value.trim(),amount:Number($("amount").value),type:$("transactionType").value,category:$("category").value,date:$("transactionDate").value};if(!item.description||item.amount<=0||!item.date)return;const i=data.transactions.findIndex(t=>t.id===id);if(i>=0)data.transactions[i]=item;else data.transactions.push(item);save();$("transactionDialog").close();render();});
$("transactions").addEventListener("click",e=>{const edit=e.target.dataset.edit,del=e.target.dataset.delete;if(edit)openDialog(data.transactions.find(t=>t.id===edit));if(del&&confirm("Delete this transaction?")){data.transactions=data.transactions.filter(t=>t.id!==del);save();render();}});
$("search").oninput=render;$("typeFilter").onchange=render;
$("budgetForm").onsubmit=e=>{e.preventDefault();data.budgets[$("budgetCategory").value]=Number($("budgetAmount").value);save();$("budgetAmount").value="";render();};
$("budgets").addEventListener("click",e=>{const cat=e.target.dataset.budgetDelete;if(cat&&confirm("Remove this budget?")){delete data.budgets[cat];save();render();}});
$("goalForm").onsubmit=e=>{e.preventDefault();data.goals.push({id:crypto.randomUUID(),name:$("goalName").value.trim(),target:Number($("goalTarget").value),saved:0});save();e.target.reset();render();};
$("goals").addEventListener("click",e=>{const del=e.target.dataset.goalDelete,add=e.target.dataset.goalAdd;if(del&&confirm("Delete this savings goal?"))data.goals=data.goals.filter(g=>g.id!==del);if(add){const g=data.goals.find(x=>x.id===add),v=Number(prompt("How much did you add to this goal?"));if(g&&Number.isFinite(v)&&v>0)g.saved+=v;}save();render();});
$("currency").value=data.currency;$("currency").onchange=e=>{data.currency=e.target.value;save();render();};
$("backupBtn").onclick=()=>download("shownsaves-backup.json",JSON.stringify(data,null,2),"application/json");
$("exportCsv").onclick=()=>{const rows=[["Description","Amount","Type","Category","Date"],...data.transactions.map(t=>[t.description,t.amount,t.type,t.category,t.date])];download("shownsaves-transactions.csv",rows.map(r=>r.map(x=>`"${String(x).replace(/"/g,'""')}"`).join(",")).join("\n"),"text/csv");};
function download(name,content,type){const a=document.createElement("a"),url=URL.createObjectURL(new Blob([content],{type}));a.href=url;a.download=name;a.click();URL.revokeObjectURL(url);}
$("restoreInput").onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const parsed=JSON.parse(await f.text());if(!Array.isArray(parsed.transactions)||typeof parsed.budgets!=="object"||!Array.isArray(parsed.goals))throw Error();data={...data,...parsed};save();render();alert("Backup restored.");}catch{alert("That backup file is not valid.");}e.target.value="";};
$("clearBtn").onclick=()=>{if(confirm("Permanently clear all ShownSaves data stored in this browser? Export a backup first if needed.")){data={transactions:[],budgets:{},goals:[],currency:data.currency};save();render();}};
$("today").textContent=today.toLocaleDateString(undefined,{weekday:"short",day:"numeric",month:"short",year:"numeric"});
if("serviceWorker" in navigator && location.protocol.startsWith("http"))navigator.serviceWorker.register("./service-worker.js").catch(()=>{});
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredInstall=e;$("installBtn").hidden=false;});
$("installBtn").onclick=async()=>{if(!deferredInstall)return;deferredInstall.prompt();await deferredInstall.userChoice;deferredInstall=null;$("installBtn").hidden=true;};
render();
})();