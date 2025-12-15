#!/bin/bash
set -e

# Script de déploiement LibreChat vers AWS App Runner Dev
# Usage: ./deploy-to-dev.sh v2.0.X

VERSION=${1:-$(date +v2.0.%Y%m%d-%H%M)}
ECR_REPO="495599741905.dkr.ecr.eu-west-3.amazonaws.com/haleon-access-market-dev-dolly-librechat"
SERVICE_ARN="arn:aws:apprunner:eu-west-3:495599741905:service/haleon-access-market-dev-dolly/582380b6258f46f0b9aa75a05eb84645"

echo "🚀 Déploiement LibreChat version: $VERSION"
echo "================================================"

# 1. Vérifier AWS Profile
export AWS_PROFILE=nonprod
echo "✓ AWS Profile: $AWS_PROFILE"
aws sts get-caller-identity --query 'Account' --output text

# 2. Build Docker image (AMD64 obligatoire pour App Runner)
echo ""
echo "📦 Build Docker image (AMD64)..."
docker buildx build --platform linux/amd64 -f Dockerfile.v2 -t librechat:${VERSION} --load .

# 3. Vérifier architecture
echo ""
echo "🔍 Vérification architecture..."
ARCH=$(docker inspect librechat:${VERSION} --format='{{.Architecture}}')
if [ "$ARCH" != "amd64" ]; then
    echo "❌ ERREUR: Image est $ARCH au lieu de amd64"
    exit 1
fi
echo "✓ Architecture: $ARCH"

# 4. Tag et Push vers ECR
echo ""
echo "📤 Push vers ECR..."
aws ecr get-login-password --region eu-west-3 | docker login --username AWS --password-stdin $ECR_REPO
docker tag librechat:${VERSION} ${ECR_REPO}:${VERSION}
docker tag librechat:${VERSION} ${ECR_REPO}:latest
docker push ${ECR_REPO}:${VERSION}
docker push ${ECR_REPO}:latest

# 5. Déployer sur App Runner (mise à jour de l'image)
echo ""
echo "🚢 Déploiement App Runner..."
aws apprunner update-service \
  --service-arn $SERVICE_ARN \
  --region eu-west-3 \
  --source-configuration '{
    "ImageRepository": {
      "ImageIdentifier": "'${ECR_REPO}:${VERSION}'",
      "ImageRepositoryType": "ECR",
      "ImageConfiguration": {
        "Port": "3080"
      }
    },
    "AutoDeploymentsEnabled": false
  }' > /dev/null

echo ""
echo "✅ Déploiement lancé avec succès!"
echo "================================================"
echo "Version: $VERSION"
echo "Image: ${ECR_REPO}:${VERSION}"
echo ""
echo "📊 Suivre le déploiement:"
echo "aws apprunner list-operations --service-arn $SERVICE_ARN --max-results 5"
echo ""
echo "🌐 URL une fois déployé:"
echo "https://haleon-access-market.dolly.dev.semantiweb.tech"
echo ""
echo "🔍 Logs en temps réel:"
echo "aws logs tail /aws/apprunner/haleon-access-market-dev-dolly/582380b6258f46f0b9aa75a05eb84645/application --follow"
