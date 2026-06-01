import React, { useState, useRef, useEffect } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { procesarEscaneo } from '../services/qrService';
import subir from '../assets/subir.png';
import camara from '../assets/camara.png';

const Scanner = ({ userId }) => {
  const [modo, setModo] = useState('inicio'); // Estados: 'inicio', 'camara', 'procesando', 'resultado'
  const [mensaje, setMensaje] = useState("");
  
  const html5QrcodeRef = useRef(null);
  const fileInputRef = useRef(null); 

  useEffect(() => {
    return () => {
      detenerCamara();
    };
  }, []);

  const iniciarCamara = () => {
    setModo('camara');
    setMensaje("");
    
    setTimeout(() => {
      const html5Qrcode = new Html5Qrcode("reader");
      html5QrcodeRef.current = html5Qrcode;

      html5Qrcode.start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 250, height: 250 } },
        async (decodedText) => {
          await detenerCamara();
          setModo('procesando');
          setMensaje("Procesando datos en la red MokAzul...");
          const resultado = await procesarEscaneo(userId, decodedText);
          setMensaje(resultado.message);
          setModo('resultado');
        },
        (errorMessage) => {
          // Silencioso durante el rastreo continuo de la cámara
        }
      ).catch(err => {
        console.error("No se pudo iniciar la cámara:", err);
        setMensaje("Error al acceder a la cámara. Revisa los permisos.");
        setModo('resultado');
      });
    }, 100);
  };

  const detenerCamara = async () => {
    if (html5QrcodeRef.current) {
      try {
        if (html5QrcodeRef.current.isScanning) {
          await html5QrcodeRef.current.stop();
        }
        html5QrcodeRef.current.clear();
        html5QrcodeRef.current = null;
      } catch (error) {
        console.log("Cámara liberada de forma segura.");
      }
    }
  };

  const handleCancelarCamara = async () => {
    await detenerCamara();
    setModo('inicio');
  };

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setModo('procesando');
    setMensaje("Analizando la imagen enviada...");

    try {
      const html5Qrcode = new Html5Qrcode("reader");
      const decodedText = await html5Qrcode.scanFile(file, true);
      
      setMensaje("Código detectado. Procesando en la red...");
      const resultado = await procesarEscaneo(userId, decodedText);
      setMensaje(resultado.message);
      setModo('resultado');
    } catch (err) {
      setMensaje("No se detectó un código QR válido en esta imagen.");
      setModo('resultado');
    }
    
    event.target.value = '';
  };

  return (
    <div style={{ padding: '20px', textAlign: 'center', paddingBottom: '100px' }}>
      <h2 style={{ color: 'var(--color-verde-oscuro)' }}>Registro MokAzul</h2>
      <p style={{ marginBottom: '20px', color: '#666' }}>Captura el código QR de la etiqueta</p>
      
      <div 
        id="reader" 
        style={{ 
          width: '100%', 
          maxWidth: '380px', 
          margin: '0 auto', 
          borderRadius: '20px', 
          overflow: 'hidden',
          boxShadow: modo === 'camara' ? '0 8px 24px rgba(0,0,0,0.1)' : 'none',
          display: modo === 'camara' ? 'block' : 'none',
          backgroundColor: '#000'
        }}
      ></div>

      {modo === 'inicio' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', alignItems: 'center', marginTop: '30px' }}>
          <button 
            onClick={iniciarCamara}
            style={{
              background: 'var(--color-verde-oscuro)', color: 'white', border: 'none', 
              padding: '16px 28px', borderRadius: '14px', cursor: 'pointer',
              fontWeight: 'bold', fontSize: '16px', width: '90%', maxWidth: '300px',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
              boxShadow: '0 4px 10px rgba(0,0,0,0.1)'
            }}
          >
            <img src={camara} alt="Usar Cámara" style={{ width: '24px', height: '24px' }} /> Usar Cámara
          </button>

          <button 
            onClick={() => fileInputRef.current.click()}
            style={{
              background: 'var(--color-azul-medio)', color: 'white', border: 'none', 
              padding: '16px 28px', borderRadius: '14px', cursor: 'pointer',
              fontWeight: 'bold', fontSize: '16px', width: '90%', maxWidth: '300px',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
              boxShadow: '0 4px 10px rgba(0,0,0,0.1)'
            }}
          >
            <img src={subir} alt="Subir Imagen" style={{ width: '24px', height: '24px' }} /> Subir Imagen (PNG/JPG)
          </button>
          
          <input 
            type="file" 
            accept="image/*" 
            ref={fileInputRef} 
            onChange={handleFileUpload} 
            style={{ display: 'none' }} 
          />
        </div>
      )}

      {modo === 'camara' && (
        <button 
          onClick={handleCancelarCamara}
          style={{
            background: '#e74c3c', color: 'white', border: 'none', 
            padding: '12px 24px', borderRadius: '12px', marginTop: '20px', cursor: 'pointer',
            fontWeight: 'bold'
          }}
        >
          Cancelar Escaneo
        </button>
      )}

      {(modo === 'procesando' || modo === 'resultado') && (
        <div style={{ 
          background: 'var(--color-blanco)', padding: '30px 20px', 
          borderRadius: '24px', marginTop: '20px', boxShadow: '0 6px 16px rgba(0,0,0,0.04)' 
        }}>
          <p style={{ fontSize: '18px', fontWeight: 'bold', color: 'var(--color-verde-oscuro)', margin: '0 0 15px 0' }}>
            {mensaje}
          </p>
          
          {modo === 'resultado' && (
            <button 
              onClick={() => { setModo('inicio'); setMensaje(""); }}
              style={{
                background: 'var(--color-verde-oscuro)', color: 'white', border: 'none', 
                padding: '12px 28px', borderRadius: '14px', cursor: 'pointer',
                fontWeight: 'bold', fontSize: '15px', marginTop: '10px'
              }}
            >
              Registrar otra botella
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default Scanner;