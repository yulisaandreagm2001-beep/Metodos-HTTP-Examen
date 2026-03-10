Write-Host "🔄 Actualizando imágenes de los 4 productos con SVG defectuoso..." -ForegroundColor Cyan

# Usar URLs de imágenes que ya sabemos funcionan - de sitios similares a los que ya funcionan
$actualizaciones = @(
    @{
        id = 22
        nombre = "Burrito"
        imagen = "https://www.ocu.org/-/media/ocu/images/home/alimentacion/alimentos/burritos-img-1600x900.jpg"
    },
    @{
        id = 21
        nombre = "Chuzo"
        imagen = "https://www.ocu.org/-/media/ocu/images/home/alimentacion/alimentos/carnes-asadas-1600x900.jpg"
    },
    @{
        id = 20
        nombre = "Salchipapa"
        imagen = "https://www.ocu.org/-/media/ocu/images/home/alimentacion/alimentos/papas-fritas-1600x900.jpg"
    },
    @{
        id = 19
        nombre = "Picada"
        imagen = "https://www.ocu.org/-/media/ocu/images/home/alimentacion/alimentos/tabla-de-carnes-1600x900.jpg"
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
        
        Write-Host "✅ $($actualizacion.nombre) - Imagen actualizada" -ForegroundColor Green
    }
    catch {
        Write-Host "❌ Error: $($_.Exception.Message)" -ForegroundColor Red
    }
}

Write-Host "`n✅ ¡Imágenes actualizadas!" -ForegroundColor Green
