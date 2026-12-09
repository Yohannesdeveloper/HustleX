# ─────────────────────────────────────────────
# Stage 1: Production dependencies (glibc for prebuilt sharp/native binaries)
# ─────────────────────────────────────────────
FROM node:20-slim AS prod-deps
WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force

# ─────────────────────────────────────────────
# Stage 2: Final production image
# ─────────────────────────────────────────────
FROM node:20-slim AS production
WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends dumb-init curl && \
    rm -rf /var/lib/apt/lists/*

# Run as non-root user for security
RUN groupadd -g 1001 nodejs && \
    useradd -u 1001 -g nodejs -s /bin/sh -m hustlex

COPY --from=prod-deps --chown=hustlex:nodejs /app/node_modules ./node_modules
COPY --chown=hustlex:nodejs . .

# Create required directories
RUN mkdir -p logs uploads && \
    chmod -R 0777 logs uploads

USER hustlex

EXPOSE 5000

HEALTHCHECK --interval=30s --timeout=10s --start-period=45s --retries=3 \
  CMD curl -f http://localhost:5000/api/health || exit 1

ENTRYPOINT ["dumb-init", "--"]
CMD ["node", "server.js"]
