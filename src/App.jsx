import React, { useState, useEffect } from 'react';
import './App.css';
import { db, auth } from './firebase';
import { doc, onSnapshot } from 'firebase/firestore';
import { onAuthStateChanged, signOut } from 'firebase/auth';

// Importar Vistas y Componentes
import Home from './views/Home';
import Scanner from './views/Scanner';
import Eco from './views/Eco';
import Premios from './views/Premios';
import Login from './views/Login'; // <-- Nueva vista integrada
import NavBar from './components/NavBar';

function App() {
  const [user, setUser] = useState(null); // Guarda el usuario de Firebase Auth
  const [userData, setUserData] = useState({ tokens: 0, residuo: 0, botellas: 0, historial: [] });
  const [metaGlobal, setMetaGlobal] = useState({ total_residuo_g: 2840 });
  const [view, setView] = useState('home'); 
  const [cargandoAuth, setCargandoAuth] = useState(true);

  // 1. Monitorear el estado de la sesión (Auth)
  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (usuarioActual) => {
      setUser(usuarioActual);
      setCargandoAuth(false);
      // Si cierran sesión, regresamos a la Home por defecto
      if (!usuarioActual) setView('home'); 
    });
    return () => unsubscribeAuth();
  }, []);

  // 2. Escuchar la base de datos de Firestore en tiempo real cuando exista un usuario
  useEffect(() => {
    if (!user) return;

    // Escucha al usuario loggeado por su UID único
    const userRef = doc(db, "usuarios", user.uid);
    const unsubscribeUser = onSnapshot(userRef, (docSnap) => {
      if (docSnap.exists()) {
        setUserData(docSnap.data());
      }
    });

    // Escucha la meta de la comunidad
    const globalRef = doc(db, "metricas_globales", "comunidad");
    const unsubscribeGlobal = onSnapshot(globalRef, (docSnap) => {
      if (docSnap.exists()) {
        setMetaGlobal(docSnap.data());
      }
    });

    return () => {
      unsubscribeUser();
      unsubscribeGlobal();
    };
  }, [user]);

  const handleCerrarSesion = () => {
    signOut(auth);
  };

  // Pantalla de carga inicial preventiva
  if (cargandoAuth) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', color: 'var(--color-verde-oscuro)', fontWeight: 'bold' }}>
        Cargando MokAzul...
      </div>
    );
  }

  // SI NO ESTÁ LOGGEADO: Forzar vista de Login
  if (!user) {
    return <Login />;
  }

  // SI ESTÁ LOGGEADO: Renderizar ecosistema normal pasando el user.uid real
  const renderView = () => {
    switch(view) {
      case 'home': return <Home userData={userData} metaGlobal={metaGlobal} onLogout={handleCerrarSesion} />;
      case 'scanner': return <Scanner userId={user.uid} />;
      case 'eco': return <Eco userId={user.uid} />;      
      case 'premios': return <Premios userId={user.uid} />;  
      default: return <Home userData={userData} metaGlobal={metaGlobal} onLogout={handleCerrarSesion} />;
    }
  };

  return (
    <div className="App">
      {renderView()}
      <NavBar view={view} setView={setView} />
    </div>
  );
}

export default App;