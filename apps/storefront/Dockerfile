# Multi-stage build for Next.js Storefront
FROM node:20-alpine AS builder

# Install dependencies for sharp
RUN apk add --no-cache libc6-compat python3 make g++

WORKDIR /app

# Copy root package files
COPY package*.json ./
COPY turbo.json ./

# Copy workspace package files
COPY apps/storefront/package*.json ./apps/storefront/
COPY services/api-gateway/package*.json ./services/api-gateway/

# Install all dependencies
RUN npm ci

# Copy source code
COPY apps/storefront ./apps/storefront

# Build Next.js application
RUN npm run build --workspace=apps/storefront

# Production stage
FROM node:20-alpine

RUN apk add --no-cache tini

WORKDIR /app

# Copy package files
COPY package*.json ./
COPY apps/storefront/package*.json ./apps/storefront/

# Install production dependencies
RUN npm ci --only=production --workspace=apps/storefront

# Copy built application
COPY --from=builder /app/apps/storefront/.next ./apps/storefront/.next
COPY --from=builder /app/apps/storefront/public ./apps/storefront/public
COPY --from=builder /app/apps/storefront/next.config.js ./apps/storefront/
COPY --from=builder /app/apps/storefront/next-i18next.config.js ./apps/storefront/
COPY --from=builder /app/apps/storefront/package.json ./apps/storefront/

# Set environment variables
ENV NODE_ENV=production
ENV PORT=3000

# Expose port
EXPOSE 3000

# Use tini for proper signal handling
ENTRYPOINT ["/sbin/tini", "--"]

# Start Next.js
CMD ["npm", "run", "start", "--workspace=apps/storefront"]
