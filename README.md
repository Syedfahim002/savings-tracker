
# 💰 2027 Savings Challenge

A modern 365-day savings tracker designed to help you build a consistent saving habit throughout 2027.

Save any amount from ৳1 to ৳365, mark the corresponding number, and automatically track your savings progress.

[🚀 Open Live App](https://syedfahim002.github.io/savings-tracker/)

---

## ✨ Features

- 📅 365-day savings challenge
- 💰 Automatic savings calculation
- 📊 Progress tracking
- 🔐 Google Authentication
- ☁️ Firebase Firestore cloud sync
- 📱 Responsive design
- 🌐 Access from multiple devices
- 🎯 Total savings target: ৳66,795

## 🎯 How It Works

1. Sign in with your Google account.
2. Choose any available number between 1 and 365.
3. Save the corresponding amount in BDT.
4. Mark that number in your tracker.
5. Track your total savings and progress.

Each number can be selected only once.

## 🛠️ Built With

| Technology | Purpose |
| :--- | :--- |
| HTML5 | Application structure |
| CSS3 | Styling and responsive design |
| JavaScript | Application logic |
| Firebase Authentication | Google login |
| Cloud Firestore | Cloud data storage |
| GitHub Pages | Application hosting |

## 📂 Project Structure

```text
savings-tracker/
├── index.html
├── style.css
├── app.js
├── manifest.webmanifest
├── sw.js
├── icon.svg
├── firestore.rules
└── README.md
```

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/Syedfahim002/savings-tracker.git
```

### 2. Open the Project

Open the downloaded project folder in Visual Studio Code.

### 3. Configure Firebase

- Create a Firebase project.
- Register a Firebase Web App.
- Enable Google Authentication.
- Create a Cloud Firestore database.
- Configure the Firebase settings in `app.js`.
- Apply the security rules from `firestore.rules`.

### 4. Run the Application

Use a local development server to open `index.html`:

```bash
python3 -m http.server 8000
```

Open http://localhost:8000 in your browser. Google login requires the hosting domain to be configured in Firebase.

## Sync and backup

Firestore is the source of truth for each year. Changes from another connected device are reflected in the tracker. Backup restore adds the saved numbers to the selected year and checks the backup year when present. It does not remove existing numbers.

The service worker caches the app shell and SDK files it has encountered. Login, cloud loading and saving still require a network connection. Offline use is limited to previously cached resources.

The project was checked with JavaScript syntax checks and simulated data tests. Live Google login and Firestore integration need verification in your Firebase project.

## 🔒 Security

- Firebase Authentication is used for user sign-in.
- Firestore security rules restrict users to their own savings records.
- Never commit passwords, private credentials, or service-account keys.

## 🎯 Savings Goal

| Challenge Details | Value |
| :--- | :--- |
| Minimum saving | ৳1 |
| Maximum saving | ৳365 |
| Challenge duration | 365 numbers |
| Total savings target | ৳66,795 |

## 👨‍💻 Developer

### Soumik Islam Fahim

- GitHub: [@Syedfahim002](https://github.com/Syedfahim002)

---

Made with ❤️ for better saving habits.
