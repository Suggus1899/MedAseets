@echo off
echo Instalando MedAssets sin Docker (requiere PostgreSQL instalado localmente)...

REM Cambiar al directorio raíz del proyecto
cd /d "%~dp0"

REM Verificar si PostgreSQL está instalado
where psql >nul 2>&1
if %ERRORLEVEL% neq 0 (
    echo.
    echo ADVERTENCIA: PostgreSQL no está instalado o no está en el PATH.
    echo Por favor instale PostgreSQL e inténtelo de nuevo.
    echo Alternativamente, use docker-compose para iniciar los servicios.
    pause
    exit /b 1
)

REM Instalar dependencias en todos los módulos
echo.
echo Instalando dependencias del backend...
cd backend
npm install

echo.
echo Configurando entorno para PostgreSQL local en el backend...
echo DATABASE_URL=postgresql://medassets:medassets_dev_password@localhost:5432/medassets > .env

echo.
echo Generando cliente Prisma...
npx prisma generate

echo.
echo Ejecutando migraciones...
npx prisma migrate dev --name init

echo.
echo Volviendo al directorio raíz...
cd ..

echo.
echo Instalando dependencias del frontend...
cd frontend
npm install

echo.
echo Configurando entorno para el frontend...
echo VITE_API_URL=http://localhost:3000/api > .env

echo.
echo Volviendo al directorio raíz...
cd ..

echo.
echo Iniciando servicios...

REM Iniciar backend en segundo plano
echo Iniciando backend...
start "MedAssets Backend" cmd /c "cd /d %~dp0backend && npm run start:dev"

REM Esperar un poco para que el backend arranque
timeout /t 5 /nobreak >nul

REM Iniciar frontend en segundo plano
echo Iniciando frontend...
start "MedAssets Frontend" cmd /c "cd /d %~dp0frontend && npm run dev"

echo.
echo MedAssets se ha iniciado correctamente!
echo El backend está disponible en http://localhost:3000
echo El frontend está disponible en http://localhost:5173
echo.
pause