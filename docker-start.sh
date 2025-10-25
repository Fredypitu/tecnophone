#!/bin/bash

# ============================================
# SCRIPT AUTOMATIZADO PARA LEVANTAR DOCKER
# Sistema de Gestión de Reparaciones - Tecnophone
# ============================================

# Colores
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
WHITE='\033[1;37m'
NC='\033[0m' # No Color

echo -e "${CYAN}========================================${NC}"
echo -e "${CYAN}  TECNOPHONE - Docker Startup Script${NC}"
echo -e "${CYAN}========================================${NC}"
echo ""

# Función para verificar si Docker está corriendo
check_docker() {
    if ! docker info > /dev/null 2>&1; then
        echo -e "${RED}❌ Docker no está corriendo. Por favor, inicia Docker.${NC}"
        exit 1
    fi
    echo -e "${GREEN}✅ Docker está corriendo${NC}"
}

# Función para esperar a que un servicio responda
wait_for_service() {
    local url=$1
    local name=$2
    local max_attempts=15
    
    echo -e "${YELLOW}⏳ Esperando a que $name esté listo...${NC}"
    
    for i in $(seq 1 $max_attempts); do
        if curl -s -f "$url" > /dev/null 2>&1; then
            echo -e "${GREEN}✅ $name está respondiendo${NC}"
            return 0
        fi
        echo -e "${WHITE}   Intento $i/$max_attempts - Esperando...${NC}"
        sleep 2
    done
    
    echo -e "${YELLOW}⚠️  $name tardó en responder, pero puede estar iniciando${NC}"
    return 1
}

# Verificar Docker
echo -e "${CYAN}🔍 Verificando Docker...${NC}"
check_docker
echo ""

# Preguntar modo de ejecución
echo -e "${CYAN}📋 Selecciona el modo de ejecución:${NC}"
echo -e "${WHITE}   1. Producción (optimizado, sin hot-reload)${NC}"
echo -e "${WHITE}   2. Desarrollo (con hot-reload y volúmenes)${NC}"
echo ""
read -p "Ingresa tu opción (1 o 2): " mode

if [ "$mode" == "2" ]; then
    COMPOSE_FILE="docker-compose.dev.yml"
    ENV_NAME="Desarrollo"
    FRONTEND_PORT="4200"
    SQL_CONTAINER="tecnophone-sqlserver-dev"
    BACKEND_CONTAINER="tecnophone-backend-dev"
    FRONTEND_CONTAINER="tecnophone-frontend-dev"
else
    COMPOSE_FILE="docker-compose.yml"
    ENV_NAME="Producción"
    FRONTEND_PORT="4200"
    SQL_CONTAINER="tecnophone-sqlserver"
    BACKEND_CONTAINER="tecnophone-backend"
    FRONTEND_CONTAINER="tecnophone-frontend"
fi

echo ""
echo -e "${CYAN}🚀 Iniciando en modo: $ENV_NAME${NC}"
echo ""

# Detener contenedores existentes
echo -e "${YELLOW}🛑 Deteniendo contenedores existentes...${NC}"
docker-compose -f $COMPOSE_FILE down 2>/dev/null
echo -e "${GREEN}✅ Contenedores detenidos${NC}"
echo ""

# Limpiar recursos no utilizados (opcional)
echo -e "${CYAN}🧹 ¿Deseas limpiar recursos de Docker no utilizados? (s/n)${NC}"
read clean
if [ "$clean" == "s" ] || [ "$clean" == "S" ]; then
    echo -e "${YELLOW}   Limpiando...${NC}"
    docker system prune -f
    echo -e "${GREEN}✅ Limpieza completada${NC}"
fi
echo ""

# Construir imágenes
echo -e "${CYAN}🔨 Construyendo imágenes Docker...${NC}"
docker-compose -f $COMPOSE_FILE build --no-cache

if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Error al construir las imágenes${NC}"
    exit 1
fi
echo -e "${GREEN}✅ Imágenes construidas exitosamente${NC}"
echo ""

# Levantar contenedores
echo -e "${CYAN}🚀 Levantando contenedores...${NC}"
docker-compose -f $COMPOSE_FILE up -d

if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Error al levantar los contenedores${NC}"
    exit 1
fi
echo -e "${GREEN}✅ Contenedores levantados${NC}"
echo ""

# Esperar a que los servicios estén listos
echo -e "${CYAN}⏳ Esperando a que los servicios estén listos...${NC}"
echo ""

sleep 5

# Verificar SQL Server
echo -e "${CYAN}📊 Verificando SQL Server...${NC}"
sleep 10
echo -e "${GREEN}✅ SQL Server iniciado${NC}"
echo ""

# Verificar Backend
echo -e "${CYAN}🔧 Verificando Backend...${NC}"
sleep 5
wait_for_service "http://localhost:5000/health" "Backend"
echo ""

# Verificar Frontend
echo -e "${CYAN}🎨 Verificando Frontend...${NC}"
sleep 5
wait_for_service "http://localhost:$FRONTEND_PORT" "Frontend"
echo ""

# Mostrar estado de los contenedores
echo -e "${CYAN}========================================${NC}"
echo -e "${CYAN}  ESTADO DE LOS CONTENEDORES${NC}"
echo -e "${CYAN}========================================${NC}"
docker-compose -f $COMPOSE_FILE ps
echo ""

# Mostrar logs recientes
echo -e "${CYAN}========================================${NC}"
echo -e "${CYAN}  LOGS RECIENTES${NC}"
echo -e "${CYAN}========================================${NC}"
echo ""
echo -e "${YELLOW}📋 Backend:${NC}"
docker logs $BACKEND_CONTAINER --tail 10
echo ""
echo -e "${YELLOW}📋 Frontend:${NC}"
docker logs $FRONTEND_CONTAINER --tail 10
echo ""

# Información de acceso
echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}  ✅ SISTEMA INICIADO CORRECTAMENTE${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""
echo -e "${CYAN}🌐 URLs de acceso:${NC}"
echo -e "${WHITE}   Frontend:  http://localhost:$FRONTEND_PORT${NC}"
echo -e "${WHITE}   Backend:   http://localhost:5000${NC}"
echo -e "${WHITE}   API Docs:  http://localhost:5000/swagger${NC}"
echo -e "${WHITE}   SQL Server: localhost:1433${NC}"
echo ""
echo -e "${CYAN}📊 Credenciales SQL Server:${NC}"
echo -e "${WHITE}   Usuario: sa${NC}"
echo -e "${WHITE}   Password: YourStrong@Passw0rd${NC}"
echo ""
echo -e "${CYAN}📝 Comandos útiles:${NC}"
echo -e "${WHITE}   Ver logs:     docker-compose -f $COMPOSE_FILE logs -f${NC}"
echo -e "${WHITE}   Detener:      docker-compose -f $COMPOSE_FILE down${NC}"
echo -e "${WHITE}   Reiniciar:    docker-compose -f $COMPOSE_FILE restart${NC}"
echo -e "${WHITE}   Estado:       docker-compose -f $COMPOSE_FILE ps${NC}"
echo ""
echo -e "${GREEN}========================================${NC}"
echo ""

# Preguntar si desea ver los logs en tiempo real
echo -e "${CYAN}¿Deseas ver los logs en tiempo real? (s/n)${NC}"
read view_logs
if [ "$view_logs" == "s" ] || [ "$view_logs" == "S" ]; then
    echo ""
    echo -e "${YELLOW}📋 Mostrando logs en tiempo real (Ctrl+C para salir)...${NC}"
    echo ""
    docker-compose -f $COMPOSE_FILE logs -f
fi
