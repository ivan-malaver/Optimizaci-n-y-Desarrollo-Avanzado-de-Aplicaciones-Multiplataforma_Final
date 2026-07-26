# =============================================
# ECOHOME WEB - DOCKERFILE (Multi-stage build)
# =============================================

# =============================================
# ETAPA 1: Build de la aplicación React
# =============================================
FROM node:18-alpine AS build

WORKDIR /app

# Copiar dependencias
COPY package*.json ./

# Instalar dependencias
RUN npm ci

# Copiar el código fuente
COPY . .

# Construir la aplicación
RUN npm run build

# =============================================
# ETAPA 2: Servir con Nginx
# =============================================
FROM nginx:alpine

# Copiar los archivos estáticos compilados
COPY --from=build /app/dist /usr/share/nginx/html

# Copiar configuración de Nginx
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Exponer el puerto 80
EXPOSE 80

# Iniciar Nginx
CMD ["nginx", "-g", "daemon off;"]