"""
Backend del simulador educativo de encapsulamiento de carga útil en Modo Túnel.

Este archivo expone una API con FastAPI para mostrar, de forma visual y didáctica,
cómo una carga útil puede ser "encapsulada" dentro de nuevas capas antes de viajar
por un túnel lógico.
"""

import random
import socket
import string
import time

from cryptography.fernet import Fernet
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

# Instancia principal de FastAPI.
# Aquí se registran las rutas, middlewares y configuración general del backend.
app = FastAPI(title="Tunnel Encapsulation Simulator")

# Llave de cifrado simétrico Fernet.
#
# Para esta demo se genera automáticamente cuando arranca el servidor.
# Eso significa que si el backend se reinicia, la llave cambia y los paquetes
# cifrados antes del reinicio ya no podrán descifrarse.
#
# En un sistema real, la gestión de llaves sería mucho más estricta:
# - no se generaría una llave nueva en cada inicio sin control,
# - no se dejaría la llave expuesta en el código,
# - se usarían mecanismos seguros de almacenamiento/rotación de llaves,
# - y ambas partes del túnel deberían compartir o negociar la llave correctamente.
FERNET_KEY = Fernet.generate_key()
fernet = Fernet(FERNET_KEY)


# Obtención de la IP local.
def get_local_ip() -> str:
    """
    Obtiene la IP local real de la máquina.

    La técnica usada aquí crea un socket UDP hacia una IP pública conocida
    para que el sistema operativo seleccione la interfaz de red de salida.
    No se envían datos reales a Google; solo se usa para conocer qué IP local
    usaría el equipo para salir a la red.

    Si algo falla, se retorna 127.0.0.1 como fallback seguro para entorno local.
    """

    try:
        # Socket UDP IPv4. UDP no requiere establecer una conexión real completa.
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)

        # Esta llamada permite descubrir la IP local asociada a la ruta de salida.
        s.connect(("8.8.8.8", 80))
        ip = s.getsockname()[0]
        s.close()
        return ip
    except Exception:
        # Fallback típico de localhost si no hay red o falla la detección.
        return "127.0.0.1"


# CORS abierto para demo local/frontend Vite.
#
# CORS permite que el frontend, normalmente servido desde otro puerto
# como http://localhost:5173, pueda consumir esta API.
#
# Para una práctica local se permite todo con "*".
# En producción esto debería restringirse a dominios específicos.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


# Datos ingresados por el usuario.
#
# Pydantic valida automáticamente que el cuerpo JSON recibido en /encapsular
# tenga estos campos y tipos básicos antes de ejecutar la función de la ruta.
class TransferPayload(BaseModel):
    """Datos originales de la transferencia bancaria conceptual."""

    cuenta_origen: str
    cuenta_destino: str
    monto: float
    mensaje: str


# Estructura conceptual del paquete.
#
# Este modelo documenta cómo se espera representar el paquete encapsulado.
# Aunque la ruta /encapsular devuelve un dict, esta clase sirve como referencia
# clara de las partes que forman el paquete didáctico.
class EncapsulatedPacket(BaseModel):
    """Estructura conceptual de un paquete encapsulado en Modo Túnel."""

    outer_ip_header: dict  # Nueva cabecera IP exterior agregada por el túnel.
    encapsulation_header: dict  # Capa visual que marca el inicio del encapsulamiento.
    inner_ip_header: dict  # Cabecera IP original conservada dentro del túnel.
    payload_protegido: str  # Payload cifrado con Fernet y serializado en base64.
    encapsulation_trailer: dict  # Cierre visual de la carga encapsulada.
    timestamp: str  # Momento en que se creó el paquete.
    packet_id: str  # Identificador visual para seguir el paquete en la interfaz.


# Primera ruta: comprobación del backend.
@app.get("/ping")
def ping():
    """
    Healthcheck simple para saber si el backend está vivo.

    El frontend puede llamar esta ruta para comprobar que la API responde
    antes de intentar encapsular o desencapsular datos.
    """

    return {"status": "ok", "simulador": "Encapsulamiento de carga útil"}


# Segunda ruta: encapsulación.
@app.post("/encapsular", response_model=dict)
def encapsular(data: TransferPayload):
    """
    PASO 1: Encapsulamiento.

    Recibe los datos originales de una transferencia conceptual, construye
    un payload de texto, lo cifra y después lo envuelve en varias capas
    representativas para simular un paquete viajando por un túnel.
    """

    # ID visual para rastrear este envío en el frontend.
    # No es un identificador criptográfico; solo facilita mostrar el mismo
    # paquete durante la animación o explicación.
    packet_id = "".join(random.choices(string.ascii_uppercase + string.digits, k=8))

    # Construcción del payload original a encapsular.
    # Se usa un formato simple separado por "|" para que sea fácil ver
    # qué información viaja dentro de la carga útil antes de cifrarla.
    payload_original = f"TRANSFERENCIA|{data.cuenta_origen}|{data.cuenta_destino}|{data.monto}|{data.mensaje}"

    # Cifrado con Fernet.
    #
    # Flujo del cifrado:
    # 1. El string original se convierte a bytes porque Fernet cifra bytes.
    # 2. Fernet genera un token cifrado y autenticado.
    # 3. El resultado se convierte de bytes a string UTF-8 para enviarlo en JSON.
    #
    # Nota didáctica: en esta demo también se devuelve payload_original para que
    # el frontend pueda compararlo visualmente. En un sistema real no se debería
    # devolver la carga original junto al texto cifrado.
    payload_bytes = payload_original.encode("utf-8")
    payload_cifrado = fernet.encrypt(payload_bytes)
    payload_protegido = payload_cifrado.decode("utf-8")

    # Paquete conceptual: representa capas de encapsulamiento.
    #
    # La idea visual es:
    # outer_ip_header          -> Cabecera nueva usada para transportar por el túnel.
    # encapsulation_header    -> Inicio simbólico del encapsulamiento.
    # inner_ip_header          -> Cabecera original que queda "dentro" del túnel.
    # payload_protegido        -> Datos sensibles cifrados.
    # encapsulation_trailer    -> Cierre simbólico de la cápsula.
    packet = {
        "packet_id": packet_id,
        "outer_ip_header": {
            # IP real detectada del equipo donde corre el backend.
            "src_ip": get_local_ip(),
            # Destino simbólico: representa el extremo remoto del túnel.
            "dst_ip": "destino-banco.local",
            # Campo textual para explicar que no es IPsec/GRE real,
            # sino una simulación educativa.
            "protocol": "Túnel educativo",
            "descripcion": "IP exterior agregada para transportar el paquete encapsulado",
        },
        "encapsulation_header": {
            # Inicio de la capa conceptual que envuelve el contenido interno.
            "tipo": "Inicio de encapsulamiento",
            "id_visual": packet_id,
            "descripcion": "Capa didáctica que indica que la carga útil viaja protegida",
        },
        "inner_ip_header": {
            # En modo túnel, la cabecera IP original queda dentro del paquete.
            # Aquí se conserva como parte de la explicación visual.
            "src_ip": get_local_ip(),
            "dst_ip": "192.168.1.20",
            "descripcion": "IP original conservada dentro del paquete encapsulado",
        },
        # Token cifrado que viajaría protegido dentro del túnel.
        "payload_protegido": payload_protegido,
        # Campo solo para fines educativos/visuales.
        # Permite mostrar qué se cifró, pero no debería exponerse en una API real.
        "payload_original": payload_original,
        "encapsulation_trailer": {
            # Relleno simbólico para representar el final de la cápsula.
            "relleno_visual": "0x00 0x00",
            "descripcion": "Fin visual de la capa que envuelve la carga útil",
        },
        # Timestamp Unix como string para mostrar cuándo se creó el paquete.
        "timestamp": str(time.time()),
        # Copia de los datos originales ya validados por Pydantic.
        # Se usa para reconstruir la información en la etapa de desencapsulado.
        "datos_originales": data.model_dump(),
    }

    # Simula procesamiento para que la animación no sea instantánea.
    # Sin esta pausa, la respuesta sería tan rápida que el frontend podría no
    # alcanzar a mostrar claramente cada etapa del proceso.
    time.sleep(1.5)
    return {"status": "encapsulado", "packet": packet}


@app.post("/desencapsular")
def desencapsular(packet: dict):
    """
    PASO 2: Desencapsulamiento.

    Recibe el paquete conceptual generado por /encapsular, extrae la carga
    protegida, intenta descifrarla y devuelve los datos recuperados.
    """

    # El frontend envía normalmente un objeto con forma:
    # {
    #   "packet": { ...datos del paquete encapsulado... }
    # }
    #
    # Se usa .get() con valores por defecto para evitar errores si llega
    # un paquete incompleto o con estructura inesperada.
    datos = packet.get("packet", {}).get("datos_originales", {})

    # Recupera el token cifrado desde la estructura recibida.
    payload_cifrado_str = packet.get("packet", {}).get("payload_protegido", "")

    # Valores iniciales antes de intentar descifrar.
    payload_descifrado = ""
    descifrado_exitoso = False

    try:
        # Fernet verifica integridad y autenticidad antes de entregar el texto.
        # Si el token fue modificado, está corrupto o se usa una llave distinta,
        # la operación fallará y caerá en el except.
        payload_descifrado = fernet.decrypt(payload_cifrado_str.encode("utf-8")).decode(
            "utf-8"
        )
        descifrado_exitoso = True
    except Exception:
        # Mensaje amigable para la demo.
        # En producción se evitaría exponer detalles internos del fallo.
        payload_descifrado = "Error al descifrar — llave incorrecta o payload corrupto"
        descifrado_exitoso = False

    # Respuesta final del receptor.
    # Representa el momento en que se retiran las capas externas del túnel
    # y se recupera la carga útil original.
    return {
        "status": "recibido",
        "mensaje": "Transferencia recibida exitosamente",
        "datos_recuperados": datos,
        "payload_descifrado": payload_descifrado,
        "descifrado_exitoso": descifrado_exitoso,
        "descripcion": "El receptor retiró las capas de encapsulamiento y recuperó la carga útil original",
    }
