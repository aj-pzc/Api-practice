const menuIcon = document.querySelector('.header__menu-button');
const menu = document.querySelector('.menu');
const movieGrid = document.getElementById('movieGrid');
const movieModal = document.getElementById('movieModal');
const modalClose = document.getElementById('modalClose');

menuIcon.addEventListener('click', () => {
    menu.classList.toggle('show');
});

const menuClose = document.querySelector('.menu__close');
if (menuClose) {
    menuClose.addEventListener('click', () => {
        menu.classList.remove('show');
    });
}

const menuCartLink = document.querySelector('.menu__nav-cart');
const cart = document.querySelector('.cart');
if (menuCartLink && cart) {
    menuCartLink.addEventListener('click', () => {
       cart.classList.add('show');
        menu.classList.remove('show');
    });
}

const createInfoCard = (movie) => {
    const card = document.createElement("div");
    card.classList.add("movieCard");

    const infoBox = document.createElement("div");
    infoBox.classList.add("movieInfo");

    const name = document.createElement("h2");
    name.classList.add("movieName");
    name.textContent = movie.name;

    const genresDiv = document.createElement("div");
    genresDiv.classList.add("typesDiv");

    if (movie.genres && movie.genres.length > 0) {
        movie.genres.forEach((genre) => {
            const genreSpan = document.createElement("span");
            genreSpan.classList.add("movieType", genre.toLowerCase());
            genreSpan.textContent = genre;
            genresDiv.appendChild(genreSpan);
        });
    }

    infoBox.appendChild(name);
    infoBox.appendChild(genresDiv);

    const imgContainer = document.createElement("div");
    imgContainer.classList.add("moviePoster-container")

    const image = document.createElement("img");
    image.classList.add("moviePoster");
    image.src = movie.image?.medium || 'https://via.placeholder.com/210x295?text=No+Image';
    image.alt = movie.name;

    imgContainer.appendChild(image);

    card.appendChild(infoBox);
    card.appendChild(imgContainer);
    
    card.addEventListener('click', () => {
        openMovieModal(movie);
    });

    return card;
}

const openMovieModal = (movie) => {
    document.getElementById('modalTitle').textContent = movie.name;
    document.getElementById('modalPoster').src = movie.image?.medium || 'https://via.placeholder.com/210x295?text=No+Image';
    document.getElementById('modalPoster').alt = movie.name;
    document.getElementById('modalDate').textContent = movie.premiered || 'No disponible';
    document.getElementById('modalStatus').textContent = movie.status || 'Desconocido';
    
    const genresContainer = document.getElementById('modalGenres');
    genresContainer.innerHTML = '';
    if (movie.genres && movie.genres.length > 0) {
        const genresLabel = document.createElement('p');
        genresLabel.innerHTML = '<strong>Géneros:</strong> ';
        movie.genres.forEach((genre, index) => {
            const genreSpan = document.createElement('span');
            genreSpan.classList.add('modal__genre-tag');
            genreSpan.textContent = genre;
            if (index < movie.genres.length - 1) {
                genreSpan.textContent += ', ';
            }
            genresLabel.appendChild(genreSpan);
        });
        genresContainer.appendChild(genresLabel);
    }
    
    document.getElementById('modalSynopsis').textContent = movie.summary?.replace(/<[^>]*>/g, '') || 'No hay sinopsis disponible';
    
    movieModal.style.display = 'flex';
}

const closeMovieModal = () => {
    movieModal.style.display = 'none';
}

modalClose.addEventListener('click', closeMovieModal);

movieModal.addEventListener('click', (e) => {
    if (e.target === movieModal) {
        closeMovieModal();
    }
});

const loadMovies = async () => {
    try {
        const response = await axios.get("https://api.tvmaze.com/shows", { params: { page: 0 }});
        const shows = response.data;

        movieGrid.innerHTML = '';

        for (const show of shows) {
            const movieCard = createInfoCard(show);
            movieGrid.appendChild(movieCard);
        }

    } catch (error) {
        console.error("Error fetching data:", error);
        movieGrid.innerHTML = '<p class="error-message">Error al cargar. Por favor, intenta más tarde.</p>';
    }
}
document.addEventListener("DOMContentLoaded", loadMovies);

const searchMovie = async () => {
    const movieSearch = document.getElementById("movieSearch").value.trim();
    if (movieSearch) { 
        try {
            const response = await axios.get("https://api.tvmaze.com/search/shows", { params: { q: movieSearch }});
            const results = response.data;
            
            movieGrid.innerHTML = '';
            
            if (results.length === 0) {
                movieGrid.innerHTML = '<p class="error-message">Búsqueda no encontrada. Por favor, intenta de nuevo.</p>';
                return;
            }
            
            results.forEach(result => {
                const movieCard = createInfoCard(result.show);
                movieGrid.appendChild(movieCard);
            });
        } catch (error) {
            console.error("Error fetching data:", error);
            movieGrid.innerHTML = '<p class="error-message">Búsqueda no encontrada. Por favor, intenta de nuevo.</p>';
        }
    }
}

document.getElementById("movieSearch").addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        searchMovie();
    }
});

document.getElementById("search-button").addEventListener('click', searchMovie);

