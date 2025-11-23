# Afri-Mall API Gateway

The central API Gateway service for the Afri-Mall e-commerce platform. Built with NestJS, providing both REST and GraphQL APIs.

## Features

- **Authentication & Authorization**: JWT-based auth with role-based access control (RBAC)
- **REST API**: Full CRUD operations for all resources
- **GraphQL API**: Flexible data querying and mutations
- **Microservices Integration**: Event-driven communication via Kafka
- **Caching**: Redis-based caching for improved performance
- **Rate Limiting**: Protection against abuse with configurable throttling
- **Database**: PostgreSQL with TypeORM for data persistence
- **Payment Processing**: Multi-gateway support (Stripe, MTN MOMO, Vodafone Cash)

## Architecture

```
api-gateway/
├── src/
│   ├── auth/                 # Authentication module
│   │   ├── auth.service.ts
│   │   ├── auth.controller.ts
│   │   ├── jwt.strategy.ts
│   │   ├── jwt-auth.guard.ts
│   │   ├── roles.guard.ts
│   │   └── decorators/
│   ├── users/                # User management
│   │   ├── users.service.ts
│   │   ├── users.controller.ts
│   │   └── users.module.ts
│   ├── products/             # Product catalog
│   │   ├── products.service.ts
│   │   ├── products.controller.ts
│   │   └── products.module.ts
│   ├── orders/               # Order processing
│   │   ├── orders.service.ts
│   │   ├── orders.controller.ts
│   │   └── orders.module.ts
│   ├── cart/                 # Shopping cart
│   │   ├── cart.service.ts
│   │   ├── cart.controller.ts
│   │   └── cart.module.ts
│   ├── payments/             # Payment processing
│   │   ├── payments.service.ts
│   │   ├── payments.controller.ts
│   │   └── payments.module.ts
│   ├── entities/             # TypeORM entities
│   └── config/               # Configuration files
├── test/                     # E2E tests
└── package.json
```

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL 14+
- Redis 6+
- Kafka (optional for local development)

### Installation

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env

# Update .env with your configuration
```

### Database Setup

```bash
# Run migrations
npm run migration:run

# Generate new migration (after entity changes)
npm run migration:generate -- src/migrations/MigrationName
```

### Running the Application

```bash
# Development mode
npm run start:dev

# Production mode
npm run build
npm run start:prod

# Debug mode
npm run start:debug
```

The API will be available at `http://localhost:3000`

### API Documentation

- REST API: `http://localhost:3000/api/v1`
- GraphQL Playground: `http://localhost:3000/graphql`
- API Docs (Swagger): `http://localhost:3000/api/docs` (coming soon)

## API Endpoints

### Authentication

```
POST   /api/v1/auth/register          # Register new user
POST   /api/v1/auth/login             # Login
POST   /api/v1/auth/refresh           # Refresh access token
POST   /api/v1/auth/logout            # Logout
GET    /api/v1/auth/me                # Get current user
POST   /api/v1/auth/change-password   # Change password
POST   /api/v1/auth/forgot-password   # Request password reset
POST   /api/v1/auth/reset-password    # Reset password
POST   /api/v1/auth/verify-email      # Verify email
```

### Users

```
GET    /api/v1/users                  # List users (admin)
GET    /api/v1/users/me               # Get profile
GET    /api/v1/users/:id              # Get user (admin)
PUT    /api/v1/users/me               # Update profile
PUT    /api/v1/users/:id              # Update user (admin)
DELETE /api/v1/users/:id              # Delete user (admin)

# Address management
POST   /api/v1/users/me/addresses            # Add address
PUT    /api/v1/users/me/addresses/:id        # Update address
DELETE /api/v1/users/me/addresses/:id        # Delete address
```

### Products

```
GET    /api/v1/products                      # List products
GET    /api/v1/products/featured             # Get featured products
GET    /api/v1/products/search?q=...         # Search products
GET    /api/v1/products/category/:id         # Get by category
GET    /api/v1/products/sku/:sku             # Get by SKU
GET    /api/v1/products/:id                  # Get product
POST   /api/v1/products                      # Create product
PUT    /api/v1/products/:id                  # Update product
DELETE /api/v1/products/:id                  # Delete product

# Variants
POST   /api/v1/products/:id/variants         # Create variant
PUT    /api/v1/products/:id/variants/:vid    # Update variant
DELETE /api/v1/products/:id/variants/:vid    # Delete variant
```

### Orders

```
GET    /api/v1/orders                        # List orders (admin)
GET    /api/v1/orders/my-orders              # Get my orders
GET    /api/v1/orders/statistics             # Get statistics (admin)
GET    /api/v1/orders/number/:orderNumber    # Get by order number
GET    /api/v1/orders/:id                    # Get order
POST   /api/v1/orders                        # Create order
PUT    /api/v1/orders/:id/status             # Update status (admin)
PUT    /api/v1/orders/:id/fulfillment        # Update fulfillment (admin)
POST   /api/v1/orders/:id/tracking           # Add tracking (admin)
POST   /api/v1/orders/:id/cancel             # Cancel order
```

### Cart

```
GET    /api/v1/cart                          # Get cart
POST   /api/v1/cart/items                    # Add item
PUT    /api/v1/cart/items/:productId         # Update item
DELETE /api/v1/cart/items/:productId         # Remove item
DELETE /api/v1/cart                          # Clear cart
GET    /api/v1/cart/validate                 # Validate cart
GET    /api/v1/cart/count                    # Get item count
POST   /api/v1/cart/merge                    # Merge guest cart
```

### Payments

```
GET    /api/v1/payments/order/:orderId       # Get by order
GET    /api/v1/payments/transaction/:txnId   # Get by transaction
GET    /api/v1/payments/:id                  # Get payment
POST   /api/v1/payments                      # Create payment
POST   /api/v1/payments/:id/refund           # Refund payment (admin)
POST   /api/v1/payments/webhook/:gateway     # Webhook handler
GET    /api/v1/payments/statistics           # Get statistics (admin)
```

## Authentication

All protected endpoints require a JWT token in the Authorization header:

```
Authorization: Bearer <token>
```

### Roles

- **customer**: Regular users (default)
- **seller**: Can manage their products
- **admin**: Full access to all resources

## Event System

The gateway publishes events to Kafka for microservices integration:

### Order Events

- `order.created`: New order created
- `order.status.updated`: Order status changed
- `order.cancelled`: Order cancelled
- `order.ready_for_fulfillment`: Payment confirmed, ready to ship

### Payment Events

- `payment.succeeded`: Payment successful
- `payment.failed`: Payment failed
- `payment.refunded`: Payment refunded

### Inventory Events

- `inventory.reserve`: Reserve stock for order
- `inventory.release`: Release reserved stock

## Testing

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov
```

## Development

### Code Style

```bash
# Format code
npm run format

# Lint code
npm run lint
```

### Database Migrations

```bash
# Generate migration from entity changes
npm run migration:generate -- src/migrations/AddColumnToTable

# Run migrations
npm run migration:run

# Revert last migration
npm run migration:revert
```

## Environment Variables

See `.env.example` for all available configuration options.

## Deployment

### Docker

```bash
# Build image
docker build -t afrimall/api-gateway .

# Run container
docker run -p 3000:3000 --env-file .env afrimall/api-gateway
```

### Production Checklist

- [ ] Set strong `JWT_SECRET`
- [ ] Configure production database
- [ ] Set up Redis cluster
- [ ] Configure Kafka brokers
- [ ] Enable HTTPS
- [ ] Set up monitoring (Prometheus, Grafana)
- [ ] Configure logging (Winston, CloudWatch)
- [ ] Set up error tracking (Sentry)
- [ ] Enable CORS with specific origins
- [ ] Configure rate limiting
- [ ] Set up backup strategy

## Performance

- **Caching**: Redis caching for frequently accessed data
- **Connection Pooling**: Database connection pooling
- **Query Optimization**: Indexed queries and eager loading
- **Rate Limiting**: Configurable throttling
- **Compression**: gzip compression enabled

## Security

- **Authentication**: JWT with secure token generation
- **Authorization**: Role-based access control
- **Input Validation**: class-validator for DTO validation
- **SQL Injection**: Protected by TypeORM parameterized queries
- **XSS**: Sanitized input/output
- **CSRF**: CSRF token validation
- **Rate Limiting**: Protection against brute force attacks

## Troubleshooting

### Common Issues

**Database connection fails**
```bash
# Check PostgreSQL is running
pg_isready -h localhost -p 5432

# Verify credentials in .env
```

**Redis connection fails**
```bash
# Check Redis is running
redis-cli ping

# Should return: PONG
```

**Kafka connection fails**
```bash
# Check Kafka is running
kafka-topics.sh --list --bootstrap-server localhost:9092
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

Proprietary - Afri-Mall
