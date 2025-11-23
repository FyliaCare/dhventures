package repository

import (
	"context"

	"github.com/afri-mall/inventory-service/internal/model"
	"github.com/google/uuid"
	"go.uber.org/zap"
	"gorm.io/gorm"
)

type StockMovementRepository interface {
	Create(ctx context.Context, movement *model.StockMovement) error
	GetByInventoryID(ctx context.Context, inventoryID uuid.UUID, limit, offset int) ([]*model.StockMovement, int64, error)
}

type stockMovementRepository struct {
	db     *gorm.DB
	logger *zap.Logger
}

func NewStockMovementRepository(db *gorm.DB, logger *zap.Logger) StockMovementRepository {
	return &stockMovementRepository{
		db:     db,
		logger: logger,
	}
}

func (r *stockMovementRepository) Create(ctx context.Context, movement *model.StockMovement) error {
	if err := r.db.WithContext(ctx).Create(movement).Error; err != nil {
		r.logger.Error("failed to create stock movement", zap.Error(err))
		return err
	}
	return nil
}

func (r *stockMovementRepository) GetByInventoryID(ctx context.Context, inventoryID uuid.UUID, limit, offset int) ([]*model.StockMovement, int64, error) {
	var movements []*model.StockMovement
	var total int64

	query := r.db.WithContext(ctx).
		Where("inventory_record_id = ?", inventoryID)

	if err := query.Model(&model.StockMovement{}).Count(&total).Error; err != nil {
		r.logger.Error("failed to count stock movements", zap.Error(err))
		return nil, 0, err
	}

	if err := query.
		Order("created_at DESC").
		Limit(limit).
		Offset(offset).
		Find(&movements).Error; err != nil {
		r.logger.Error("failed to get stock movements", zap.Error(err))
		return nil, 0, err
	}

	return movements, total, nil
}
