package model

import (
	"time"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

// Base model with common fields
type Base struct {
	ID        uuid.UUID      `gorm:"type:text;primary_key" json:"id"`
	CreatedAt time.Time      `gorm:"not null;autoCreateTime" json:"created_at"`
	UpdatedAt time.Time      `gorm:"not null;autoUpdateTime" json:"updated_at"`
	DeletedAt gorm.DeletedAt `gorm:"index" json:"deleted_at,omitempty"`
}

// BeforeCreate hook to generate UUID for SQLite
func (b *Base) BeforeCreate(tx *gorm.DB) error {
	if b.ID == uuid.Nil {
		b.ID = uuid.New()
	}
	return nil
}

// InventoryRecord represents stock for a SKU in a specific warehouse
type InventoryRecord struct {
	Base
	SKU         string     `gorm:"not null;index:idx_inventory_sku" json:"sku"`
	VariantID   uuid.UUID  `gorm:"type:uuid;not null" json:"variant_id"`
	WarehouseID uuid.UUID  `gorm:"type:uuid;not null;index:idx_inventory_warehouse" json:"warehouse_id"`
	LocationID  *uuid.UUID `gorm:"type:uuid" json:"location_id,omitempty"`

	// Quantities
	QuantityOnHand    int `gorm:"not null;default:0" json:"quantity_on_hand"`
	QuantityReserved  int `gorm:"not null;default:0" json:"quantity_reserved"`
	QuantityCommitted int `gorm:"not null;default:0" json:"quantity_committed"`
	QuantityInTransit int `gorm:"not null;default:0" json:"quantity_in_transit"`
	QuantityDamaged   int `gorm:"not null;default:0" json:"quantity_damaged"`
	QuantityAvailable int `gorm:"-" json:"quantity_available"` // Computed

	// Batch tracking
	BatchNumber     *string    `gorm:"index:idx_inventory_batch" json:"batch_number,omitempty"`
	SerialNumber    *string    `gorm:"uniqueIndex:idx_inventory_serial" json:"serial_number,omitempty"`
	ExpiryDate      *time.Time `json:"expiry_date,omitempty"`
	ManufactureDate *time.Time `json:"manufacture_date,omitempty"`

	// Costing
	CostPerUnit   float64 `gorm:"type:decimal(10,2);not null" json:"cost_per_unit"`
	CostingMethod string  `gorm:"not null;default:'FIFO'" json:"costing_method"` // FIFO, LIFO, AVERAGE

	// Timestamps
	LastCountedAt  *time.Time `json:"last_counted_at,omitempty"`
	LastReceivedAt *time.Time `json:"last_received_at,omitempty"`

	// Relations
	Warehouse *Warehouse         `gorm:"foreignKey:WarehouseID" json:"warehouse,omitempty"`
	Location  *WarehouseLocation `gorm:"foreignKey:LocationID" json:"location,omitempty"`
	Movements []StockMovement    `gorm:"foreignKey:InventoryRecordID" json:"movements,omitempty"`
}

// TableName specifies table name
func (InventoryRecord) TableName() string {
	return "inventory_records"
}

// AfterFind hook to calculate available quantity
func (i *InventoryRecord) AfterFind(tx *gorm.DB) error {
	i.QuantityAvailable = i.QuantityOnHand - i.QuantityReserved - i.QuantityCommitted - i.QuantityDamaged
	return nil
}

// Warehouse represents a physical warehouse location
type Warehouse struct {
	Base
	Code         string  `gorm:"uniqueIndex;not null" json:"code"` // e.g., "GH-ACC-01"
	Name         string  `gorm:"not null" json:"name"`
	Type         string  `gorm:"not null" json:"type"` // fulfillment, distribution, retail
	AddressLine1 string  `gorm:"not null" json:"address_line1"`
	AddressLine2 *string `json:"address_line2,omitempty"`
	City         string  `gorm:"not null" json:"city"`
	State        string  `gorm:"not null" json:"state"`
	PostalCode   string  `gorm:"not null" json:"postal_code"`
	Country      string  `gorm:"not null" json:"country"`
	Phone        string  `gorm:"not null" json:"phone"`
	Email        string  `gorm:"not null" json:"email"`
	IsActive     bool    `gorm:"not null;default:true" json:"is_active"`
	Priority     int     `gorm:"not null;default:1" json:"priority"`

	// Relations
	Zones     []WarehouseZone   `gorm:"foreignKey:WarehouseID" json:"zones,omitempty"`
	Inventory []InventoryRecord `gorm:"foreignKey:WarehouseID" json:"inventory,omitempty"`
}

// TableName specifies table name
func (Warehouse) TableName() string {
	return "warehouses"
}

// WarehouseZone represents a zone within a warehouse
type WarehouseZone struct {
	Base
	WarehouseID uuid.UUID `gorm:"type:uuid;not null;index" json:"warehouse_id"`
	Code        string    `gorm:"not null" json:"code"` // e.g., "A", "RECEIVING"
	Name        string    `gorm:"not null" json:"name"`
	Type        string    `gorm:"not null" json:"type"` // storage, receiving, packing, shipping

	// Relations
	Warehouse *Warehouse          `gorm:"foreignKey:WarehouseID" json:"warehouse,omitempty"`
	Locations []WarehouseLocation `gorm:"foreignKey:ZoneID" json:"locations,omitempty"`
}

// TableName specifies table name
func (WarehouseZone) TableName() string {
	return "warehouse_zones"
}

// WarehouseLocation represents a specific location within a warehouse
type WarehouseLocation struct {
	Base
	ZoneID      uuid.UUID `gorm:"type:uuid;not null;index" json:"zone_id"`
	WarehouseID uuid.UUID `gorm:"type:uuid;not null;index" json:"warehouse_id"`
	Code        string    `gorm:"not null" json:"code"` // e.g., "A-01-03-02"
	Aisle       *string   `json:"aisle,omitempty"`
	Rack        *string   `json:"rack,omitempty"`
	Bin         *string   `json:"bin,omitempty"`
	Barcode     *string   `gorm:"index" json:"barcode,omitempty"`
	Capacity    *int      `json:"capacity,omitempty"`
	IsActive    bool      `gorm:"not null;default:true" json:"is_active"`

	// Relations
	Zone      *WarehouseZone `gorm:"foreignKey:ZoneID" json:"zone,omitempty"`
	Warehouse *Warehouse     `gorm:"foreignKey:WarehouseID" json:"warehouse,omitempty"`
}

// TableName specifies table name
func (WarehouseLocation) TableName() string {
	return "warehouse_locations"
}

// StockMovement tracks all inventory movements
type StockMovement struct {
	Base
	InventoryRecordID uuid.UUID  `gorm:"type:uuid;not null;index" json:"inventory_record_id"`
	Type              string     `gorm:"not null" json:"type"`     // receive, pick, pack, ship, adjust, transfer, return, damage
	Quantity          int        `gorm:"not null" json:"quantity"` // Positive or negative
	FromLocationID    *uuid.UUID `gorm:"type:uuid" json:"from_location_id,omitempty"`
	ToLocationID      *uuid.UUID `gorm:"type:uuid" json:"to_location_id,omitempty"`
	ReferenceType     string     `json:"reference_type,omitempty"` // purchase_order, sales_order, transfer, adjustment
	ReferenceID       *uuid.UUID `gorm:"type:uuid" json:"reference_id,omitempty"`
	Reason            *string    `json:"reason,omitempty"`
	PerformedBy       uuid.UUID  `gorm:"type:uuid;not null" json:"performed_by"`

	// Relations
	InventoryRecord *InventoryRecord   `gorm:"foreignKey:InventoryRecordID" json:"inventory_record,omitempty"`
	FromLocation    *WarehouseLocation `gorm:"foreignKey:FromLocationID" json:"from_location,omitempty"`
	ToLocation      *WarehouseLocation `gorm:"foreignKey:ToLocationID" json:"to_location,omitempty"`
}

// TableName specifies table name
func (StockMovement) TableName() string {
	return "stock_movements"
}
