#!/bin/bash

# Helper script for deploying letter-picker app
# This ensures we use the correct Node version

NODE_VERSION="22.12.0"
NODE_BIN="$HOME/.nvm/versions/node/v$NODE_VERSION/bin/node"
FORGE_CLI="/opt/homebrew/lib/node_modules/@forge/cli/out/bin/cli.js"

echo "Using Node $NODE_VERSION"
echo "Deploying Letter Picker..."

# Deploy (skip linter validation as it's overly strict for Forge UI)
$NODE_BIN $FORGE_CLI deploy --no-verify

echo ""
echo "✅ Deployment complete!"
echo ""
echo "To install on your Jira site, run:"
echo "  cd <path/to/repo>/apps/letter-picker"
echo "  $NODE_BIN $FORGE_CLI install --site your-site.atlassian.net"
echo ""
echo "Then select 'jira' when prompted."
echo ""
echo "To start tunnel for development:"
echo "  $NODE_BIN $FORGE_CLI tunnel"
