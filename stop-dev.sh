#!/bin/bash
# Script til at stoppe Next.js dev server korrekt

echo "Stopper Next.js server..."

# Dræb alle Next.js processer
pkill -9 -f "next dev" 2>/dev/null
pkill -9 -f "next-server" 2>/dev/null

# Dræb alle processer på porte 3000-3003
lsof -ti:3000,3001,3002,3003 | xargs kill -9 2>/dev/null

# Fjern lock-filer
rm -rf .next/dev/lock .next/dev 2>/dev/null

echo "✓ Server stoppet og opryddet!"

