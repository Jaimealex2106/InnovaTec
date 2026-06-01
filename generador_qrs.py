import os
import random
import qrcode

# 1. Definir y crear la carpeta de destino si no existe
carpeta_destino = "codigos_qr"
if not os.path.exists(carpeta_destino):
    os.makedirs(carpeta_destino)
    print(f"📁 Carpeta '{carpeta_destino}' creada con éxito.")

# 2. Generar un ID aleatorio numérico de 6 dígitos
# Esto evita colisiones y mantiene los IDs limpios para Firestore
lote_id = str(random.randint(100000, 999999))

# 3. Configurar el generador de QR
qr = qrcode.QRCode(
    version=1,
    error_correction=qrcode.constants.ERROR_CORRECT_L,
    box_size=10,
    border=4,
)

# Agregar el ID aleatorio como texto plano
qr.add_data(lote_id)
qr.make(fit=True)

# Crear la imagen en blanco y negro para máxima legibilidad
imagen_qr = qr.make_image(fill_color="black", back_color="white")

# 4. Construir la ruta de guardado dentro de la carpeta 'codigos_qr'
nombre_archivo = f"qr_{lote_id}.png"
ruta_completa = os.path.join(carpeta_destino, nombre_archivo)

# Guardar la imagen
imagen_qr.save(ruta_completa)

# 5. Mostrar instrucciones claras en la consola para tu flujo de trabajo
print("\n" + "="*50)
print(f"✅ ¡CÓDIGO QR GENERADO CON ÉXITO!")
print(f"📍 Archivo guardado en: {ruta_completa}")
print(f"🔑 ID generado: {lote_id}")
print("="*50)
print(f"📌 RECUERDA DARLO DE ALTA EN FIRESTORE:")
print(f"   Colección: lotes_botellas")
print(f"   ID del Documento: {lote_id}")
print(f"   Campos: usado (false), reutilizacion_g (20), valor_tokens (15)")
print("="*50 + "\n")