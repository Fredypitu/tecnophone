# Etapa 1: Build
FROM node:18-alpine AS build
WORKDIR /app

# Copiar archivos de dependencias
COPY package*.json ./

# Instalar dependencias
RUN npm ci --legacy-peer-deps

# Copiar el resto de los archivos
COPY . .

# Build de producción
RUN npm run build

# Etapa 2: Runtime con Nginx
FROM nginx:alpine AS final
WORKDIR /usr/share/nginx/html

# Copiar archivos compilados
COPY --from=build /app/dist/front ./

# Copiar configuración personalizada de Nginx
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Exponer puerto
EXPOSE 80

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget --quiet --tries=1 --spider http://localhost:80/ || exit 1

# Comando de inicio
CMD ["nginx", "-g", "daemon off;"]
