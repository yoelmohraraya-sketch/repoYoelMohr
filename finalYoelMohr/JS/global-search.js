document.addEventListener('DOMContentLoaded', () => {
    const searchForm = document.getElementById('search-form');
    const searchInput = document.getElementById('search-input');

    if (searchForm) {
        searchForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const terminoBusqueda = searchInput.value.trim();
            
            if (terminoBusqueda) {
                // Redirige al index.html pasando el término de búsqueda como parámetro
                window.location.href = `index.html?search=${encodeURIComponent(terminoBusqueda)}`;
            } else {
                // Si el campo está vacío, redirige solo a index.html
                window.location.href = `index.html`;
            }
        });
    }
});