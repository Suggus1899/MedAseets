#!/bin/bash

# Quick Start Script for MedAssets
# This script helps set up the development environment

set -e

echo "🚀 MedAssets - Quick Start Setup"
echo "================================="
echo ""

# Check prerequisites
echo "📋 Checking prerequisites..."

command -v node >/dev/null 2>&1 || { echo "❌ Node.js is required but not installed. Please install Node.js 18+ first."; exit 1; }
command -v npm >/dev/null 2>&1 || { echo "❌ npm is required but not installed."; exit 1; }
command -v docker >/dev/null 2>&1 || { echo "❌ Docker is required but not installed."; exit 1; }
command -v docker-compose >/dev/null 2>&1 || { echo "❌ Docker Compose is required but not installed."; exit 1; }

echo "✅ All prerequisites found!"
echo ""

# Check Node version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "⚠️  Warning: Node.js version is $NODE_VERSION. Version 18 or higher is recommended."
    echo ""
fi

# Ask user for setup type
echo "Choose setup type:"
echo "1) Docker (recommended for quick start)"
echo "2) Local development"
echo "3) Both"
read -p "Enter choice [1-3]: " choice
echo ""

case $choice in
    1|3)
        echo "🐳 Setting up with Docker..."
        
        # Copy environment files
        if [ ! -f backend/.env ]; then
            echo "📝 Creating backend/.env from example..."
            cp backend/.env.example backend/.env
        fi
        
        if [ ! -f frontend/.env ]; then
            echo "📝 Creating frontend/.env from example..."
            cp frontend/.env.example frontend/.env
        fi
        
        if [ ! -f worker/.env ]; then
            echo "📝 Creating worker/.env from example..."
            cp worker/.env.example worker/.env
        fi
        
        echo "✅ Environment files created!"
        echo ""
        
        echo "🏗️  Building and starting Docker containers..."
        docker-compose up -d --build
        
        echo "⏳ Waiting for services to be ready..."
        sleep 10
        
        echo "🗄️  Running database migrations..."
        docker-compose exec -T backend sh -c "npx prisma migrate dev --name init || npx prisma db push" || echo "⚠️  Migrations will need to run after dependencies are installed"
        
        echo ""
        echo "✅ Docker setup complete!"
        echo ""
        echo "📍 Services available at:"
        echo "   - Frontend: http://localhost"
        echo "   - Backend API: http://localhost:3000/api"
        echo "   - API Docs: http://localhost:3000/api/docs"
        echo "   - MinIO Console: http://localhost:9001 (medassets/medassets_minio_password)"
        echo "   - Mailhog: http://localhost:8025"
        echo ""
        ;;
esac

if [ "$choice" = "2" ] || [ "$choice" = "3" ]; then
    echo "💻 Setting up local development..."
    
    # Backend setup
    echo ""
    echo "🔧 Setting up backend..."
    cd backend
    
    if [ ! -f .env ]; then
        cp .env.example .env
        echo "📝 Created backend/.env"
    fi
    
    if [ ! -d node_modules ]; then
        echo "📦 Installing backend dependencies..."
        npm install
    fi
    
    echo "✅ Backend setup complete!"
    cd ..
    
    # Frontend setup
    echo ""
    echo "🎨 Setting up frontend..."
    cd frontend
    
    if [ ! -f .env ]; then
        cp .env.example .env
        echo "📝 Created frontend/.env"
    fi
    
    if [ ! -d node_modules ]; then
        echo "📦 Installing frontend dependencies..."
        npm install
    fi
    
    echo "✅ Frontend setup complete!"
    cd ..
    
    # Worker setup
    echo ""
    echo "⚙️  Setting up worker..."
    cd worker
    
    if [ ! -f .env ]; then
        cp .env.example .env
        echo "📝 Created worker/.env"
    fi
    
    if [ ! -d node_modules ]; then
        echo "📦 Installing worker dependencies..."
        npm install
    fi
    
    echo "✅ Worker setup complete!"
    cd ..
    
    echo ""
    echo "📚 Next steps for local development:"
    echo "   1. Start PostgreSQL and Redis"
    echo "   2. Run migrations: cd backend && npx prisma migrate dev"
    echo "   3. Start backend: cd backend && npm run start:dev"
    echo "   4. Start frontend: cd frontend && npm run dev"
    echo "   5. Start worker: cd worker && npm run start:dev"
    echo ""
fi

echo "════════════════════════════════════════"
echo "✨ Setup complete!"
echo ""
echo "📖 For more information:"
echo "   - Setup Guide: SETUP.md"
echo "   - Development Guide: GUÍA_DESARROLLO.md"
echo "   - Architecture: ARCHITECTURE.md"
echo "   - Contributing: CONTRIBUTING.md"
echo ""
echo "🆘 Need help? Check the documentation or create an issue on GitHub"
echo "════════════════════════════════════════"
