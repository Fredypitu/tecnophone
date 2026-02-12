-- Script de inicialización para PostgreSQL
-- Este script se ejecuta automáticamente cuando se crea el contenedor

-- Configurar timezone
SET timezone = 'UTC';

-- Crear extensiones útiles
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Log de inicialización
DO $$
BEGIN
    RAISE NOTICE 'Base de datos PostgreSQL inicializada correctamente para Tecnophone';
    RAISE NOTICE 'Timezone configurado: %', current_setting('timezone');
    RAISE NOTICE 'Las migraciones de Entity Framework crearán las tablas automáticamente';
    RAISE NOTICE 'Los datos de prueba se cargarán cuando el backend esté listo';
END $$;
