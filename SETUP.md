# Guía de Instalación y Configuración - MedAssets

Esta guía te ayudará a configurar el entorno de desarrollo de MedAssets desde cero.

## Tabla de Contenidos
- [Prerrequisitos](#prerrequisitos)
- [Instalación con Docker](#instalación-con-docker)
- [Instalación Local](#instalación-local)
- [Configuración de Base de Datos](#configuración-de-base-de-datos)
- [Verificación de la Instalación](#verificación-de-la-instalación)
- [Problemas Comunes](#problemas-comunes)

## Prerrequisitos

### Software Requerido
- **Node.js** v18.x o superior ([Descargar](https://nodejs.org/))
- **npm** v9.x o superior (incluido con Node.js)
- **Docker** v20.x o superior ([Descargar](https://www.docker.com/))
- **Docker Compose** v2.x o superior
- **Git** ([Descargar](https://git-scm.com/))

### Verificar Instalación
```bash
node --version  # Debe mostrar v18.x o superior
npm --version   # Debe mostrar v9.x o superior
docker --version
docker-compose --version
git --version
```

## Instalación con Docker

Esta es la forma más rápida de comenzar. Docker se encargará de todos los servicios.

### 1. Clonar el Repositorio
```bash
git clone https://github.com/Suggus1899/MedAseets.git
cd MedAseets
```

### 2. Configurar Variables de Entorno

#### Backend
```bash
cp backend/.env.example backend/.env
```

Editar `backend/.env` si necesitas cambiar configuraciones. Los valores por defecto funcionan con Docker Compose.

#### Frontend
```bash
cp frontend/.env.example frontend/.env
```

#### Worker
```bash
cp worker/.env.example worker/.env
```

### 3. Iniciar Servicios con Docker Compose

```bash
# Construir e iniciar todos los servicios
npm run docker:up
```

**Nota**: La primera vez puede tardar varios minutos mientras descarga las imágenes y construye los contenedores.

### 4. Ejecutar Migraciones de Base de Datos

Una vez que los contenedores estén corriendo:

```bash
# Entrar al contenedor del backend
docker-compose exec backend sh

# Ejecutar migraciones
npx prisma migrate dev --name init

# Salir del contenedor
exit
```

### 5. Acceder a los Servicios

Abre tu navegador y accede a:

- **Frontend Web**: http://localhost
- **Backend API**: http://localhost:3000/api
- **Documentación API (Swagger)**: http://localhost:3000/api/docs
- **MinIO Console** (almacenamiento): http://localhost:9001
  - Usuario: `medassets`
  - Contraseña: `medassets_minio_password`
- **Mailhog** (emails de prueba): http://localhost:8025

### 6. Detener Servicios

```bash
# Detener servicios
npm run docker:down

# Detener y eliminar volúmenes (borra todos los datos)
docker-compose down -v
```

## Instalación Local

Si prefieres ejecutar los servicios directamente en tu máquina local (sin Docker).

### 1. Clonar el Repositorio
```bash
git clone https://github.com/Suggus1899/MedAseets.git
cd MedAseets
```

### 2. Instalar PostgreSQL y Redis

#### macOS (con Homebrew)
```bash
brew install postgresql@15 redis
brew services start postgresql@15
brew services start redis
```

#### Ubuntu/Debian
```bash
sudo apt update
sudo apt install postgresql-15 redis-server
sudo systemctl start postgresql
sudo systemctl start redis-server
```

#### Windows
Descargar e instalar:
- PostgreSQL: https://www.postgresql.org/download/windows/
- Redis: https://github.com/microsoftarchive/redis/releases

### 3. Configurar Base de Datos PostgreSQL

```bash
# Conectar a PostgreSQL
sudo -u postgres psql

# Crear base de datos y usuario
CREATE DATABASE medassets;
CREATE USER medassets WITH PASSWORD 'medassets_dev_password';
GRANT ALL PRIVILEGES ON DATABASE medassets TO medassets;
\q
```

### 4. Configurar Backend

```bash
cd backend

# Copiar variables de entorno
cp .env.example .env

# Instalar dependencias
npm install

# Generar Prisma Client
npx prisma generate

# Ejecutar migraciones
npm run prisma:migrate

# Iniciar servidor de desarrollo
npm run start:dev
```

El backend estará disponible en http://localhost:3000

### 5. Configurar Frontend

```bash
cd frontend

# Copiar variables de entorno
cp .env.example .env

# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm run dev
```

El frontend estará disponible en http://localhost:3001

### 6. Configurar PWA móvil (opcional)

```bash
cd mobile

# Copiar variables de entorno
cp .env.example .env

# Instalar dependencias
npm install

# Iniciar PWA en desarrollo
npm run dev
```

La PWA estará disponible en http://localhost:5174

### 7. Configurar Worker

```bash
cd worker

# Copiar variables de entorno
cp .env.example .env

# Instalar dependencias
npm install

# Iniciar worker
npm run start:dev
```

## Configuración de Base de Datos

### Migraciones

Las migraciones de Prisma gestionan el esquema de base de datos.

```bash
# Crear una nueva migración
npx prisma migrate dev --name descripcion_del_cambio

# Aplicar migraciones en producción
npx prisma migrate deploy

# Resetear base de datos (desarrollo)
npx prisma migrate reset
```

### Seed de Datos

Para poblar la base de datos con datos iniciales:

```bash
cd backend
npm run prisma:seed
```

### Prisma Studio

Interfaz visual para explorar y editar datos:

```bash
cd backend
npx prisma studio
```

Accede a http://localhost:5555

## Verificación de la Instalación

### 1. Verificar Backend

```bash
curl http://localhost:3000/api/health
```

Debe retornar:
```json
{
  "status": "ok",
  "timestamp": "2024-...",
  "uptime": 123.456
}
```

### 2. Verificar Frontend

Abre http://localhost (Docker) o http://localhost:3001 (local) en tu navegador. Deberías ver la página principal de MedAssets.

### 3. Verificar Swagger

Abre http://localhost:3000/api/docs para ver la documentación interactiva de la API.

### 4. Verificar Worker

Revisa los logs para confirmar que el worker está procesando jobs:

```bash
# Con Docker
docker-compose logs -f worker

# Local
# Revisa la salida de la consola donde ejecutaste npm run start:dev
```

## Problemas Comunes

### Error: "ECONNREFUSED" al conectar a PostgreSQL

**Solución**: Verifica que PostgreSQL está corriendo y que las credenciales en `.env` son correctas.

```bash
# Verificar estado de PostgreSQL
# macOS
brew services list | grep postgresql

# Linux
sudo systemctl status postgresql

# Verificar conexión
psql -h localhost -U medassets -d medassets
```

### Error: "Cannot find module '@nestjs/...' "

**Solución**: Instala las dependencias del backend:

```bash
cd backend
rm -rf node_modules package-lock.json
npm install
```

### Error: Prisma Client no generado

**Solución**: Genera el cliente de Prisma:

```bash
cd backend
npx prisma generate
```

### Puerto ya en uso

**Solución**: Cambia los puertos en los archivos de configuración o detén el servicio que los está usando:

```bash
# Ver qué está usando el puerto 3000
lsof -i :3000  # macOS/Linux
netstat -ano | findstr :3000  # Windows

# Detener el proceso
kill -9 <PID>  # macOS/Linux
taskkill /PID <PID> /F  # Windows
```

### Docker: "No space left on device"

**Solución**: Limpia imágenes y volúmenes no utilizados:

```bash
docker system prune -a --volumes
```

### Frontend: "Module not found" errors

**Solución**: Reinstala dependencias:

```bash
cd frontend
rm -rf node_modules package-lock.json
npm install
```

## Próximos Pasos

Una vez que tengas el entorno configurado:

1. Lee la [Guía de Desarrollo](GUÍA_DESARROLLO.md) para entender la estructura
2. Revisa el [README del Backend](backend/README.md) para detalles de la API
3. Revisa el [README del Frontend](frontend/README.md) para la estructura del UI
4. Comienza a implementar las funcionalidades según la guía de desarrollo

## Soporte

Si encuentras problemas no cubiertos en esta guía:

1. Revisa los [Issues en GitHub](https://github.com/Suggus1899/MedAseets/issues)
2. Crea un nuevo Issue con detalles del problema
3. Incluye logs relevantes y pasos para reproducir el error

## Recursos Adicionales

- [Documentación de NestJS](https://docs.nestjs.com/)
- [Documentación de Prisma](https://www.prisma.io/docs)
- [Documentación de React](https://react.dev/)
- [Documentación de Chakra UI](https://chakra-ui.com/)
- [Documentación de Docker](https://docs.docker.com/)
