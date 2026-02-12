#!/bin/bash

# ============================================
# TECNOPHONE - Script Unificado de Inicio
# Levanta Frontend, Backend y Base de Datos
# ============================================

# Colores
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
WHITE='\033[1;37m'
NC='\033[0m'

echo -e "${CYAN}========================================${NC}"
echo -e "${CYAN}  TECNOPHONE - Sistema Completo${NC}"
echo -e "${CYAN}========================================${NC}"
echo ""

# Verificar Docker
echo -e "${CYAN}🔍 Verificando Docker...${NC}"
if ! docker info > /dev/null 2>&1; then
    echo -e "${RED}❌ Docker no está corriendo. Inicia Docker.${NC}"
    exit 1
fi
echo -e "${GREEN}✅ Docker está corriendo${NC}"
echo ""

# Detener contenedores existentes
echo -e "${YELLOW}🛑 Deteniendo contenedores existentes...${NC}"
docker-compose -f docker-compose.unified.yml down 2>/dev/null
echo -e "${GREEN}✅ Contenedores detenidos${NC}"
echo ""

# Construir y levantar
echo -e "${CYAN}🔨 Construyendo imágenes...${NC}"
docker-compose -f docker-compose.unified.yml build

if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Error al construir las imágenes${NC}"
    exit 1
fi
echo -e "${GREEN}✅ Imágenes construidas${NC}"
echo ""

echo -e "${CYAN}🚀 Levantando servicios...${NC}"
docker-compose -f docker-compose.unified.yml up -d

if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Error al levantar los contenedores${NC}"
    exit 1
fi
echo -e "${GREEN}✅ Servicios levantados${NC}"
echo ""

# Esperar servicios
echo -e "${CYAN}⏳ Esperando que los servicios estén listos...${NC}"
sleep 10

# Verificar PostgreSQL
echo -e "${CYAN}📊 Verificando PostgreSQL...${NC}"
for i in {1..15}; do
    if docker exec tecnophone-postgres pg_isready -U postgres > /dev/null 2>&1; then
        echo -e "${GREEN}✅ PostgreSQL está listo${NC}"
        break
    fi
    echo -e "${WHITE}   Intento $i/15...${NC}"
    sleep 2
done
echo ""

# Verificar Backend
echo -e "${CYAN}🔧 Verificando Backend...${NC}"
sleep 5
for i in {1..15}; do
    if curl -s -f "http://localhost:5000/health" > /dev/null 2>&1; then
        echo -e "${GREEN}✅ Backend está respondiendo${NC}"
        break
    fi
    echo -e "${WHITE}   Intento $i/15...${NC}"
    sleep 2
done
echo ""

# Verificar Frontend
echo -e "${CYAN}🎨 Verificando Frontend...${NC}"
sleep 5
for i in {1..15}; do
    if curl -s -f "http://localhost:4200" > /dev/null 2>&1; then
        echo -e "${GREEN}✅ Frontend está respondiendo${NC}"
        break
    fi
    echo -e "${WHITE}   Intento $i/15...${NC}"
    sleep 2
done
echo ""

# Estado de contenedores
echo -e "${CYAN}========================================${NC}"
echo -e "${CYAN}  ESTADO DE LOS SERVICIOS${NC}"
echo -e "${CYAN}========================================${NC}"
docker-compose -f docker-compose.unified.yml ps
echo ""

# Información de acceso
echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}  ✅ SISTEMA INICIADO${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""
echo -e "${CYAN}🌐 URLs de acceso:${NC}"
echo -e "${WHITE}   Frontend:  http://localhost:4200${NC}"
echo -e "${WHITE}   Backend:   http://localhost:5000${NC}"
echo -e "${WHITE}   Swagger:   http://localhost:5000/swagger${NC}"
echo ""
echo -e "${CYAN}📊 Base de Datos PostgreSQL:${NC}"
echo -e "${WHITE}   Host:      localhost:5432${NC}"
echo -e "${WHITE}   Database:  tecnophone_dev${NC}"
echo -e "${WHITE}   Usuario:   postgres${NC}"
echo -e "${WHITE}   Password:  postgres123${NC}"
echo ""
echo -e "${CYAN}📝 Comandos útiles:${NC}"
echo -e "${WHITE}   Ver logs:     docker-compose -f docker-compose.unified.yml logs -f${NC}"
echo -e "${WHITE}   Detener:      docker-compose -f docker-compose.unified.yml down${NC}"
echo -e "${WHITE}   Reiniciar:    docker-compose -f docker-compose.unified.yml restart${NC}"
echo ""
echo -e "${GREEN}========================================${NC}"
echo ""

# Preguntar si ver logs
echo -e "${CYAN}¿Deseas ver los logs en tiempo real? (s/n)${NC}"
read view_logs
if [ "$view_logs" == "s" ] || [ "$view_logs" == "S" ]; then
    echo ""
    echo -e "${YELLOW}📋 Mostrando logs (Ctrl+C para salir)...${NC}"
    echo ""
    docker-compose -f docker-compose.unified.yml logs -f
fi
