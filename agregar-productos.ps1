$productos = @(
    @{
        nombre = "Picada"
        descripcion = "Tabla de carnes mixtas"
        precio = 35000
        stock = 15
        imagen = "https://images.unsplash.com/photo-1555939594-58d7cb561431?w=400"
    },
    @{
        nombre = "Pasta"
        descripcion = "Pasta fresca al pesto"
        precio = 28000
        stock = 12
        imagen = "https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=400"
    },
    @{
        nombre = "Salchipapa"
        descripcion = "Papas fritas con salchichas"
        precio = 18000
        stock = 20
        imagen = "https://images.unsplash.com/photo-1599599810694-b5ac4dd19c95?w=400"
    },
    @{
        nombre = "Chuzo"
        descripcion = "Carne a la parrilla en puntas"
        precio = 32000
        stock = 18
        imagen = "https://images.unsplash.com/photo-1599599810694-b5ac4dd19c95?w=400"
    },
    @{
        nombre = "Pollo"
        descripcion = "Pollo a la parrilla"
        precio = 26000
        stock = 25
        imagen = "https://images.unsplash.com/photo-1598103442097-8b74394b95c6?w=400"
    },
    @{
        nombre = "Tacos"
        descripcion = "Tacos de carne molida y verduras"
        precio = 24000
        stock = 16
        imagen = "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=400"
    },
    @{
        nombre = "Burrito"
        descripcion = "Burrito relleno de carne y frijoles"
        precio = 27000
        stock = 14
        imagen = "https://images.unsplash.com/photo-1599599810694-b5ac4dd19c95?w=400"
    }
)

Write-Host "🚀 Iniciando inserción de productos..." -ForegroundColor Green

foreach ($producto in $productos) {
    try {
        $json = $producto | ConvertTo-Json
        
        $response = Invoke-WebRequest -Uri "http://localhost:3000/api/productos" `
            -Method Post `
            -Headers @{"Content-Type"="application/json"} `
            -Body $json `
            -UseBasicParsing
        
        $data = $response.Content | ConvertFrom-Json
        Write-Host "✅ $($producto.nombre) - Agregado correctamente" -ForegroundColor Green
    }
    catch {
        Write-Host "❌ Error al agregar $($producto.nombre): $($_.Exception.Message)" -ForegroundColor Red
    }
}

Write-Host "`n✅ ¡Proceso completado!" -ForegroundColor Green
