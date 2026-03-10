// =====================================================
// DASHBOARD - SISTEMA COMPLETO DE CRUD
// =====================================================

const API_URL = 'http://localhost:3000/api';

// =====================================================
// UTILIDADES GENERALES
// =====================================================

/**
 * Muestra una notificación al usuario
 * @param {String} mensaje - Mensaje a mostrar
 * @param {String} tipo - 'success', 'error', 'warning', 'info'
 */
function mostrarNotificacion(mensaje, tipo = 'success') {
  const notificacion = document.createElement('div');
  const colores = {
    success: '#4CAF50',
    error: '#f44336',
    warning: '#ff9800',
    info: '#2196F3'
  };
  
  notificacion.style.cssText = `
    position: fixed;
    top: 100px;
    right: 20px;
    background-color: ${colores[tipo] || colores.info};
    color: white;
    padding: 15px 20px;
    border-radius: 4px;
    box-shadow: 0 2px 5px rgba(0,0,0,0.2);
    z-index: 9999;
    max-width: 400px;
  `;
  notificacion.textContent = mensaje;
  document.body.appendChild(notificacion);
  
  setTimeout(() => notificacion.remove(), 4000);
}

/**
 * Realiza una petición fetch con manejo de errores
 * @param {String} url - URL del endpoint
 * @param {Object} opciones - Opciones de fetch (method, body, etc)
 * @returns {Promise} Respuesta JSON
 */
async function hacerPeticion(url, opciones = {}) {
  try {
    const respuesta = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...opciones.headers
      },
      ...opciones
    });
    
    if (!respuesta.ok) {
      const error = await respuesta.json();
      throw new Error(error.error || `Error: ${respuesta.status}`);
    }
    
    return await respuesta.json();
  } catch (error) {
    console.error('Error en petición:', error);
    mostrarNotificacion(error.message, 'error');
    throw error;
  }
}

/**
 * Limpia todos los inputs de un formulario
 * @param {HTMLElement} formulario - El formulario a limpiar
 */
function limpiarFormulario(formulario) {
  if (formulario) {
    formulario.reset();
    formulario.querySelectorAll('input, textarea, select').forEach(campo => {
      campo.value = '';
      campo.classList.remove('is-invalid');
    });
  }
}

/**
 * Valida un email
 * @param {String} email - Email a validar
 * @returns {Boolean} true si es válido
 */
function validarEmail(email) {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
}

// =====================================================
// MÓDULO: PRODUCTOS
// =====================================================

/**
 * Carga la lista de productos desde la API
 */
async function cargarProductos() {
  try {
    const productos = await hacerPeticion(`${API_URL}/productos`);
    mostrarProductosEnTabla(productos);
  } catch (error) {
    console.error('Error cargando productos:', error);
  }
}

/**
 * Muestra los productos en la tabla
 * @param {Array} productos - Array de productos
 */
function mostrarProductosEnTabla(productos) {
  const tablaProductos = document.querySelector('.table tbody');
  
  if (!tablaProductos) return;
  
  tablaProductos.innerHTML = '';
  
  if (productos.length === 0) {
    tablaProductos.innerHTML = '<tr><td colspan="5" class="text-center">No hay productos</td></tr>';
    return;
  }
  
  productos.forEach(producto => {
    const fila = document.createElement('tr');
    const id = producto.id_producto || producto.id;
    fila.innerHTML = `
      <td>${id}</td>
      <td>${producto.nombre}</td>
      <td>$${parseFloat(producto.precio).toFixed(2)}</td>
      <td>${producto.descripcion || '-'}</td>
      <td>
        <button class="btn btn-sm btn-warning btn-editar-pro" data-id="${id}">
          <i class="fas fa-edit"></i> Editar
        </button>
        <button class="btn btn-sm btn-danger btn-eliminar-pro" data-id="${id}">
          <i class="fas fa-trash"></i> Eliminar
        </button>
      </td>
    `;
    tablaProductos.appendChild(fila);
  });
  
  // Agregar event listeners a botones
  document.querySelectorAll('.btn-editar-pro').forEach(btn => {
    btn.addEventListener('click', function() {
      editarProducto(this.dataset.id);
    });
  });
  
  document.querySelectorAll('.btn-eliminar-pro').forEach(btn => {
    btn.addEventListener('click', function() {
      eliminarProducto(this.dataset.id);
    });
  });
}

/**
 * Crea un nuevo producto
 */
async function crearProducto(e) {
  e.preventDefault();
  
  try {
    const nombre = document.getElementById('nombre-pro')?.value.trim() || '';
    const precio = document.getElementById('precio-pro')?.value || '';
    const stock = document.getElementById('stock-pro')?.value || '';
    const imagenUrl = document.getElementById('imagen-url-pro')?.value.trim() || '';
    const descripcion = document.getElementById('descripcion-pro')?.value.trim() || '';
    
    if (!nombre || !precio || !stock || !imagenUrl) {
      mostrarNotificacion('Por favor completa todos los campos requeridos (Nombre, Precio, Stock e Imagen)', 'warning');
      return;
    }

    // Validar que sea una URL válida
    try {
      new URL(imagenUrl);
    } catch {
      mostrarNotificacion('Por favor ingresa una URL de imagen válida', 'warning');
      return;
    }
    
    const producto = {
      nombre: nombre,
      precio: parseFloat(precio),
      stock: parseInt(stock),
      descripcion: descripcion,
      imagen: imagenUrl
    };
    
    const respuesta = await hacerPeticion(`${API_URL}/productos`, {
      method: 'POST',
      body: JSON.stringify(producto)
    });
    
    mostrarNotificacion('✓ Producto creado exitosamente', 'success');
    document.getElementById('form-crear-producto').reset();
    document.getElementById('imagen-pro').src = 'https://m.media-amazon.com/images/I/61XV8PihCwL._SY250_.jpg';
    
    setTimeout(() => {
      window.location.href = 'listado-pro.html';
    }, 1500);
    
  } catch (error) {
    console.error('Error:', error);
    mostrarNotificacion('Error al crear el producto: ' + error.message, 'error');
  }
}

/**
 * Edita un producto
 * @param {Number} id - ID del producto
 */
async function editarProducto(id) {
  try {
    const producto = await hacerPeticion(`${API_URL}/productos`);
    const prod = producto.find(p => p.id_producto == id);
    
    if (!prod) {
      mostrarNotificacion('Producto no encontrado', 'error');
      return;
    }
    
    // Mostrar prompt con los datos actuales
    const nuevoNombre = prompt('Nombre del producto:', prod.nombre);
    if (!nuevoNombre) return;
    
    const nuevoPrecio = prompt('Precio:', prod.precio);
    if (!nuevoPrecio) return;
    
    const nuevaDescripcion = prompt('Descripción:', prod.descripcion || '');
    
    const pProductoActualizado = {
      nombre: nuevoNombre,
      precio: parseFloat(nuevoPrecio),
      descripcion: nuevaDescripcion,
      disponible: prod.disponible
    };
    
    await hacerPeticion(`${API_URL}/productos/${id}`, {
      method: 'PUT',
      body: JSON.stringify(pProductoActualizado)
    });
    
    mostrarNotificacion('✓ Producto actualizado', 'success');
    cargarProductos();
    
  } catch (error) {
    console.error('Error:', error);
  }
}

/**
 * Elimina un producto
 * @param {Number} id - ID del producto
 */
async function eliminarProducto(id) {
  if (!confirm('¿Estás seguro de que deseas eliminar este producto?')) return;
  
  try {
    await hacerPeticion(`${API_URL}/productos/${id}`, {
      method: 'DELETE'
    });
    
    mostrarNotificacion('✓ Producto eliminado', 'success');
    cargarProductos();
    
  } catch (error) {
    console.error('Error:', error);
  }
}

// =====================================================
// MÓDULO: CLIENTES
// =====================================================

/**
 * Carga la lista de clientes
 */
async function cargarClientes() {
  try {
    const clientes = await hacerPeticion(`${API_URL}/clientes`);
    mostrarClientesEnTabla(clientes);
  } catch (error) {
    console.error('Error cargando clientes:', error);
  }
}

/**
 * Muestra los clientes en la tabla
 * @param {Array} clientes - Array de clientes
 */
function mostrarClientesEnTabla(clientes) {
  const tablaClientes = document.getElementById('tabla-clientes');
  
  if (!tablaClientes) return;
  
  tablaClientes.innerHTML = '';
  
  if (clientes.length === 0) {
    tablaClientes.innerHTML = '<tr><td colspan="7" class="text-center">No hay clientes</td></tr>';
    return;
  }
  
  clientes.forEach(cliente => {
    const fila = document.createElement('tr');
    fila.innerHTML = `
      <td>${cliente.id_cliente}</td>
      <td>${cliente.nombre}</td>
      <td>${cliente.apellido}</td>
      <td>${cliente.email}</td>
      <td>${cliente.celular}</td>
      <td>${cliente.direccion || '-'}</td>
      <td>
        <button class="btn btn-sm btn-warning btn-editar-cli" data-id="${cliente.id_cliente}">
          <i class="fas fa-edit"></i> Editar
        </button>
        <button class="btn btn-sm btn-danger btn-eliminar-cli" data-id="${cliente.id_cliente}">
          <i class="fas fa-trash"></i> Eliminar
        </button>
      </td>
    `;
    tablaClientes.appendChild(fila);
  });
  
  document.querySelectorAll('.btn-editar-cli').forEach(btn => {
    btn.addEventListener('click', function() {
      editarCliente(this.dataset.id);
    });
  });
  
  document.querySelectorAll('.btn-eliminar-cli').forEach(btn => {
    btn.addEventListener('click', function() {
      eliminarCliente(this.dataset.id);
    });
  });
}

/**
 * Crea un nuevo cliente
 */
async function crearCliente(e) {
  e.preventDefault();
  
  try {
    const nombre = document.getElementById('nombre-cli')?.value?.trim() || '';
    const apellido = document.getElementById('apellido-cli')?.value?.trim() || '';
    const email = document.getElementById('email-cli')?.value?.trim() || '';
    const celular = document.getElementById('celular-cli')?.value?.trim() || '';
    const direccion = document.getElementById('direccion-cli')?.value?.trim() || '';
    const descripcion = document.getElementById('descripcion-cli')?.value?.trim() || '';
    
    if (!nombre || !apellido || !email || !celular || !direccion) {
      mostrarNotificacion('Por favor completa todos los campos requeridos', 'warning');
      return;
    }
    
    if (!validarEmail(email)) {
      mostrarNotificacion('Por favor ingresa un email válido', 'warning');
      return;
    }
    
    const cliente = {
      nombre: nombre,
      apellido: apellido,
      email: email,
      celular: celular,
      direccion: direccion,
      descripcion: descripcion
    };
    
    await hacerPeticion(`${API_URL}/clientes`, {
      method: 'POST',
      body: JSON.stringify(cliente)
    });
    
    mostrarNotificacion('✓ Cliente creado exitosamente', 'success');
    limpiarFormulario(document.getElementById('formulario-cliente'));
    
    setTimeout(() => {
      window.location.href = 'listado-clientes.html';
    }, 1500);
    
  } catch (error) {
    console.error('Error:', error);
  }
}

/**
 * Edita un cliente
 * @param {Number} id - ID del cliente
 */
async function editarCliente(id) {
  try {
    const clientes = await hacerPeticion(`${API_URL}/clientes`);
    const cliente = clientes.find(c => c.id_cliente == id);
    
    if (!cliente) {
      mostrarNotificacion('Cliente no encontrado', 'error');
      return;
    }
    
    const nuevoNombre = prompt('Nombre:', cliente.nombre);
    if (!nuevoNombre) return;
    
    const nuevoApellido = prompt('Apellido:', cliente.apellido);
    if (!nuevoApellido) return;
    
    const nuevoEmail = prompt('Email:', cliente.email);
    if (!nuevoEmail) return;
    
    const nuevocelular = prompt('Celular:', cliente.celular);
    if (!nuevocelular) return;
    
    const clienteActualizado = {
      nombre: nuevoNombre,
      apellido: nuevoApellido,
      email: nuevoEmail,
      celular: nuevocelular,
      direccion: cliente.direccion,
      descripcion: cliente.descripcion
    };
    
    await hacerPeticion(`${API_URL}/clientes/${id}`, {
      method: 'PUT',
      body: JSON.stringify(clienteActualizado)
    });
    
    mostrarNotificacion('✓ Cliente actualizado', 'success');
    cargarClientes();
    
  } catch (error) {
    console.error('Error:', error);
  }
}

/**
 * Elimina un cliente
 * @param {Number} id - ID del cliente
 */
async function eliminarCliente(id) {
  if (!confirm('¿Estás seguro de que deseas eliminar este cliente?')) return;
  
  try {
    await hacerPeticion(`${API_URL}/clientes/${id}`, {
      method: 'DELETE'
    });
    
    mostrarNotificacion('✓ Cliente eliminado', 'success');
    cargarClientes();
    
  } catch (error) {
    console.error('Error:', error);
  }
}

// =====================================================
// MÓDULO: PEDIDOS
// =====================================================

/**
 * Carga la lista de pedidos
 */
async function cargarPedidos() {
  try {
    const pedidos = await hacerPeticion(`${API_URL}/pedidos`);
    mostrarPedidosEnTabla(pedidos);
  } catch (error) {
    console.error('Error cargando pedidos:', error);
  }
}

/**
 * Muestra los pedidos en la tabla
 * @param {Array} pedidos - Array de pedidos
 */
function mostrarPedidosEnTabla(pedidos) {
  const tablaPedidos = document.getElementById('tabla-pedidos');
  
  if (!tablaPedidos) return;
  
  tablaPedidos.innerHTML = '';
  
  if (pedidos.length === 0) {
    tablaPedidos.innerHTML = '<tr><td colspan="7" class="text-center">No hay pedidos</td></tr>';
    return;
  }
  
  pedidos.forEach(pedido => {
    const fila = document.createElement('tr');
    const estadoBadge = obtenerBadgeEstado(pedido.estado);
    fila.innerHTML = `
      <td>${pedido.id_pedido}</td>
      <td>${pedido.cliente_nombre || 'N/A'}</td>
      <td>${pedido.cliente_email || 'N/A'}</td>
      <td>${pedido.fecha}</td>
      <td>$${parseFloat(pedido.total).toFixed(2)}</td>
      <td>${estadoBadge}</td>
      <td>
        <button class="btn btn-sm btn-primary btn-estado-ped" data-id="${pedido.id_pedido}">
          <i class="fas fa-sync"></i> Cambiar Estado
        </button>
        <button class="btn btn-sm btn-danger btn-eliminar-ped" data-id="${pedido.id_pedido}">
          <i class="fas fa-trash"></i> Eliminar
        </button>
      </td>
    `;
    tablaPedidos.appendChild(fila);
  });
  
  document.querySelectorAll('.btn-estado-ped').forEach(btn => {
    btn.addEventListener('click', function() {
      cambiarEstadoPedido(this.dataset.id);
    });
  });
  
  document.querySelectorAll('.btn-eliminar-ped').forEach(btn => {
    btn.addEventListener('click', function() {
      eliminarPedido(this.dataset.id);
    });
  });
}

/**
 * Retorna el badge HTML para el estado del pedido
 * @param {String} estado - Estado del pedido
 * @returns {String} HTML del badge
 */
function obtenerBadgeEstado(estado) {
  const colores = {
    'pendiente': 'warning',
    'procesando': 'info',
    'completado': 'success',
    'cancelado': 'danger'
  };
  const color = colores[estado] || 'secondary';
  return `<span class="badge badge-${color}">${estado}</span>`;
}

/**
 * Carga los clientes para el dropdown en crear pedido
 */
async function cargarClientesDropdown() {
  try {
    const clientes = await hacerPeticion(`${API_URL}/clientes`);
    const selectCliente = document.getElementById('id_cliente');
    
    if (!selectCliente) return;
    
    selectCliente.innerHTML = '<option value="">Selecciona un cliente</option>';
    clientes.forEach(cliente => {
      const opcion = document.createElement('option');
      opcion.value = cliente.id_cliente;
      opcion.textContent = `${cliente.nombre} ${cliente.apellido} (${cliente.email})`;
      selectCliente.appendChild(opcion);
    });
  } catch (error) {
    console.error('Error cargando clientes:', error);
  }
}

/**
 * Crea un nuevo pedido
 */
async function crearPedido(e) {
  e.preventDefault();
  
  try {
    const id_cliente = document.getElementById('id_cliente')?.value;
    const metodo_pago = document.getElementById('metodo_pago')?.value || 'contra-entrega';
    
    if (!id_cliente) {
      mostrarNotificacion('Por favor selecciona un cliente', 'warning');
      return;
    }
    
    // Aquí se implementaría la lógica para agregar productos y calcular el total
    mostrarNotificacion('Funcionalidad de crear pedido en desarrollo', 'info');
    
  } catch (error) {
    console.error('Error:', error);
  }
}

/**
 * Cambia el estado de un pedido
 * @param {Number} id - ID del pedido
 */
async function cambiarEstadoPedido(id) {
  const estados = ['pendiente', 'procesando', 'completado', 'cancelado'];
  const nuevoEstado = prompt(`Estados disponibles: ${estados.join(', ')}\n\nIngresa el nuevo estado:`);
  
  if (!nuevoEstado || !estados.includes(nuevoEstado)) {
    mostrarNotificacion('Estado inválido', 'warning');
    return;
  }
  
  try {
    await hacerPeticion(`${API_URL}/pedidos/${id}/estado`, {
      method: 'PATCH',
      body: JSON.stringify({ estado: nuevoEstado })
    });
    
    mostrarNotificacion('✓ Estado del pedido actualizado', 'success');
    cargarPedidos();
    
  } catch (error) {
    console.error('Error:', error);
  }
}

/**
 * Elimina un pedido
 * @param {Number} id - ID del pedido
 */
async function eliminarPedido(id) {
  if (!confirm('¿Estás seguro de que deseas eliminar este pedido?')) return;
  
  try {
    await hacerPeticion(`${API_URL}/pedidos/${id}`, {
      method: 'DELETE'
    });
    
    mostrarNotificacion('✓ Pedido eliminado', 'success');
    cargarPedidos();
    
  } catch (error) {
    console.error('Error:', error);
  }
}

// =====================================================
// MÓDULO: USUARIOS
// =====================================================

/**
 * Carga la lista de usuarios
 */
async function cargarUsuarios() {
  try {
    const usuarios = await hacerPeticion(`${API_URL}/usuarios`);
    mostrarUsuariosEnTabla(usuarios);
  } catch (error) {
    console.error('Error cargando usuarios:', error);
  }
}

/**
 * Muestra los usuarios en la tabla
 * @param {Array} usuarios - Array de usuarios
 */
function mostrarUsuariosEnTabla(usuarios) {
  const tablaUsuarios = document.getElementById('tabla-usuarios');
  
  if (!tablaUsuarios) return;
  
  tablaUsuarios.innerHTML = '';
  
  if (usuarios.length === 0) {
    tablaUsuarios.innerHTML = '<tr><td colspan="5" class="text-center">No hay usuarios</td></tr>';
    return;
  }
  
  usuarios.forEach(usuario => {
    const fila = document.createElement('tr');
    fila.innerHTML = `
      <td>${usuario.id_usuario}</td>
      <td>${usuario.usuario}</td>
      <td>${usuario.rol}</td>
      <td>${usuario.creado_en}</td>
      <td>
        <button class="btn btn-sm btn-warning btn-editar-usr" data-id="${usuario.id_usuario}">
          <i class="fas fa-edit"></i> Editar
        </button>
        <button class="btn btn-sm btn-danger btn-eliminar-usr" data-id="${usuario.id_usuario}">
          <i class="fas fa-trash"></i> Eliminar
        </button>
      </td>
    `;
    tablaUsuarios.appendChild(fila);
  });
  
  document.querySelectorAll('.btn-editar-usr').forEach(btn => {
    btn.addEventListener('click', function() {
      editarUsuario(this.dataset.id);
    });
  });
  
  document.querySelectorAll('.btn-eliminar-usr').forEach(btn => {
    btn.addEventListener('click', function() {
      eliminarUsuario(this.dataset.id);
    });
  });
}

/**
 * Crea un nuevo usuario
 */
async function crearUsuario(e) {
  e.preventDefault();
  
  try {
    const usuario = document.getElementById('usuario')?.value?.trim() || '';
    const contrasena = document.getElementById('contrasena')?.value || '';
    const confirmar_contrasena = document.getElementById('confirmar_contrasena')?.value || '';
    const rol = document.getElementById('rol')?.value || 'vendedor';
    
    if (!usuario || !contrasena) {
      mostrarNotificacion('Por favor completa los campos requeridos', 'warning');
      return;
    }
    
    if (contrasena.length < 6) {
      mostrarNotificacion('La contraseña debe tener al menos 6 caracteres', 'warning');
      return;
    }
    
    if (contrasena !== confirmar_contrasena) {
      mostrarNotificacion('Las contraseñas no coinciden', 'warning');
      return;
    }
    
    const nuevoUsuario = {
      usuario: usuario,
      contrasena: contrasena,
      rol: rol
    };
    
    await hacerPeticion(`${API_URL}/usuarios`, {
      method: 'POST',
      body: JSON.stringify(nuevoUsuario)
    });
    
    mostrarNotificacion('✓ Usuario creado exitosamente', 'success');
    limpiarFormulario(document.getElementById('formulario-usuario'));
    
    setTimeout(() => {
      window.location.href = 'listado-usuarios.html';
    }, 1500);
    
  } catch (error) {
    console.error('Error:', error);
  }
}

/**
 * Edita un usuario
 * @param {Number} id - ID del usuario
 */
async function editarUsuario(id) {
  try {
    const usuarios = await hacerPeticion(`${API_URL}/usuarios`);
    const usuario = usuarios.find(u => u.id_usuario == id);
    
    if (!usuario) {
      mostrarNotificacion('Usuario no encontrado', 'error');
      return;
    }
    
    const nuevoUsuario = prompt('Nuevo nombre de usuario:', usuario.usuario);
    if (!nuevoUsuario) return;
    
    const nuevoRol = prompt('Nuevo rol (administrador/vendedor/cajero):', usuario.rol);
    if (!nuevoRol) return;
    
    const usuarioActualizado = {
      usuario: nuevoUsuario,
      rol: nuevoRol
    };
    
    await hacerPeticion(`${API_URL}/usuarios/${id}`, {
      method: 'PUT',
      body: JSON.stringify(usuarioActualizado)
    });
    
    mostrarNotificacion('✓ Usuario actualizado', 'success');
    cargarUsuarios();
    
  } catch (error) {
    console.error('Error:', error);
  }
}

/**
 * Elimina un usuario
 * @param {Number} id - ID del usuario
 */
async function eliminarUsuario(id) {
  if (!confirm('¿Estás seguro de que deseas eliminar este usuario?')) return;
  
  try {
    await hacerPeticion(`${API_URL}/usuarios/${id}`, {
      method: 'DELETE'
    });
    
    mostrarNotificacion('✓ Usuario eliminado', 'success');
    cargarUsuarios();
    
  } catch (error) {
    console.error('Error:', error);
  }
}

// =====================================================
// INICIALIZACIÓN GLOBAL
// =====================================================

document.addEventListener('DOMContentLoaded', function() {
  const pathname = window.location.pathname;
  
  // Inicializar según la página
  if (pathname.includes('listado-pro')) {
    cargarProductos();
  } else if (pathname.includes('crear-pro')) {
    // Agregar listener al formulario
    const form = document.getElementById('form-crear-producto') || document.querySelector('form');
    if (form) {
      form.addEventListener('submit', crearProducto);
      
      // Agregar preview de imagen en tiempo real
      const imagenInput = document.getElementById('imagen-url-pro');
      const imagenPreview = document.getElementById('imagen-pro');
      if (imagenInput && imagenPreview) {
        imagenInput.addEventListener('change', function() {
          if (this.value) {
            imagenPreview.src = this.value;
            imagenPreview.onerror = function() {
              imagenPreview.src = 'https://m.media-amazon.com/images/I/61XV8PihCwL._SY250_.jpg';
            };
          }
        });
      }
    }
  } else if (pathname.includes('listado-clientes')) {
    cargarClientes();
  } else if (pathname.includes('crear-cliente')) {
    const form = document.getElementById('formulario-cliente');
    if (form) {
      form.addEventListener('submit', crearCliente);
    }
  } else if (pathname.includes('listado-pedidos')) {
    cargarPedidos();
  } else if (pathname.includes('crear-pedido')) {
    cargarClientesDropdown();
    const form = document.getElementById('formulario-pedido');
    if (form) {
      form.addEventListener('submit', crearPedido);
    }
  } else if (pathname.includes('listado-usuarios')) {
    cargarUsuarios();
  } else if (pathname.includes('crear-usuario')) {
    const form = document.getElementById('formulario-usuario');
    if (form) {
      form.addEventListener('submit', crearUsuario);
    }
  }
});
