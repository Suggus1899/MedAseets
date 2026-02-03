# Guía de Solución de Problemas - MedAssets

Esta guía cubre los problemas más comunes y sus soluciones.

## Tabla de Contenidos
- [Problemas de Instalación](#problemas-de-instalación)
- [Problemas con Docker](#problemas-con-docker)
- [Problemas de Backend](#problemas-de-backend)
- [Problemas de Frontend](#problemas-de-frontend)
- [Problemas de Base de Datos](#problemas-de-base-de-datos)
- [Problemas de CI/CD](#problemas-de-cicd)

## Problemas de Instalación

### Error: "node: command not found"

**Causa**: Node.js no está instalado o no está en el PATH.

**Solución**:
```bash
# Verificar instalación
node --version

# Si no está instalado, descargar de https://nodejs.org/
# O usar nvm (Node Version Manager)
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
nvm install 18
nvm use 18
```

### Error: "npm ERR! EACCES: permission denied"

**Causa**: Problemas de permisos con npm.

**Solución**:
```bash
# NO usar sudo con npm install

# Configurar npm para usar directorio en home
mkdir ~/.npm-global
npm config set prefix '~/.npm-global'
echo 'export PATH=~/.npm-global/bin:$PATH' >> ~/.bashrc
source ~/.bashrc
```

### Error: "gyp ERR! stack Error: not found: python"

**Causa**: Algunos paquetes de npm requieren Python para compilar módulos nativos.

**Solución**:
```bash
# macOS
brew install python

# Ubuntu/Debian
sudo apt-get install python3 python3-pip build-essential

# Windows
# Descargar Python de https://www.python.org/downloads/
# Asegurarse de marcar "Add Python to PATH" durante la instalación
```

## Problemas con Docker

### Error: "Cannot connect to the Docker daemon"

**Causa**: Docker no está corriendo.

**Solución**:
```bash
# macOS/Windows
# Abrir Docker Desktop

# Linux
sudo systemctl start docker
sudo systemctl enable docker

# Verificar
docker ps
```

### Error: "docker-compose: command not found"

**Causa**: Docker Compose no está instalado o es una versión antigua de Docker.

**Solución**:
```bash
# Verificar versión de Docker
docker --version

# Si es Docker v20+, usar:
docker compose up  # (sin guion)

# Si necesitas instalar Docker Compose v2:
# Linux
sudo apt-get update
sudo apt-get install docker-compose-plugin

# macOS/Windows
# Docker Compose viene con Docker Desktop
```

### Error: "Error response from daemon: Ports are not available"

**Causa**: El puerto ya está en uso por otro servicio.

**Solución**:
```bash
# Ver qué proceso usa el puerto
# macOS/Linux
lsof -i :3000
sudo lsof -i :80

# Windows
netstat -ano | findstr :3000

# Detener el proceso o cambiar el puerto en docker-compose.yml
# Opción 1: Matar el proceso
kill -9 <PID>

# Opción 2: Cambiar puerto en docker-compose.yml
# Ejemplo: cambiar "3000:3000" a "3001:3000"
```

### Error: "No space left on device"

**Causa**: Docker ha llenado el disco con imágenes y contenedores antiguos.

**Solución**:
```bash
# Ver uso de disco de Docker
docker system df

# Limpiar todo lo no usado
docker system prune -a --volumes

# Limpiar solo imágenes
docker image prune -a

# Limpiar solo contenedores detenidos
docker container prune

# Limpiar solo volúmenes
docker volume prune
```

### Error: "docker: Error response from daemon: driver failed"

**Causa**: Conflicto con redes o configuración de Docker.

**Solución**:
```bash
# Resetear Docker
docker-compose down
docker network prune
docker volume prune

# Reiniciar Docker Desktop (macOS/Windows)

# Reconstruir
docker-compose up --build
```

## Problemas de Backend

### Error: "Cannot find module '@nestjs/...'"

**Causa**: Dependencias no instaladas o corrupcas.

**Solución**:
```bash
cd backend
rm -rf node_modules package-lock.json
npm install
```

### Error: "Error: P1001: Can't reach database server at localhost:5432"

**Causa**: PostgreSQL no está corriendo o la conexión es incorrecta.

**Solución**:
```bash
# Verificar que PostgreSQL está corriendo
# Con Docker
docker-compose ps

# Localmente (macOS)
brew services list | grep postgresql

# Localmente (Linux)
sudo systemctl status postgresql

# Verificar DATABASE_URL en .env
# Debe ser: postgresql://usuario:password@host:5432/database

# Probar conexión manualmente
psql -h localhost -U medassets -d medassets
```

### Error: "Prisma schema validation error"

**Causa**: Error de sintaxis en schema.prisma.

**Solución**:
```bash
cd backend

# Validar el schema
npx prisma validate

# Reformatear el schema
npx prisma format

# Regenerar el cliente
npx prisma generate
```

### Error: "Migration failed to apply cleanly"

**Causa**: Conflicto con migraciones existentes o estado de BD inconsistente.

**Solución**:
```bash
cd backend

# Opción 1: Desarrollo - Resetear BD (¡BORRA TODOS LOS DATOS!)
npx prisma migrate reset

# Opción 2: Producción - Resolver manualmente
npx prisma migrate resolve --applied "nombre_migracion"

# Opción 3: Si todo falla, usar db push (desarrollo)
npx prisma db push
```

### Error: "Port 3000 is already in use"

**Causa**: Otro proceso está usando el puerto 3000.

**Solución**:
```bash
# Ver qué proceso usa el puerto
lsof -i :3000  # macOS/Linux
netstat -ano | findstr :3000  # Windows

# Matar el proceso
kill -9 <PID>

# O cambiar el puerto en .env o main.ts
PORT=3001
```

## Problemas de Frontend

### Error: "Module not found: Can't resolve 'react'"

**Causa**: Dependencias de frontend no instaladas.

**Solución**:
```bash
cd frontend
rm -rf node_modules package-lock.json
npm install
```

### Error: "Failed to compile. ./src/... Module parse failed"

**Causa**: Error de sintaxis en TypeScript o configuración incorrecta.

**Solución**:
```bash
# Verificar errores de TypeScript
cd frontend
npx tsc --noEmit

# Limpiar cache de Vite
rm -rf node_modules/.vite
npm run dev
```

### Error: "Network error" al llamar a la API

**Causa**: Backend no está corriendo o CORS mal configurado.

**Solución**:
```bash
# 1. Verificar que backend está corriendo
curl http://localhost:3000/api/health

# 2. Verificar VITE_API_URL en .env
# Debe ser: VITE_API_URL=http://localhost:3000/api

# 3. Verificar CORS en backend (main.ts)
# Debe tener: app.enableCors()
```

### Error: "Hydration failed" en React

**Causa**: Mismatch entre servidor y cliente (si usas SSR).

**Solución**:
```bash
# Limpiar cache del navegador
# Recargar la página (Ctrl/Cmd + Shift + R)

# Verificar que no hay HTML inválido anidado
# Ejemplo: <p> dentro de <p>, <div> dentro de <p>
```

## Problemas de Base de Datos

### Error: "Authentication failed for user"

**Causa**: Credenciales incorrectas.

**Solución**:
```bash
# Verificar .env
cat backend/.env | grep DATABASE_URL

# Formato correcto:
# DATABASE_URL="postgresql://usuario:password@localhost:5432/database"

# Resetear password de PostgreSQL
sudo -u postgres psql
ALTER USER medassets WITH PASSWORD 'nueva_password';
\q

# Actualizar .env con la nueva password
```

### Error: "database does not exist"

**Causa**: La base de datos no ha sido creada.

**Solución**:
```bash
# Conectar a PostgreSQL
sudo -u postgres psql

# Crear base de datos
CREATE DATABASE medassets;
\q

# O con createdb
createdb -U postgres medassets
```

### Error: "FATAL: too many connections"

**Causa**: Demasiadas conexiones abiertas a PostgreSQL.

**Solución**:
```bash
# Ver conexiones activas
sudo -u postgres psql -c "SELECT count(*) FROM pg_stat_activity;"

# Cerrar conexiones idle
sudo -u postgres psql -c "SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE state = 'idle';"

# Aumentar max_connections en postgresql.conf
# Ubicación: /etc/postgresql/15/main/postgresql.conf
# Cambiar: max_connections = 100

# Reiniciar PostgreSQL
sudo systemctl restart postgresql
```

### Error: "Role does not exist"

**Causa**: El usuario de PostgreSQL no existe.

**Solución**:
```bash
# Crear usuario
sudo -u postgres psql
CREATE USER medassets WITH PASSWORD 'password';
GRANT ALL PRIVILEGES ON DATABASE medassets TO medassets;
\q
```

## Problemas de CI/CD

### Error: "npm ci can clean install only with an existing package-lock.json"

**Causa**: No existe package-lock.json en el repositorio.

**Solución**:
```bash
# Generar package-lock.json
cd backend  # o frontend/worker
npm install

# Commit el archivo
git add package-lock.json
git commit -m "Add package-lock.json"
```

### Error: GitHub Actions failing on "npm install"

**Causa**: Dependencias incompatibles o plataforma incorrecta.

**Solución**:
```yaml
# En .github/workflows/ci.yml, asegurar:
- uses: actions/setup-node@v3
  with:
    node-version: '18.x'
    cache: 'npm'
    cache-dependency-path: backend/package-lock.json

# Agregar continue-on-error para desarrollo inicial
- name: Install dependencies
  run: npm ci
  continue-on-error: true
```

### Error: "Prisma migrate deploy failed" en CI

**Causa**: Base de datos de prueba no configurada correctamente.

**Solución**:
```yaml
# Asegurar que el servicio PostgreSQL está configurado
services:
  postgres:
    image: postgres:15-alpine
    env:
      POSTGRES_USER: test
      POSTGRES_PASSWORD: test
      POSTGRES_DB: medassets_test
    options: >-
      --health-cmd pg_isready
      --health-interval 10s
      --health-timeout 5s
      --health-retries 5
    ports:
      - 5432:5432

# Asegurar DATABASE_URL correcta
env:
  DATABASE_URL: postgresql://test:test@localhost:5432/medassets_test
```

## Obtener Ayuda Adicional

Si tu problema no está listado aquí:

1. **Revisa los logs**:
   ```bash
   # Docker logs
   docker-compose logs backend
   docker-compose logs frontend
   docker-compose logs worker
   
   # Logs locales
   # Revisa la consola donde ejecutaste npm run start:dev
   ```

2. **Busca en Issues de GitHub**:
   - https://github.com/Suggus1899/MedAseets/issues

3. **Crea un nuevo Issue** con:
   - Descripción del problema
   - Pasos para reproducir
   - Logs relevantes
   - Sistema operativo y versiones
   - Screenshots si aplica

4. **Consulta la documentación**:
   - [SETUP.md](SETUP.md) - Guía de instalación
   - [GUÍA_DESARROLLO.md](GUÍA_DESARROLLO.md) - Guía de desarrollo
   - [ARCHITECTURE.md](ARCHITECTURE.md) - Arquitectura del sistema

## Recursos Útiles

- [NestJS Troubleshooting](https://docs.nestjs.com/faq)
- [Prisma Troubleshooting](https://www.prisma.io/docs/guides/performance-and-optimization/connection-management)
- [Docker Troubleshooting](https://docs.docker.com/config/daemon/)
- [React Troubleshooting](https://react.dev/learn/troubleshooting)
- [Stack Overflow](https://stackoverflow.com/) - Busca con el tag [nestjs], [prisma], [react]
