CREATE DATABASE IF NOT EXISTS sistema_votaciones
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE sistema_votaciones;

CREATE TABLE IF NOT EXISTS usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    email VARCHAR(120) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    rol ENUM('admin', 'operador', 'auditor') NOT NULL DEFAULT 'operador',
    estado TINYINT(1) NOT NULL DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS votaciones (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(120) NOT NULL,
    descripcion TEXT NULL,
    fecha_inicio DATE NOT NULL,
    fecha_fin DATE NOT NULL,
    estado ENUM('planificada', 'activa', 'cerrada') NOT NULL DEFAULT 'planificada',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS mesas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    votacion_id INT NOT NULL,
    codigo VARCHAR(30) NOT NULL,
    ubicacion VARCHAR(150) NOT NULL,
    estado ENUM('activa', 'cerrada') NOT NULL DEFAULT 'activa',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_mesas_votaciones
        FOREIGN KEY (votacion_id) REFERENCES votaciones(id)
        ON DELETE CASCADE,
    UNIQUE KEY uk_mesa_votacion_codigo (votacion_id, codigo)
);

CREATE TABLE IF NOT EXISTS resultados (
    id INT AUTO_INCREMENT PRIMARY KEY,
    votacion_id INT NOT NULL,
    mesa_id INT NOT NULL,
    candidato VARCHAR(120) NOT NULL,
    votos INT NOT NULL DEFAULT 0,
    created_by INT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_resultados_votaciones
        FOREIGN KEY (votacion_id) REFERENCES votaciones(id)
        ON DELETE CASCADE,
    CONSTRAINT fk_resultados_mesas
        FOREIGN KEY (mesa_id) REFERENCES mesas(id)
        ON DELETE CASCADE,
    CONSTRAINT fk_resultados_usuarios
        FOREIGN KEY (created_by) REFERENCES usuarios(id)
        ON DELETE SET NULL,
    UNIQUE KEY uk_resultado_mesa_candidato (votacion_id, mesa_id, candidato)
);

INSERT INTO usuarios (nombre, email, password, rol, estado)
SELECT 'Administrador', 'admin@demo.com', '$2a$10$b9GZxEGXgpeIk8h/wdDnie7uFAH9YNY3P2KQyctJTCYACAtNilxYe', 'admin', 1
WHERE NOT EXISTS (
    SELECT 1 FROM usuarios WHERE email = 'admin@demo.com'
);

INSERT INTO votaciones (nombre, descripcion, fecha_inicio, fecha_fin, estado)
SELECT 'Elección estudiantil 2026', 'Votación de ejemplo para demostración del sistema.', '2026-06-01', '2026-06-01', 'activa'
WHERE NOT EXISTS (
    SELECT 1 FROM votaciones WHERE nombre = 'Elección estudiantil 2026'
);

INSERT INTO mesas (votacion_id, codigo, ubicacion, estado)
SELECT v.id, 'MESA-001', 'Salón 101', 'activa'
FROM votaciones v
WHERE v.nombre = 'Elección estudiantil 2026'
AND NOT EXISTS (
    SELECT 1 FROM mesas m WHERE m.codigo = 'MESA-001' AND m.votacion_id = v.id
);

INSERT INTO mesas (votacion_id, codigo, ubicacion, estado)
SELECT v.id, 'MESA-002', 'Salón 102', 'activa'
FROM votaciones v
WHERE v.nombre = 'Elección estudiantil 2026'
AND NOT EXISTS (
    SELECT 1 FROM mesas m WHERE m.codigo = 'MESA-002' AND m.votacion_id = v.id
);