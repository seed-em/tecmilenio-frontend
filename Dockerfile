# Frontend Next.js para Azure Container Apps.
# Base: node:22-bookworm-slim (Node 22 LTS, glibc).

# ─── Etapa 1: deps ──────────────────────────────────────────────────────────
FROM node:22-bookworm-slim AS deps
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

# ─── Etapa 2: builder ───────────────────────────────────────────────────────
FROM node:22-bookworm-slim AS builder
WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY . .

# NEXT_PUBLIC_* se inlinean en el bundle de cliente durante el build, no en
# runtime. Un valor distinto por entorno requiere un build distinto.
ARG NEXT_PUBLIC_SITE_URL
ARG NEXT_PUBLIC_SERVER_URL
ARG NEXT_PUBLIC_TURNSTILE_SITE_KEY
ENV NEXT_PUBLIC_SITE_URL=${NEXT_PUBLIC_SITE_URL}
ENV NEXT_PUBLIC_SERVER_URL=${NEXT_PUBLIC_SERVER_URL}
ENV NEXT_PUBLIC_TURNSTILE_SITE_KEY=${NEXT_PUBLIC_TURNSTILE_SITE_KEY}
ENV NEXT_TELEMETRY_DISABLED=1

RUN npm run build

# ─── Etapa 3: producción ───────────────────────────────────────────────────
FROM node:22-bookworm-slim AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NODE_OPTIONS=--max-old-space-size=400
ENV HOSTNAME=0.0.0.0
ENV PORT=3000
ENV NEXT_TELEMETRY_DISABLED=1

RUN groupadd -g 1001 appgroup \
    && useradd -u 1001 -g appgroup -M -s /usr/sbin/nologin appuser

# .next/standalone NO incluye .next/cache (limitación conocida del output
# standalone de Next.js). Sin este directorio pre-creado con el owner
# correcto, la revalidación on-demand (ISR) falla al intentar escribir ahí
# en runtime como usuario no-root.
RUN mkdir -p .next/cache && chown -R 1001:1001 .next

COPY --from=builder --chown=1001:1001 /app/public          ./public
COPY --from=builder --chown=1001:1001 /app/.next/standalone ./
COPY --from=builder --chown=1001:1001 /app/.next/static     ./.next/static

USER appuser

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=10s --start-period=20s --retries=3 \
  CMD node -e "require('http').get('http://127.0.0.1:3000/', r => process.exit(r.statusCode < 500 ? 0 : 1)).on('error', () => process.exit(1))"

CMD ["node", "server.js"]
