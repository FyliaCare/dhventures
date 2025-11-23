package database

import (
	"fmt"

	"github.com/afri-mall/inventory-service/internal/config"
	"github.com/afri-mall/inventory-service/internal/model"
	"github.com/glebarez/sqlite"
	"gorm.io/gorm"
	"gorm.io/gorm/logger"
)

// NewSQLite creates a new SQLite database connection
func NewSQLite() (*gorm.DB, error) {
	db, err := gorm.Open(sqlite.Open("inventory.db"), &gorm.Config{
		Logger: logger.Default.LogMode(logger.Info),
	})
	if err != nil {
		return nil, fmt.Errorf("failed to connect to database: %w", err)
	}

	// Configure connection pool
	sqlDB, err := db.DB()
	if err != nil {
		return nil, fmt.Errorf("failed to get database instance: %w", err)
	}

	sqlDB.SetMaxIdleConns(10)
	sqlDB.SetMaxOpenConns(100)

	return db, nil
}

// NewDatabase creates a database connection based on configuration
func NewDatabase(cfg config.DatabaseConfig) (*gorm.DB, error) {
	// For development, always use SQLite
	// In production, this would check cfg.Type or use PostgreSQL
	return NewSQLite()
}

// Migrate runs database migrations
func Migrate(db *gorm.DB) error {
	return db.AutoMigrate(
		&model.Warehouse{},
		&model.WarehouseZone{},
		&model.WarehouseLocation{},
		&model.InventoryRecord{},
		&model.StockMovement{},
	)
}
