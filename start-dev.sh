#!/bin/bash
set -e

echo "🚀 Démarrage environnement de développement LibreChat"
echo "======================================================"

# 1. Vérifier si Docker est lancé
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker n'est pas lancé. Démarre Docker Desktop d'abord."
    exit 1
fi

# 2. Lancer les services Docker
echo ""
echo "📦 Démarrage des services (MongoDB, MeiliSearch, RAG)..."
docker compose up mongodb meilisearch vectordb rag_api -d

# 3. Attendre que MongoDB soit prêt
echo ""
echo "⏳ Attente de MongoDB..."
sleep 3

echo ""
echo "✅ Services prêts!"
echo ""
echo "======================================================"
echo "🎨 Lancer le développement frontend+backend:"
echo ""
echo "  Terminal 1 - Backend:"
echo "  $ npm run backend:dev"
echo ""
echo "  Terminal 2 - Frontend:"
echo "  $ npm run frontend:dev"
echo ""
echo "======================================================"
echo "📝 Créer un utilisateur de test (si besoin):"
echo "  $ npm run create-user"
echo ""
echo "🌐 URLs locales:"
echo "  Frontend: http://localhost:3090"
echo "  API:      http://localhost:3080"
echo ""
echo "🛑 Arrêter les services:"
echo "  $ docker compose down"
echo "======================================================"
