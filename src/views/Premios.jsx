import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { doc, onSnapshot, collection, query, where, orderBy } from 'firebase/firestore';
import { canjearPremio, marcarCuponUsado } from '../services/userService';
import { FaGift, FaCoffee, FaTicketAlt } from 'react-icons/fa';

const Premios = ({ userId }) => {
  const [tokens, setTokens] = useState(0);
  const [status, setStatus] = useState({ tipo: '', mensaje: '' });
  const [cupones, setCupones] = useState([]);
  const [modal, setModal] = useState({ open: false, cup: null });
  const [collectionLoaded, setCollectionLoaded] = useState(false);

  // Escuchamos los tokens en tiempo real para saber si le alcanza
  useEffect(() => {
    const userRef = doc(db, "usuarios", userId);
    const unsubscribe = onSnapshot(userRef, (docSnap) => {
      if (docSnap.exists()) {
        setTokens(docSnap.data().tokens || 0);
        // Fallback: si el documento de usuario contiene un array 'cupones', úsalo mientras la colección no esté visible
        const userCupones = docSnap.data().cupones || [];
        console.log('user doc snapshot cupones (fallback):', userCupones, 'collectionLoaded=', collectionLoaded);
        if (!collectionLoaded && userCupones.length > 0) {
          const normalized = userCupones.map(c => ({ id: c.id || c.code, ...c }));
          setCupones(normalized);
        }
      }
    });
    return () => unsubscribe();
  }, [userId]);

  // Escuchar la colección 'cupones' del usuario
  useEffect(() => {
    if (!userId) return;
    const cuponRef = collection(db, 'cupones');
    const q = query(cuponRef, where('userId', '==', userId), orderBy('fecha', 'desc'));
    const unsubscribe = onSnapshot(q, (snap) => {
      // Marcamos que la colección respondió (aunque no tenga documentos)
      setCollectionLoaded(true);
      const items = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      console.log('cupones collection snapshot:', items);
      setCupones(items);
    }, (err) => {
      console.error('Error al escuchar colección cupones:', err);
    });
    return () => unsubscribe();
  }, [userId]);

  const listaPremios = [
    { id: 'p1', titulo: 'Descuento MokAzul', costo: 50, desc: '15% de descuento en tu siguiente compra.', icono: <FaTicketAlt size={24} color="#3B73B9" /> },
    { id: 'p2', titulo: 'Bolsa Ecológica', costo: 120, desc: 'Bolsa de manta MokAzul.', icono: <FaGift size={24} color="#4E6E58" /> },
    { id: 'p3', titulo: 'Bebida Gratis', costo: 200, desc: 'Bebida MokAzul Gratis', icono: <FaCoffee size={24} color="#E9C46A" /> }
  ];

  const handleCanje = async (premio) => {
    setStatus({ tipo: 'cargando', mensaje: 'Procesando canje...' });

    // Generar cupón según el tipo de premio
    let cuponObj = null;
    if (premio.id === 'p1') {
      const codigo = generarCupon('MOK');
      cuponObj = { code: codigo, producto: premio.titulo };
    } else if (premio.id === 'p2') {
      const codigo = generarCupon('BAG-mok');
      cuponObj = { code: codigo, producto: premio.titulo };
    } else if (premio.id === 'p3') {
      const codigo = generarCupon('FREE-MOK');
      cuponObj = { code: codigo, producto: premio.titulo };
    }

    const res = await canjearPremio(userId, premio.costo, premio.titulo, cuponObj);

    if (res.success) {
      const codigo = res.cupon ? res.cupon.code : (cuponObj ? cuponObj.code : null);
      if (codigo) {
        setStatus({ tipo: 'exito', mensaje: `¡Canjeaste: ${premio.titulo}! Código: ${codigo}` });
      } else {
        setStatus({ tipo: 'exito', mensaje: `¡Canjeaste: ${premio.titulo}!` });
      }
    } else {
      setStatus({ tipo: 'error', mensaje: res.message });
    }
  };

  // Generar un cupón aleatorio con prefijo
  const generarCupon = (prefix = 'MOK') => {
    const caracteres = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let cupon = `${prefix}-`;
    for (let i = 0; i < 6; i++) {
      cupon += caracteres.charAt(Math.floor(Math.random() * caracteres.length));
    }
    return cupon;
  };

  const openModal = (cup) => setModal({ open: true, cup });
  const closeModal = () => setModal({ open: false, cup: null });

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(modal.cup.code);
      setStatus({ tipo: 'exito', mensaje: 'Código copiado al portapapeles' });
    } catch (error) {
      setStatus({ tipo: 'error', mensaje: 'No se pudo copiar el código' });
    }
  };

  const handleMarcarUsado = async (cupId) => {
    setStatus({ tipo: 'cargando', mensaje: 'Marcando cupón como usado...' });
    const res = await marcarCuponUsado(cupId);
    if (res.success) {
      setStatus({ tipo: 'exito', mensaje: 'Cupón marcado como usado' });
      closeModal();
    } else {
      setStatus({ tipo: 'error', mensaje: res.message || 'Error marcando cupón' });
    }
  };



  return (
    <div className="home-container">
      <header className="header">
        <h1 className="logo">Mok<span>Premios</span></h1>
        <div className="token-badge">⭐ {tokens} Moks</div>
      </header>

      <p style={{ color: '#666', marginBottom: '20px' }}>Intercambia tus moks acumulados por beneficios sustentables:</p>

      {status.mensaje && (
        <div style={{
          padding: '12px', borderRadius: '12px', marginBottom: '15px', fontWeight: 'bold', fontSize: '14px',
          backgroundColor: status.tipo === 'exito' ? '#d4edda' : status.tipo === 'error' ? '#f8d7da' : '#fff3cd',
          color: status.tipo === 'exito' ? '#155724' : status.tipo === 'error' ? '#721c24' : '#856404',
          border: '1px solid'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
            <span>{status.mensaje}</span>
            {status.tipo === 'exito' && (
              <button
                onClick={() => setStatus({ tipo: '', mensaje: '' })}
                style={{
                  background: 'transparent', border: '1px solid rgba(0,0,0,0.08)', padding: '6px 10px', borderRadius: '8px',
                  cursor: 'pointer', color: 'inherit', fontWeight: '600'
                }}
              >
                Canjear otro
              </button>
            )}
          </div>
        </div>
      )}

      {/* Sección de cupones canjeados */}
      <section style={{ marginBottom: '18px' }}>
        <h2 style={{ margin: '8px 0', fontSize: '18px', color: 'var(--color-verde-oscuro)' }}>Tus cupones</h2>
        {cupones.length === 0 ? (
          <p style={{ color: '#666' }}>No tienes cupones canjeados aún.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {cupones.map((cup) => (
              <div key={cup.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px', background: 'var(--color-blanco)', borderRadius: '12px', boxShadow: '0 2px 6px rgba(0,0,0,0.03)' }}>
                <div>
                  <div style={{ fontWeight: '700', color: '#333' }}>{cup.producto}</div>
                  <div style={{ fontSize: '13px', color: '#555', marginTop: '4px' }}>{cup.code}</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div style={{ padding: '6px 8px', borderRadius: '8px', background: cup.usado ? '#f8d7da' : '#d4edda', color: cup.usado ? '#721c24' : '#155724', fontWeight: '700', fontSize: '12px' }}>
                    {cup.usado ? 'Usado' : 'Disponible'}
                  </div>
                  <button onClick={() => openModal(cup)} style={{ background: 'transparent', border: '1px solid rgba(0,0,0,0.06)', padding: '6px 10px', borderRadius: '8px', cursor: 'pointer' }}>Ver / Copiar</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Modal simple para mostrar y copiar código */}
      {modal.open && modal.cup && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 60 }}>
          <div style={{ background: 'white', padding: '18px', borderRadius: '12px', width: '320px', boxShadow: '0 10px 30px rgba(0,0,0,0.2)' }}>
            <h3 style={{ margin: 0, marginBottom: '8px' }}>{modal.cup.producto}</h3>
            <p style={{ marginTop: 0, marginBottom: '12px', color: '#333', fontWeight: '700', fontSize: '18px' }}>{modal.cup.code}</p>
            <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
              <button onClick={handleCopy} style={{ padding: '8px 10px', borderRadius: '8px', background: 'var(--color-verde-oscuro)', color: 'white', border: 'none', cursor: 'pointer' }}>Copiar</button>
              {!modal.cup.usado && (
                <button onClick={() => handleMarcarUsado(modal.cup.id)} style={{ padding: '8px 10px', borderRadius: '8px', background: '#ff6b6b', color: 'white', border: 'none', cursor: 'pointer' }}>Marcar usado</button>
              )}
              <button onClick={closeModal} style={{ padding: '8px 10px', borderRadius: '8px', background: 'transparent', border: '1px solid rgba(0,0,0,0.06)', cursor: 'pointer' }}>Cerrar</button>
            </div>
          </div>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
        {listaPremios.map((premio) => (
          <div key={premio.id} style={{
            background: 'var(--color-blanco)', padding: '15px', borderRadius: '18px',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            boxShadow: '0 4px 10px rgba(0,0,0,0.02)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px', textAlign: 'left' }}>
              {premio.icono}
              <div>
                <h3 style={{ margin: 0, fontSize: '16px', color: 'var(--color-verde-oscuro)' }}>{premio.titulo}</h3>
                <p style={{ margin: '4px 0 0 0', fontSize: '12px', color: '#777' }}>{premio.desc}</p>
              </div>
            </div>

            {/* Botón de canje con estado dinámico. Si el premio es el descuento, mostrar el cupón generado al hacer clic */}
            <div>
              {status.tipo === 'exito' && status.mensaje.includes(premio.titulo) ? (
                <div style={{ marginTop: '10px', padding: '10px', backgroundColor: '#d1ecf1', color: '#0c5460', borderRadius: '8px' }}>
                  {status.mensaje}
                </div>
              ) : (
                <button
                  onClick={() => handleCanje(premio)}
                  disabled={tokens < premio.costo}
                  style={{
                    background: tokens >= premio.costo ? 'var(--color-verde-oscuro)' : '#ccc',
                    color: 'white', border: 'none', padding: '10px 14px', borderRadius: '10px',
                    fontWeight: 'bold', fontSize: '12px', cursor: tokens >= premio.costo ? 'pointer' : 'not-allowed'
                  }}
                >
                  {premio.costo} pts
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Premios;