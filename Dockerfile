# syntax=docker/dockerfile:1
# Production image: builds the frontend, then runs the API (loopback only) and
# the static frontend server, which serves the app and proxies /api.

FROM node:22-alpine AS frontend
WORKDIR /app/frontend/AI-SASS
COPY frontend/AI-SASS/package.json frontend/AI-SASS/package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY frontend/AI-SASS/ ./
# Public build-time settings (never secrets). Pass with --build-arg.
ARG VITE_CLERK_PUBLISHABLE_KEY=""
ARG VITE_SUPPORT_EMAIL=""
ARG VITE_API_BASE_URL=""
RUN VITE_CLERK_PUBLISHABLE_KEY="$VITE_CLERK_PUBLISHABLE_KEY" \
    VITE_SUPPORT_EMAIL="$VITE_SUPPORT_EMAIL" \
    VITE_API_BASE_URL="${VITE_API_BASE_URL:-http://127.0.0.1:8787}" \
    node scripts/build.cjs

FROM node:22-alpine AS backend
WORKDIR /app/backend
COPY backend/package.json backend/package-lock.json ./
RUN npm ci --omit=dev --no-audit --no-fund

FROM node:22-alpine
ENV NODE_ENV=production \
    HOST=0.0.0.0 \
    FRONTEND_PORT=8080 \
    BACKEND_PORT=8787 \
    DATA_DIR=/app/data
WORKDIR /app
COPY package.json ./
COPY scripts ./scripts
COPY backend/package.json ./backend/
COPY backend/src ./backend/src
COPY --from=backend /app/backend/node_modules ./backend/node_modules
COPY frontend/AI-SASS/package.json ./frontend/AI-SASS/
COPY frontend/AI-SASS/scripts/preview.cjs ./frontend/AI-SASS/scripts/
COPY --from=frontend /app/frontend/AI-SASS/dist ./frontend/AI-SASS/dist
RUN mkdir -p /app/data && chown node:node /app/data
USER node
VOLUME ["/app/data"]
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8080/api/health >/dev/null || exit 1
CMD ["node", "scripts/start.cjs"]
