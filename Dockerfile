# Build stage
FROM node:22-alpine3.20 AS builder

WORKDIR /app

# Copy prisma schema and migrations
COPY prisma ./prisma

# Copy package files
COPY package.json yarn.lock ./

# Install dependencies
RUN yarn install --frozen-lockfile

# Copy source code
COPY . .

# Generate Prisma Client (with dummy DATABASE_URL for build)
# ENV DATABASE_URL="postgresql://dummy:dummy@localhost:5432/dummy"
RUN yarn prisma generate

# Build the application
RUN yarn build

# Development stage
FROM node:22-alpine3.20 AS development

WORKDIR /app

# Install curl for health checks
RUN apk add --no-cache curl

# Copy package files
COPY package.json yarn.lock ./

# Install all dependencies (including dev dependencies)
RUN yarn install --frozen-lockfile

# Copy source code
COPY . .

# Expose application port
EXPOSE 3000

# Run migrations and start in watch mode
CMD ["sh", "-c", "yarn prisma migrate deploy && yarn start:dev"]

# Production stage
FROM node:22-alpine3.20

WORKDIR /app

# Install curl for health checks
RUN apk add --no-cache curl

# Add AWS RDS trusted CA bundle
COPY certs/global-bundle.pem /app/certs/global-bundle.pem

# Tell Node.js to trust the AWS RDS CA certificates
ENV NODE_EXTRA_CA_CERTS=/app/certs/global-bundle.pem

# Copy package files
COPY package.json yarn.lock ./

COPY prisma.config.ts ./prisma.config.ts

# Copy Prisma schema and migrations
COPY --from=builder /app/prisma ./prisma

# Install only production dependencies (this will also run prisma generate via postinstall)
# Set dummy DATABASE_URL for install phase
ENV DATABASE_URL="postgresql://dummy:dummy@localhost:5432/dummy"
RUN yarn install --production --frozen-lockfile

# Copy built application
COPY --from=builder /app/dist ./dist

EXPOSE 3000

CMD ["sh", "-c", "yarn prisma migrate deploy && node dist/src/main"]
