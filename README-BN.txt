২০২৭ Savings Challenge — Cloud Sync সংস্করণ

গুরুত্বপূর্ণ:
এই অ্যাপটি Google Login + Firebase Firestore ব্যবহার করে। ZIP আপলোড করলেই Cloud Sync চালু হবে না। একবার Firebase project তৈরি করে নিজের config বসাতে হবে।

ধাপ ১ — Firebase project
1. https://console.firebase.google.com/ খুলে Google account দিয়ে লগইন করো।
2. Add project চাপো; নাম দাও savings-challenge-2027।
3. Project তৈরি হলে Web app (</>) যোগ করো।
4. Firebase যে firebaseConfig দেখাবে, app.js ফাইলে firebaseConfig-এর placeholder-গুলোর জায়গায় হুবহু বসাও।

ধাপ ২ — Google Login
1. Firebase Console → Authentication → Get started।
2. Sign-in method → Google → Enable → Save।
3. Authentication → Settings → Authorized domains-এ তোমার GitHub Pages domain যোগ করো (যেমন username.github.io)।

ধাপ ৩ — Cloud Database
1. Firebase Console → Firestore Database → Create database।
2. Production mode নির্বাচন করে database তৈরি করো।
3. Rules ট্যাবে গিয়ে firestore.rules ফাইলের সম্পূর্ণ নিয়ম কপি করে Publish করো।

ধাপ ৪ — GitHub Pages
1. GitHub-এ Public repository তৈরি করো: savings-tracker।
2. ZIP extract করে ভেতরের সব ফাইল repository root-এ upload করো (ZIP ফাইলটি নয়)।
3. Settings → Pages → Deploy from a branch → main → /(root) → Save।
4. তৈরি হওয়া GitHub Pages URL খুলো।

ধাপ ৫ — ফোনে অ্যাপের মতো
Chrome → ⋮ → Add to Home screen।

ডেটা কীভাবে রাখা হয়
- প্রতিটি নম্বর Google account-এর নিজস্ব Firestore path-এ রাখা হয়।
- একই Google account দিয়ে অন্য ফোনে লগইন করলে নম্বরগুলো Cloud থেকে আসবে।
- লোকাল কপি ও JSON backup-ও রাখা হয়। Backup ডাউনলোড করে আলাদা জায়গায় রেখে দাও।

নিরাপত্তা
- firebaseConfig ওয়েব অ্যাপে থাকা স্বাভাবিক; Firestore Rules-ই user data-তে প্রবেশ নিয়ন্ত্রণ করে।
- Rules ঠিকভাবে publish না করলে অ্যাপের Cloud Save কাজ করবে না।
- Google account নিরাপদ রাখো; কাউকে লগইন তথ্য দেবে না।
