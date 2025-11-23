package repository

import (
	"context"
	"fmt"

	"github.com/afri-mall/inventory-service/internal/model"
	"github.com/google/uuid"
	"go.uber.org/zap"
	"gorm.io/gorm"
)

type InventoryRepository interface {
	Create(ctx context.Context, record *model.InventoryRecord) error
	GetByID(ctx context.Context, id uuid.UUID) (*model.InventoryRecord, error)
	GetBySKU(ctx context.Context, sku string, warehouseID uuid.UUID) (*model.InventoryRecord, error)
	List(ctx context.Context, warehouseID *uuid.UUID, limit, offset int) ([]*model.InventoryRecord, int64, error)
	Update(ctx context.Context, record *model.InventoryRecord) error
	Delete(ctx context.Context, id uuid.UUID) error
	Reserve(ctx context.Context, id uuid.UUID, quantity int) error
	Release(ctx context.Context, id uuid.UUID, quantity int) error
	Commit(ctx context.Context, id uuid.UUID, quantity int) error
	Adjust(ctx context.Context, id uuid.UUID, quantity int, reason string) error
}

type inventoryRepository struct {
	db     *gorm.DB
	logger *zap.Logger
}

func NewInventoryRepository(db *gorm.DB, logger *zap.Logger) InventoryRepository {
	return &inventoryRepository{
		db:     db,
		logger: logger,
	}
}

func (r *inventoryRepository) Create(ctx context.Context, record *model.InventoryRecord) error {
	if err := r.db.WithContext(ctx).Create(record).Error; err != nil {
		r.logger.Error("failed to create inventory record", zap.Error(err))
		return err
	}
	return nil
}

func (r *inventoryRepository) GetByID(ctx context.Context, id uuid.UUID) (*model.InventoryRecord, error) {
	var record model.InventoryRecord
	if err := r.db.WithContext(ctx).
		Preload("Warehouse").
		Preload("Location").
		First(&record, "id = ?", id).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			return nil, fmt.Errorf("inventory record not found")
		}
		r.logger.Error("failed to get inventory record", zap.Error(err))
		return nil, err
	}
	return &record, nil
}

func (r *inventoryRepository) GetBySKU(ctx context.Context, sku string, warehouseID uuid.UUID) (*model.InventoryRecord, error) {
	var record model.InventoryRecord
	if err := r.db.WithContext(ctx).
		Preload("Warehouse").
		Preload("Location").
		Where("sku = ? AND warehouse_id = ?", sku, warehouseID).
		First(&record).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			return nil, fmt.Errorf("inventory record not found")
		}
		r.logger.Error("failed to get inventory record by SKU", zap.Error(err))
		return nil, err
	}
	return &record, nil
}

func (r *inventoryRepository) List(ctx context.Context, warehouseID *uuid.UUID, limit, offset int) ([]*model.InventoryRecord, int64, error) {
	var records []*model.InventoryRecord
	var total int64

	query := r.db.WithContext(ctx).Model(&model.InventoryRecord{})
	if warehouseID != nil {
		query = query.Where("warehouse_id = ?", *warehouseID)
	}

	if err := query.Count(&total).Error; err != nil {
		r.logger.Error("failed to count inventory records", zap.Error(err))
		return nil, 0, err
	}

	if err := query.
		Preload("Warehouse").
		Preload("Location").
		Limit(limit).
		Offset(offset).
		Find(&records).Error; err != nil {
		r.logger.Error("failed to list inventory records", zap.Error(err))
		return nil, 0, err
	}

	return records, total, nil
}

func (r *inventoryRepository) Update(ctx context.Context, record *model.InventoryRecord) error {
	if err := r.db.WithContext(ctx).Save(record).Error; err != nil {
		r.logger.Error("failed to update inventory record", zap.Error(err))
		return err
	}
	return nil
}

func (r *inventoryRepository) Delete(ctx context.Context, id uuid.UUID) error {
	if err := r.db.WithContext(ctx).Delete(&model.InventoryRecord{}, "id = ?", id).Error; err != nil {
		r.logger.Error("failed to delete inventory record", zap.Error(err))
		return err
	}
	return nil
}

func (r *inventoryRepository) Reserve(ctx context.Context, id uuid.UUID, quantity int) error {
	return r.db.WithContext(ctx).Transaction(func(tx *gorm.DB) error {
		var record model.InventoryRecord
		if err := tx.Clauses().First(&record, "id = ?", id).Error; err != nil {
			return err
		}

		available := record.QuantityOnHand - record.QuantityReserved - record.QuantityCommitted - record.QuantityDamaged
		if available < quantity {
			return fmt.Errorf("insufficient inventory: available=%d, requested=%d", available, quantity)
		}

		record.QuantityReserved += quantity
		return tx.Save(&record).Error
	})
}

func (r *inventoryRepository) Release(ctx context.Context, id uuid.UUID, quantity int) error {
	return r.db.WithContext(ctx).Transaction(func(tx *gorm.DB) error {
		var record model.InventoryRecord
		if err := tx.First(&record, "id = ?", id).Error; err != nil {
			return err
		}

		if record.QuantityReserved < quantity {
			return fmt.Errorf("insufficient reserved quantity: reserved=%d, requested=%d", record.QuantityReserved, quantity)
		}

		record.QuantityReserved -= quantity
		return tx.Save(&record).Error
	})
}

func (r *inventoryRepository) Commit(ctx context.Context, id uuid.UUID, quantity int) error {
	return r.db.WithContext(ctx).Transaction(func(tx *gorm.DB) error {
		var record model.InventoryRecord
		if err := tx.First(&record, "id = ?", id).Error; err != nil {
			return err
		}

		if record.QuantityReserved < quantity {
			return fmt.Errorf("insufficient reserved quantity: reserved=%d, requested=%d", record.QuantityReserved, quantity)
		}

		record.QuantityReserved -= quantity
		record.QuantityCommitted += quantity
		return tx.Save(&record).Error
	})
}

func (r *inventoryRepository) Adjust(ctx context.Context, id uuid.UUID, quantity int, reason string) error {
	return r.db.WithContext(ctx).Transaction(func(tx *gorm.DB) error {
		var record model.InventoryRecord
		if err := tx.First(&record, "id = ?", id).Error; err != nil {
			return err
		}

		newQuantity := record.QuantityOnHand + quantity
		if newQuantity < 0 {
			return fmt.Errorf("adjustment would result in negative inventory")
		}

		record.QuantityOnHand = newQuantity
		return tx.Save(&record).Error
	})
}
