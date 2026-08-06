# tRPChat - Chat Colaborativo en Tiempo Real

## Requisitos
- Node.js 18+
- Docker Desktop

## Instalación

**1. Instalar dependencias**
```bash
npm install --legacy-peer-deps


2. Levantar PostgreSQL

docker-compose up -d
3. Configurar base de datos

npx prisma migrate dev
npx prisma generate
4. Iniciar servidor

npm run dev
5. Abrir en el navegador

http://localhost:3000