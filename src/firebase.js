import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore"; // Importamos la base de datos
import { getAuth } from "firebase/auth";           // Importamos la autenticación


const firebaseConfig = {
  apiKey: "AIzaSyB_Fs8mP4UfT5LrH9k5NdTGxfH2zT-Xm6Q",
  authDomain: "mokazul-9ad6b.firebaseapp.com",
  projectId: "mokazul-9ad6b",
  storageBucket: "mokazul-9ad6b.firebasestorage.app",
  messagingSenderId: "1027172094350",
  appId: "1:1027172094350:web:6c5a8d7a8d5d8f210594df",
  measurementId: "G-9QBYY3FDEJ"
};

// Inicializamos Firebase
const app = initializeApp(firebaseConfig);

// Exportamos las herramientas para usarlas en otros archivos
export const db = getFirestore(app);
export const auth = getAuth(app);