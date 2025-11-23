package service

import (
	"context"
	"encoding/json"
	"fmt"
	"time"

	"github.com/afri-mall/inventory-service/internal/model"
	"github.com/afri-mall/inventory-service/internal/repository"
	"github.com/google/uuid"
	"github.com/redis/go-redis/v9"
	"github.com/segmentio/kafka-go"
	"go.uber.org/zap"
)

type InventoryService interface {
	CreateInventory(ctx context.Context, record *model.InventoryRecord) error
	GetInventory(ctx context.Context, id uuid.UUID) (*model.InventoryRecord, error)
	GetInventoryBySKU(ctx context.Context, sku string, warehouseID uuid.UUID) (*model.InventoryRecord, error)
	ListInventory(ctx context.Context, warehouseID *uuid.UUID, limit, offset int) ([]*model.InventoryRecord, int64, error)
	UpdateInventory(ctx context.Context, record *model.InventoryRecord) error
	DeleteInventory(ctx context.Context, id uuid.UUID) error
	ReserveStock(ctx context.Context, id uuid.UUID, quantity int, orderID string) error
	ReleaseStock(ctx context.Context, id uuid.UUID, quantity int, orderID string) error
	CommitStock(ctx context.Context, id uuid.UUID, quantity int, orderID string) error
	AdjustStock(ctx context.Context, id uuid.UUID, quantity int, reason string, performedBy uuid.UUID) error
	GetStockMovements(ctx context.Context, inventoryID uuid.UUID, limit, offset int) ([]*model.StockMovement, int64, error)
}

type inventoryService struct {
	inventoryRepo     repository.InventoryRepository
	stockMovementRepo repository.StockMovementRepository
	redis             *redis.Client
	kafka             *kafka.Writer
	logger            *zap.Logger
}

func NewInventoryService(
	inventoryRepo repository.InventoryRepository,
	stockMovementRepo repository.StockMovementRepository,
	redis *redis.Client,
	kafka *kafka.Writer,
	logger *zap.Logger,
) InventoryService {
	return &inventoryService{
		inventoryRepo:     inventoryRepo,
		stockMovementRepo: stockMovementRepo,
		redis:             redis,
		kafka:             kafka,
		logger:            logger,
	}
}

func (s *inventoryService) CreateInventory(ctx context.Context, record *model.InventoryRecord) error {
	if err := s.inventoryRepo.Create(ctx, record); err != nil {
		return err
	}

	// Publish event
	s.publishEvent(ctx, "inventory.created", record)

	// Invalidate cache
	s.invalidateCache(ctx, record.SKU, record.WarehouseID)

	return nil
}

func (s *inventoryService) GetInventory(ctx context.Context, id uuid.UUID) (*model.InventoryRecord, error) {
	return s.inventoryRepo.GetByID(ctx, id)
}

func (s *inventoryService) GetInventoryBySKU(ctx context.Context, sku string, warehouseID uuid.UUID) (*model.InventoryRecord, error) {
	// Try cache first
	cacheKey := fmt.Sprintf("inventory:%s:%s", sku, warehouseID.String())
	cached, err := s.redis.Get(ctx, cacheKey).Result()
	if err == nil {
		var record model.InventoryRecord
		if err := json.Unmarshal([]byte(cached), &record); err == nil {
			return &record, nil
		}
	}

	// Get from database
	record, err := s.inventoryRepo.GetBySKU(ctx, sku, warehouseID)
	if err != nil {
		return nil, err
	}

	// Cache result
	data, _ := json.Marshal(record)
	s.redis.Set(ctx, cacheKey, data, 5*time.Minute)

	return record, nil
}

func (s *inventoryService) ListInventory(ctx context.Context, warehouseID *uuid.UUID, limit, offset int) ([]*model.InventoryRecord, int64, error) {
	return s.inventoryRepo.List(ctx, warehouseID, limit, offset)
}

func (s *inventoryService) UpdateInventory(ctx context.Context, record *model.InventoryRecord) error {
	if err := s.inventoryRepo.Update(ctx, record); err != nil {
		return err
	}

	s.publishEvent(ctx, "inventory.updated", record)
	s.invalidateCache(ctx, record.SKU, record.WarehouseID)

	return nil
}

func (s *inventoryService) DeleteInventory(ctx context.Context, id uuid.UUID) error {
	record, err := s.inventoryRepo.GetByID(ctx, id)
	if err != nil {
		return err
	}

	if err := s.inventoryRepo.Delete(ctx, id); err != nil {
		return err
	}

	s.publishEvent(ctx, "inventory.deleted", record)
	s.invalidateCache(ctx, record.SKU, record.WarehouseID)

	return nil
}

func (s *inventoryService) ReserveStock(ctx context.Context, id uuid.UUID, quantity int, orderID string) error {
	if err := s.inventoryRepo.Reserve(ctx, id, quantity); err != nil {
		return err
	}

	// Record movement
	record, _ := s.inventoryRepo.GetByID(ctx, id)
	movement := &model.StockMovement{
		InventoryRecordID: id,
		Type:              "reserve",
		Quantity:          -quantity,
		ReferenceType:     "sales_order",
		PerformedBy:       uuid.MustParse("00000000-0000-0000-0000-000000000000"), // System
	}
	s.stockMovementRepo.Create(ctx, movement)

	// Publish event
	event := map[string]interface{}{
		"inventory_id": id,
		"sku":          record.SKU,
		"warehouse_id": record.WarehouseID,
		"quantity":     quantity,
		"order_id":     orderID,
	}
	s.publishEvent(ctx, "inventory.reserved", event)
	s.invalidateCache(ctx, record.SKU, record.WarehouseID)

	return nil
}

func (s *inventoryService) ReleaseStock(ctx context.Context, id uuid.UUID, quantity int, orderID string) error {
	if err := s.inventoryRepo.Release(ctx, id, quantity); err != nil {
		return err
	}

	record, _ := s.inventoryRepo.GetByID(ctx, id)
	movement := &model.StockMovement{
		InventoryRecordID: id,
		Type:              "release",
		Quantity:          quantity,
		ReferenceType:     "sales_order",
		PerformedBy:       uuid.MustParse("00000000-0000-0000-0000-000000000000"),
	}
	s.stockMovementRepo.Create(ctx, movement)

	event := map[string]interface{}{
		"inventory_id": id,
		"sku":          record.SKU,
		"warehouse_id": record.WarehouseID,
		"quantity":     quantity,
		"order_id":     orderID,
	}
	s.publishEvent(ctx, "inventory.released", event)
	s.invalidateCache(ctx, record.SKU, record.WarehouseID)

	return nil
}

func (s *inventoryService) CommitStock(ctx context.Context, id uuid.UUID, quantity int, orderID string) error {
	if err := s.inventoryRepo.Commit(ctx, id, quantity); err != nil {
		return err
	}

	record, _ := s.inventoryRepo.GetByID(ctx, id)
	movement := &model.StockMovement{
		InventoryRecordID: id,
		Type:              "commit",
		Quantity:          -quantity,
		ReferenceType:     "sales_order",
		PerformedBy:       uuid.MustParse("00000000-0000-0000-0000-000000000000"),
	}
	s.stockMovementRepo.Create(ctx, movement)

	event := map[string]interface{}{
		"inventory_id": id,
		"sku":          record.SKU,
		"warehouse_id": record.WarehouseID,
		"quantity":     quantity,
		"order_id":     orderID,
	}
	s.publishEvent(ctx, "inventory.committed", event)
	s.invalidateCache(ctx, record.SKU, record.WarehouseID)

	return nil
}

func (s *inventoryService) AdjustStock(ctx context.Context, id uuid.UUID, quantity int, reason string, performedBy uuid.UUID) error {
	if err := s.inventoryRepo.Adjust(ctx, id, quantity, reason); err != nil {
		return err
	}

	record, _ := s.inventoryRepo.GetByID(ctx, id)
	reasonPtr := &reason
	movement := &model.StockMovement{
		InventoryRecordID: id,
		Type:              "adjust",
		Quantity:          quantity,
		ReferenceType:     "adjustment",
		Reason:            reasonPtr,
		PerformedBy:       performedBy,
	}
	s.stockMovementRepo.Create(ctx, movement)

	event := map[string]interface{}{
		"inventory_id": id,
		"sku":          record.SKU,
		"warehouse_id": record.WarehouseID,
		"quantity":     quantity,
		"reason":       reason,
		"performed_by": performedBy,
	}
	s.publishEvent(ctx, "inventory.adjusted", event)
	s.invalidateCache(ctx, record.SKU, record.WarehouseID)

	return nil
}

func (s *inventoryService) GetStockMovements(ctx context.Context, inventoryID uuid.UUID, limit, offset int) ([]*model.StockMovement, int64, error) {
	return s.stockMovementRepo.GetByInventoryID(ctx, inventoryID, limit, offset)
}

func (s *inventoryService) publishEvent(ctx context.Context, eventType string, data interface{}) {
	payload, err := json.Marshal(map[string]interface{}{
		"event_type": eventType,
		"timestamp":  time.Now().UTC(),
		"data":       data,
	})
	if err != nil {
		s.logger.Error("failed to marshal event", zap.Error(err))
		return
	}

	msg := kafka.Message{
		Key:   []byte(eventType),
		Value: payload,
		Time:  time.Now(),
	}

	if err := s.kafka.WriteMessages(ctx, msg); err != nil {
		s.logger.Error("failed to publish event to Kafka", zap.Error(err))
	}
}

func (s *inventoryService) invalidateCache(ctx context.Context, sku string, warehouseID uuid.UUID) {
	cacheKey := fmt.Sprintf("inventory:%s:%s", sku, warehouseID.String())
	s.redis.Del(ctx, cacheKey)
}
