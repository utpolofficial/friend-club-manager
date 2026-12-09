import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import { getAuth, signInWithEmailAndPassword, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import { getFirestore, collection, getDocs, addDoc, query, orderBy, serverTimestamp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyDJeiTJ-Zmo9mva8giQkKApZ2chO-K6BAY",
  authDomain: "friend-club-manager-3996b.firebaseapp.com",
  projectId: "friend-club-manager-3996b",
  storageBucket: "friend-club-manager-3996b.firebasestorage.app",
  messagingSenderId: "227799680690",
  appId: "1:227799680690:web:e59584eea12776f009ebab",
  measurementId: "G-VW1T84SNK9"
};
const ADMIN_UID = "me1d6EgHp4fHscUi4zPxy3Ha3V72";
const app = initializeApp(firebaseConfig), auth = getAuth(app), db = getFirestore(app);
const $ = id => document.getElementById(id);
const money = n => "৳" + Number(n||0).toLocaleString("en-BD",{maximumFractionDigits:2});
$("loginBtn").onclick = async () => {
  $("loginMsg").textContent = "লগইন হচ্ছে...";
  try { await signInWithEmailAndPassword(auth,$("email").value.trim(),$("password").value); $("loginMsg").textContent=""; }
  catch(e) { $("loginMsg").textContent = "লগইন হয়নি: ইমেইল/পাসওয়ার্ড যাচাই করো। ("+e.code+")"; }
};
$("logout").onclick = () => signOut(auth);
onAuthStateChanged(auth, async user => {
  $("login").classList.toggle("hidden",!!user); $("app").classList.toggle("hidden",!user);
  if (!user) return;
  const admin = user.uid === ADMIN_UID;
  $("welcome").textContent = user.email || "সদস্য";
  $("role").textContent = admin ? "Admin · সব হিসাব যোগ/পরিবর্তনের অনুমতি" : "সদস্য · শুধু দেখার অনুমতি";
  $("adminPanel").classList.toggle("hidden",!admin);
  await refresh();
});
async function refresh(){
  try {
    const ms = await getDocs(collection(db,"members"));
    $("members").innerHTML = ms.docs.map(d=>`<div class="item">${esc(d.data().name||d.id)} <span class="right">${d.data().role==="admin"?"Admin":"সদস্য"}</span></div>`).join("") || "কোনো সদস্য পাওয়া যায়নি";
    const snap = await getDocs(query(collection(db,"transactions"),orderBy("createdAt","desc")));
    let inc=0,exp=0;
    $("entries").innerHTML = snap.docs.map(d=>{
      const x=d.data(), a=Number(x.amount||0); if(x.kind==="expense") exp+=a; else inc+=a;
      return `<div class="item">${esc(x.description||"হিসাব")} <span class="right">${x.kind==="expense"?"−":"+"}${money(a)}</span><div class="muted">${esc(x.date||"")}</div></div>`;
    }).join("") || "এখনো কোনো হিসাব যোগ করা হয়নি।";
    $("income").textContent=money(inc); $("expense").textContent=money(exp); $("balance").textContent=money(inc-exp);
  } catch(e){ $("entries").textContent="ডেটা লোড হয়নি। Firestore Rules ও Database সংযোগ পরীক্ষা করো। "+e.code; }
}
$("entryDate").value = new Date().toISOString().slice(0,10);
$("addEntry").onclick = async ()=>{
  const amount=Number($("amount").value), description=$("description").value.trim();
  if(!(amount>0)||!description){$("entryMsg").textContent="টাকার পরিমাণ ও বিবরণ দাও।";return;}
  try{
    await addDoc(collection(db,"transactions"),{kind:$("kind").value,amount,description,date:$("entryDate").value,createdBy:auth.currentUser.uid,createdAt:serverTimestamp()});
    $("entryMsg").textContent="হিসাব সংরক্ষিত হয়েছে।";$("amount").value="";$("description").value="";await refresh();
  }catch(e){$("entryMsg").textContent="সংরক্ষণ হয়নি: "+e.code;}
};
function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
if("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(()=>{});
