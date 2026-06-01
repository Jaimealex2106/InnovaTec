import { db } from '../firebase';
import { doc, updateDoc, increment, getDoc, arrayUnion, addDoc, collection, serverTimestamp, arrayRemove } from 'firebase/firestore';

export const canjearPremio = async (userId, costoTokens, tituloPremio, cupon) => {
  try {
    const userRef = doc(db, "usuarios", userId);
    const userSnap = await getDoc(userRef);

    if (!userSnap.exists()) {
      return { success: false, message: "Usuario no encontrado." };
    }

    const actualTokens = userSnap.data().tokens || 0;

    if (actualTokens < costoTokens) {
      return { success: false, message: "Moks insuficientes para este canje." };
    }

    // Registro del canje para el historial
    const registroCanje = {
      id: `canje_${Date.now().toString().slice(-6)}`,
      tipo: 'Canje de Premio',
      detalle: tituloPremio,
      puntos: -costoTokens, // Negativo porque se restan
      fecha: new Date().toLocaleDateString('es-MX', { day: '2-digit', month: 'short' })
    };

    // Preparar actualización: restar tokens y agregar al historial
    const updatePayload = {
      tokens: increment(-costoTokens),
      historial: arrayUnion(registroCanje)
    };

    // Si hay un cupón, registrarlo también en la colección 'cupones' y en el documento del usuario
    let createdCouponRef = null;
    if (cupon && cupon.code) {
      const couponDoc = {
        userId,
        code: cupon.code,
        producto: cupon.producto || tituloPremio,
        fecha: serverTimestamp(),
        usado: false
      };
      createdCouponRef = await addDoc(collection(db, 'cupones'), couponDoc);

      const registroCupon = {
        id: createdCouponRef.id,
        code: cupon.code,
        producto: cupon.producto || tituloPremio,
        fecha: new Date().toISOString(),
        usado: false
      };
      updatePayload.cupones = arrayUnion(registroCupon);
    }

    await updateDoc(userRef, updatePayload);

    return { success: true, message: "¡Canje realizado con éxito!", cupon: createdCouponRef ? { id: createdCouponRef.id, code: cupon.code } : null };
  } catch (error) {
    console.error("Error al canjear premio:", error);
    return { success: false, message: "Error de conexión con el servidor." };
  }
};

export const marcarCuponUsado = async (cuponId, marcadoPor = null) => {
  try {
    const cupRef = doc(db, 'cupones', cuponId);
    const cupSnap = await getDoc(cupRef);
    if (!cupSnap.exists()) return { success: false, message: 'Cupón no encontrado' };

    const cupData = cupSnap.data();
    // Marcar en la colección principal
    await updateDoc(cupRef, { usado: true, usadoPor: marcadoPor || null, usadoFecha: serverTimestamp() });

    // Intentar actualizar también el resumen en el documento del usuario, si existe
    if (cupData.userId) {
      const userRef = doc(db, 'usuarios', cupData.userId);
      const userSnap = await getDoc(userRef);
      if (userSnap.exists()) {
        const userData = userSnap.data();
        const userCupones = userData.cupones || [];
        const existing = userCupones.find(c => c.id === cuponId || c.code === cupData.code);
        if (existing) {
          const updated = { ...existing, usado: true, usadoPor: marcadoPor || null, usadoFecha: new Date().toISOString() };
          await updateDoc(userRef, {
            cupones: arrayRemove(existing)
          });
          await updateDoc(userRef, {
            cupones: arrayUnion(updated)
          });
        }
      }
    }

    return { success: true };
  } catch (error) {
    console.error('Error marcando cupón como usado:', error);
    return { success: false, message: 'Error al actualizar cupón.' };
  }
};