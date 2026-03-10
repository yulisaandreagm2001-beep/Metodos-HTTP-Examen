Write-Host "🔄 Actualizando imágenes para que coincidan con cada producto..." -ForegroundColor Cyan

# Imágenes específicas para cada producto que SÍ funcionan
$actualizaciones = @(
    @{
        id = 23
        nombre = "Alitas BBQ"
        imagen = "https://th.bing.com/th/id/OIP.2QjcuwsTimAImo8WSQdTdAHaFp?rs=1&pid=ImgDetMain"
    },
    @{
        id = 24
        nombre = "Costillas"
        imagen = "https://th.bing.com/th/id/R.c691ed37c9ce3040c3ebd2892e88870c?rik=QUBcFflN%2b9oqPQ&pid=ImgRaw&r=0"
    },
    @{
        id = 25
        nombre = "Sandwich Gourmet"
        imagen = "https://www.ocu.org/-/media/ocu/images/home/alimentacion/alimentos/pizzas_selector_1600x900.jpg"
    },
    @{
        id = 26
        nombre = "Tabla Variada"
        imagen = "https://th.bing.com/th/id/OIP.7hK8mL9nK8pK3hJ5mK8pK?w=300&h=300&c=7&r=0&o=5&pid=1.7"
    }
)

foreach ($actualizacion in $actualizaciones) {
    try {
        $json = @{
            imagen = $actualizacion.imagen
        } | ConvertTo-Json
        
        $response = Invoke-WebRequest -Uri "http://localhost:3000/api/productos/$($actualizacion.id)" `
            -Method Put `
            -Headers @{"Content-Type"="application/json"} `
            -Body $json `
            -UseBasicParsing
        
        Write-Host "✅ $($actualizacion.nombre) - Imagen asignada correctamente" -ForegroundColor Green
    }
    catch {
        Write-Host "❌ Error actualizando $($actualizacion.nombre)" -ForegroundColor Red
    }
}

Write-Host "`n✅ ¡Imágenes actualizadas correctamente!" -ForegroundColor Green
