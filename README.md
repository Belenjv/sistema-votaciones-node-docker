# Sistema de Votaciones - Node.js + Docker

Proyecto final de Análisis de Sistemas 1.

## Arquitectura técnica

El sistema utiliza una arquitectura web MVC básica:

```text
Cliente / Navegador
        |
        v
Node.js + Express
        |
        v
MySQL
```

## Tecnologías

- Node.js
- Express
- MySQL
- Docker
- Docker Compose
- EJS
- bcryptjs
- express-session

## Módulos implementados

1. Login de usuario
2. CRUD de usuarios
3. Gestión de votaciones
4. Gestión de mesas electorales
5. Registro de resultados
6. Consulta de resultados consolidados

## Requisitos

Tener instalado:

- Docker Desktop
- Git

No es necesario instalar Node.js ni MySQL directamente en la computadora, porque Docker levanta los contenedores.

## Cómo ejecutar el proyecto

Desde la carpeta del proyecto, ejecutar:

```bash
docker compose up --build
```

Luego abrir:

```text
http://localhost:3000
```

## Acceso a phpMyAdmin

Abrir:

```text
http://localhost:8080
```

Datos:

```text
Servidor: db
Usuario: votaciones_user
Contraseña: votaciones_pass
Base de datos: sistema_votaciones
```

## Usuario de prueba

```text
Correo: admin@demo.com
Contraseña: admin123
```

## Detener contenedores

```bash
docker compose down
```

## Reiniciar la base de datos desde cero

Esto elimina el volumen de MySQL y vuelve a crear las tablas con `database/init.sql`.

```bash
docker compose down -v
docker compose up --build
```

## Estructura

```text
sistema-votaciones-node-docker/
├── database/
│   └── init.sql
├── public/
│   └── css/
│       └── styles.css
├── src/
│   ├── app.js
│   ├── config/
│   │   └── db.js
│   ├── middleware/
│   │   └── auth.js
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── dashboard.routes.js
│   │   ├── usuarios.routes.js
│   │   ├── votaciones.routes.js
│   │   ├── mesas.routes.js
│   │   └── resultados.routes.js
│   └── views/
├── Dockerfile
├── docker-compose.yml
├── package.json
└── README.md
```

## Flujo de prueba recomendado

1. Iniciar sesión.
2. Crear un usuario operador.
3. Crear una votación.
4. Crear mesas asociadas a la votación.
5. Registrar resultados por candidato.
6. Consultar resultados consolidados.

## Explicación corta para presentación

El sistema fue desarrollado con Node.js y Express. La aplicación se conecta a una base de datos MySQL y todo se ejecuta mediante Docker Compose. Esto permite levantar el sistema completo con un solo comando, incluyendo la aplicación, la base de datos y phpMyAdmin. La arquitectura está separada por rutas, vistas, configuración de base de datos y middleware de autenticación.