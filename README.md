# 🚀 TECNOPHONE - Sistema de Gestión de Reparaciones

Sistema completo de gestión de reparaciones de celulares y PCs con Frontend Angular, Backend .NET y PostgreSQL.

---

## ⚡ Inicio Rápido (3 pasos)

### 1. Verificar Docker
```bash
docker info
```

### 2. Iniciar el Sistema

**Windows:**
```powershell
.\start.ps1
```

**Linux/Mac:**
```bash
chmod +x start.sh
./start.sh
```

### 3. Acceder
- **Frontend**: http://localhost:4200
- **Backend**: http://localhost:5000
- **Swagger**: http://localhost:5000/swagger

---

## 📊 Base de Datos

```
Host:     localhost
Puerto:   5432
Database: tecnophone_dev
Usuario:  postgres
Password: postgres123
```

---

## 📁 Estructura del Proyecto

```
tecnophone/
├── start.ps1                      # Script de inicio Windows
├── start.sh                       # Script de inicio Linux/Mac
├── test-system.ps1                # Verificación del sistema
├── docker-compose.unified.yml     # Configuración Docker
├── Back/                          # Backend .NET 9
├── Front/                         # Frontend Angular
└── docs/
    ├── INICIO_RAPIDO.md          # Guía de 3 pasos
    ├── INSTRUCCIONES_INICIO.md   # Guía completa
    ├── CONFIGURACION_BD.md       # Configuración de BD
    └── RESUMEN_LIMPIEZA.md       # Cambios realizados
```

---

## 🔧 Comandos Útiles

### Ver logs
```bash
docker-compose -f docker-compose.unified.yml logs -f
```

### Detener
```bash
docker-compose -f docker-compose.unified.yml down
```

### Reiniciar
```bash
docker-compose -f docker-compose.unified.yml restart
```

---

## 📖 Documentación

- **[INICIO_RAPIDO.md](INICIO_RAPIDO.md)** - Inicio en 3 pasos
- **[INSTRUCCIONES_INICIO.md](INSTRUCCIONES_INICIO.md)** - Guía completa con comandos y troubleshooting
- **[CONFIGURACION_BD.md](CONFIGURACION_BD.md)** - Detalles de configuración de base de datos
- **[DESPLIEGUE_COMPLETO.md](DESPLIEGUE_COMPLETO.md)** - 🚀 **Guía de despliegue a producción**
- **[RESUMEN_LIMPIEZA.md](RESUMEN_LIMPIEZA.md)** - Archivos eliminados y creados
- **[CORRECCION_FINAL.md](CORRECCION_FINAL.md)** - Corrección de nombres de BD

---

## 🌐 Despliegue a Producción

### URLs de Producción
- **Frontend:** https://tecnophone-d871f.web.app
- **Backend:** [Configurar en Railway]
- **Base de Datos:** PostgreSQL en Railway (1GB gratis)

### Despliegue Rápido

#### 1. Backend (Railway)
```bash
# Subir código a GitHub
git push origin main

# En Railway (https://railway.app):
# 1. New Project → Deploy from GitHub
# 2. Add PostgreSQL database
# 3. Configurar variables de entorno
# 4. Deploy automático
```

#### 2. Frontend (Firebase)
```powershell
# Actualizar URL del backend en environment.prod.ts
# Ejecutar script de deploy
.\deploy-frontend.ps1
```

#### 3. Verificar Despliegue
```powershell
.\check-deployment.ps1 -BackendUrl "https://tu-backend.railway.app"
```

### Scripts de Despliegue

- **`deploy-frontend.ps1`** - Despliega frontend a Firebase
- **`convert-connection-string.ps1`** - Convierte Railway URL a formato .NET
- **`check-deployment.ps1`** - Verifica estado del despliegue

### Guía Completa
Ver **[DESPLIEGUE_COMPLETO.md](DESPLIEGUE_COMPLETO.md)** para instrucciones detalladas paso a paso.

---

## 🧪 Verificar Sistema

```powershell
.\test-system.ps1
```

---

## 🛠️ Stack Tecnológico

- **Frontend**: Angular 18 + Nginx
- **Backend**: .NET 9 + Entity Framework Core
- **Base de Datos**: PostgreSQL 16
- **Autenticación**: Firebase Auth
- **Contenedores**: Docker + Docker Compose

---

## ✅ Características

- ✅ Gestión de clientes
- ✅ Órdenes de reparación (celulares y PCs)
- ✅ Autenticación con Firebase
- ✅ API REST documentada con Swagger
- ✅ Migraciones automáticas de BD
- ✅ Health checks en todos los servicios
- ✅ Persistencia de datos con volúmenes Docker

---

## 🐛 Solución de Problemas

### Puerto en uso
```bash
# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Linux/Mac
lsof -i :5000
kill -9 <PID>
```

### Reiniciar todo
```bash
docker-compose -f docker-compose.unified.yml down -v
docker-compose -f docker-compose.unified.yml up --build -d
```

Ver más en **[INSTRUCCIONES_INICIO.md](INSTRUCCIONES_INICIO.md)**

---

## 🤝 Contribuir

1. Fork el proyecto
2. Crea una rama (`git checkout -b feature/nueva-funcionalidad`)
3. Commit tus cambios (`git commit -am 'Agrega nueva funcionalidad'`)
4. Push a la rama (`git push origin feature/nueva-funcionalidad`)
5. Crea un Pull Request

---

## 📄 Licencia

Este proyecto es privado y confidencial.

---

**¡Sistema listo para usar!** 🎉

Para más información, consulta la documentación en la carpeta raíz.
