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

# Stage 2: Production (using ts-node like development since build doesn't work)
FROM node:22 AS production

WORKDIR /app

ENV NODE_ENV=production

# Install system dependencies (Python, FFmpeg, yt-dlp for video processing)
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

# Install ALL dependencies (not just production, we need ts-node)
RUN npm install --legacy-peer-deps

# Rebuild native modules for production
RUN npm rebuild @tensorflow/tfjs-node --build-from-source

# Copy source code
COPY . .

# Create storage directory
RUN mkdir -p /app/storage && chmod 755 /app/storage

# Create non-root user
RUN groupadd -g 1001 nodejs && \
    useradd -r -u 1001 -g nodejs nestjs && \
    chown -R nestjs:nodejs /app

USER nestjs

EXPOSE 3000

# Run with ts-node directly (same as development, which works perfectly)
CMD ["npx", "ts-node", "-r", "tsconfig-paths/register", "src/main.ts"]
