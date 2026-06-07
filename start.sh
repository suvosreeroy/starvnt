#!/bin/bash
# StarVnt Quick Start Script
# Run: chmod +x start.sh && ./start.sh

set -e

echo ""
echo "⭐  StarVnt Vendor Booking Dashboard"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Install dependencies
echo "📦  Installing backend dependencies..."
cd backend && npm install
echo "📦  Installing frontend dependencies..."
cd ../frontend && npm install
cd ..

# Check for .env
if [ ! -f backend/.env ]; then
  echo "⚙️   Creating backend .env from example..."
  cp backend/.env.example backend/.env
  echo "⚠️   Please edit backend/.env with your MongoDB URI and secrets before continuing."
  echo "    Then re-run this script."
  exit 0
fi

# Seed DB
echo ""
echo "🌱  Seeding database with demo data..."
cd backend && npm run seed
cd ..

echo ""
echo "✅  Setup complete!"
echo ""
echo "🚀  Start the app:"
echo "    Terminal 1: cd backend && npm run dev"
echo "    Terminal 2: cd frontend && npm run dev"
echo ""
echo "🌐  Open: http://localhost:5173"
echo ""
echo "Demo accounts:"
echo "  Vendor → aria@starvnt.com     / Vendor@12345"
echo "  Admin  → admin@starvnt.com    / Admin@12345"
echo ""
