import React, { useState } from 'react';
import logo from '../assets/logo.png';
import { auth, db } from '../firebase';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';

const Login = () => {
  const [esRegistro, setEsRegistro] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setCargando(true);

    try {
      if (esRegistro) {
        // 1. Crear usuario en Firebase Authentication
        const credencial = await createUserWithEmailAndPassword(auth, email, password);
        const user = credencial.user;

        // 2. Crear documento inicial vacío para el usuario en Firestore
        await setDoc(doc(db, "usuarios", user.uid), {
          tokens: 0,
          residuo: 0,
          botellas: 0,
          historial: [],
          correo: email,
          fechaRegistro: new Date().toLocaleDateString('es-MX')
        });
      } else {
        // Iniciar Sesión normal
        await signInWithEmailAndPassword(auth, email, password);
      }
    } catch (err) {
      console.error(err);
      if (err.code === 'auth/weak-password') setError('La contraseña debe tener al menos 6 caracteres.');
      else if (err.code === 'auth/email-already-in-use') setError('Este correo ya está registrado.');
      else if (err.code === 'auth/invalid-credential') setError('Credenciales incorrectas. Verifica tu correo y contraseña.');
      else setError('Ocurrió un error inesperado. Inténtalo de nuevo.');
    } finally {
      setCargando(false);
    }
  };

  return (
    <div style={{ padding: '40px 20px', display: 'flex', flexDirection: 'column', justifyItems: 'center', alignItems: 'center', minHeight: '80vh' }}>
      <div style={{ width: '100%', maxWidth: '360px', background: 'var(--color-blanco)', padding: '30px 25px', borderRadius: '24px', boxShadow: '0 10px 25px rgba(0,0,0,0.05)' }}>
        
        <img src={logo} alt="Logo MokAzul" style={{ width: '300px', marginBottom: '20px' }} />
        <p style={{ color:'#666', fontSize: '14px', marginBottom: '25px' }}>
          {esRegistro ? 'Crea una cuenta para comenzar a salvar el entorno' : 'Inicia sesión para registrar tus botellas'}
        </p>

        {error && (
          <div style={{ backgroundColor: '#f8d7da', color: '#721c24', padding: '10px', borderRadius: '10px', fontSize: '13px', marginBottom: '15px', border: '1px solid #f5c6cb', textAlign: 'left' }}>
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <div style={{ textAlign: 'left' }}>
            <label style={{ fontSize: '12px', fontWeight: 'bold', color: 'var(--color-verde-oscuro)' }}>CORREO ELECTRÓNICO</label>
            <input 
              type="email" 
              required 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ejemplo@mokazul.com"
              style={{ width: '100%', padding: '12px', marginTop: '5px', borderRadius: '10px', border: '1px solid #ddd', boxSizing: 'border-box' }}
            />
          </div>

          <div style={{ textAlign: 'left' }}>
            <label style={{ fontSize: '12px', fontWeight: 'bold', color: 'var(--color-verde-oscuro)' }}>CONTRASEÑA</label>
            <input 
              type="password" 
              required 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="******"
              style={{ width: '100%', padding: '12px', marginTop: '5px', borderRadius: '10px', border: '1px solid #ddd', boxSizing: 'border-box' }}
            />
          </div>

          <button 
            type="submit" 
            disabled={cargando}
            style={{
              background: 'var(--color-verde-oscuro)', color: 'white', border: 'none', 
              padding: '14px', borderRadius: '12px', cursor: 'pointer',
              fontWeight: 'bold', fontSize: '16px', marginTop: '10px',
              boxShadow: '0 4px 10px rgba(0,0,0,0.1)', opacity: cargando ? 0.7 : 1
            }}
          >
            {cargando ? 'Procesando...' : esRegistro ? 'Registrarse' : 'Iniciar Sesión'}
          </button>
        </form>

        <p style={{ marginTop: '20px', fontSize: '13px', color: '#555' }}>
          {esRegistro ? '¿Ya tienes cuenta?' : '¿Eres nuevo en la comunidad?'} {' '}
          <span 
            onClick={() => { setEsRegistro(!esRegistro); setError(''); }}
            style={{ color: 'var(--color-azul-medio)', fontWeight: 'bold', cursor: 'pointer', decoration: 'underline' }}
          >
            {esRegistro ? 'Inicia Sesión' : 'Regístrate aquí'}
          </span>
        </p>

      </div>
    </div>
  );
};

export default Login;