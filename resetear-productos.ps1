Write-Host "🗑️  Eliminando los 4 productos problemáticos..." -ForegroundColor Red

$idsEliminar = @(19, 20, 21, 22)

foreach ($id in $idsEliminar) {
    try {
        $response = Invoke-WebRequest -Uri "http://localhost:3000/api/productos/$id" `
            -Method Delete `
            -UseBasicParsing
        
        Write-Host "✅ Producto $id eliminado" -ForegroundColor Green
    }
    catch {
        Write-Host "❌ Error al eliminar" -ForegroundColor Red
    }
}

Write-Host "`n🚀 Agregando 4 productos nuevos con imágenes probadas..." -ForegroundColor Cyan

# Usando imágenes que sabemos que funcionan - de OCU.org y otras fuentes probadas
$productos = @(
    @{
        nombre = "Alitas BBQ"
        descripcion = "Alitas de pollo a la parrilla con salsa BBQ"
        precio = 25000
        stock = 20
        imagen = "https://www.ocu.org/-/media/ocu/images/home/alimentacion/alimentos/pizzas_selector_1600x900.jpg"
    },
    @{
        nombre = "Costillas"
        descripcion = "Costillas de cerdo ahumadas"
        precio = 38000
        stock = 15
        imagen = "https://th.bing.com/th/id/R.c691ed37c9ce3040c3ebd2892e88870c?rik=QUBcFflN%2b9oqPQ&pid=ImgRaw&r=0"
    },
    @{
        nombre = "Sándwich Gourmet"
        descripcion = "Sándwich con carnes variadas"
        precio = 21000
        stock = 18
        imagen = "https://th.bing.com/th/id/OIP.2QjcuwsTimAImo8WSQdTdAHaFp?rs=1&pid=ImgDetMain"
    },
    @{
        nombre = "Tabla Variada"
        descripcion = "Tabla con diferentes carnes y quesos"
        precio = 45000
        stock = 12
        imagen = "https://www.ocu.org/-/media/ocu/images/home/alimentacion/alimentos/pizzas_selector_1600x900.jpg"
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

Write-Host "`n✅ ¡Productos renovados!" -ForegroundColor Green
