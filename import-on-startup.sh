#!/bin/bash
set -e

echo "🔄 Verificando si necesitamos importar datos..."

# Verificar si ya existen datos
EXISTING_CLIENTS=$(psql -U postgres -d tecnophone_local -t -c "SELECT COUNT(*) FROM information_schema.tables WHERE table_name='Clientes';" 2>/dev/null || echo "0")

if [ "$EXISTING_CLIENTS" = "0" ] || [ "$EXISTING_CLIENTS" = "" ]; then
    echo "📥 Base de datos vacía, esperando a que el backend aplique las migraciones..."
    echo "ℹ️  Los datos se importarán automáticamente cuando el backend esté listo"
else
    echo "✅ Base de datos ya contiene datos, omitiendo importación"
fi

echo "🎉 Script de inicialización completado"