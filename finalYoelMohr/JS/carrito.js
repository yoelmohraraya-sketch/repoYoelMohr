// ===================================================================
// 1. SELECTORES Y VARIABLES GLOBALES
// ===================================================================
const listaCarritoContenedor = document.getElementById('productos-carrito-lista');
const carritoVacioMensaje = document.getElementById('carrito-vacio-mensaje');
const resumenCarritoContenedor = document.getElementById('resumen-carrito');
const carritoSubtotal = document.getElementById('carrito-subtotal');
const carritoTotalFinal = document.getElementById('carrito-total-final');
const contadorCarrito = document.getElementById('contador-carrito');

const btnVaciarCarrito = document.getElementById('btn-vaciar-carrito');
const btnFinalizarCompra = document.getElementById('btn-finalizar-compra');

// Cargar el carrito desde localStorage
let carrito = JSON.parse(localStorage.getItem('carritoCafe')) || [];


// ===================================================================
// 2. FUNCIONES DE UTILIDAD Y CÁLCULO
// ===================================================================

function guardarCarrito() {
    localStorage.setItem('carritoCafe', JSON.stringify(carrito));
}

function actualizarContadorCarrito() {
    const totalItems = carrito.reduce((acc, prod) => acc + prod.cantidad, 0);
    contadorCarrito.textContent = totalItems;
}

function calcularTotal() {
    let subtotal = 0;
    carrito.forEach(prod => {
        subtotal += prod.precio * prod.cantidad;
    });

    const envio = subtotal > 50 ? 0 : 5.00; 
    const totalFinal = subtotal + envio;

    carritoSubtotal.textContent = `$${subtotal.toFixed(2)}`;
    carritoTotalFinal.textContent = `$${totalFinal.toFixed(2)}`;
}


// ===================================================================
// 3. RENDERIZADO DE LA VISTA DEL CARRITO
// ===================================================================

function renderizarCarrito() {
    if (carrito.length === 0) {
        carritoVacioMensaje.style.display = 'block';
        resumenCarritoContenedor.style.display = 'none';
        listaCarritoContenedor.innerHTML = '';
        actualizarContadorCarrito();
        return;
    }

    carritoVacioMensaje.style.display = 'none';
    resumenCarritoContenedor.style.display = 'block';
    
    let productosHTML = '';
    
    // Header de la tabla/lista
    productosHTML += '<div class="carrito-listado-header"><span>Producto</span><span>Precio</span><span>Cantidad</span><span>Total</span><span>Acción</span></div>';

    carrito.forEach(prod => {
        const totalProducto = (prod.precio * prod.cantidad).toFixed(2);
        
        productosHTML += `
            <article class="carrito-item" data-id="${prod.id}">
                <div class="carrito-info">
                    <img src="${prod.imagen}" alt="${prod.nombre}" class="carrito-img">
                    <p class="carrito-nombre">${prod.nombre}</p>
                </div>
                <p class="carrito-precio">$${prod.precio.toFixed(2)}</p>
                <div class="carrito-cantidad">
                    <button class="btn-cantidad" data-id="${prod.id}" data-action="restar">-</button>
                    <input type="number" value="${prod.cantidad}" min="1" data-id="${prod.id}" class="input-cantidad">
                    <button class="btn-cantidad" data-id="${prod.id}" data-action="sumar">+</button>
                </div>
                <p class="carrito-total-producto">$${totalProducto}</p>
                <button class="btn-eliminar" data-id="${prod.id}" aria-label="Eliminar producto">🗑️</button>
            </article>
        `;
    });

    listaCarritoContenedor.innerHTML = productosHTML;
    
    agregarListenersEdicion();
    calcularTotal();
    actualizarContadorCarrito();
}


// ===================================================================
// 4. FUNCIONES DE EDICIÓN Y EVENT LISTENERS
// ===================================================================

function agregarListenersEdicion() {
    document.querySelectorAll('.input-cantidad').forEach(input => {
        input.addEventListener('change', (e) => {
            const id = parseInt(e.target.dataset.id);
            const nuevaCantidad = parseInt(e.target.value);
            if (nuevaCantidad > 0) {
                editarCantidad(id, nuevaCantidad);
            } else {
                eliminarProducto(id);
            }
        });
    });

    document.querySelectorAll('.btn-cantidad').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = parseInt(e.target.dataset.id);
            const action = e.target.dataset.action;
            const producto = carrito.find(p => p.id === id);

            if (producto) {
                let nuevaCantidad = producto.cantidad;
                if (action === 'sumar') {
                    nuevaCantidad++;
                } else if (action === 'restar') {
                    nuevaCantidad--;
                }
                
                if (nuevaCantidad > 0) {
                    editarCantidad(id, nuevaCantidad);
                } else {
                    eliminarProducto(id);
                }
            }
        });
    });

    document.querySelectorAll('.btn-eliminar').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = parseInt(e.target.dataset.id);
            eliminarProducto(id);
        });
    });
}

function editarCantidad(id, cantidad) {
    const producto = carrito.find(p => p.id === id);
    if (producto) {
        producto.cantidad = cantidad;
        guardarCarrito();
        renderizarCarrito();
    }
}

function eliminarProducto(id) {
    carrito = carrito.filter(prod => prod.id !== id);
    guardarCarrito();
    renderizarCarrito();
}

// ===================================================================
// 5. ACCIONES PRINCIPALES Y EJECUCIÓN
// ===================================================================

btnVaciarCarrito.addEventListener('click', () => {
    if (confirm('¿Estás seguro de que quieres vaciar todo el carrito?')) {
        carrito = [];
        guardarCarrito();
        renderizarCarrito();
        alert('Carrito vaciado.');
    }
});

btnFinalizarCompra.addEventListener('click', () => {
    if (carrito.length > 0) {
        alert(`¡Gracias por tu compra en Café Aurora! Total: ${carritoTotalFinal.textContent}.`);
        carrito = [];
        guardarCarrito();
        renderizarCarrito();
    } else {
        alert('El carrito está vacío. Agrega productos para finalizar la compra.');
    }
});

renderizarCarrito();