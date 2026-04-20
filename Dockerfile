FROM node:20-bookworm-slim AS base
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
RUN apt-get update -y   && apt-get install -y --no-install-recommends openssl ca-certificates   && rm -rf /var/lib/apt/lists/*

# Stage 1: Install all dependencies (inc. devDeps)
FROM base AS deps
COPY package.json package-lock.json ./
RUN npm ci --include=optional   && case "$(uname -m)" in     aarch64|arm64) npm install --no-save lightningcss-linux-arm64-gnu@1.32.0 @tailwindcss/oxide-linux-arm64-gnu@4.2.2 ;;     x86_64|amd64) npm install --no-save lightningcss-linux-x64-gnu@1.32.0 @tailwindcss/oxide-linux-x64-gnu@4.2.2 ;;     *) echo "Skipping explicit native install for unsupported arch: $(uname -m)" ;;   esac

# Stage 2: Install production dependencies + Prisma Client
FROM base AS prod-deps
COPY package.json package-lock.json ./
COPY prisma ./prisma
RUN npm ci --omit=dev --include=optional
RUN npx prisma generate

# Stage 3: Build the application
FROM deps AS builder
COPY . .
RUN npx prisma generate && npm run build

# Stage 4: Final Runner
FROM base AS runner
ENV NODE_ENV=production
ENV HOSTNAME=0.0.0.0
ENV PORT=3000

RUN groupadd --system --gid 1001 nodejs   && useradd --system --uid 1001 --gid nodejs nextjs

# Copy standalone build
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/docker/entrypoint.sh ./docker/entrypoint.sh

# IMPORTANT: Copy the production modules that include the Prisma client
COPY --from=prod-deps /app/node_modules ./node_modules
COPY --from=prod-deps /app/prisma ./prisma

RUN chmod +x ./docker/entrypoint.sh   && chown -R nextjs:nodejs /app

USER nextjs
EXPOSE 3000
ENTRYPOINT ["./docker/entrypoint.sh"]
CMD ["node", "server.js"]
