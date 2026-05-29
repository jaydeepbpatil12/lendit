# ════════════════════════════════════════════════════════════════════
#  LendIt — Multi-stage Dockerfile
#  Stage 1 (builder): Install client deps → vite build → /client/dist
#  Stage 2 (runner):  Copy server + built dist → lean production image
# ════════════════════════════════════════════════════════════════════

# ── Stage 1: Build the React client ──────────────────────────────────
FROM node:20-alpine AS builder

WORKDIR /app

# Copy and install client dependencies first (better layer caching)
COPY client/package*.json ./client/
RUN npm ci --prefix client

# Copy client source and build
COPY client/ ./client/
RUN npm run build --prefix client
# Output: /app/client/dist


# ── Stage 2: Production runner ────────────────────────────────────────
FROM node:20-alpine AS runner

# Install dumb-init for proper signal handling inside containers
RUN apk add --no-cache dumb-init

WORKDIR /app

# Set production environment
ENV NODE_ENV=production

# Copy and install ONLY production server dependencies
COPY server/package*.json ./server/
RUN npm ci --prefix server --omit=dev

# Copy server source code
COPY server/ ./server/

# Copy the built React app from Stage 1
COPY --from=builder /app/client/dist ./client/dist

# Expose the API/app port
EXPOSE 5000

# Run as non-root user for security
USER node

# Use dumb-init to handle PID 1 signals correctly
ENTRYPOINT ["dumb-init", "--"]
CMD ["node", "server/server.js"]
