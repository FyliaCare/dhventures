# Afri-Mall E-Commerce Platform

A modular, cloud-native e-commerce platform for Ghana-China trade corridor.

## 🏗️ Architecture Overview

**Microservices-based platform** with event-driven inventory/fulfillment, API-first design, and strong observability.

### Core Modules

- **Storefront** - Customer-facing web (Next.js PWA) + Mobile app (Flutter)
- **Admin Console** - Backoffice for warehouse, finance, procurement operations
- **Inventory Service** - Multi-warehouse stock management (Golang)
- **Fulfillment Service** - Pick/pack/ship workflows, carrier integrations (Golang)
- **API Gateway** - GraphQL + REST orchestration (NestJS)
- **ML/Analytics** - Demand forecasting, recommendations (Python FastAPI)
- **Payments Service** - Card, mobile money, reconciliation (Spring Boot)

### Key Features

✅ Multi-language (EN, ZH-CN) & multi-currency (GHS, CNY, USD)  
✅ Multi-warehouse inventory with FIFO/LIFO, batch tracking  
✅ Mobile money (MTN MOMO, Vodafone Cash) + international cards  
✅ Cross-border import flows with customs support  
✅ Real-time inventory reservations & fulfillment  
✅ Advanced search (Elasticsearch), ML recommendations  
✅ RBAC admin console with audit logs  

## 🛠️ Technology Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | Next.js, TypeScript, TailwindCSS, Flutter |
| **Backend** | NestJS, Golang (Gin), Python (FastAPI), Spring Boot |
| **Database** | PostgreSQL, Redis, Elasticsearch |
| **Messaging** | Kafka, RabbitMQ |
| **Infra** | Kubernetes, Docker, Terraform, Helm |
| **Observability** | Prometheus, Grafana, ELK, OpenTelemetry |

## 📁 Project Structure

```
afri-mall/
├── apps/
│   ├── storefront/          # Next.js customer web app
│   ├── admin-dashboard/     # Next.js admin console
│   └── mobile/              # Flutter mobile app
├── services/
│   ├── api-gateway/         # NestJS orchestration
│   ├── inventory-service/   # Golang microservice
│   ├── fulfillment-service/ # Golang microservice
│   ├── ml-service/          # Python FastAPI
│   └── payments-service/    # Spring Boot
├── packages/
│   ├── shared-types/        # Shared TypeScript types
│   ├── ui-components/       # Shared React components
│   └── proto/               # gRPC protobuf definitions
├── infrastructure/
│   ├── terraform/           # IaC definitions
│   ├── kubernetes/          # K8s manifests & Helm
│   └── docker/              # Dockerfiles
├── scripts/                 # Build & deployment scripts
└── docs/                    # Architecture & API docs
```

## 🚀 Quick Start

### Prerequisites

- Node.js 20+
- Go 1.21+
- Python 3.11+
- Java 21+
- Docker & Docker Compose
- Kubernetes (minikube/kind for local dev)

### Development Setup

**👉 See [QUICKSTART.md](./QUICKSTART.md) for detailed step-by-step instructions!**

```powershell
# 1. Install dependencies for all services
npm install

# 2. Start infrastructure (PostgreSQL, Redis, Kafka, etc.)
cd infrastructure/docker
docker-compose up -d

# 3. Run inventory service (Golang)
cd services/inventory-service
go run cmd/server/main.go
# Accessible at http://localhost:8001

# 4. Run API gateway (NestJS)
cd services/api-gateway
npm install
npm run start:dev
# Accessible at http://localhost:3001

# 5. Run storefront (Next.js)
cd apps/storefront
npm install
npm run dev
# Accessible at http://localhost:3000
```

### Verify Everything Works

```powershell
# Check infrastructure
docker-compose ps

# Test inventory service
curl http://localhost:8001/health

# Test API gateway
curl http://localhost:3001/health

# Open browser
start http://localhost:3000
```

## 🔐 Security

- OAuth2/OpenID Connect authentication
- RBAC with role-based access control
- PCI DSS compliant payment handling
- TLS encryption everywhere
- Audit logging for all critical operations

## 📊 Observability

- **Metrics**: Prometheus + Grafana dashboards
- **Logs**: ELK stack (Elasticsearch, Logstash, Kibana)
- **Traces**: OpenTelemetry + Jaeger
- **Uptime**: 99.9% SLA target

## 🌍 Localization

Supported languages: English, 简体中文  
Supported currencies: GHS, CNY, USD

## 📖 Documentation

### Getting Started
- **[QUICKSTART.md](./QUICKSTART.md)** - Step-by-step setup guide (START HERE!)
- **[ARCHITECTURE-VISUAL.md](./ARCHITECTURE-VISUAL.md)** - Visual architecture diagram with current status
- [Setup Guide](./docs/setup-guide.md) - Detailed Windows development setup

### Architecture & Design
- [Architecture Guide](./docs/architecture.md) - System design, microservices, event flows
- [Data Model](./docs/data-model.md) - Complete entity definitions and relationships
- [BUILD-SUMMARY.md](./BUILD-SUMMARY.md) - Comprehensive build summary and achievements

### Project Management
- **[ROADMAP.md](./ROADMAP.md)** - Development phases and feature priorities
- [Project Summary](./PROJECT-SUMMARY.md) - High-level overview

### Service Documentation
- [Inventory Service](./services/inventory-service/README.md) - API reference, deployment, and architecture
- [API Gateway Entities](./services/api-gateway/docs/ENTITIES.md) - TypeORM entity documentation

## 📝 Current Implementation Status

### ✅ Completed

- **Infrastructure**: Docker Compose with PostgreSQL, Redis, Elasticsearch, Kafka, MinIO, RabbitMQ
- **Monorepo Setup**: Turborepo with workspace configuration
- **Storefront (Next.js)**:
  - PWA support with offline capability
  - Multi-language (i18next) and multi-currency
  - Authentication context with JWT
  - Shopping cart with persistent state
  - Layout components (Header, Footer, Navigation)
  - Apollo Client GraphQL integration
  
- **API Gateway (NestJS)**:
  - Module structure (Auth, Users, Products, Orders, Cart, Payments)
  - GraphQL + REST dual API support
  - TypeORM configuration
  - JWT authentication with Passport
  - Kafka microservices integration
  - Swagger API documentation
  - Complete TypeORM entities (User, Product, Order, Payment, Category, Address)
  
- **Inventory Service (Golang)** - FULLY FUNCTIONAL:
  - Multi-warehouse inventory tracking
  - Stock reservation system (Reserve/Release/Commit/Adjust)
  - GORM repository pattern with transactions
  - Redis caching (5min TTL)
  - Kafka event publishing (inventory.created, inventory.reserved, etc.)
  - RESTful API with Gin framework
  - Health checks for Kubernetes
  - Comprehensive stock movement audit trail
  - Docker containerization
  
- **Documentation**: Complete architecture diagrams, data model, setup instructions

### 🚧 In Progress

- **API Gateway**: Service layer implementation (business logic for entities)
- **Database Migrations**: TypeORM migrations for initial schema

### 📋 Next Steps

1. **API Gateway Services**: Implement business logic for User, Product, Order, Payment services
2. **GraphQL Resolvers**: Create resolvers connecting to repositories
3. **Fulfillment Service**: Build pick/pack/ship workflows in Golang
4. **Admin Dashboard**: Next.js backoffice with warehouse management
5. **ML Service**: Python FastAPI for demand forecasting and recommendations
6. **Payments Service**: Spring Boot integration with Stripe and MTN MOMO
7. **Mobile App**: Flutter application for iOS/Android
8. **CI/CD**: GitHub Actions workflows for automated testing and deployment
9. **Kubernetes**: Helm charts and deployment manifests
10. **Monitoring**: Prometheus metrics, Grafana dashboards, ELK logging

## 📄 License

Proprietary - All rights reserved
