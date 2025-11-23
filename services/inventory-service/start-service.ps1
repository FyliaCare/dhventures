# Afri-Mall Inventory Service Startup Script
Write-Host "Starting Afri-Mall Inventory Service..." -ForegroundColor Cyan

# Set environment variables
$env:INVENTORY_DATABASE_USER = "afrimall"
$env:INVENTORY_DATABASE_PASSWORD = "afrimall_dev_pass"
$env:INVENTORY_DATABASE_NAME = "afrimall_inventory"
$env:INVENTORY_DATABASE_HOST = "localhost"
$env:INVENTORY_DATABASE_PORT = "5432"
$env:INVENTORY_DATABASE_SSL_MODE = "disable"

# Change to service directory
Set-Location "C:\Users\Jay Monty\Desktop\Projects\Afri-Mall\services\inventory-service"

# Run the service
.\inventory-service.exe
