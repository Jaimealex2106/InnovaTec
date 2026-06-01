import React from 'react';
import { FaLeaf, FaSeedling, FaHistory } from 'react-icons/fa';
import logo from '../assets/logo.png';

const Home = ({ userData, metaGlobal }) => {
  const tokens = userData?.tokens || 0;
  const residuo = userData?.residuo || 0;
  const botellas = userData?.botellas || 0;
  const historial = userData?.historial || [];

  // PROCESAMIENTO MATEMÁTICO DE LA META COMUNITARIA
  const metaObjetivoKg = 100; // Meta total del proyecto en kg
  const totalResiduoGramos = metaGlobal?.total_residuo_g || 2840;
  const totalResiduoKg = (totalResiduoGramos / 1000).toFixed(2); 
  
  // Porcentaje limitado al 100% como máximo
  const porcentajeAlcanzado = Math.min(((totalResiduoKg / metaObjetivoKg) * 100), 100).toFixed(1);

  return (
    <div className="home-container">
      {/* Header */}
      <header className="header">
        <h1 className="logo">Mok<span>Azul</span> </h1>
        <div className="token-badge">
          <span>⭐ {tokens} Moks</span>
        </div>
      </header>

      {/* Tarjeta Principal */}
      <section className="main-card">
        <p className="welcome-text">Hola de nuevo,</p>
        <h2 className="user-name">Explorador Mok</h2>
        
        <div className="token-display">
          <p className="label">TOKENS ACUMULADOS</p>
          <div className="big-number">{tokens}</div>
          <p className="sub-label">🌱 {residuo}g de residuo evitado</p>
        </div>
      </section>

      {/* Grid de Estadísticas */}
      <div className="stats-grid">
        <div className="stat-item">
          <FaLeaf size={24} color="#4E6E58" />
          <h3>{residuo}g</h3>
          <p>Bagazo reutilizado</p>
        </div>
        <div className="stat-item">
          <FaSeedling size={24} color="#3B73B9" />
          <h3>{botellas}</h3>
          <p>Botellas escaneadas</p>
        </div>
      </div>

      {/* Historial Reciente de Transacciones Dinámicas */}
      <h3 style={{ color: 'var(--color-verde-oscuro)', textAlign: 'left', margin: '25px 0 10px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <FaHistory size={16} /> Actividad Reciente
      </h3>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '25px' }}>
        {historial.length === 0 ? (
          <p style={{ color: '#888', fontSize: '14px', textAlign: 'left', margin: 0, background: '#fff', padding: '15px', borderRadius: '14px' }}>
            Aún no has realizado movimientos. ¡Escanea tu primer QR!
          </p>
        ) : (
          [...historial].reverse().slice(0, 3).map((item, index) => (
            <div key={index} style={{
              background: 'var(--color-blanco)', padding: '12px 16px', borderRadius: '14px',
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              boxShadow: '0 2px 6px rgba(0,0,0,0.01)', textAlign: 'left'
            }}>
              <div>
                <span style={{ fontSize: '11px', color: 'var(--color-azul-medio)', fontWeight: 'bold' }}>{item.fecha}</span>
                <h4 style={{ margin: '2px 0 0 0', fontSize: '14px', color: '#333' }}>{item.tipo}</h4>
                <p style={{ margin: 0, fontSize: '12px', color: '#777' }}>{item.detalle}</p>
              </div>
              <span style={{ 
                fontWeight: 'bold', fontSize: '14px', 
                color: item.puntos > 0 ? '#27ae60' : '#c0392b' 
              }}>
                {item.puntos > 0 ? `+${item.puntos}` : item.puntos} Moks
              </span>
            </div>
          ))
        )}
      </div>

      {/* Meta Comunitaria Totalmente Dinámica */}
      <section className="community-card">
        <h3>Meta Comunitaria</h3>
        <p>Entre toda la comunidad MokAzul:</p>
        
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: 'rgba(255,255,255,0.9)' }}>
          <span>{totalResiduoKg} kg evitados</span>
          <span>Meta: {metaObjetivoKg} kg</span>
        </div>

        <div className="progress-container" style={{ background: 'rgba(255,255,255,0.25)', height: '10px', borderRadius: '10px', overflow: 'hidden' }}>
          <div 
            className="progress-bar" 
            style={{ 
              width: `${porcentajeAlcanzado}%`,
              background: 'linear-gradient(90deg, #2ecc71, #27ae60)',
              height: '100%',
              transition: 'width 0.6s ease-out'
            }}
          ></div>
        </div>
        
        <p style={{ fontSize: '11px', textAlign: 'right', margin: '4px 0 0 0', color: '#eee' }}>
          {porcentajeAlcanzado}% completado
        </p>

        <p className="impact-msg" style={{ marginTop: '12px' }}>
          ¡Hemos evitado que <b>{totalResiduoKg} kg</b> de bagazo de café contaminen suelos!
        </p>
      </section>
    </div>
  );
};

export default Home;