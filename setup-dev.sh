#!/bin/bash
set -e

echo "🚀 Setup LibreChat - Développement local"
echo "=========================================="

# 1. Vérifier Node.js v20
echo ""
echo "1️⃣ Vérification Node.js..."
if command -v nvm &> /dev/null; then
    echo "   nvm détecté, installation Node.js v20..."
    nvm install 20
    nvm use 20
else
    CURRENT_NODE=$(node --version)
    if [[ "$CURRENT_NODE" != v20* ]]; then
        echo "❌ Node.js v20 requis (version actuelle: $CURRENT_NODE)"
        echo ""
        echo "📥 Installer nvm puis relancer ce script:"
        echo "   curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.0/install.sh | bash"
        exit 1
    fi
fi

echo "✅ Node.js $(node --version)"

# 2. Lancer MongoDB avec Docker
echo ""
echo "2️⃣ Démarrage MongoDB (Docker)..."
docker compose up mongodb meilisearch vectordb -d
sleep 3
echo "✅ Services Docker lancés"

# 3. Installer dépendances
echo ""
echo "3️⃣ Installation dépendances..."
if [ ! -d "node_modules" ]; then
    npm ci
else
    echo "   node_modules existe déjà (skip npm ci)"
fi
echo "✅ Dépendances installées"

# 4. Vérifier .env
echo ""
echo "4️⃣ Vérification .env..."
if [ ! -f ".env" ]; then
    echo "❌ Fichier .env manquant"
    exit 1
fi
echo "✅ .env présent"

echo ""
echo "=========================================="
echo "✅ Setup terminé!"
echo ""
echo "🎨 Lancer le dev:"
echo ""
echo "  Terminal 1 - Backend:"
echo "  $ npm run backend:dev"
echo ""
echo "  Terminal 2 - Frontend (hot-reload):"
echo "  $ npm run frontend:dev"
echo ""
echo "🌐 URLs:"
echo "  Frontend: http://localhost:3090"
echo "  API:      http://localhost:3080"
echo ""
echo "📝 Créer un user de test:"
echo "  $ npm run create-user"
echo "=========================================="
