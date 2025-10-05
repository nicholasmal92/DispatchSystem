### Multi-stage build: build frontend + backend, then run minimal runtime

ARG NODE_VERSION=20-alpine
FROM node:${NODE_VERSION} AS base
WORKDIR /app

### Frontend build
FROM base AS build-frontend
COPY package.json ./
# Copy lock files if present (Docker will ignore patterns that don't match when using .dockerignore appropriately)
COPY package-lock.json* ./
COPY pnpm-lock.yaml* ./
COPY yarn.lock* ./
COPY tsconfig.json ./
COPY tsconfig.app.json ./
COPY vite.config.ts ./
COPY src ./src
COPY public ./public
RUN npm install --legacy-peer-deps && npm run build || echo "Frontend build skipped (adjust as needed)"

### Backend build
FROM base AS build-backend
WORKDIR /app/server
COPY server/package.json server/package-lock.json* ./
RUN npm install --legacy-peer-deps
COPY server/tsconfig.json ./tsconfig.json
COPY server/src ./src
RUN npx tsc --project tsconfig.json

### Runtime
FROM node:${NODE_VERSION} AS runtime
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=4004
LABEL org.opencontainers.image.title="dispatch-system" \
  org.opencontainers.image.description="Towing dispatch staging runtime" \
  org.opencontainers.image.source="https://github.com/nicholasmal92/DispatchSystem" \
  org.opencontainers.image.licenses="MIT"
COPY --from=build-backend /app/server/dist ./server/dist
COPY --from=build-backend /app/server/package.json ./server/package.json
COPY --from=build-backend /app/server/node_modules ./server/node_modules
COPY --from=build-frontend /app/dist ./dist

EXPOSE 4004
HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=5 \
  CMD wget -qO- http://localhost:4004/healthz || exit 1
WORKDIR /app/server
CMD ["node", "dist/index.js"]
