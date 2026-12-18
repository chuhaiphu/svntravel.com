#!/bin/sh
set -e

echo "⏳ Waiting for database..."
until nc -z db 5432; do
  echo "❌ Database not ready, sleeping..."
  sleep 2
done
echo "✅ Database is ready"

echo "⚠️  Running prisma migrate deploy"
npx prisma migrate deploy

echo "🔄 Syncing reference data"
node dist/sync-reference-data.js

echo "🚀 Starting application..."
exec npm run start:prod
