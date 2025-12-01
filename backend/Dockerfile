# ===================================
# Adult Tube Platform - Backend API
# ===================================
# Node.js 22 + NestJS 11
# Multi-stage build for production

# Stage 1: Development
FROM node:22 AS development

WORKDIR /app

# Install system dependencies (Python, FFmpeg, yt-dlp for video processing)
# + Build tools for TensorFlow.js-node native modules
RUN apt-get update && apt-get install -y \
    python3 \
    python3-pip \
    ffmpeg \
    build-essential \
    && ln -s /usr/bin/python3 /usr/bin/python \
    && pip3 install --break-system-packages yt-dlp \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/*

# Copy package files
COPY package*.json ./

# Install dependencies (use install for first build, --legacy-peer-deps for version conflicts)
RUN npm install --legacy-peer-deps

# Rebuild native modules for container architecture (important for TensorFlow.js-node)
RUN npm rebuild @tensorflow/tfjs-node --build-from-source

# Copy source code
COPY . .

# Expose port
EXPOSE 3000

# Development command - run with ts-node directly
CMD ["npx", "ts-node", "-r", "tsconfig-paths/register", "src/main.ts"]

# Stage 2: Builder - compile TypeScript to JavaScript
FROM node:22 AS builder

WORKDIR /app

# Install Python for yt-dlp-exec dependency
RUN apt-get update && apt-get install -y python3 \
    && ln -s /usr/bin/python3 /usr/bin/python \
    && apt-get clean && rm -rf /var/lib/apt/lists/*

# Copy package files
COPY package*.json ./

# Install ALL dependencies (including dev for build)
RUN npm install --legacy-peer-deps

# Copy source code
COPY . .

# Clean and build the application, then resolve path aliases
RUN rm -rf dist tsconfig.tsbuildinfo && npx tsc && npx tsc-alias

# Stage 3: Production
FROM node:22 AS production

WORKDIR /app

ENV NODE_ENV=production

# Install system dependencies (Python, FFmpeg, yt-dlp for video processing)
RUN apt-get update && apt-get install -y \
    python3 \
    python3-pip \
    ffmpeg \
    curl \
    build-essential \
    && ln -s /usr/bin/python3 /usr/bin/python \
    && pip3 install --break-system-packages yt-dlp \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/*

# Copy package files
COPY package*.json ./

# Install production dependencies and rebuild native modules
RUN npm install --omit=dev --legacy-peer-deps && npm rebuild @tensorflow/tfjs-node --build-from-source

# Copy built application from builder
COPY --from=builder /app/dist ./dist

# Copy tsconfig for path resolution
COPY --from=builder /app/tsconfig.json ./tsconfig.json

# Copy necessary files
COPY --from=builder /app/src/infrastructure/database/migrations ./dist/infrastructure/database/migrations

# Create storage directory
RUN mkdir -p /app/storage && chmod 755 /app/storage

# Create non-root user with home directory
RUN groupadd -g 1001 nodejs && \
    useradd -r -u 1001 -g nodejs -m -d /home/nestjs nestjs && \
    chown -R nestjs:nodejs /app && \
    chown -R nestjs:nodejs /home/nestjs

USER nestjs

EXPOSE 3000

# Run compiled JavaScript (path aliases already resolved)
CMD ["node", "dist/main.js"]
