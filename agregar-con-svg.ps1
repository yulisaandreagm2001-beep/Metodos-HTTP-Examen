Write-Host "🗑️  Eliminando productos con problemas de imágenes..." -ForegroundColor Red

$idsEliminar = @(15, 16, 17, 18)

foreach ($id in $idsEliminar) {
    try {
        $response = Invoke-WebRequest -Uri "http://localhost:3000/api/productos/$id" `
            -Method Delete `
            -UseBasicParsing
        
        Write-Host "✅ Producto $id eliminado" -ForegroundColor Green
    }
    catch {
        Write-Host "❌ Error al eliminar $id" -ForegroundColor Red
    }
}

Write-Host "`n🚀 Agregando productos con imágenes de placeholder inline..." -ForegroundColor Cyan

# Usando imágenes placeholder que siempre funcionan
$productos = @(
    @{
        nombre = "Picada"
        descripcion = "Tabla de carnes mixtas"
        precio = 35000
        stock = 15
        imagen = "data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22400%22 height=%22400%22%3E%3Crect fill=%22%23D2691E%22 width=%22400%22 height=%22400%22/%3E%3Ctext x=%2250%25%22 y=%2250%25%22 font-size=%2248%22 fill=%22white%22 text-anchor=%22middle%22 dominant-baseline=%22middle%22%3EPicada%3C/text%3E%3C/svg%3E"
    },
    @{
        nombre = "Salchipapa"
        descripcion = "Papas fritas con salchichas"
        precio = 18000
        stock = 20
        imagen = "data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22400%22 height=%22400%22%3E%3Crect fill=%22%23FF6B35%22 width=%22400%22 height=%22400%22/%3E%3Ctext x=%2250%25%22 y=%2250%25%22 font-size=%2236%22 fill=%22white%22 text-anchor=%22middle%22 dominant-baseline=%22middle%22%3ESalchipapa%3C/text%3E%3C/svg%3E"
    },
    @{
        nombre = "Chuzo"
        descripcion = "Carne a la parrilla en puntas"
        precio = 32000
        stock = 18
        imagen = "data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22400%22 height=%22400%22%3E%3Crect fill=%22%238B4513%22 width=%22400%22 height=%22400%22/%3E%3Ctext x=%2250%25%22 y=%2250%25%22 font-size=%2248%22 fill=%22white%22 text-anchor=%22middle%22 dominant-baseline=%22middle%22%3EChuzo%3C/text%3E%3C/svg%3E"
    },
    @{
        nombre = "Burrito"
        descripcion = "Burrito relleno de carne"
        precio = 27000
        stock = 14
        imagen = "data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22400%22 height=%22400%22%3E%3Crect fill=%22%23DAA520%22 width=%22400%22 height=%22400%22/%3E%3Ctext x=%2250%25%22 y=%2250%25%22 font-size=%2240%22 fill=%22white%22 text-anchor=%22middle%22 dominant-baseline=%22middle%22%3EBurrito%3C/text%3E%3C/svg%3E"
    }
)

foreach ($producto in $productos) {
    try {
        $json = $producto | ConvertTo-Json
        
        $response = Invoke-WebRequest -Uri "http://localhost:3000/api/productos" `
            -Method Post `
            -Headers @{"Content-Type"="application/json"} `
            -Body $json `
            -UseBasicParsing
        
        $data = $response.Content | ConvertFrom-Json
        Write-Host "✅ $($producto.nombre) agregado (ID: $($data.id))" -ForegroundColor Green
    }
    catch {
        Write-Host "❌ Error: $($_.Exception.Message)" -ForegroundColor Red
    }
}

Write-Host "`n✅ ¡Productos agregados con imágenes integradas!" -ForegroundColor Green
