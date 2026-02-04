// Firebase Configuration for GUSTAVE (Realtime Database)
// =======================================================

const firebaseConfig = {
    apiKey: "AIzaSyDgfoNlYQLuimJedriS45heRObnhETKijY",
    authDomain: "gustav-76889.firebaseapp.com",
    databaseURL: "https://gustav-76889-default-rtdb.firebaseio.com",
    projectId: "gustav-76889",
    storageBucket: "gustav-76889.firebasestorage.app",
    messagingSenderId: "104602626062",
    appId: "1:104602626062:web:dc06c1b9f343fb22b6745f",
    measurementId: "G-KG2D0N8HCJ"
};

// Initialize Firebase
let app, database;

try {
    app = firebase.initializeApp(firebaseConfig);
    database = firebase.database();
    console.log('✓ Firebase Realtime Database connecté');
} catch (error) {
    console.error('Erreur Firebase:', error);
}

// Database reference
const contentRef = database ? database.ref('siteContent') : null;

// Export for use in other files
window.firebaseDB = {
    database: database,
    contentRef: contentRef,
    
    // Save content to Firebase
    saveContent: async function(data) {
        if (!contentRef) {
            console.error('Firebase non initialisé');
            return false;
        }
        try {
            await contentRef.set(data);
            console.log('✓ Contenu sauvegardé');
            return true;
        } catch (error) {
            console.error('Erreur de sauvegarde:', error);
            return false;
        }
    },
    
    // Load content from Firebase
    loadContent: async function() {
        if (!contentRef) {
            console.error('Firebase non initialisé');
            return null;
        }
        try {
            const snapshot = await contentRef.once('value');
            return snapshot.val();
        } catch (error) {
            console.error('Erreur de chargement:', error);
            return null;
        }
    },
    
    // Listen for real-time updates
    onContentChange: function(callback) {
        if (!contentRef) {
            console.error('Firebase non initialisé');
            return;
        }
        contentRef.on('value', (snapshot) => {
            callback(snapshot.val());
        });
    }
};
