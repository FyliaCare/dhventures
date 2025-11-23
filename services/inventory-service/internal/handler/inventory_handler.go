package handler

import (
	"net/http"
	"strconv"

	"github.com/afri-mall/inventory-service/internal/model"
	"github.com/afri-mall/inventory-service/internal/service"
	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"go.uber.org/zap"
)

type InventoryHandler struct {
	service service.InventoryService
	logger  *zap.Logger
}

func NewInventoryHandler(service service.InventoryService, logger *zap.Logger) *InventoryHandler {
	return &InventoryHandler{
		service: service,
		logger:  logger,
	}
}

func (h *InventoryHandler) List(c *gin.Context) {
	limit, _ := strconv.Atoi(c.DefaultQuery("limit", "50"))
	offset, _ := strconv.Atoi(c.DefaultQuery("offset", "0"))
	
	var warehouseID *uuid.UUID
	if warehouseIDStr := c.Query("warehouse_id"); warehouseIDStr != "" {
		id, err := uuid.Parse(warehouseIDStr)
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "invalid warehouse_id"})
			return
		}
		warehouseID = &id
	}

	records, total, err := h.service.ListInventory(c.Request.Context(), warehouseID, limit, offset)
	if err != nil {
		h.logger.Error("failed to list inventory", zap.Error(err))
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to list inventory"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"data":   records,
		"total":  total,
		"limit":  limit,
		"offset": offset,
	})
}

func (h *InventoryHandler) Get(c *gin.Context) {
	id, err := uuid.Parse(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid id"})
		return
	}

	record, err := h.service.GetInventory(c.Request.Context(), id)
	if err != nil {
		h.logger.Error("failed to get inventory", zap.Error(err))
		c.JSON(http.StatusNotFound, gin.H{"error": "inventory not found"})
		return
	}

	c.JSON(http.StatusOK, record)
}

func (h *InventoryHandler) GetBySKU(c *gin.Context) {
	sku := c.Param("sku")
	warehouseIDStr := c.Query("warehouse_id")
	
	if warehouseIDStr == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "warehouse_id is required"})
		return
	}

	warehouseID, err := uuid.Parse(warehouseIDStr)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid warehouse_id"})
		return
	}

	record, err := h.service.GetInventoryBySKU(c.Request.Context(), sku, warehouseID)
	if err != nil {
		h.logger.Error("failed to get inventory by SKU", zap.Error(err))
		c.JSON(http.StatusNotFound, gin.H{"error": "inventory not found"})
		return
	}

	c.JSON(http.StatusOK, record)
}

func (h *InventoryHandler) Create(c *gin.Context) {
	var record model.InventoryRecord
	if err := c.ShouldBindJSON(&record); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if err := h.service.CreateInventory(c.Request.Context(), &record); err != nil {
		h.logger.Error("failed to create inventory", zap.Error(err))
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to create inventory"})
		return
	}

	c.JSON(http.StatusCreated, record)
}

func (h *InventoryHandler) Update(c *gin.Context) {
	id, err := uuid.Parse(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid id"})
		return
	}

	var record model.InventoryRecord
	if err := c.ShouldBindJSON(&record); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	record.ID = id
	if err := h.service.UpdateInventory(c.Request.Context(), &record); err != nil {
		h.logger.Error("failed to update inventory", zap.Error(err))
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to update inventory"})
		return
	}

	c.JSON(http.StatusOK, record)
}

func (h *InventoryHandler) Delete(c *gin.Context) {
	id, err := uuid.Parse(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid id"})
		return
	}

	if err := h.service.DeleteInventory(c.Request.Context(), id); err != nil {
		h.logger.Error("failed to delete inventory", zap.Error(err))
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to delete inventory"})
		return
	}

	c.JSON(http.StatusNoContent, nil)
}

type ReserveRequest struct {
	InventoryID uuid.UUID `json:"inventory_id" binding:"required"`
	Quantity    int       `json:"quantity" binding:"required,min=1"`
	OrderID     string    `json:"order_id" binding:"required"`
}

func (h *InventoryHandler) Reserve(c *gin.Context) {
	var req ReserveRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if err := h.service.ReserveStock(c.Request.Context(), req.InventoryID, req.Quantity, req.OrderID); err != nil {
		h.logger.Error("failed to reserve stock", zap.Error(err))
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "stock reserved successfully"})
}

func (h *InventoryHandler) Release(c *gin.Context) {
	var req ReserveRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if err := h.service.ReleaseStock(c.Request.Context(), req.InventoryID, req.Quantity, req.OrderID); err != nil {
		h.logger.Error("failed to release stock", zap.Error(err))
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "stock released successfully"})
}

func (h *InventoryHandler) Commit(c *gin.Context) {
	var req ReserveRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if err := h.service.CommitStock(c.Request.Context(), req.InventoryID, req.Quantity, req.OrderID); err != nil {
		h.logger.Error("failed to commit stock", zap.Error(err))
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "stock committed successfully"})
}

type AdjustRequest struct {
	InventoryID uuid.UUID `json:"inventory_id" binding:"required"`
	Quantity    int       `json:"quantity" binding:"required"`
	Reason      string    `json:"reason" binding:"required"`
}

func (h *InventoryHandler) Adjust(c *gin.Context) {
	var req AdjustRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// TODO: Get actual user ID from JWT token
	performedBy := uuid.MustParse("00000000-0000-0000-0000-000000000000")

	if err := h.service.AdjustStock(c.Request.Context(), req.InventoryID, req.Quantity, req.Reason, performedBy); err != nil {
		h.logger.Error("failed to adjust stock", zap.Error(err))
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "stock adjusted successfully"})
}

func (h *InventoryHandler) GetMovements(c *gin.Context) {
	id, err := uuid.Parse(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid id"})
		return
	}

	limit, _ := strconv.Atoi(c.DefaultQuery("limit", "50"))
	offset, _ := strconv.Atoi(c.DefaultQuery("offset", "0"))

	movements, total, err := h.service.GetStockMovements(c.Request.Context(), id, limit, offset)
	if err != nil {
		h.logger.Error("failed to get stock movements", zap.Error(err))
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to get stock movements"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"data":   movements,
		"total":  total,
		"limit":  limit,
		"offset": offset,
	})
}
