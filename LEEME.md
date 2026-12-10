# Patea Más Rápido · Entrenadores

Plataforma web gratuita para entrenadores. Mismo formato que **solicitudes2.0**: sitio estático en Vercel, Firebase 10.12 (gstatic), cuentas con correo y contraseña (Firebase Auth), datos en Firestore y auditoría en la colección `logs`.

## Archivos
| Archivo | Para qué |
|---|---|
| `index.html` | Login, creación de cuenta y la app |
| `app.js` | Lógica: Firebase, alumnos, planes, tests |
| `firebase-config.js` | **Datos de tu proyecto Firebase** (hay que completarlos) |
| `firestore.rules` | Reglas de seguridad: cada entrenador ve solo sus alumnos |
| `firebase.json`, `.firebaserc` | Para publicar las reglas con la CLI de Firebase |
| `vercel.json` | Cabeceras de seguridad (CSP), igual que solicitudes2.0 |

## Datos en Firestore
- `entrenadores/{uid}`: nombre, club, email, fecha de creación. `role: "admin"` solo desde la consola.
- `entrenadores/{uid}/alumnos/{id}`: nombre, edad, cinturón, nivel (1–3), notas, plan (8 semanas × 3 sesiones), sesiones hechas (24) y tests.
- `logs/{id}`: usuario, uid, acción, detalle y fecha del servidor (solo lo lee un admin).

## Puesta en marcha (una sola vez)
1. **Crea un proyecto nuevo** en https://console.firebase.google.com (no uses `solicitudes-f2ce8`: sus reglas reemplazarían las de solicitudes y regincidentes).
2. **Authentication → Método de acceso → Correo electrónico/contraseña → Habilitar.**
3. **Firestore Database → Crear base de datos** (modo producción, región `southamerica-west1` o la más cercana).
4. **Configuración del proyecto → Tus apps → Web (</>)**: copia los datos a `firebase-config.js` y el id del proyecto a `.firebaserc`.
5. **Publica las reglas:** Firestore → Reglas → pega `firestore.rules` → Publicar (o `firebase deploy --only firestore:rules`).
6. **Sube a GitHub y conecta el repo en Vercel** (igual que solicitudes2.0). Agrega el dominio de Vercel en Authentication → Configuración → Dominios autorizados.
7. Para ser admin y leer los logs: en Firestore, edita `entrenadores/<tu uid>` y agrega `role: "admin"`.
