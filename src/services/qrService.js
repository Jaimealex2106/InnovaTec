import { db } from '../firebase';
import { doc, getDoc, updateDoc, increment, arrayUnion } from 'firebase/firestore';

const extraerIdDocumento = (textoEscaneado) => {
  if (textoEscaneado.includes("http://") || textoEscaneado.includes("https://")) {
    const segmentos = textoEscaneado.split("/");
    return segmentos[segmentos.length - 1] || textoEscaneado;
  }
  return textoEscaneado;
};

export const procesarEscaneo = async (userId, qrIdOriginal) => {
  console.log("=== INICIANDO PROCESAMIENTO DE QR ===");
  console.log("ID de Usuario recibido:", userId);
  console.log("Texto del QR recibido:", qrIdOriginal);

  try {
    const qrId = extraerIdDocumento(qrIdOriginal);
    const qrRef = doc(db, "lotes_botellas", qrId);
    const qrSnap = await getDoc(qrRef);

    if (!qrSnap.exists()) {
      console.warn(`❌ El QR con ID ${qrId} no existe en Firestore.`);
      return { success: false, message: `QR no reconocido por MokAzul. (ID: ${qrId})` };
    }

    const qrData = qrSnap.data();
    if (qrData.usado) {
      console.warn(`⚠️ El QR ${qrId} ya fue marcado como usado anteriormente.`);
      return { success: false, message: "Esta botella ya fue escaneada anteriormente." };
    }

    // PUNTOS DE CONTROL SEGUROS
    const gramosAportados = Number(qrData.reutilizacion_g || 15);
    const puntosAportados = Number(qrData.valor_tokens || 10);

    // -------------------------------------------------------------------------
    // PASO 1: Invalidar el QR inmediatamente para evitar duplicados
    // -------------------------------------------------------------------------
    await updateDoc(qrRef, { usado: true });
    console.log(`✅ Paso 1: QR ${qrId} marcado como usado.`);

    // -------------------------------------------------------------------------
    // PASO 2: Actualizar la Meta Comunitaria Global (La movemos arriba para asegurar)
    // -------------------------------------------------------------------------
    const globalRef = doc(db, "metricas_globales", "comunidad");
    await updateDoc(globalRef, {
      total_residuo_g: increment(gramosAportados)
    });
    console.log(`✅ Paso 2: Meta comunitaria incrementada en +${gramosAportados}g.`);

    // -------------------------------------------------------------------------
    // PASO 3: Intentar actualizar el perfil del usuario e historial
    // -------------------------------------------------------------------------
    if (!userId) {
      console.error("❌ Error Crítico: El userId llegó indefinido a la función.");
      return { success: true, message: "¡Botella validada para la comunidad! (Inicia sesión para acumular tus Moks individuales)." };
    }

    const nuevoRegistro = {
      id: qrId,
      tipo: 'Escaneo Botella',
      detalle: `Rescataste ${gramosAportados}g de bagazo`,
      puntos: puntosAportados,
      fecha: new Date().toLocaleDateString('es-MX', { day: '2-digit', month: 'short' })
    };

    try {
      const userRef = doc(db, "usuarios", userId);
      await updateDoc(userRef, {
        tokens: increment(puntosAportados),
        residuo: increment(gramosAportados),
        botellas: increment(1),
        historial: arrayUnion(nuevoRegistro)
      });
      console.log(`✅ Paso 3: Datos e historial añadidos al usuario ${userId}.`);
    } catch (userError) {
      console.error("⚠️ Falló el Paso 3 (Historial del usuario), pero el QR y la comunidad sí se guardaron:", userError);
      // Retornamos éxito porque a nivel backend la botella ya se procesó legalmente
      return { 
        success: true, 
        message: "¡Escaneo registrado! Revisa que el campo 'historial' exista en tu usuario de Firestore." 
      };
    }

    return { 
      success: true, 
      //salto de linea para mejorar legibilidad del mensaje
      message: `¡Éxito! Sumaste ${puntosAportados} tokens Mok. \n Gracias por ayudar a reducir ${gramosAportados}g de residuo y apoyar a los agrricultores de maíz azul en Chiapas.`
    };

  } catch (error) {
    console.error("💥 Error general catastrófico en procesarEscaneo:", error);
    return { success: false, message: "Error interno de comunicación con el servidor." };
  }
};