FROM node:20-alpine AS frontend-build
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

FROM node:20-alpine AS backend-dependencies
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev

FROM node:20-alpine
ENV NODE_ENV=production
WORKDIR /app
COPY --from=backend-dependencies /app/node_modules ./node_modules
COPY package.json ./
COPY backend ./backend
COPY --from=frontend-build /app/frontend/build ./frontend/build
EXPOSE 5000
CMD ["node", "backend/server.js"]
