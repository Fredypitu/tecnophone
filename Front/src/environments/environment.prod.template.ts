// Template para configuración de environment de producción
// Copiar este archivo como environment.prod.ts
// Reemplazar los valores YOUR_* con tus credenciales reales

export const environment = {
  production: true,
  endpoint: "https://your-api-url.com",  // URL de tu API en producción
  firebase : {
    apiKey: "YOUR_FIREBASE_API_KEY",
    authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT_ID.firebasestorage.app",
    messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
    appId: "YOUR_APP_ID"
  }
};
