// ===================================================================
// 1. SELECTORES Y VARIABLES GLOBALES
// ===================================================================
const productosContainer = document.querySelector("#productos-contenedor");
const reseñasContainer = document.querySelector("#reseñas-contenedor");
const contadorCarrito = document.getElementById('contador-carrito');

// Elementos de BÚSQUEDA
const searchInput = document.getElementById('search-input'); 
const searchForm = document.getElementById('search-form'); 

let carrito = JSON.parse(localStorage.getItem('carritoCafe')) || [];
let allCafeProducts = []; // Almacena todos los productos de café adaptados


// ===================================================================
// 2. FUNCIONES DE GESTIÓN DEL CARRITO
// ===================================================================

function guardarCarrito() {
    localStorage.setItem('carritoCafe', JSON.stringify(carrito));
}

function actualizarContadorCarrito() {
    const totalItems = carrito.reduce((acc, prod) => acc + prod.cantidad, 0);
    contadorCarrito.textContent = totalItems;
}

function agregarAlCarrito(producto) {
    const productoExistente = carrito.find(prod => prod.id === producto.id);

    if (productoExistente) {
        productoExistente.cantidad++;
    } else {
        carrito.push({
            id: producto.id,
            nombre: producto.title,
            precio: producto.price,
            imagen: producto.thumbnail,
            cantidad: 1
        });
    }

    guardarCarrito();
    actualizarContadorCarrito();
    alert(`"${producto.title}" añadido al carrito.`);
}


// ===================================================================
// 3. LÓGICA DE DATOS Y RENDERIZADO
// ===================================================================

function crearCardProducto(prod) {
    return `
        <article class="producto">
            <img src="${prod.thumbnail}" alt="Producto de café: ${prod.title}" class="img-producto">
            <h3>${prod.title}</h3>
            <p class="precio">$${prod.price.toFixed(2)}</p>
            <a href="./detalle.html?id=${prod.id}" class="info" target="_blank">Ver Detalles</a>
            <button class="compra btn-add-cart" data-id="${prod.id}">Añadir al Carrito</button>
        </article>
    `;
}

function agregarListenersCompra(products) {
    const botonesCompra = document.querySelectorAll('.btn-add-cart');
    // Elimina listeners previos para evitar duplicados al renderizar de nuevo (ej: después de buscar)
    botonesCompra.forEach(btn => {
        btn.replaceWith(btn.cloneNode(true));
    });
    
    // Vuelve a seleccionar los botones clonados para añadir el listener
    const nuevosBotonesCompra = document.querySelectorAll('.btn-add-cart');

    nuevosBotonesCompra.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const idProducto = parseInt(e.target.dataset.id);
            const productoAAgregar = allCafeProducts.find(p => p.id === idProducto); 
            if (productoAAgregar) {
                agregarAlCarrito(productoAAgregar);
            }
        });
    });
}

function adaptarNombreReseña(originalTitle) {
    const titleLower = originalTitle.toLowerCase();
    
    if (titleLower.includes('groceries') || titleLower.includes('coffee') || titleLower.includes('drink')) {
        return "Grano de Origen Colombia";
    }
    // Para todos los demás productos incoherentes (cosméticos, electrónica, etc.)
    return "Blend Especial de la Casa"; 
}

// Función principal para renderizar productos en el DOM
function renderizarProductos(productos) {
    productosContainer.innerHTML = ''; 
    if (productos.length === 0) {
        productosContainer.innerHTML = '<p style="grid-column: 1 / -1; text-align: center; padding: 50px;">No se encontraron productos de café con ese término de búsqueda.</p>';
        return;
    }
    
    productos.forEach(prod => productosContainer.innerHTML += crearCardProducto(prod));
    agregarListenersCompra(productos);
}

// FETCH PRINCIPAL Y CARGA DE DATOS
fetch("https://dummyjson.com/products?limit=30") 
.then(response => response.json())
.then(data => {
    const products = data.products;
    
    // 1. ADAPTACIÓN DE DATOS PARA GRANOS DE CAFÉ (SOLO 10 PRODUCTOS)
    allCafeProducts = products.filter(prod => prod.category === 'groceries').slice(0, 10).map((prod, index) => ({
        ...prod,
        // Usamos una lista de 10 orígenes
        title: `Grano de Origen ${['Etiopía', 'Colombia', 'Brasil', 'Sumatra', 'Kenia', 'Perú', 'Costa Rica', 'México', 'Tanzania', 'Honduras'][index % 10]}` ,
        thumbnail: `./img/grano-${(index % 5) + 1}.png`, 
        category: 'cafe'
    }));

    // 2. RENDERIZAR LOS 10 PRODUCTOS DE CAFÉ INICIALMENTE
    renderizarProductos(allCafeProducts);
    
    // 3. RENDERIZADO DE RESEÑAS
    let allReviews = [];
    products.forEach(prod => {
        if(prod.reviews && prod.reviews.length > 0){
            allReviews = allReviews.concat(prod.reviews.map(review => ({
                ...review,
                productTitle: adaptarNombreReseña(prod.title) 
            })));
        }
    });

    reseñasContainer.innerHTML = ''; 
    allReviews.slice(0, 6).forEach(review => {
        const reviewDiv = document.createElement('div');
        reviewDiv.classList.add('reseña-card');
        reviewDiv.innerHTML = `
            <h4>${review.reviewerName} - (${review.rating}/5)</h4>
            <p>"${review.comment}"</p>
            <small>Producto: ${review.productTitle}</small>
        `;
        reseñasContainer.appendChild(reviewDiv);
    });

    actualizarContadorCarrito();
})
.catch(error => console.error("Error al cargar datos:", error));


// ===================================================================
// 4. LÓGICA DE BÚSQUEDA
// ===================================================================

function manejarBusqueda(e) {
    e.preventDefault(); 
    
    const termino = searchInput.value.toLowerCase().trim();
    
    if (termino === '') {
        renderizarProductos(allCafeProducts);
        return;
    }
    
    const productosEncontrados = allCafeProducts.filter(prod => 
        prod.title.toLowerCase().includes(termino) ||
        (prod.description && prod.description.toLowerCase().includes(termino))
    );
    
    renderizarProductos(productosEncontrados);
}

// Escucha el evento de envío del formulario de búsqueda
searchForm.addEventListener('submit', manejarBusqueda);


// ===================================================================
// 5. VALIDACIÓN DEL FORMULARIO DE CONTACTO (Mantenida)
// ===================================================================

const contactForm = document.getElementById('contact-form');
const formMessage = document.getElementById('form-message');

contactForm.addEventListener('submit', function(e) {
    const nombre = document.getElementById('nombre').value.trim();
    const email = document.getElementById('email').value.trim();
    const mensaje = document.getElementById('mensaje').value.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; 

    formMessage.style.display = 'none';

    if (nombre === '' || email === '' || mensaje === '') {
        e.preventDefault(); 
        formMessage.textContent = 'Por favor, completa todos los campos requeridos.';
        formMessage.style.color = 'red';
        formMessage.style.display = 'block';
        return;
    }
    
    if (!emailRegex.test(email)) {
        e.preventDefault(); 
        formMessage.textContent = 'El formato del correo electrónico no es válido.';
        formMessage.style.color = 'red';
        formMessage.style.display = 'block';
        return;
    }
    
    formMessage.textContent = 'Enviando mensaje...';
    formMessage.style.color = 'green';
    formMessage.style.display = 'block';
});

actualizarContadorCarrito();