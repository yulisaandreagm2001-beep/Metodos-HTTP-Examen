// =====================================================
// CARRITO DE COMPRAS - SISTEMA COMPLETO
// =====================================================

const API_URL = 'http://localhost:3000/api';
const STORAGE_KEY = 'carrito';
const DELIVERY_COST = 5.00;
const TAX_PERCENTAGE = 0.08;

// =====================================================
// 1. FUNCIONES DE ALMACENAMIENTO (localStorage)
// =====================================================

/**
 * Obtiene el carrito del localStorage
 * @returns {Array} Array de productos en el carrito
 */
function obtenerCarrito() {
  const carrito = localStorage.getItem(STORAGE_KEY);
  return carrito ? JSON.parse(carrito) : [];
}

/**
 * Guarda el carrito en localStorage
 * @param {Array} carrito - Array de productos a guardar
 */
function guardarCarrito(carrito) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(carrito));
}

/**
 * Limpia el carrito completamente
 */
function limpiarCarrito() {
  localStorage.removeItem(STORAGE_KEY);
}

// =====================================================
// 2. FUNCIONES DE GESTIÓN DEL CARRITO
// =====================================================

/**
 * Agrega un producto al carrito
 * @param {Object} producto - Producto a agregar {id, nombre, precio, cantidad, imagen}
 */
function agregarAlCarrito(producto) {
  let carrito = obtenerCarrito();
  
  // Buscar si el producto ya existe en el carrito
  const productoExistente = carrito.find(item => item.id === producto.id);
  
  if (productoExistente) {
    // Si existe, aumentar la cantidad
    productoExistente.cantidad += producto.cantidad || 1;
  } else {
    // Si no existe, agregarlo
    carrito.push({
      id: producto.id,
      nombre: producto.nombre,
      precio: parseFloat(producto.precio),
      cantidad: producto.cantidad || 1,
      imagen: producto.imagen
    });
  }
  
  guardarCarrito(carrito);
  mostrarNotificacion(`✓ ${producto.nombre} agregado al carrito`);
  actualizarContadorCarrito();
}

/**
 * Elimina un producto del carrito
 * @param {Number} id - ID del producto a eliminar
 */
function eliminarDelCarrito(id) {
  let carrito = obtenerCarrito();
  carrito = carrito.filter(item => item.id !== id);
  guardarCarrito(carrito);
  actualizarContadorCarrito();
  
  // Recargar la tabla si estamos en cart.html
  if (document.getElementById('carrito-items')) {
    cargarCarritoEnTabla();
    actualizarTotales();
  }
}

/**
 * Actualiza la cantidad de un producto en el carrito
 * @param {Number} id - ID del producto
 * @param {Number} cantidad - Nueva cantidad
 */
function actualizarCantidad(id, cantidad) {
  let carrito = obtenerCarrito();
  const producto = carrito.find(item => item.id === id);
  
  if (producto) {
    cantidad = parseInt(cantidad);
    if (cantidad > 0) {
      producto.cantidad = cantidad;
    } else {
      eliminarDelCarrito(id);
      return;
    }
    guardarCarrito(carrito);
    
    // Recargar tabla si estamos en cart.html
    if (document.getElementById('carrito-items')) {
      cargarCarritoEnTabla();
      actualizarTotales();
    }
  }
}

// =====================================================
// 5. INDEX.HTML - AGREGAR AL CARRITO
// =====================================================

/**
 * Actualiza el contador de productos en el navbar
 */
function actualizarContadorCarrito() {
  const carrito = obtenerCarrito();
  const contador = carrito.reduce((sum, item) => sum + item.cantidad, 0);
  
  const spanContador = document.querySelector('.contar-pro');
  if (spanContador) {
    spanContador.textContent = contador;
  }
}

/**
 * Muestra una notificación temporal al usuario
 * @param {String} mensaje - Mensaje a mostrar
 */
function mostrarNotificacion(mensaje) {
  // Crear elemento de notificación
  const notificacion = document.createElement('div');
  notificacion.style.cssText = `
    position: fixed;
    top: 80px;
    right: 20px;
    background-color: #4CAF50;
    color: white;
    padding: 15px 20px;
    border-radius: 4px;
    box-shadow: 0 2px 5px rgba(0,0,0,0.2);
    z-index: 9999;
    animation: slideIn 0.3s ease-in;
  `;
  notificacion.textContent = mensaje;
  document.body.appendChild(notificacion);
  
  // Remover después de 3 segundos
  setTimeout(() => {
    notificacion.style.animation = 'slideOut 0.3s ease-out';
    setTimeout(() => notificacion.remove(), 300);
  }, 3000);
}

/**
 * Muestra mensajes de error
 * @param {String} mensaje - Mensaje de error
 */
function mostrarError(mensaje) {
  const notificacion = document.createElement('div');
  notificacion.style.cssText = `
    position: fixed;
    top: 80px;
    right: 20px;
    background-color: #f44336;
    color: white;
    padding: 15px 20px;
    border-radius: 4px;
    box-shadow: 0 2px 5px rgba(0,0,0,0.2);
    z-index: 9999;
  `;
  notificacion.textContent = mensaje;
  document.body.appendChild(notificacion);
  
  setTimeout(() => notificacion.remove(), 5000);
}

/**
 * Calcula el total del carrito
 * @returns {Object} {subtotal, tax, delivery, total}
 */
function calcularTotales() {
  const carrito = obtenerCarrito();
  const subtotal = carrito.reduce((sum, item) => sum + (item.precio * item.cantidad), 0);
  const tax = subtotal * TAX_PERCENTAGE;
  const delivery = DELIVERY_COST;
  const total = subtotal + tax + delivery;
  
  return {
    subtotal: parseFloat(subtotal.toFixed(2)),
    tax: parseFloat(tax.toFixed(2)),
    delivery: delivery,
    total: parseFloat(total.toFixed(2))
  };
}

// =====================================================
// 4. CARGAR PRODUCTOS DESDE API
// =====================================================

/**
 * Carga los productos desde la base de datos y los renderiza en la página
 */
async function cargarProductosDelAPI() {
  try {
    const respuesta = await fetch(`${API_URL}/productos`);
    if (!respuesta.ok) throw new Error('Error al cargar productos');
    
    const productos = await respuesta.json();
    renderizarProductosEnPagina(productos);
    
  } catch (error) {
    console.error('Error cargando productos:', error);
    mostrarError('Error al cargar los productos');
  }
}

/**
 * Renderiza los productos en la página dinámicamente
 * @param {Array} productos - Array de productos de la API
 */
function renderizarProductosEnPagina(productos) {
  const contenedor = document.getElementById('productos-dinamicos');
  
  if (!contenedor) return;
  
  contenedor.innerHTML = '';
  
  if (productos.length === 0) {
    contenedor.innerHTML = '<p class="text-center m-5">No hay productos disponibles</p>';
    return;
  }
  
  // Crear las filas de productos (máximo 4 por fila)
  let filaHTML = '<div class="row" style="margin-top: 30px;">';
  
  productos.forEach((producto, index) => {
    const imagenURL = producto.imagen || './images/default.png';
    
    filaHTML += `
      <div class="col-md-3 py-3 py-md-0">
        <div class="card producto" data-id="${producto.id}" data-price="${parseFloat(producto.precio).toFixed(2)}" 
             data-name="${producto.nombre}" data-image="${imagenURL}">
          <img src="${imagenURL}" alt="${producto.nombre}" style="height: 250px; object-fit: cover;">
          <div class="card-body">
            <h3>${producto.nombre}</h3>
            <p>${producto.descripcion || 'Producto de calidad'}</p>
            <h5>$${parseFloat(producto.precio).toFixed(2)} <span class="btn-product"><i class="fa-solid fa-basket-shopping"></i></span></h5>
          </div>
        </div>
      </div>
    `;
    
    // Cerrar fila cada 4 productos
    if ((index + 1) % 4 === 0 && index !== productos.length - 1) {
      filaHTML += '</div><div class="row" style="margin-top: 30px;">';
    }
  });
  
  filaHTML += '</div>';
  contenedor.innerHTML = filaHTML;
  
  // Agregar event listeners a los nuevos botones
  inicializarProductos();
}

// =====================================================
// 4. FUNCIONES DE INTERFAZ
// =====================================================

function inicializarProductos() {
  // Agregar event listeners a todos los botones "Agregar al carrito"
  const botonesAgregar = document.querySelectorAll('.btn-product');
  
  botonesAgregar.forEach(btn => {
    btn.addEventListener('click', function(e) {
      e.preventDefault();
      
      // Obtener información del producto desde el card
      const card = this.closest('.card.producto');
      if (!card) return;
      
      const producto = {
        id: parseInt(card.dataset.id),
        nombre: card.dataset.name,
        precio: parseFloat(card.dataset.price),
        imagen: card.dataset.image,
        cantidad: 1
      };
      
      agregarAlCarrito(producto);
    });
  });
  
  // Enlazar logo/home para volver a index
  const logoHome = document.getElementById('logo');
  if (logoHome) {
    logoHome.addEventListener('click', function(e) {
      e.preventDefault();
      window.location.href = 'index.html';
    });
  }
  
  // Enlazar carrito para ir a cart.html
  const carritoIcon = document.querySelector('.carrito');
  if (carritoIcon) {
    carritoIcon.addEventListener('click', function() {
      window.location.href = 'cart.html';
    });
  }
  
  // Actualizar contador al cargar la página
  actualizarContadorCarrito();
}

// =====================================================
// 6. CART.HTML - MOSTRAR CARRITO Y EDITAR
// =====================================================

function cargarCarritoEnTabla() {
  const carrito = obtenerCarrito();
  const tbody = document.getElementById('carrito-items');
  
  if (!tbody) return;
  
  tbody.innerHTML = ''; // Limpiar tabla
  
  if (carrito.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="4" class="text-center py-4">
          <p class="lead">Tu carrito está vacío</p>
          <a href="index.html" class="btn btn-warning mt-2">Continuar comprando</a>
        </td>
      </tr>
    `;
    return;
  }
  
  carrito.forEach(producto => {
    const subtotal = (producto.precio * producto.cantidad).toFixed(2);
    const fila = document.createElement('tr');
    fila.dataset.productoId = producto.id;
    fila.innerHTML = `
      <td class="product-block">
        <a href="#" class="remove-from-cart-btn" data-id="${producto.id}">
          <i class="fa-solid fa-x"></i>
        </a>
        <img src="${producto.imagen}" alt="${producto.nombre}">
        <a href="#" class="h6">${producto.nombre}</a>
      </td>
      <td>
        <p class="lead color-black">$${producto.precio.toFixed(2)}</p>
      </td>
      <td>
        <div class="quantity quantity-wrap">
          <div class="decrement" data-id="${producto.id}">
            <i class="fa-solid fa-minus"></i>
          </div>
          <input type="text" name="quantity" value="${producto.cantidad}" 
                 maxlength="2" size="1" class="number" data-id="${producto.id}">
          <div class="increment" data-id="${producto.id}">
            <i class="fa-solid fa-plus"></i>
          </div>
        </div>
      </td>
      <td>
        <h6>$${subtotal}</h6>
      </td>
    `;
    
    tbody.appendChild(fila);
  });
  
  // Agregar event listeners a los botones de cantidad
  document.querySelectorAll('.increment').forEach(btn => {
    btn.addEventListener('click', function() {
      const id = parseInt(this.dataset.id);
      const input = document.querySelector(`.number[data-id="${id}"]`);
      let cantidad = parseInt(input.value) + 1;
      actualizarCantidad(id, cantidad);
    });
  });
  
  document.querySelectorAll('.decrement').forEach(btn => {
    btn.addEventListener('click', function() {
      const id = parseInt(this.dataset.id);
      const input = document.querySelector(`.number[data-id="${id}"]`);
      let cantidad = parseInt(input.value) - 1;
      if (cantidad > 0) {
        actualizarCantidad(id, cantidad);
      }
    });
  });
  
  document.querySelectorAll('.number').forEach(input => {
    input.addEventListener('change', function() {
      const id = parseInt(this.dataset.id);
      let cantidad = parseInt(this.value) || 1;
      actualizarCantidad(id, cantidad);
    });
  });
  
  // Agregar event listeners a botones de eliminar
  document.querySelectorAll('.remove-from-cart-btn').forEach(btn => {
    btn.addEventListener('click', function(e) {
      e.preventDefault();
      const id = parseInt(this.dataset.id);
      if (confirm('¿Eliminar este producto?')) {
        eliminarDelCarrito(id);
      }
    });
  });
}

function actualizarTotales() {
  const totales = calcularTotales();
  
  // Actualizar elementos si existen
  const subtotalEl = document.getElementById('subtotal-resumen');
  const deliveryEl = document.getElementById('domicilio-resumen');
  const descuentoEl = document.getElementById('descuento-resumen');
  const totalEl = document.getElementById('total-resumen');
  
  if (subtotalEl) subtotalEl.textContent = `$${totales.subtotal.toFixed(2)}`;
  if (deliveryEl) deliveryEl.textContent = `$${totales.delivery.toFixed(2)}`;
  if (descuentoEl) descuentoEl.textContent = `$${totales.tax.toFixed(2)}`; // Tax/impuesto
  if (totalEl) totalEl.textContent = `$${totales.total.toFixed(2)}`;
}

function inicializarCarrito() {
  cargarCarritoEnTabla();
  actualizarTotales();
  actualizarContadorCarrito();
  
  // Botón "Continuar comprando"
  const btnContinuar = document.querySelector('a[href="index.html"]');
  if (btnContinuar) {
    btnContinuar.addEventListener('click', function(e) {
      e.preventDefault();
      window.location.href = 'index.html';
    });
  }
  
  // Botón "Ir a pagar"
  const btnPagar = document.querySelector('a[href="checkout.html"]');
  if (btnPagar) {
    btnPagar.addEventListener('click', function(e) {
      e.preventDefault();
      const carrito = obtenerCarrito();
      if (carrito.length === 0) {
        mostrarError('Tu carrito está vacío');
        return;
      }
      window.location.href = 'checkout.html';
    });
  }
}

// =====================================================
// 7. CHECKOUT.HTML - PROCESAR PEDIDO
// =====================================================

function cargarProductosEnCheckout() {
  const carrito = obtenerCarrito();
  const detalleEl = document.getElementById('detalle-productos-checkout');
  
  if (!detalleEl) return;
  
  detalleEl.innerHTML = '';
  
  carrito.forEach(producto => {
    const subtotal = (producto.precio * producto.cantidad).toFixed(2);
    const item = document.createElement('div');
    item.className = 'cart-summary-item mb-12 d-flex justify-content-between';
    item.innerHTML = `
      <p>${producto.nombre} x${producto.cantidad}</p>
      <p>$${subtotal}</p>
    `;
    detalleEl.appendChild(item);
  });
  
  actualizarTotalesCheckout();
}

function actualizarTotalesCheckout() {
  const totales = calcularTotales();
  const totalEl = document.getElementById('total-checkout');
  
  if (totalEl) {
    totalEl.textContent = `$${totales.total.toFixed(2)}`;
  }
}

async function enviarPedido(e) {
  e.preventDefault();
  
  // Validar que el carrito no esté vacío
  const carrito = obtenerCarrito();
  if (carrito.length === 0) {
    mostrarError('El carrito está vacío');
    return;
  }
  
  // Obtener datos del formulario
  const nombres = document.getElementById('nombres-checkout').value.trim();
  const apellidos = document.getElementById('apellidos-checkout').value.trim();
  const email = document.getElementById('email-checkout').value.trim();
  const celular = document.getElementById('celular-checkout').value.trim();
  const direccion = document.getElementById('direccion-checkout').value.trim();
  const metodo_pago = document.querySelector('input[name="metodo-pago"]:checked').value;
  const notas = document.getElementById('notas-checkout').value.trim();
  
  // Validar campos
  if (!nombres || !apellidos || !email || !celular || !direccion) {
    mostrarError('Por favor completa todos los campos requeridos');
    return;
  }
  
  // Validar email
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    mostrarError('Por favor ingresa un email válido');
    return;
  }
  
  // Crear objeto de cliente y pedido
  const cliente = {
    nombre: nombres,
    apellido: apellidos,
    email: email,
    celular: celular,
    direccion: direccion,
    descripcion: notas
  };
  
  try {
    // Primer paso: Crear o buscar cliente
    let id_cliente = null;
    
    // Buscar cliente por email
    const resClienteBusqueda = await fetch(`${API_URL}/clientes`);
    if (resClienteBusqueda.ok) {
      const clientes = await resClienteBusqueda.json();
      const clienteExistente = clientes.find(c => c.email === email);
      
      if (clienteExistente) {
        id_cliente = clienteExistente.id_cliente;
      } else {
        // Crear nuevo cliente
        const resCliente = await fetch(`${API_URL}/clientes`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(cliente)
        });
        
        if (!resCliente.ok) {
          throw new Error('No se pudo crear el cliente');
        }
        
        const dataCliente = await resCliente.json();
        id_cliente = dataCliente.insertId || dataCliente.id_cliente;
      }
    }
    
    // Segundo paso: Crear el pedido
    const totales = calcularTotales();
    const productos_array = carrito.map(p => ({
      id_producto: p.id,
      precio: p.precio,
      cantidad: p.cantidad
    }));
    
    const pedido = {
      id_cliente: id_cliente,
      metodo_pago: metodo_pago,
      estado: 'pendiente',
      total: totales.total,
      descuento: 0,
      aumento: 0,
      notas: notas,
      productos: productos_array
    };
    
    const resPedido = await fetch(`${API_URL}/pedidos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(pedido)
    });
    
    if (!resPedido.ok) {
      const errorData = await resPedido.json();
      throw new Error(errorData.error || 'Error al procesar el pedido');
    }
    
    const dataPedido = await resPedido.json();
    const id_pedido = dataPedido.id_pedido || dataPedido.insertId;
    const numero_pedido = dataPedido.numero_pedido || `PED-${String(id_pedido).padStart(6, '0')}`;
    
    // Guardar ID del pedido en sessionStorage para mostrar en thankyou
    sessionStorage.setItem('ultimo_pedido_id', id_pedido);
    sessionStorage.setItem('numero_pedido', numero_pedido);
    sessionStorage.setItem('ultimo_pedido_total', totales.total);
    
    // Limpiar carrito
    limpiarCarrito();
    
    // Redirigir a página de confirmación
    mostrarNotificacion('✓ Pedido creado exitosamente');
    setTimeout(() => {
      window.location.href = 'thankyou.html';
    }, 2000);
    
  } catch (error) {
    console.error('Error:', error);
    mostrarError('Error al procesar el pedido: ' + error.message);
  }
}

function inicializarCheckout() {
  cargarProductosEnCheckout();
  actualizarContadorCarrito();
  
  const formCheckout = document.getElementById('form-checkout');
  if (formCheckout) {
    formCheckout.addEventListener('submit', enviarPedido);
  }
}

// =====================================================
// 8. THANKYOU.HTML - PÁGINA DE CONFIRMACIÓN
// =====================================================

function inicializarThankyou() {
  const numero_pedido = sessionStorage.getItem('numero_pedido') || sessionStorage.getItem('ultimo_pedido_id');
  const total = sessionStorage.getItem('ultimo_pedido_total') || '0.00';
  
  // Mostrar número de pedido
  const numeroPedidoEl = document.getElementById('numero-pedido-final');
  if (numeroPedidoEl) {
    numeroPedidoEl.textContent = numero_pedido || 'N/A';
  }
  
  // Tiempo estimado (30-45 min)
  const tiempoEstimado = Math.floor(Math.random() * 15) + 30; // 30-45 minutos
  const tiempoEl = document.getElementById('tiempo-entrega');
  if (tiempoEl) {
    tiempoEl.textContent = `${tiempoEstimado} minutos`;
  }
  
  // Botón para volver al inicio
  const btnHome = document.querySelector('a[href="index.html"]');
  if (btnHome) {
    btnHome.addEventListener('click', function(e) {
      e.preventDefault();
      // Limpiar sessionStorage
      sessionStorage.clear();
      window.location.href = 'index.html';
    });
  }
  
  actualizarContadorCarrito();
}

// =====================================================
// 9. INICIALIZACIÓN GLOBAL
// =====================================================

document.addEventListener('DOMContentLoaded', function() {
  // Definir página actual por URL
  const pathname = window.location.pathname;
  
  // Inicializar según la página
  if (pathname.includes('index.html') || pathname.endsWith('/')) {
    // Cargar productos dinámicamente desde la API
    cargarProductosDelAPI();
  } else if (pathname.includes('cart.html')) {
    inicializarCarrito();
  } else if (pathname.includes('checkout.html')) {
    inicializarCheckout();
  } else if (pathname.includes('thankyou.html')) {
    inicializarThankyou();
  }
  
  // Agregar estilos para animaciones
  const style = document.createElement('style');
  style.textContent = `
    @keyframes slideIn {
      from { transform: translateX(400px); opacity: 0; }
      to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOut {
      from { transform: translateX(0); opacity: 1; }
      to { transform: translateX(400px); opacity: 0; }
    }
  `;
  document.head.appendChild(style);
});
