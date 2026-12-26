// 1) Firebase Console থেকে config কপি করে নিচের placeholder-গুলো বদলাও।
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js";
import { getFirestore, collection, doc, getDocs, setDoc, deleteDoc } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDaub0ePrpVDA7YHp8HGUMerUe0Vl3dRHU",
  authDomain: "savings-challenge-2027-765d6.firebaseapp.com",
  projectId: "savings-challenge-2027-765d6",
  storageBucket: "savings-challenge-2027-765d6.firebasestorage.app",
  messagingSenderId: "471703212174",
  appId: "1:471703212174:web:7be6a7a51a0e19752ef9df"
};

const $ = id => document.getElementById(id);
const TOTAL_GOAL = 66795;
let auth, db, user = null, done = new Set(), busy = new Set();
const bn = n => new Intl.NumberFormat("bn-BD").format(n);
const money = n => "৳" + bn(n);

function render() {
  const sum = [...done].reduce((a,b)=>a+b,0);
  $("total").textContent = money(sum);
  $("remaining").textContent = money(TOTAL_GOAL-sum);
  $("count").textContent = `${bn(done.size)} / ৩৬৫`;
  const pct = sum / TOTAL_GOAL * 100;
  $("percent").textContent = `${bn(Number(pct.toFixed(1)))}%`;
  $("progressBar").style.width = `${pct}%`;
  const q = $("search").value.trim();
  $("grid").innerHTML = "";
  for(let n=1;n<=365;n++){
    if(q && !String(n).includes(q)) continue;
    const b=document.createElement("button");
    b.className="number"+(done.has(n)?" done":"");
    b.textContent=(done.has(n)?"✓ ":"")+bn(n);
    b.title=done.has(n)?`${n} টাকা — সম্পন্ন`:`${n} টাকা জমা দিতে ট্যাপ করো`;
    b.disabled=busy.has(n)||!user;
    b.addEventListener("click",()=>toggle(n));
    $("grid").appendChild(b);
  }
}
function setStatus(s){$("status").textContent=s}
async function toggle(n){
  if(!user||busy.has(n)) return;
  busy.add(n); render();
  try{
    const ref=doc(db,"users",user.uid,"savings",String(n));
    if(done.has(n)){ await deleteDoc(ref); done.delete(n); }
    else { await setDoc(ref,{amount:n,completedAt:new Date().toISOString()}); done.add(n); }
    localStorage.setItem("savings_"+user.uid,JSON.stringify([...done]));
    setStatus("Cloud-এ সেভ হয়েছে ✓");
  }catch(e){setStatus("সেভ হয়নি: "+e.message)}
  finally{busy.delete(n);render()}
}
async function loadCloud(){
  done.clear();
  const local=JSON.parse(localStorage.getItem("savings_"+user.uid)||"[]");
  local.forEach(n=>{if(Number.isInteger(n)&&n>=1&&n<=365)done.add(n)});
  render();
  try{
    const snap=await getDocs(collection(db,"users",user.uid,"savings"));
    const cloud=new Set(snap.docs.map(d=>Number(d.id)).filter(n=>n>=1&&n<=365));
    // Merge cloud and this device's local backup; push local-only entries to cloud.
    for(const n of done) if(!cloud.has(n)) await setDoc(doc(db,"users",user.uid,"savings",String(n)),{amount:n,completedAt:new Date().toISOString()});
    cloud.forEach(n=>done.add(n));
    localStorage.setItem("savings_"+user.uid,JSON.stringify([...done]));
    setStatus("Google Cloud Sync চালু ✓");
  }catch(e){setStatus("Cloud load হয়নি: "+e.message)}
  render();
}
$("loginBtn").addEventListener("click",async()=>{
  try{await signInWithPopup(auth,new GoogleAuthProvider())}
  catch(e){setStatus("লগইন সমস্যা: "+e.message)}
});
$("logoutBtn").addEventListener("click",()=>signOut(auth));
$("search").addEventListener("input",render);
$("showAll").addEventListener("click",()=>{$("search").value="";render()});
$("backupBtn").addEventListener("click",()=>{
  const blob=new Blob([JSON.stringify({version:1,completed:[...done].sort((a,b)=>a-b)},null,2)],{type:"application/json"});
  const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="savings-backup.json";a.click();URL.revokeObjectURL(a.href);
});
$("restoreInput").addEventListener("change",async e=>{
  const f=e.target.files[0];if(!f||!user)return;
  try{
    const data=JSON.parse(await f.text());
    const nums=[...new Set(data.completed||[])].filter(n=>Number.isInteger(n)&&n>=1&&n<=365);
    for(const n of nums){await setDoc(doc(db,"users",user.uid,"savings",String(n)),{amount:n,completedAt:new Date().toISOString()});done.add(n)}
    localStorage.setItem("savings_"+user.uid,JSON.stringify([...done]));
    setStatus("Backup restore হয়েছে ✓");render();
  }catch(err){setStatus("Backup ফাইলটি ঠিক নেই: "+err.message)}
  e.target.value="";
});

try{
  if(firebaseConfig.apiKey==="PASTE_API_KEY") throw new Error("প্রথমে README-এর Firebase setup সম্পন্ন করতে হবে।");
  const app=initializeApp(firebaseConfig);auth=getAuth(app);db=getFirestore(app);
  onAuthStateChanged(auth,async u=>{
    user=u;$("loginBtn").hidden=!!u;$("logoutBtn").hidden=!u;
    if(u){setStatus(`${u.displayName||"Google user"} — Sync হচ্ছে...`);await loadCloud()}
    else{done.clear();setStatus("প্রথমে Google দিয়ে লগইন করো।");render()}
  });
}catch(e){setStatus(e.message);render()}
