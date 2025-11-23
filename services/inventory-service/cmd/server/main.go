package main

import (
	"context"
	"fmt"
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/afri-mall/inventory-service/internal/config"
	"github.com/afri-mall/inventory-service/internal/database"
	"github.com/afri-mall/inventory-service/internal/handler"
	"github.com/afri-mall/inventory-service/internal/repository"
	"github.com/afri-mall/inventory-service/internal/service"
	loggerPkg "github.com/afri-mall/inventory-service/pkg/logger"
	"github.com/gin-gonic/gin"
	"github.com/redis/go-redis/v9"
	"github.com/segmentio/kafka-go"
	"go.uber.org/zap"
)

func main() {
	// Load configuration
	cfg, err := config.Load()
	if err != nil {
		log.Fatalf("Failed to load config: %v", err)
	}

	// Initialize logger
	logger := loggerPkg.New(cfg.Environment)
	defer logger.Sync()

	logger.Info("Starting Inventory Service",
		zap.String("environment", cfg.Environment),
		zap.Int("port", cfg.Server.Port),
	)

	// Initialize database (using SQLite for development)
	db, err := database.NewDatabase(cfg.Database)
	if err != nil {
		logger.Fatal("Failed to connect to database", zap.Error(err))
	}
	sqlDB, _ := db.DB()
	defer sqlDB.Close()

	// Auto-migrate database schema
	if err := database.Migrate(db); err != nil {
		logger.Fatal("Failed to migrate database", zap.Error(err))
	}

	// Initialize Redis (optional for development)
	var redisClient *redis.Client
	if cfg.Environment == "production" {
		redisClient = database.NewRedis(cfg.Redis)
		defer redisClient.Close()
	}

	// Initialize Kafka producer (disabled for development)
	var kafkaProducer *kafka.Writer
	// kafkaProducer, err := database.NewKafkaProducer(cfg.Kafka)

	// Initialize repositories
	inventoryRepo := repository.NewInventoryRepository(db, logger)
	warehouseRepo := repository.NewWarehouseRepository(db, logger)
	stockMovementRepo := repository.NewStockMovementRepository(db, logger)

	// Initialize services
	inventoryService := service.NewInventoryService(
		inventoryRepo,
		stockMovementRepo,
		redisClient,
		kafkaProducer,
		logger,
	)
	warehouseService := service.NewWarehouseService(warehouseRepo, logger)

	// Initialize HTTP handlers
	inventoryHandler := handler.NewInventoryHandler(inventoryService, logger)
	warehouseHandler := handler.NewWarehouseHandler(warehouseService, logger)
	healthHandler := handler.NewHealthHandler(db, redisClient, logger)

	// Setup Gin router
	if cfg.Environment == "production" {
		gin.SetMode(gin.ReleaseMode)
	}

	router := gin.New()
	router.Use(gin.Recovery())
	router.Use(loggerPkg.GinLogger(logger))

	// Health check
	router.GET("/health", healthHandler.Health)
	router.GET("/ready", healthHandler.Ready)

	// API routes
	v1 := router.Group("/api/v1")
	{
		// Inventory routes
		inventory := v1.Group("/inventory")
		{
			inventory.GET("", inventoryHandler.List)
			inventory.GET("/:id", inventoryHandler.Get)
			inventory.GET("/sku/:sku", inventoryHandler.GetBySKU)
			inventory.POST("", inventoryHandler.Create)
			inventory.PUT("/:id", inventoryHandler.Update)
			inventory.DELETE("/:id", inventoryHandler.Delete)

			// Stock operations
			inventory.POST("/reserve", inventoryHandler.Reserve)
			inventory.POST("/release", inventoryHandler.Release)
			inventory.POST("/commit", inventoryHandler.Commit)
			inventory.POST("/adjust", inventoryHandler.Adjust)

			// Stock movements
			inventory.GET("/:id/movements", inventoryHandler.GetMovements)
		}

		// Warehouse routes
		warehouses := v1.Group("/warehouses")
		{
			warehouses.GET("", warehouseHandler.List)
			warehouses.GET("/:id", warehouseHandler.Get)
			warehouses.POST("", warehouseHandler.Create)
			warehouses.PUT("/:id", warehouseHandler.Update)
			warehouses.DELETE("/:id", warehouseHandler.Delete)

			// Warehouse inventory
			warehouses.GET("/:id/inventory", warehouseHandler.GetInventory)
		}
	}

	// Create HTTP server
	srv := &http.Server{
		Addr:         fmt.Sprintf(":%d", cfg.Server.Port),
		Handler:      router,
		ReadTimeout:  time.Duration(cfg.Server.ReadTimeout) * time.Second,
		WriteTimeout: time.Duration(cfg.Server.WriteTimeout) * time.Second,
		IdleTimeout:  time.Duration(cfg.Server.IdleTimeout) * time.Second,
	}

	// Start server in a goroutine
	go func() {
		logger.Info("Server listening", zap.String("address", srv.Addr))
		if err := srv.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			logger.Fatal("Failed to start server", zap.Error(err))
		}
	}()

	// Wait for interrupt signal to gracefully shutdown the server
	quit := make(chan os.Signal, 1)
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)
	<-quit

	logger.Info("Shutting down server...")

	// Graceful shutdown with timeout
	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancel()

	if err := srv.Shutdown(ctx); err != nil {
		logger.Fatal("Server forced to shutdown", zap.Error(err))
	}

	logger.Info("Server exited")
}
