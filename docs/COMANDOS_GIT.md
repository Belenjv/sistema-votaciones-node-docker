# Comandos Git sugeridos para el proyecto

## Crear repositorio local

```bash
git init
git add .
git commit -m "Inicio del proyecto con arquitectura Node.js y Docker"
```

## Crear ramas por módulo

```bash
git branch feature/login
git branch feature/usuarios
git branch feature/votaciones
git branch feature/mesas
git branch feature/resultados
git branch feature/docker
```

## Flujo sugerido

```bash
git checkout feature/login
git add .
git commit -m "Implementa login con sesiones"

git checkout main
git merge feature/login
```

## Subir a GitHub

```bash
git remote add origin URL_DEL_REPOSITORIO
git branch -M main
git push -u origin main
```

## Nota

Aunque el proyecto sea realizado por una sola persona, se puede justificar el uso de ramas por módulo para demostrar control de versiones.