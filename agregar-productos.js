const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));

const productos = [
  {
    nombre: "Picada",
    descripcion: "Tabla de carnes mixtas",
    precio: 35000,
    stock: 15,
    imagen: "https://th.bing.com/th/id/OIP.tZjJZ9mK8pK3hJ5mK8pK3hJ5mK8pK3hJ5mK8pK3hJ5mK8pK3hJ5mK8pK3hJ5mK8pK3hJ5mK8p?rs=1&pid=ImgDetMain"
  },
  {
    nombre: "Pasta",
    descripcion: "Pasta fresca al pesto",
    precio: 28000,
    stock: 12,
    imagen: "https://th.bing.com/th/id/OIP.7X9k1mK8pK3hJ5mK8pK3hJ5mK8pK3hJ5mK8pK3hJ5mK8pK3hJ5mK8pK3hJ5mK8pK3hJ5mK8p?rs=1&pid=ImgDetMain"
  },
  {
    nombre: "Salchipapa",
    descripcion: "Papas fritas con salchichas",
    precio: 18000,
    stock: 20,
    imagen: "https://th.bing.com/th/id/OIP.kL9m2nK8pK3hJ5mK8pK3hJ5mK8pK3hJ5mK8pK3hJ5mK8pK3hJ5mK8pK3hJ5mK8pK3hJ5mK8p?rs=1&pid=ImgDetMain"
  },
  {
    nombre: "Chuzo",
    descripcion: "Carne a la parrilla en puntas",
    precio: 32000,
    stock: 18,
    imagen: "https://th.bing.com/th/id/OIP.9Y0p3oK8pK3hJ5mK8pK3hJ5mK8pK3hJ5mK8pK3hJ5mK8pK3hJ5mK8pK3hJ5mK8pK3hJ5mK8p?rs=1&pid=ImgDetMain"
  },
  {
    nombre: "Pollo",
    descripcion: "Pollo a la parrilla",
    precio: 26000,
    stock: 25,
    imagen: "https://th.bing.com/th/id/OIP.5Z1q4pK8pK3hJ5mK8pK3hJ5mK8pK3hJ5mK8pK3hJ5mK8pK3hJ5mK8pK3hJ5mK8pK3hJ5mK8p?rs=1&pid=ImgDetMain"
  },
  {
    nombre: "Tacos",
    descripcion: "Tacos de carne molida y verduras",
    precio: 24000,
    stock: 16,
    imagen: "https://th.bing.com/th/id/OIP.3W2r5qK8pK3hJ5mK8pK3hJ5mK8pK3hJ5mK8pK3hJ5mK8pK3hJ5mK8pK3hJ5mK8pK3hJ5mK8p?rs=1&pid=ImgDetMain"
  },
  {
    nombre: "Burrito",
    descripcion: "Burrito relleno de carne y frijoles",
    precio: 27000,
    stock: 14,
    imagen: "https://th.bing.com/th/id/OIP.8V3s6rK8pK3hJ5mK8pK3hJ5mK8pK3hJ5mK8pK3hJ5mK8pK3hJ5mK8pK3hJ5mK8pK3hJ5mK8p?rs=1&pid=ImgDetMain"
  }
];

const agregarProductos = async () => {
  try {
    console.log("🚀 Iniciando inserción de productos...");
    
    for (const producto of productos) {
      try {
        const respuesta = await fetch('http://localhost:3000/api/productos', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(producto)
        });
        
        const datos = await respuesta.json();
        
        if (respuesta.ok) {
          console.log(`✅ ${producto.nombre} - Agregado con ID: ${datos.id}`);
        } else {
          console.error(`❌ ${producto.nombre} - Error: ${datos.message}`);
        }
      } catch (error) {
        console.error(`❌ Error al agregar ${producto.nombre}:`, error.message);
      }
    }
    
    console.log("\n✅ ¡Proceso completado!");
  } catch (error) {
    console.error('Error:', error);
  }
};

agregarProductos();
