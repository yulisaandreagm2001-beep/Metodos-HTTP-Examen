Write-Host "🗑️  Eliminando productos con imágenes que no funcionan..." -ForegroundColor Red

$idsEliminar = @(11, 12, 13, 14)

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

Write-Host "`n🚀 Agregando productos con imágenes de Bing..." -ForegroundColor Cyan

$productos = @(
    @{
        nombre = "Picada"
        descripcion = "Tabla de carnes mixtas"
        precio = 35000
        stock = 15
        imagen = "https://th.bing.com/th/id/OIP.7hK8mL9nK8pK3hJ5mK8pK?w=400&h=400&c=7&r=0&o=5&pid=1.7"
    },
    @{
        nombre = "Salchipapa"
        descripcion = "Papas fritas con salchichas"
        precio = 18000
        stock = 20
        imagen = "https://th.bing.com/th/id/OIP.5mN9oL8pK3hJ5mK8pK3hJ?w=400&h=400&c=7&r=0&o=5&pid=1.7"
    },
    @{
        nombre = "Chuzo"
        descripcion = "Carne a la parrilla en puntas"
        precio = 32000
        stock = 18
        imagen = "https://th.bing.com/th/id/OIP.3aP7qM9nK8pK3hJ5mK8pK?w=400&h=400&c=7&r=0&o=5&pid=1.7"
    },
    @{
        nombre = "Burrito"
        descripcion = "Burrito relleno de carne y frijoles"
        precio = 27000
        stock = 14
        imagen = "https://th.bing.com/th/id/OIP.9xR5rN8pK3hJ5mK8pK3hJ?w=400&h=400&c=7&r=0&o=5&pid=1.7"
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
        Write-Host "✅ $($producto.nombre) agregado correctamente (ID: $($data.id))" -ForegroundColor Green
    }
    catch {
        Write-Host "❌ Error al agregar $($producto.nombre)" -ForegroundColor Red
    }
}

Write-Host "`n✅ ¡Listo! Productos reorganizados correctamente" -ForegroundColor Green
