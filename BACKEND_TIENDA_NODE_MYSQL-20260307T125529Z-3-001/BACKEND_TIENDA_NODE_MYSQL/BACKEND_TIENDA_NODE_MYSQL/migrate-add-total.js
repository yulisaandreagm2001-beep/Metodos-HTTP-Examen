const mysql = require('mysql2/promise');

const addTotalField = async () => {
  let connection;
  try {
    console.log("Conectando a la base de datos...");
    connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      database: 'tienda_db',
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      enableKeepAlive: true,
      keepAliveInitialDelayMs: 0,
    });

    console.log("✅ Conectado a la base de datos");
    console.log("Agregando/Verificando campo 'total' en la tabla pedido...");
    
    await connection.query(`ALTER TABLE pedido ADD COLUMN IF NOT EXISTS total DECIMAL(10, 2) DEFAULT 0 AFTER aumento`);
    
    console.log("✅ Campo 'total' agregado/verificado exitosamente");
    
    // Mostrar estructura de la tabla
    const [columns] = await connection.query("DESC pedido");
    console.log("\n📋 Estructura de la tabla pedido:");
    columns.forEach(col => {
      console.log(`   - ${col.Field}: ${col.Type} ${col.Null === 'NO' ? 'NOT NULL' : 'NULLABLE'}`);
    });
    
    await connection.end();
    process.exit(0);
  } catch (error) {
    console.error("❌ Error:", error.message);
    if (connection) await connection.end();
    process.exit(1);
  }
};

addTotalField();

