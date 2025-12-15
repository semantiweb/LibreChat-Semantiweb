#!/bin/bash
set -e

# Charger nvm
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"

# Installer et utiliser Node.js v20
nvm install 20
nvm use 20
nvm alias default 20

echo ""
echo "✅ Node.js $(node --version) installé et activé"
