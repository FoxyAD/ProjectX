# ===================================
# Adult Tube Platform - Frontend
# ===================================
# Next.js 15 + React 19
# Multi-stage build for production

# Stage 1: Development
FROM node:22 AS development

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install --legacy-peer-deps

# Copy source code
COPY . .

# Expose port
EXPOSE 3001

# Development command with npx
CMD ["npx", "next", "dev", "-p", "3001"]

# Stage 2: Builder
FROM node:22-alpine AS builder

WORKDIR /app

# Build arguments for Next.js env variables
ARG NEXT_PUBLIC_API_URL
ARG NEXT_PUBLIC_GA_ID
ARG NEXT_PUBLIC_SENTRY_DSN

ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_GA_ID=$NEXT_PUBLIC_GA_ID
ENV NEXT_PUBLIC_SENTRY_DSN=$NEXT_PUBLIC_SENTRY_DSN

COPY package*.json ./
RUN npm install --legacy-peer-deps

COPY . .

# Build application with env vars
RUN npm run build

# Stage 3: Production
FROM node:22-alpine AS production

WORKDIR /app

ENV NODE_ENV=production

# Copy standalone output from builder
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public

# Create non-root user
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nextjs -u 1001 && \
    chown -R nextjs:nodejs /app

USER nextjs

EXPOSE 3000

CMD ["node", "server.js"]
