import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { doc, onSnapshot } from 'firebase/firestore';
import { FaGlobeAmericas, FaCloudSun, FaWater } from 'react-icons/fa';


const Eco = ({ userId }) => {
  const [residuo, setResiduo] = useState(0);

  useEffect(() => {
    const userRef = doc(db, "usuarios", userId);
    const unsubscribe = onSnapshot(userRef, (docSnap) => {
      if (docSnap.exists()) {
        setResiduo(docSnap.data().residuo || 0);
      }
    });
    return () => unsubscribe();
  }, [userId]);

  // Cálculos matemáticos de impacto ambiental simulado basado en el bagazo evitado
  const co2Evitado = (residuo * 10).toFixed(1); // 10g de CO2 por gramo de residuo
  const aguaSalvada = (residuo * 0.25).toFixed(1); // 0.25 litros de agua limpia protegida

  return (
    <div className="home-container" style={{ textAlign: 'left' }}>
      <header className="header">
        <h1 className="logo">Mok<span>Eco</span></h1>
        <div className="token-badge" style={{ backgroundColor: 'var(--color-azul-medio)' }}> Tu Impacto</div>
      </header>

      <div style={{ background: 'var(--color-blanco)', padding: '20px', borderRadius: '24px', marginBottom: '20px', boxShadow: '0 4px 10px rgba(0,0,0,0.02)' }}>
        <h3 style={{ margin: '0 0 10px 0', color: 'var(--color-verde-oscuro)' }}>Trazabilidad del Maíz Azul</h3>
        <p style={{ margin: 0, fontSize: '14px', color: '#555', lineHeight: '1.5' }}>
          Cada botella registrada apoya directamente la economía de los productores de maíz azul en Chiapas, garantizando un comercio justo y reduciendo los desechos del procesamiento de café.
        </p>
      </div>

      <h3 style={{ color: 'var(--color-verde-oscuro)', margin: '20px 0 10px 0' }}>Equivalencias de tu cuenta</h3>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px', background: 'white', padding: '15px', borderRadius: '16px' }}>
          <FaCloudSun size={28} color="#e67e22" />
          <div>
            <h4 style={{ margin: 0, fontSize: '15px' }}>{co2Evitado} mg / CO₂</h4>
            <p style={{ margin: 0, fontSize: '12px', color: '#777' }}>Gases de efecto invernadero disminuidos</p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '15px', background: 'white', padding: '15px', borderRadius: '16px' }}>
          <FaWater size={28} color="var(--color-azul-medio)" />
          <div>
            <h4 style={{ margin: 0, fontSize: '15px' }}>{aguaSalvada} mililitros</h4>
            <p style={{ margin: 0, fontSize: '12px', color: '#777' }}>Agua protegida de la lixiviación de residuos</p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '15px', background: 'white', padding: '15px', borderRadius: '16px' }}>
          <FaGlobeAmericas size={28} color="var(--color-verde-oscuro)" />
          <div>
            <h4 style={{ margin: 0, fontSize: '15px' }}>100% Orgánico</h4>
            <p style={{ margin: 0, fontSize: '12px', color: '#777' }}>Suelos agrícolas libres de contaminación</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Eco;