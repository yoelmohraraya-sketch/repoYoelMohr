// Este script maneja la página de detalle de producto (detalle.html)
const queryString = location.search;
const stringObj = new URLSearchParams(queryString);
const id = stringObj.get("id");

// Selectores del DOM
const title = document.querySelector("#prod-title");
const image = document.querySelector("#prod-img");
const price = document.querySelector("#prod-price");
const buyBtn = document.querySelector("#buy-btn");
const prodSize = document.querySelector("#prod-size");
const prodLongDesc = document.querySelector("#prod-longdesc");
const reviewsBox = document.querySelector("#reviews");

let productoDetalle = {}; 

// Función para obtener los datos del producto (simulación de coherencia)
function getProductoAdaptado(data) {
    let adaptedData = { ...data };
    const randomProductIndex = data.id % 10; // Usamos el ID para asignar un nombre fijo

    // Adaptación para los productos de café
    if (data.category === 'groceries') {
        adaptedData.title = `Grano de Origen ${['Etiopía', 'Colombia', 'Brasil', 'Sumatra', 'Kenia'][randomProductIndex % 5]}`;
        adaptedData.description = `Este grano de origen ${adaptedData.title.split(' ')[3]} ofrece notas de chocolate y caramelo, con un cuerpo completo y un final limpio. Ideal para espresso y métodos filtrados.`;
        adaptedData.thumbnail = `./img/grano-${(randomProductIndex % 5) + 1}.png`;
        adaptedData.category = 'cafe';
        adaptedData.dimensions = { width: 10, height: 25, depth: 8 }; // Simulación de dimensiones del paquete
        adaptedData.sizeText = '250g';
    } 
    // Adaptación para los accesorios
    else if (data.category === 'home-decoration') {
        adaptedData.title = ['Prensa Francesa Clásica', 'Molinillo Manual Premium', 'Cafetera Chemex 6 Tazas', 'Taza de Cerámica Aurora', 'Kit Barista Esencial'][randomProductIndex % 5];
        adaptedData.price = adaptedData.price / 2;
        adaptedData.description = `Accesorio esencial para la preparación de café. Fabricado con materiales de alta calidad para garantizar la mejor extracción y durabilidad.`;
        adaptedData.thumbnail = `./img/accesorio-${(randomProductIndex % 5) + 1}.png`;
        adaptedData.category = 'accesorios';
        adaptedData.dimensions = { width: 15, height: 30, depth: 15 }; // Simulación de dimensiones del accesorio
        adaptedData.sizeText = 'N/A';
    }

    return adaptedData;
}


// Función para agregar al carrito (debe ser consistente)
function agregarAlCarritoDetalle(producto) {
    let carrito = JSON.parse(localStorage.getItem('carritoCafe')) || [];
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

    localStorage.setItem('carritoCafe', JSON.stringify(carrito));
    alert(`"${producto.title}" añadido al carrito.`);
}

// FETCH principal
fetch(`https://dummyjson.com/products/${id}`)
.then((response)=> response.json())
.then((data)=> {
    // 1. Adaptar los datos para la coherencia de Café Aurora
    productoDetalle = getProductoAdaptado(data);
    
    // 2. Inyectar datos en el DOM
    title.textContent = productoDetalle.title;
    image.src = productoDetalle.thumbnail;
    image.alt = `Imagen detallada de ${productoDetalle.title}`;
    price.textContent = `$${productoDetalle.price.toFixed(2)}`;
    
    buyBtn.href = "#"; 
    buyBtn.textContent = "Añadir al Carrito";
    buyBtn.addEventListener('click', () => agregarAlCarritoDetalle(productoDetalle)); 

    // Detalles
    prodSize.textContent = productoDetalle.sizeText || `${productoDetalle.dimensions.width} x ${productoDetalle.dimensions.height} x ${productoDetalle.dimensions.depth} cm`;
    prodLongDesc.textContent = productoDetalle.description;

    // Renderizado de Reseñas (se mantienen los datos originales de la API ya que el contenido es genérico)
    let reviewsHTML = "";
    productoDetalle.reviews.forEach(review => {
        reviewsHTML += 
           `
            <div class="reseña-card">
                <h4>${review.reviewerName} (${review.rating}/5)</h4>
                <p>"${review.comment}"</p>
                <small>Fecha: ${new Date(review.date).toLocaleDateString()}</small>
            </div>
           `  
    });

    reviewsBox.innerHTML = reviewsHTML;
})
.catch((error)=> console.error("Error al obtener detalle del producto:", error));