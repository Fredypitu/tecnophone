-- Script de inicialización para PostgreSQL
-- Este script se ejecuta automáticamente cuando se crea el contenedor

-- Crear base de datos si no existe
SELECT 'CREATE DATABASE tecnophone_dev'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'tecnophone_dev');

-- Configurar timezone
SET timezone = 'UTC';

-- Crear extensiones útiles
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Log de inicialización
DO $$
BEGIN
    RAISE NOTICE 'Base de datos PostgreSQL inicializada correctamente para Tecnophone';
    RAISE NOTICE 'Timezone configurado: %', current_setting('timezone');
END $$;