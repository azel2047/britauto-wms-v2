# syntax=docker/dockerfile:1

FROM node:22-alpine AS base
WORKDIR /app

# Stage 1: Install all deps & build frontend SPA
FROM base AS builder
RUN apk add --no-cache python3 make g++
COPY package.json package-lock.json ./
RUN npm ci --legacy-peer-deps
COPY index.html vite.config.ts tsconfig.json metadata.json ./
COPY public ./public
COPY src ./src
COPY server ./server
COPY server.ts ./
RUN npm run build

# Stage 2: Production dependencies only (+ tsx to run server.ts cleanly)
FROM base AS prod-deps
RUN apk add --no-cache python3 make g++
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --legacy-peer-deps \
  && npm install --no-save --legacy-peer-deps tsx \
  && npm cache clean --force

# Stage 3: Minimal runtime image
FROM node:22-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000
ENV DB_PATH=/data/brit-auto.db

RUN mkdir -p /data && chown -R node:node /data /app

COPY --chown=node:node --from=prod-deps /app/node_modules ./node_modules
COPY --chown=node:node --from=builder /app/dist ./dist
COPY --chown=node:node package.json ./
COPY --chown=node:node server.ts ./
COPY --chown=node:node server ./server

USER node
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3000/api/health || exit 1

CMD ["./node_modules/.bin/tsx", "server.ts"]
