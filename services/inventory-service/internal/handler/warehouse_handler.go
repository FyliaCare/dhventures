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

type WarehouseHandler struct {
	service service.WarehouseService
	logger  *zap.Logger
}

func NewWarehouseHandler(service service.WarehouseService, logger *zap.Logger) *WarehouseHandler {
	return &WarehouseHandler{
		service: service,
		logger:  logger,
	}
}

func (h *WarehouseHandler) List(c *gin.Context) {
	limit, _ := strconv.Atoi(c.DefaultQuery("limit", "50"))
	offset, _ := strconv.Atoi(c.DefaultQuery("offset", "0"))

	warehouses, total, err := h.service.ListWarehouses(c.Request.Context(), limit, offset)
	if err != nil {
		h.logger.Error("failed to list warehouses", zap.Error(err))
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to list warehouses"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"data":   warehouses,
		"total":  total,
		"limit":  limit,
		"offset": offset,
	})
}

func (h *WarehouseHandler) Get(c *gin.Context) {
	id, err := uuid.Parse(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid id"})
		return
	}

	warehouse, err := h.service.GetWarehouse(c.Request.Context(), id)
	if err != nil {
		h.logger.Error("failed to get warehouse", zap.Error(err))
		c.JSON(http.StatusNotFound, gin.H{"error": "warehouse not found"})
		return
	}

	c.JSON(http.StatusOK, warehouse)
}

func (h *WarehouseHandler) Create(c *gin.Context) {
	var warehouse model.Warehouse
	if err := c.ShouldBindJSON(&warehouse); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if err := h.service.CreateWarehouse(c.Request.Context(), &warehouse); err != nil {
		h.logger.Error("failed to create warehouse", zap.Error(err))
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to create warehouse"})
		return
	}

	c.JSON(http.StatusCreated, warehouse)
}

func (h *WarehouseHandler) Update(c *gin.Context) {
	id, err := uuid.Parse(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid id"})
		return
	}

	var warehouse model.Warehouse
	if err := c.ShouldBindJSON(&warehouse); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	warehouse.ID = id
	if err := h.service.UpdateWarehouse(c.Request.Context(), &warehouse); err != nil {
		h.logger.Error("failed to update warehouse", zap.Error(err))
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to update warehouse"})
		return
	}

	c.JSON(http.StatusOK, warehouse)
}

func (h *WarehouseHandler) Delete(c *gin.Context) {
	id, err := uuid.Parse(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid id"})
		return
	}

	if err := h.service.DeleteWarehouse(c.Request.Context(), id); err != nil {
		h.logger.Error("failed to delete warehouse", zap.Error(err))
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to delete warehouse"})
		return
	}

	c.JSON(http.StatusNoContent, nil)
}

func (h *WarehouseHandler) GetInventory(c *gin.Context) {
	id, err := uuid.Parse(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid id"})
		return
	}

	inventory, err := h.service.GetWarehouseInventory(c.Request.Context(), id)
	if err != nil {
		h.logger.Error("failed to get warehouse inventory", zap.Error(err))
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to get warehouse inventory"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"data": inventory})
}
