$actualizaciones = @(
    @{
        id = 4
        nombre = "Picada"
        imagen = "https://images.pexels.com/photos/2097090/pexels-photo-2097090.jpeg"
    },
    @{
        id = 6
        nombre = "Salchipapa"
        imagen = "https://images.pexels.com/photos/1624487/pexels-photo-1624487.jpeg"
    },
    @{
        id = 7
        nombre = "Chuzo"
        imagen = "https://images.pexels.com/photos/1092730/pexels-photo-1092730.jpeg"
    },
    @{
        id = 10
        nombre = "Burrito"
        imagen = "https://images.pexels.com/photos/1092735/pexels-photo-1092735.jpeg"
    }
)

Write-Host "🔄 Actualizando imágenes de productos..." -ForegroundColor Cyan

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
        Write-Host "❌ Error actualizando $($actualizacion.nombre): $($_.Exception.Message)" -ForegroundColor Red
    }
}

Write-Host "`n✅ ¡Imágenes actualizadas!" -ForegroundColor Green
