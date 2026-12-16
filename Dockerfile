# Tek katmanli Next.js imaji: derleme sarti (builder) ayri, calisma zamani (runner) minimal.
FROM node:24-slim AS base

# --- Bagimliliklar ---
FROM base AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

# --- Derleme ---
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_ENV=production
ENV OUTPUT_STANDALONE=true
RUN npm run build

# --- Calisma zamani ---
FROM base AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV HOSTNAME=0.0.0.0
COPY --from=builder --chown=node:node /app/public ./public
COPY --from=builder --chown=node:node /app/.next/standalone ./
COPY --from=builder --chown=node:node /app/.next/static ./.next/static
RUN mkdir -p .next/cache && chown node:node .next .next/cache
USER node
EXPOSE 3042

HEALTHCHECK --interval=5s --timeout=4s --start-period=20s --retries=5 CMD ["node", "-e", "fetch('http://127.0.0.1:3042/').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"]

# Swarm servis ortaminda PORT=3000 tanimli ve imajdaki ENV degerini ezer;
# Traefik 3042 portuna yonlendiriyor. Bu yuzden PORT ENV olarak degil, burada ayarlanir.
CMD ["sh", "-c", "PORT=3042 exec node server.js"]
