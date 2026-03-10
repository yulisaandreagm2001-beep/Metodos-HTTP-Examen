const mysql = require('mysql2/promise');

const testCreateProduct = async () => {
  let connection;
  try {
    console.log("🔗 Conectando a la BD...");
    connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      database: 'tienda_db',
    });

    console.log("✅ Conectado\n");

    // Crear un producto de prueba con imagen
    const producto = {
      nombre: "Test Producto",
      descripcion: "Este es un producto de prueba",
      precio: 15000,
      stock: 10,
      imagen: "https://th.bing.com/th/id/OIP.K8nVNGLxT9T0t6wX-zPCKgHaFj?rs=1&pid=ImgDetMain"
    };

    console.log("📝 Creando producto:", producto);

    const [result] = await connection.query(
      "INSERT INTO productos (nombre, descripcion, precio, stock, imagen) VALUES (?, ?, ?, ?, ?)",
      [producto.nombre, producto.descripcion, producto.precio, producto.stock, producto.imagen]
    );

    console.log("✅ Producto creado con ID:", result.insertId);

    // Verificar que se guardó
    const [rows] = await connection.query(
      "SELECT id, id AS id_producto, nombre, precio, imagen FROM productos WHERE id = ?",
      [result.insertId]
    );

    console.log("\n📦 Producto guardado en BD:");
    console.log(JSON.stringify(rows[0], null, 2));

    // Listar últimos 3 productos
    const [allProducts] = await connection.query(
      "SELECT id AS id_producto, nombre, precio, imagen FROM productos ORDER BY id DESC LIMIT 3"
    );

    console.log("\n📋 Últimos 3 productos:");
    allProducts.forEach(p => {
      console.log(`  ${p.id_producto}. ${p.nombre} - $${p.precio}`);
      console.log(`     Imagen: ${p.imagen ? p.imagen.substring(0, 60) + '...' : '(vacía)'}`);
    });

    await connection.end();
    process.exit(0);
  } catch (error) {
    console.error("❌ Error:", error.message);
    if (connection) await connection.end();
    process.exit(1);
  }
};

testCreateProduct();
