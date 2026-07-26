# =============================================
# ECOHOME BACKEND - DOCKERFILE
# =============================================

# Usar imagen ligera de Node.js
FROM node:18-alpine

# Crear directorio de trabajo
WORKDIR /app

# Copiar archivos de dependencias
COPY package*.json ./

# Instalar dependencias
RUN npm ci --only=production

# Copiar el código fuente
COPY src ./src
COPY sql ./sql

# Exponer el puerto
EXPOSE 3000

# Comando para iniciar el servidor
CMD ["node", "src/app.js"]