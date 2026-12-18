const form = document.querySelector("#movieForm");

const titleInput = document.querySelector("#title");
const yearInput = document.querySelector('#year');
const genreInput = document.querySelector('#genre');

const movieList = document.querySelector("#movieList");

const emptyMessage = document.querySelector("#emptyMessage");

const searchInput = document.querySelector('#movieSearch');

const genreFilter = document.querySelector('#genreFilter');
const watchedFilter = document.querySelector('#watchedFilter');

const resetButton = document.querySelector('#resetFilter');


// sessionStorage.setItem("nameuser", "Анна Иванова");

// const name = sessionStorage.getItem("nameuser");

// console.log(name);

let editingMovie = null;

resetButton.addEventListener("click", function(){
    searchInput.value = "";
    genreFilter.value = "all";
    watchedFilter.value = "all";

    renderMovies();
});

genreFilter.addEventListener("change", function(){
    renderMovies();
})

watchedFilter.addEventListener("change", function(){
    renderMovies();
})

searchInput.addEventListener("input",function(){
    renderMovies();
})



form.addEventListener("submit", function(event){
    event.preventDefault();

    const title = titleInput.value;
    const year = Number(yearInput.value);
    const genre = genreInput.value;

    if (editingMovie !== null) {
        editingMovie.title = title;
        editingMovie.year = year;
        editingMovie.genre = genre;

        editingMovie = null;

        form.querySelector("button[type='submit']").textContent = "Добавить фильм";
    }
    else {
        const movie = {
        id: crypto.randomUUID(),
        title: title,
        year: year,
        genre: genre,
        watched: false,
        rating: 0
        };
        movies.push(movie);
    };


    saveMovies();
    renderMovies();

    form.reset();

    
});


function saveMovies(){
    localStorage.setItem("movies", JSON.stringify(movies));
}

function receiveMovies(raw) {
    const { id, title, year, genre, watched, rating: r } = raw ?? {};

    const cleanRating = (v) => {
    const n = Number(v);
    return Number.isInteger(n) && n >= 1 && n <= 5 ? n : 0;
  };

  return {
    id: id || crypto.randomUUID(),
    title: title || "",
    year: isFinite(year) ? +year : 0,
    genre: genre || "",
    watched: Boolean(watched),
    rating: cleanRating(r)
  };
}


function loadMovies(){
    const saved = localStorage.getItem("movies");

    if (saved === null){
        return [];
    }

    try {
        const data = JSON.parse(saved);
        
        return Array.isArray(data) ? data.map(receiveMovies) : [];
    }

    catch(error){
        console.error("Ошибка", error);
        return [];
    }

}

let movies = loadMovies();


function renderMovies(){
    movieList.innerHTML = "";

    // const editBtn = document.createElement("button");

    
    const text = searchInput.value.toLowerCase();

    const selectedGenre = genreFilter.value;
    const selectedStatus = watchedFilter.value;

    const filteredMovies = movies.filter(function(movie){

        const matchesSearch = movie.title.toLowerCase().includes(text);

        const matchesGenre = selectedGenre === "all" || movie.genre === selectedGenre;

        const matchesStatus = selectedStatus === "all" || 
        (selectedStatus === "watched" && movie.watched) ||
        (selectedStatus === "unwatched" && !movie.watched);

        return matchesSearch && matchesGenre && matchesStatus;
    });

    filteredMovies.forEach(function(movie) {
        movieList.append(createMovieCard(movie));
    });

        emptyMessage.hidden = movies.length > 0;
}

    function createMovieCard(movie) {
        const card = document.createElement("div");

        card.classList.add("movie-card");

        const title = document.createElement("h3");
        title.textContent = movie.title;

        const info = document.createElement("p");
        info.textContent = `${movie.year} - ${movie.genre}`;

        const ratingRow = document.createElement("div");
        ratingRow.classList.add("rating-row");

        const stars = document.createElement("div");
        stars.classList.add("stars");

        for (let i = 1; i <= 5; i++) {
        const star = document.createElement("button");
        star.type = "button";
        star.classList.add("star");
        star.textContent = "★";
        star.title = `Оценка ${i}`;
        if (movie.rating >= i) star.classList.add("active");

        star.addEventListener("click", function () {
            movie.rating = movie.rating === i ? 0 : i;
            saveMovies();
            renderMovies();
        });

        stars.append(star);
}

        const ratingText = document.createElement("span");
        ratingText.classList.add("rating-text");
        ratingText.textContent = movie.rating > 0 ? `Оценка: ${movie.rating} / 5` : "Без оценки";

        ratingRow.append(stars, ratingText);

        const deletebtn = document.createElement("button");
        deletebtn.type = "button";
        deletebtn.textContent = "X";
        deletebtn.addEventListener("click", function () {
        movies = movies.filter(m => m.id !== movie.id);
        saveMovies();
        renderMovies();
    });

        const watchedbtn = document.createElement("button");
        watchedbtn.type = "button";
        watchedbtn.textContent = movie.watched ? "Не просмотрен" : "Просмотрен";
        watchedbtn.addEventListener("click", function () {
        movie.watched = !movie.watched;
        saveMovies();
        renderMovies();
    });
        const editBtn = document.createElement("button");
        editBtn.type = "button";
        editBtn.textContent = "Редактировать";

        editBtn.addEventListener("click", function(){
            editingMovie = movie;
            titleInput.value = movie.title;
            yearInput.value = movie.year;
            genreInput.value = movie.genre;

            form.querySelector("button[type='submit']").textContent = "Сохранить изменения";

            titleInput.focus();
    });

    card.append(title, info, ratingRow, deletebtn, watchedbtn, editBtn);
    return card;
}
