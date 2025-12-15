# Use Bun 1.3.0 as base image
FROM oven/bun:1.3.0-alpine AS base

# Install dependencies only when needed
FROM base AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

# Copy package files
COPY package.json bun.lock* ./
# Install dependencies using Bun
RUN bun install --frozen-lockfile

# Rebuild the source code only when needed
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Set environment variables for build
ENV NEXT_TELEMETRY_DISABLED=1

# Build the application using Bun
RUN bun run build

# Production image, copy all the files and run next
FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

# Set correct permissions for nextjs user and don't run as root
# We use the 'bun' user which has UID 1000, matching the default user on most Linux systems
# This helps avoid permission issues with mounted volumes

# Copy necessary files with correct ownership
COPY --chown=bun:bun ./public ./public
COPY --from=builder --chown=bun:bun /app/.next/standalone ./
COPY --from=builder --chown=bun:bun /app/.next/static ./.next/static

# Create uploads directory
RUN mkdir -p ./public/uploads && chown -R bun:bun ./public/uploads

USER bun

EXPOSE 3000

ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

# Use Bun to run the Next.js server
CMD ["bun", "run", "server.js"]
