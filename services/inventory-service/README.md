# Inventory Service

Multi-warehouse inventory management microservice for Afri-Mall platform.

## Features

- **Multi-warehouse inventory tracking** with real-time stock levels
- **Stock reservation system** for order fulfillment (FIFO/LIFO)
- **Event-driven architecture** with Kafka for inventory events
- **Redis caching** for high-performance reads
- **Comprehensive audit trail** via stock movements
- **RESTful API** with Gin framework
- **Health checks** for Kubernetes readiness/liveness probes

## Architecture

### Tech Stack
- **Runtime**: Go 1.21
- **Framework**: Gin HTTP framework
- **ORM**: GORM
- **Database**: PostgreSQL
- **Cache**: Redis
- **Events**: Kafka
- **Logging**: Zap

### Project Structure
```
inventory-service/
├── cmd/
│   └── server/
│       └── main.go              # Application entrypoint
├── internal/
│   ├── config/
│   │   └── config.go            # Configuration loading
│   ├── model/
│   │   └── inventory.go         # Data models
│   ├── database/
│   │   ├── postgres.go          # PostgreSQL connection
│   │   ├── redis.go             # Redis client
│   │   └── kafka.go             # Kafka producer
│   ├── repository/
│   │   ├── inventory_repository.go
│   │   ├── warehouse_repository.go
│   │   └── stock_movement_repository.go
│   ├── service/
│   │   ├── inventory_service.go
│   │   └── warehouse_service.go
│   └── handler/
│       ├── inventory_handler.go  # HTTP handlers
│       ├── warehouse_handler.go
│       └── health_handler.go
├── pkg/
│   └── logger/
│       └── logger.go             # Logging utilities
├── config.yaml                   # Configuration file
├── Dockerfile
└── go.mod
```

## API Endpoints

### Health Checks
- `GET /health` - Service health status
- `GET /ready` - Readiness check (DB + Redis)

### Inventory Management
- `GET /api/v1/inventory` - List inventory (with pagination, warehouse filter)
- `GET /api/v1/inventory/:id` - Get inventory by ID
- `GET /api/v1/inventory/sku/:sku?warehouse_id=UUID` - Get by SKU
- `POST /api/v1/inventory` - Create inventory record
- `PUT /api/v1/inventory/:id` - Update inventory
- `DELETE /api/v1/inventory/:id` - Soft delete inventory
- `GET /api/v1/inventory/:id/movements` - Get stock movement history

### Stock Operations
- `POST /api/v1/inventory/reserve` - Reserve stock for order
  ```json
  {
    "inventory_id": "uuid",
    "quantity": 10,
    "order_id": "order-123"
  }
  ```
- `POST /api/v1/inventory/release` - Release reserved stock (cancel)
- `POST /api/v1/inventory/commit` - Commit reserved stock (pick)
- `POST /api/v1/inventory/adjust` - Manual stock adjustment
  ```json
  {
    "inventory_id": "uuid",
    "quantity": -5,
    "reason": "Damaged goods"
  }
  ```

### Warehouse Management
- `GET /api/v1/warehouses` - List warehouses
- `GET /api/v1/warehouses/:id` - Get warehouse details
- `POST /api/v1/warehouses` - Create warehouse
- `PUT /api/v1/warehouses/:id` - Update warehouse
- `DELETE /api/v1/warehouses/:id` - Delete warehouse
- `GET /api/v1/warehouses/:id/inventory` - Get all inventory for warehouse

## Data Models

### InventoryRecord
- **ID**: UUID primary key
- **WarehouseID**: Foreign key to warehouse
- **SKU**: Product identifier
- **QuantityOnHand**: Physical stock count
- **QuantityReserved**: Reserved for pending orders
- **QuantityCommitted**: Picked/committed for fulfillment
- **QuantityInTransit**: Incoming shipments
- **QuantityDamaged**: Damaged/unsellable stock
- **QuantityAvailable**: Calculated field (OnHand - Reserved - Committed - Damaged)
- **ReorderPoint**: Minimum stock level for reorder alerts
- **ReorderQuantity**: Suggested reorder quantity
- **UnitCost**: Cost per unit
- **CostingMethod**: FIFO, LIFO, or Average

### StockMovement (Audit Trail)
- **ID**: UUID
- **InventoryID**: Foreign key
- **Type**: reserve, release, commit, adjust, receive, etc.
- **Quantity**: Positive/negative adjustment
- **ReferenceType**: sales_order, purchase_order, adjustment
- **ReferenceID**: External reference ID
- **PerformedBy**: User ID who performed action
- **Reason**: Description of movement

## Configuration

Environment variables (or config.yaml):
```yaml
environment: development

server:
  port: 8001
  read_timeout: 30
  write_timeout: 30
  idle_timeout: 60

database:
  host: localhost
  port: 5432
  user: inventory_user
  password: inventory_user_pass
  name: inventory
  ssl_mode: disable

redis:
  host: localhost
  port: 6379
  password: ""
  db: 0

kafka:
  brokers:
    - localhost:9092
  topic: inventory-events
```

## Events Published

Kafka topic: `inventory-events`

Event structure:
```json
{
  "event_type": "inventory.reserved",
  "timestamp": "2024-01-15T10:30:00Z",
  "data": {
    "inventory_id": "uuid",
    "sku": "PROD-001",
    "warehouse_id": "uuid",
    "quantity": 5,
    "order_id": "order-123"
  }
}
```

Event types:
- `inventory.created`
- `inventory.updated`
- `inventory.deleted`
- `inventory.reserved`
- `inventory.released`
- `inventory.committed`
- `inventory.adjusted`

## Development

### Prerequisites
- Go 1.21+
- PostgreSQL 16
- Redis 7
- Kafka

### Setup
```powershell
# Install dependencies
cd services/inventory-service
go mod download

# Run migrations (auto-migrate on startup)
# Start service
go run cmd/server/main.go
```

### Docker Build
```powershell
docker build -t afrimall/inventory-service:latest .
docker run -p 8001:8001 afrimall/inventory-service:latest
```

### Testing
```powershell
# Run tests
go test ./...

# Test with coverage
go test -cover ./...

# Integration tests
go test -tags=integration ./...
```

## Deployment

### Kubernetes
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: inventory-service
spec:
  replicas: 3
  template:
    spec:
      containers:
      - name: inventory-service
        image: afrimall/inventory-service:latest
        ports:
        - containerPort: 8001
        env:
        - name: DATABASE_HOST
          value: postgres
        - name: REDIS_HOST
          value: redis
        - name: KAFKA_BROKERS
          value: kafka:9092
        livenessProbe:
          httpGet:
            path: /health
            port: 8001
        readinessProbe:
          httpGet:
            path: /ready
            port: 8001
```

## Performance

- **Caching**: Redis with 5min TTL for inventory reads
- **Database**: Connection pool (10 idle, 100 max)
- **Horizontal scaling**: Stateless service, scales with replicas
- **Cache invalidation**: Automatic on stock updates

## Security

- **Input validation**: Gin binding with struct tags
- **SQL injection**: GORM parameterized queries
- **Error handling**: Sanitized error messages, detailed internal logging

## Monitoring

- **Metrics**: Expose Prometheus metrics endpoint (TODO)
- **Logging**: Structured JSON logs with Zap
- **Tracing**: OpenTelemetry integration (TODO)
- **Alerts**: Low stock notifications, failed reservations

## Future Enhancements

- [ ] Batch operations for bulk updates
- [ ] Location-based inventory (warehouse zones/bins)
- [ ] Cycle counting and variance reports
- [ ] Serialized inventory tracking
- [ ] Multi-currency cost tracking
- [ ] Forecasting and demand planning integration
