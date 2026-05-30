# Arquitectura técnica del Sistema de Votaciones

## 1. Tipo de arquitectura

El sistema utiliza una arquitectura web MVC básica.

- **Modelo:** Base de datos MySQL.
- **Vista:** Plantillas EJS con HTML y CSS.
- **Controlador:** Rutas de Express en Node.js.

## 2. Componentes principales

### Cliente

El usuario accede al sistema desde el navegador.

### Aplicación Node.js

La aplicación se encarga de:

- Validar credenciales.
- Controlar sesiones.
- Procesar formularios.
- Consultar y guardar información en la base de datos.
- Renderizar pantallas.

### Base de datos MySQL

Guarda la información de:

- Usuarios.
- Votaciones.
- Mesas.
- Resultados.

### Docker

Docker permite ejecutar el sistema sin instalar manualmente Node.js ni MySQL.

## 3. Servicios en Docker Compose

```text
app         -> Aplicación Node.js
db          -> Base de datos MySQL
phpmyadmin  -> Administrador visual de la base de datos
```

## 4. Flujo general

```text
Usuario
  ↓
Navegador
  ↓
Express / Node.js
  ↓
MySQL
  ↓
Respuesta HTML al usuario
```

## 5. Módulos del sistema

### Login

Permite validar usuario y contraseña.

### Usuarios

Permite crear, consultar, editar y desactivar usuarios.

### Votaciones

Permite crear procesos de votación.

### Mesas

Permite asociar mesas electorales a una votación.

### Resultados

Permite registrar votos por candidato y consultar resultados consolidados.

## 6. Seguridad básica implementada

- Contraseñas cifradas con bcrypt.
- Uso de sesiones.
- Middleware para proteger rutas.
- Validación de campos obligatorios.
- Consultas preparadas para reducir riesgos de inyección SQL.