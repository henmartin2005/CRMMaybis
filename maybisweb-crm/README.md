# MaybiswebDesigns · CRM + Portal de cliente

CRM interno para MaybiswebDesigns, con un portal donde cada cliente puede ver el
estado de su proyecto, subir archivos/fotos y hablar con el equipo.

Inspirado en la interfaz de herramientas tipo Assembly (sidebar oscuro, CRM en
tabla, tablero kanban, chat por canal, archivos, facturación) pero con
implementación, marca y contenido propios de MaybiswebDesigns.

## Stack

- **Backend:** Python + FastAPI + SQLModel (SQLite por defecto, PostgreSQL opcional)
- **Frontend:** React + Vite + Tailwind CSS
- **Auth:** JWT, dos roles: `staff` (equipo interno) y `client` (portal)

## Estructura

```
maybisweb-crm/
├── backend/
│   ├── app/
│   │   ├── core/        # config, base de datos, seguridad (JWT/hash)
│   │   ├── models/       # tablas SQLModel
│   │   ├── schemas/      # esquemas Pydantic de entrada/salida
│   │   └── api/routes/   # endpoints agrupados por recurso
│   ├── seed.py           # datos de ejemplo (usuario admin + cliente demo)
│   └── requirements.txt
└── frontend/
    └── src/
        ├── layouts/       # sidebar + shell del staff y del portal
        ├── pages/staff/   # Dashboard, CRM, detalle de empresa, tareas, etc.
        ├── pages/portal/  # Login, Home, Archivos, Mensajes, Facturas
        └── components/    # Kanban, chat, panel de archivos, etc. (reutilizados
                            # entre el panel interno y el portal de cliente)
```

## 1. Backend

```bash
cd backend
python3 -m venv venv
source venv/bin/activate        # En Windows: venv\Scripts\activate
pip install -r requirements.txt

cp .env.example .env            # opcional, ya funciona con los valores por defecto

python seed.py                  # crea datos de ejemplo (ver credenciales abajo)
uvicorn app.main:app --reload --port 8000
```

La API queda en `http://localhost:8000`. Documentación interactiva automática
en `http://localhost:8000/docs`.

### Base de datos

Por defecto usa **SQLite** (`backend/maybisweb.db`), cero configuración.

Si prefieres PostgreSQL:

```bash
docker compose up -d            # levanta Postgres en localhost:5432
```

y en `backend/.env`:

```
DATABASE_URL=postgresql://maybisweb:maybisweb@localhost:5432/maybisweb
```

Vuelve a correr `python seed.py` para crear las tablas y los datos de ejemplo
en la nueva base.

## 2. Frontend

En otra terminal:

```bash
cd frontend
npm install
npm run dev
```

Se abre en `http://localhost:5173`. Vite ya tiene configurado un proxy de
`/api` hacia `http://localhost:8000`, así que no hay que tocar CORS ni URLs
a mano.

## Credenciales de ejemplo (creadas por `seed.py`)

**Panel interno (staff):** `http://localhost:5173/login`
- Email: `admin@maybisweb.com`
- Password: `admin123`

**Portal de cliente:** `http://localhost:5173/portal/login`
- Email: `cliente@rocketrides.com`
- Password: `cliente123`

## Cómo está pensado el modelo de datos

- **Company** = un cliente de MaybiswebDesigns (no es multi-tenant: solo hay
  una agencia, con muchas empresas cliente).
- **Contact** = una persona dentro de esa empresa. Puede o no tener acceso al
  portal (se le crea un `User` con rol `client` vinculado).
- **Project** = el proyecto de esa empresa, con una `stage` (descubrimiento →
  diseño → desarrollo → revisión → lanzamiento → completado) y un
  `progress_percent`. Esto es justo lo que el cliente ve en su Home del
  portal.
- **Task** = tarjetas del tablero kanban, ligadas a un proyecto. Cada tarea
  tiene `visible_to_client`, así el equipo decide qué tareas internas
  mostrar u ocultar en el portal.
- **FileAsset** = archivos subidos por staff *o* por el cliente (se guarda
  quién subió qué).
- **Message / MessageChannel** = un canal de chat por empresa, compartido
  entre staff y cliente.
- **Invoice** = facturación simple con ítems (descripción/cantidad/precio),
  sin pasarela de pago real todavía.
- **PortalCustomization** = el contenido del Home del portal por cliente,
  con campos dinámicos tipo `{{contact.firstName}}`.

## Seguridad / control de acceso

- Todas las rutas que devuelven datos de una empresa validan el `company_id`
  contra el usuario autenticado (`resolve_company_scope` en
  `app/api/deps.py`): un usuario `client` **nunca** puede pedir datos de una
  empresa que no es la suya, sin importar qué `company_id` mande en la URL.
- Los endpoints de gestión (crear/editar empresas, contactos, proyectos,
  tareas, facturas) están restringidos a `role == staff`.

## Qué NO está incluido todavía (roadmap sugerido)

Esto es una base sólida y funcional, no un producto terminado. Ideas para
seguir construyendo, en orden razonable de prioridad:

1. **Migraciones con Alembic** — hoy las tablas se crean con `create_all()`,
   perfecto para arrancar pero no para evolucionar el esquema en producción.
2. **Pagos reales** (Stripe/PayPal) — hoy `Invoice` solo registra el estado
   manualmente (`draft/sent/paid/overdue`), no cobra de verdad.
3. **Chat en tiempo real** — hoy el chat hace polling cada 4s; se puede
   migrar a WebSockets para que sea instantáneo.
4. **Reordenar tareas dentro de una misma columna** — el drag & drop ya
   mueve tareas entre columnas, falta afinar el orden dentro de la columna.
5. **Notificaciones** (email o push) cuando el cliente sube un archivo,
   escribe un mensaje o cuando el equipo cambia el estado del proyecto.
6. **Módulos de Contratos y Formularios** (vistos en las capturas de
   referencia) — no se implementaron en esta primera versión.
7. **Tests automatizados** (pytest para el backend, algo tipo Playwright
   para flujos críticos del frontend).
8. **Subida de logo real por empresa** — hoy cada empresa tiene un color de
   avatar (`logo_color`), no una imagen.

## Nota sobre el diseño

La estructura general (sidebar + CRM en tabla + kanban + chat + archivos +
facturación) sigue el patrón común de este tipo de herramientas de gestión
de clientes, pero el código, los textos, los colores de marca y los
componentes son propios de MaybiswebDesigns — no se copiaron assets ni
código de ningún producto de terceros.
