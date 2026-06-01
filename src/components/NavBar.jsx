import React from 'react';
import regalo from '../assets/regalo.png';
import eco from '../assets/eco.png';
import escaner from '../assets/escanear.png';
import home from '../assets/inicio.png';

const NavBar = ({ view, setView }) => {
  return (
    <nav className="bottom-nav">
      <button className={`nav-item ${view === 'home' ? 'active' : ''}`} onClick={() => setView('home')}>
        <img src={home} alt="Inicio" style={{ width: '30px', height: '30px' }} />
        <br/>Inicio
      </button>
      <button className={`nav-item ${view === 'scanner' ? 'active' : ''}`} onClick={() => setView('scanner')}>
        <img src={escaner} alt="Escanear" style={{ width: '30px', height: '30px' }} />
        <br/>Escanear
      </button>
      <button className={`nav-item ${view === 'eco' ? 'active' : ''}`} onClick={() => setView('eco')}>
        <img src={eco} alt="Eco" style={{ width: '30px', height: '30px' }} />
        <br/>Eco
      </button>
      <button className={`nav-item ${view === 'premios' ? 'active' : ''}`} onClick={() => setView('premios')}>
        <img src={regalo} alt="Premios" style={{ width: '30px', height: '30px' }} />
        <br/>Premios
      </button>
    </nav>
  );
};

export default NavBar;