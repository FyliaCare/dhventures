package service

import (
	"context"

	"github.com/afri-mall/inventory-service/internal/model"
	"github.com/afri-mall/inventory-service/internal/repository"
	"github.com/google/uuid"
	"go.uber.org/zap"
)

type WarehouseService interface {
	CreateWarehouse(ctx context.Context, warehouse *model.Warehouse) error
	GetWarehouse(ctx context.Context, id uuid.UUID) (*model.Warehouse, error)
	ListWarehouses(ctx context.Context, limit, offset int) ([]*model.Warehouse, int64, error)
	UpdateWarehouse(ctx context.Context, warehouse *model.Warehouse) error
	DeleteWarehouse(ctx context.Context, id uuid.UUID) error
	GetWarehouseInventory(ctx context.Context, warehouseID uuid.UUID) ([]*model.InventoryRecord, error)
}

type warehouseService struct {
	warehouseRepo repository.WarehouseRepository
	logger        *zap.Logger
}

func NewWarehouseService(warehouseRepo repository.WarehouseRepository, logger *zap.Logger) WarehouseService {
	return &warehouseService{
		warehouseRepo: warehouseRepo,
		logger:        logger,
	}
}

func (s *warehouseService) CreateWarehouse(ctx context.Context, warehouse *model.Warehouse) error {
	return s.warehouseRepo.Create(ctx, warehouse)
}

func (s *warehouseService) GetWarehouse(ctx context.Context, id uuid.UUID) (*model.Warehouse, error) {
	return s.warehouseRepo.GetByID(ctx, id)
}

func (s *warehouseService) ListWarehouses(ctx context.Context, limit, offset int) ([]*model.Warehouse, int64, error) {
	return s.warehouseRepo.List(ctx, limit, offset)
}

func (s *warehouseService) UpdateWarehouse(ctx context.Context, warehouse *model.Warehouse) error {
	return s.warehouseRepo.Update(ctx, warehouse)
}

func (s *warehouseService) DeleteWarehouse(ctx context.Context, id uuid.UUID) error {
	return s.warehouseRepo.Delete(ctx, id)
}

func (s *warehouseService) GetWarehouseInventory(ctx context.Context, warehouseID uuid.UUID) ([]*model.InventoryRecord, error) {
	return s.warehouseRepo.GetInventory(ctx, warehouseID)
}
