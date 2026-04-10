// Firebase configuration (replace with your own)
// const firebaseConfig = {
//     apiKey: "your-api-key",
//     authDomain: "your-project.firebaseapp.com",
//     projectId: "your-project-id",
//     storageBucket: "your-project.appspot.com",
//     messagingSenderId: "123456789",
//     appId: "your-app-id"
// };

// Initialize Firebase
// import { initializeApp } from 'https://www.gstatic.com/firebasejs/9.22.0/firebase-app.js';
// import { getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/9.22.0/firebase-auth.js';
// import { getFirestore, collection, addDoc, getDocs, updateDoc, deleteDoc, doc } from 'https://www.gstatic.com/firebasejs/9.22.0/firebase-firestore.js';

// const app = initializeApp(firebaseConfig);
// const auth = getAuth(app);
// const db = getFirestore(app);

// For demo purposes, using localStorage. For production, uncomment Firebase code above and replace localStorage calls.

class Auth {
    constructor() {
        this.isLoggedIn = false;
        this.checkAuth();
    }

    checkAuth() {
        // Using localStorage for demo
        const loggedIn = localStorage.getItem('loggedIn');
        if (loggedIn === 'true') {
            this.isLoggedIn = true;
        } else {
            this.redirectToLogin();
        }

        // Firebase version:
        // onAuthStateChanged(auth, (user) => {
        //     if (user) {
        //         this.isLoggedIn = true;
        //     } else {
        //         this.redirectToLogin();
        //     }
        // });
    }

    async login(username, password) {
        // Demo login
        if (username === 'Task' && password === 'Yes123456@@##') {
            localStorage.setItem('loggedIn', 'true');
            this.isLoggedIn = true;
            return true;
        }
        return false;

        // Firebase version:
        // try {
        //     await signInWithEmailAndPassword(auth, username + '@example.com', password);
        //     return true;
        // } catch (error) {
        //     console.error('Login error:', error);
        //     return false;
        // }
    }

    logout() {
        localStorage.removeItem('loggedIn');
        this.isLoggedIn = false;
        // Firebase: signOut(auth);
        window.location.href = 'login.html';
    }

    redirectToLogin() {
        if (!window.location.href.includes('login.html')) {
            window.location.href = 'login.html';
        }
    }
}

const auth = new Auth();

// Logout button
document.addEventListener('DOMContentLoaded', () => {
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => auth.logout());
    }
});