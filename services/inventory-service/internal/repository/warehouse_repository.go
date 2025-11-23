package repository

import (
	"context"

	"github.com/afri-mall/inventory-service/internal/model"
	"github.com/google/uuid"
	"go.uber.org/zap"
	"gorm.io/gorm"
)

type WarehouseRepository interface {
	Create(ctx context.Context, warehouse *model.Warehouse) error
	GetByID(ctx context.Context, id uuid.UUID) (*model.Warehouse, error)
	GetByCode(ctx context.Context, code string) (*model.Warehouse, error)
	List(ctx context.Context, limit, offset int) ([]*model.Warehouse, int64, error)
	Update(ctx context.Context, warehouse *model.Warehouse) error
	Delete(ctx context.Context, id uuid.UUID) error
	GetInventory(ctx context.Context, warehouseID uuid.UUID) ([]*model.InventoryRecord, error)
}

type warehouseRepository struct {
	db     *gorm.DB
	logger *zap.Logger
}

func NewWarehouseRepository(db *gorm.DB, logger *zap.Logger) WarehouseRepository {
	return &warehouseRepository{
		db:     db,
		logger: logger,
	}
}

func (r *warehouseRepository) Create(ctx context.Context, warehouse *model.Warehouse) error {
	if err := r.db.WithContext(ctx).Create(warehouse).Error; err != nil {
		r.logger.Error("failed to create warehouse", zap.Error(err))
		return err
	}
	return nil
}

func (r *warehouseRepository) GetByID(ctx context.Context, id uuid.UUID) (*model.Warehouse, error) {
	var warehouse model.Warehouse
	if err := r.db.WithContext(ctx).
		Preload("Zones").
		First(&warehouse, "id = ?", id).Error; err != nil {
		r.logger.Error("failed to get warehouse", zap.Error(err))
		return nil, err
	}
	return &warehouse, nil
}

func (r *warehouseRepository) GetByCode(ctx context.Context, code string) (*model.Warehouse, error) {
	var warehouse model.Warehouse
	if err := r.db.WithContext(ctx).
		Preload("Zones").
		Where("code = ?", code).
		First(&warehouse).Error; err != nil {
		r.logger.Error("failed to get warehouse by code", zap.Error(err))
		return nil, err
	}
	return &warehouse, nil
}

func (r *warehouseRepository) List(ctx context.Context, limit, offset int) ([]*model.Warehouse, int64, error) {
	var warehouses []*model.Warehouse
	var total int64

	if err := r.db.WithContext(ctx).Model(&model.Warehouse{}).Count(&total).Error; err != nil {
		r.logger.Error("failed to count warehouses", zap.Error(err))
		return nil, 0, err
	}

	if err := r.db.WithContext(ctx).
		Limit(limit).
		Offset(offset).
		Find(&warehouses).Error; err != nil {
		r.logger.Error("failed to list warehouses", zap.Error(err))
		return nil, 0, err
	}

	return warehouses, total, nil
}

func (r *warehouseRepository) Update(ctx context.Context, warehouse *model.Warehouse) error {
	if err := r.db.WithContext(ctx).Save(warehouse).Error; err != nil {
		r.logger.Error("failed to update warehouse", zap.Error(err))
		return err
	}
	return nil
}

func (r *warehouseRepository) Delete(ctx context.Context, id uuid.UUID) error {
	if err := r.db.WithContext(ctx).Delete(&model.Warehouse{}, "id = ?", id).Error; err != nil {
		r.logger.Error("failed to delete warehouse", zap.Error(err))
		return err
	}
	return nil
}

func (r *warehouseRepository) GetInventory(ctx context.Context, warehouseID uuid.UUID) ([]*model.InventoryRecord, error) {
	var inventory []*model.InventoryRecord
	if err := r.db.WithContext(ctx).
		Where("warehouse_id = ?", warehouseID).
		Find(&inventory).Error; err != nil {
		r.logger.Error("failed to get warehouse inventory", zap.Error(err))
		return nil, err
	}
	return inventory, nil
}
