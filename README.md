# Simulador de Encapsulamiento de Carga Útil en Modo Túnel

Aplicación universitaria educativa que simula visualmente el encapsulamiento de una carga útil en **Modo Túnel IPsec** usando un escenario conceptual de transferencia bancaria.

> Importante: es una representación didáctica. No implementa IPsec real, sockets, negociación de seguridad ni seguridad de producción. El cifrado del payload con Fernet sí se ejecuta dentro del simulador.

## Estructura

```text
.
├── backend/              # FastAPI
├── tunnel-simulator/     # React + TypeScript + Vite + Tailwind + shadcn/ui
└── bundle.html           # Se genera con el script de bundling
```

## Requisitos

- Bun
- Python 3.10+

## Correr el backend

```bash
python -m venv .venv
source .venv/bin/activate
pip install -r backend/requirements.txt
cd backend
uvicorn main:app --reload
```

El backend queda disponible en `http://localhost:8000` con endpoints:

- `POST /encapsular`
- `POST /desencapsular`

## Correr el frontend

En otra terminal:

```bash
cd tunnel-simulator
bun install
bun run dev
```

Abrir la URL que muestra Vite, normalmente `http://localhost:5173`.

Si el backend corre en otra URL, usar:

```bash
cd tunnel-simulator
VITE_API_URL=http://localhost:8000 bun run dev
```

## Generar `bundle.html`

El script externo mencionado en el enunciado no estaba disponible en este entorno, así que se agregó un script local equivalente para inyectar los assets de Vite en un único HTML.

```bash
cd tunnel-simulator
bun run bundle
```

Esto genera `bundle.html` en la raíz del proyecto.

## Conceptos educativos

- **Modo Túnel:** encapsula el paquete IP original completo dentro de un nuevo paquete IP exterior.
- **Carga útil:** datos de la transferencia bancaria conceptual.
- **Encapsulamiento:** capas visuales `IP exterior → capa de encapsulamiento → IP original → payload protegido → cierre visual`.
- **Desencapsulamiento:** el gateway receptor retira las capas externas y recupera la carga útil original.
