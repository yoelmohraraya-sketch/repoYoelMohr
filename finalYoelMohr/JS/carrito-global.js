// Función para actualizar el contador del carrito en cualquier página
function actualizarContadorCarritoGlobal() {
    const carrito = JSON.parse(localStorage.getItem('carritoCafe')) || [];
    const totalItems = carrito.reduce((acc, prod) => acc + prod.cantidad, 0);
    
    // Busca los contadores en ambas páginas (asumiendo IDs 'contador-carrito' y 'contador-carrito-detalle')
    const contadorIndex = document.getElementById('contador-carrito');
    const contadorDetalle = document.getElementById('contador-carrito-detalle');
    
    if (contadorIndex) contadorIndex.textContent = totalItems;
    if (contadorDetalle) contadorDetalle.textContent = totalItems;
}

// Ejecutar la función al cargar la página
document.addEventListener('DOMContentLoaded', actualizarContadorCarritoGlobal);

// Asegurarse de que cualquier código de compra (en detalle.js) pueda llamarla
window.actualizarContadorCarritoGlobal = actualizarContadorCarritoGlobal;