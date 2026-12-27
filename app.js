
import {
  initializeApp
} from "https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js";

import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js";

import {
  getFirestore,
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  deleteDoc,
  getDocsFromServer,
  onSnapshot,
  writeBatch
} from "https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js";

// Firebase configuration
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
const TOTAL_NUMBERS = 365;
const DEFAULT_YEAR = 2027;
const format = n => new Intl.NumberFormat("en-US").format(n);
const money = n => "৳" + format(n);
const validNumber = n => Number.isInteger(n) && n >= 1 && n <= TOTAL_NUMBERS;

let auth, db, user = null, currentYear = DEFAULT_YEAR;
let availableYears = [], done = new Set();
let locked = false, session = 0, unsubscribe = null, ready = false;

const yearsRef = uid => collection(db, "users", uid, "years");
const yearRef = (uid, year) => doc(db, "users", uid, "years", String(year));
const savingsRef = (uid, year) => collection(db, "users", uid, "years", String(year), "savings");
const savingRef = (uid, year, n) => doc(db, "users", uid, "years", String(year), "savings", String(n));
const status = message => { $("status").textContent = message; };
const active = token => token === session && !!user;

function controls() {
  const enabled = !!user && !locked && ready;
  $("yearSelect").disabled = !user || locked || !availableYears.length;
  $("addYearBtn").disabled = !enabled;
  $("backupBtn").disabled = !enabled;
  $("restoreInput").disabled = !enabled;
  $("loginBtn").hidden = !!user;
  $("logoutBtn").hidden = !user;
  $("logoutBtn").disabled = locked;
}

function render() {
    const greeting = $("greeting");

  if (user) {
    greeting.textContent =
      `Hello ${user.displayName || "User"}, your savings`;
    greeting.hidden = false;
  } else {
    greeting.textContent = "";
    greeting.hidden = true;
  }
  const sum = [...done].reduce((a, b) => a + b, 0);
  $("total").textContent = money(sum);
  $("remaining").textContent = money(TOTAL_GOAL - sum);
  $("count").textContent = format(done.size) + " / 365";
  const percent = sum / TOTAL_GOAL * 100;
  $("percent").textContent = Number(percent.toFixed(1)) + "%";
  $("progressBar").style.width = percent + "%";
  $("progressTrack").setAttribute("aria-valuenow", String(Number(percent.toFixed(1))));
  const search = $("search").value.trim();
  const grid = $("grid");
  grid.replaceChildren();
  for (let n = 1; n <= TOTAL_NUMBERS; n++) {
    if (search && !String(n).includes(search)) continue;
    const button = document.createElement("button");
    button.className = "number" + (done.has(n) ? " done" : "");
    button.textContent = (done.has(n) ? "✓ " : "") + format(n);
    button.title = done.has(n) ? n + " টাকা — সম্পন্ন" : n + " টাকা জমা দিতে ট্যাপ করো";
    button.setAttribute("aria-pressed", String(done.has(n)));
    button.disabled = !user || locked || !ready;
    button.addEventListener("click", () => toggle(n));
    grid.appendChild(button);
  }
  controls();
}

function updateYears() {
  const select = $("yearSelect");
  select.replaceChildren();
  [...availableYears].sort((a,b) => a-b).forEach(year => {
    const option = document.createElement("option");
    option.value = String(year);
    option.textContent = String(year);
    select.appendChild(option);
  });
  select.value = String(currentYear);
}

function stopListening() {
  if (unsubscribe) unsubscribe();
  unsubscribe = null;
}

// Copy legacy records once. Existing records in the new year are preserved.
async function migrate(uid, token) {
  const ref = yearRef(uid, DEFAULT_YEAR);
  const marker = await getDoc(ref);
  if (!active(token) || (marker.exists() && marker.data().migrationCompleted)) return;
  const legacy = await getDocsFromServer(collection(db, "users", uid, "savings"));
  const existing = await getDocsFromServer(savingsRef(uid, DEFAULT_YEAR));
  if (!active(token)) return;
  const present = new Set(existing.docs.map(d => Number(d.id)));
  const entries = new Map();
  for (const d of legacy.docs) {
    const n = Number(d.id);
    if (validNumber(n) && !present.has(n)) entries.set(n, {...d.data(), amount:n, migratedFromLegacy:true});
  }
  // Older local backups are only imported during the initial migration.
  let local = [];
  try { local = JSON.parse(localStorage.getItem("savings_" + uid) || "[]"); } catch {}
  if (Array.isArray(local)) for (const n of local) {
    if (validNumber(n) && !present.has(n) && !entries.has(n))
      entries.set(n, {amount:n, completedAt:new Date().toISOString(), migratedFromLegacy:true});
  }
  const items = [...entries];
  for (let i = 0; i < items.length; i += 400) {
    if (!active(token)) return;
    const batch = writeBatch(db);
    for (const [n, data] of items.slice(i, i+400)) batch.set(savingRef(uid, DEFAULT_YEAR, n), data);
    await batch.commit();
  }
  if (active(token)) await setDoc(ref, {year:DEFAULT_YEAR, migrationCompleted:true}, {merge:true});
}

function applySnapshot(snapshot) {
  done = new Set(snapshot.docs.map(d => Number(d.id)).filter(validNumber));
}

async function loadYears(uid, token) {
  const snapshot = await getDocsFromServer(yearsRef(uid));
  if (!active(token)) return;
  availableYears = snapshot.docs.map(d => Number(d.id))
    .filter(y => Number.isInteger(y) && y >= 2000 && y <= 2100);
  if (!availableYears.includes(DEFAULT_YEAR)) availableYears.push(DEFAULT_YEAR);
}

async function loadYear(year, uid, token) {
  stopListening();
  ready = false;
  currentYear = year;
  done = new Set();
  $("search").value = "";
  updateYears();
  render();
  const snapshot = await getDocsFromServer(savingsRef(uid, year));
  if (!active(token)) return;
  applySnapshot(snapshot);
  localStorage.setItem("selectedYear_" + uid, String(year));
  ready = true;
  // Server snapshots also reflect changes made on another device.
  unsubscribe = onSnapshot(savingsRef(uid, year), {includeMetadataChanges:true}, snap => {
    if (!active(token) || currentYear !== year || snap.metadata.fromCache || snap.metadata.hasPendingWrites) return;
    applySnapshot(snap);
    render();
  }, error => {
    if (active(token)) status("Sync সমস্যা: " + error.message);
  });
  status(year + " — Cloud Sync চালু ✓");
  render();
}

async function operation(action, allowUnready = false) {
  if (locked || !user || (!ready && !allowUnready)) return;
  const token = session, uid = user.uid;
  locked = true;
  render();
  try { await action(uid, token); }
  catch (error) {
    if (active(token)) {
      status("কাজটি সম্পন্ন হয়নি: " + error.message);
      if (!ready) stopListening();
    }
  }
  finally { if (active(token)) { locked = false; render(); } }
}

async function toggle(n) {
  await operation(async (uid, token) => {
    const year = currentYear;
    const ref = savingRef(uid, year, n);
    const wasDone = done.has(n);
    if (wasDone) await deleteDoc(ref);
    else await setDoc(ref, {amount:n, completedAt:new Date().toISOString()});
    if (!active(token)) return;
    if (wasDone) done.delete(n); else done.add(n);
    status(year + " — সেভ হয়েছে ✓");
  });
}

$("yearSelect").addEventListener("change", event => {
  const year = Number(event.target.value);
  if (availableYears.includes(year)) operation((uid, token) => loadYear(year, uid, token), true);
});

$("addYearBtn").addEventListener("click", () => {
  const answer = prompt("কোন বছরের সঞ্চয় চ্যালেঞ্জ তৈরি করতে চাও?");
  if (answer === null) return;
  const year = Number(answer.trim());
  if (!Number.isInteger(year) || year < 2000 || year > 2100) {
    alert("2000 থেকে 2100 সালের মধ্যে একটি সঠিক বছর লিখো।"); return;
  }
  operation(async (uid, token) => {
    if (!availableYears.includes(year)) {
      await setDoc(yearRef(uid, year), {year, createdAt:new Date().toISOString()}, {merge:true});
      if (!active(token)) return;
      availableYears.push(year);
    }
    await loadYear(year, uid, token);
  });
});

$("search").addEventListener("input", render);
$("showAll").addEventListener("click", () => { $("search").value = ""; render(); });

$("backupBtn").addEventListener("click", () => {
  const backup = {version:2, year:currentYear, completed:[...done].sort((a,b) => a-b)};
  const url = URL.createObjectURL(new Blob([JSON.stringify(backup, null, 2)], {type:"application/json"}));
  const link = document.createElement("a");
  link.href = url;
  link.download = "savings-backup-" + currentYear + ".json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});

$("restoreInput").addEventListener("change", event => {
  const file = event.target.files[0];
  event.target.value = "";
  if (!file) return;
  operation(async (uid, token) => {
    const data = JSON.parse(await file.text());
    if (!active(token)) return;
    if (!Array.isArray(data.completed)) throw new Error("completed তালিকা পাওয়া যায়নি।");
    if (data.year != null && Number(data.year) !== currentYear)
      throw new Error("Backup-এর বছর " + data.year + "। আগে সেই বছর নির্বাচন করো।");
    if (data.completed.some(n => !validNumber(n))) throw new Error("Backup-এ ভুল নম্বর আছে।");
    const numbers = [...new Set(data.completed)];
    const year = currentYear;
    const batch = writeBatch(db);
    for (const n of numbers) if (!done.has(n))
      batch.set(savingRef(uid, year, n), {amount:n, completedAt:new Date().toISOString()});
    await batch.commit();
    if (!active(token)) return;
    numbers.forEach(n => done.add(n));
    status(year + " — Backup restore হয়েছে ✓");
  });
});

try {
  const app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
  $("loginBtn").addEventListener("click", async () => {
    try { await signInWithPopup(auth, new GoogleAuthProvider()); }
    catch (error) { status("লগইন সমস্যা: " + error.message); }
  });
  $("logoutBtn").addEventListener("click", async () => {
    try { await signOut(auth); } catch (error) { status("লগআউট সমস্যা: " + error.message); }
  });
  onAuthStateChanged(auth, async nextUser => {
    const token = ++session;
    stopListening();
    user = nextUser;
    locked = !!user;
    ready = false;
    done = new Set();
    availableYears = [];
    currentYear = DEFAULT_YEAR;
    updateYears();
    render();
    if (!user) { status("প্রথমে Google দিয়ে লগইন করো।"); return; }
    const uid = user.uid;
    try {
      status("Cloud Sync প্রস্তুত হচ্ছে...");
      let migrationWarning = "";
      try { await migrate(uid, token); }
      catch (error) { migrationWarning = "পুরোনো ডেটা স্থানান্তর হয়নি। আবার লগইন করে চেষ্টা করো।"; }
      if (!active(token)) return;
      await loadYears(uid, token);
      if (!active(token)) return;
      const savedYear = Number(localStorage.getItem("selectedYear_" + uid));
      await loadYear(availableYears.includes(savedYear) ? savedYear : DEFAULT_YEAR, uid, token);
      if (active(token) && migrationWarning) status(migrationWarning);
    } catch (error) {
      if (active(token)) status("ডেটা লোড হয়নি। আবার লগইন করো। " + error.message);
    } finally {
      if (active(token)) { locked = false; render(); }
    }
  });
} catch (error) {
  status("অ্যাপ চালু হয়নি: " + error.message);
  render();
}
