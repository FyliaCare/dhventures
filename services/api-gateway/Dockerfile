# Multi-stage build for NestJS API Gateway
FROM node:20-alpine AS builder

# Install build dependencies
RUN apk add --no-cache python3 make g++

WORKDIR /app

# Copy root package files
COPY package*.json ./
COPY turbo.json ./

# Copy workspace package files
COPY services/api-gateway/package*.json ./services/api-gateway/
COPY apps/storefront/package*.json ./apps/storefront/

# Install all dependencies
RUN npm ci

# Copy source code
COPY services/api-gateway ./services/api-gateway
COPY tsconfig.json ./

# Build the application
RUN npm run build --workspace=services/api-gateway

# Production stage
FROM node:20-alpine

# Install production dependencies only
RUN apk add --no-cache tini

WORKDIR /app

# Copy package files
COPY package*.json ./
COPY services/api-gateway/package*.json ./services/api-gateway/

# Install production dependencies only
RUN npm ci --only=production --workspace=services/api-gateway

# Copy built application from builder
COPY --from=builder /app/services/api-gateway/dist ./services/api-gateway/dist

# Set environment variables
ENV NODE_ENV=production
ENV PORT=8080

# Expose port
EXPOSE 8080

# Use tini for proper signal handling
ENTRYPOINT ["/sbin/tini", "--"]

# Start the application
CMD ["node", "services/api-gateway/dist/main.js"]
