const form = document.querySelector("#movieForm");

const titleInput = document.querySelector("#title");
const yearInput = document.querySelector('#year');
const genreInput = document.querySelector('#genre');

const movieList = document.querySelector("#movieList");

const emptyMessage = document.querySelector("#emptyMessage");

const searchInput = document.querySelector('#movieSearch');

const genreFilter = document.querySelector('#genreFilter');
const watchedFilter = document.querySelector('#watchedFilter');
const ratingFilter = document.querySelector('#ratingFilter');
const resetButton = document.querySelector('#resetFilter');


// sessionStorage.setItem("nameuser", "Анна Иванова");

// const name = sessionStorage.getItem("nameuser");

// console.log(name);

let editingMovie = null;

function getRatings() {
    const saved = localStorage.getItem("ratings");
    if (saved === null) {
        return {};
    }
    try {
        return JSON.parse(saved);
    } catch (error) {
        return {};
    }
}

function saveRatings(ratings) {
    localStorage.setItem("ratings", JSON.stringify(ratings));
}

function getRating(movieId) {
    const ratings = getRatings();
    if (ratings[movieId] === undefined) {
        return 0;
    }
    return ratings[movieId];
}

function setRating(movieId, value) {
    const ratings = getRatings();
    if (value === 0) {
        delete ratings[movieId];
    } else {
        ratings[movieId] = value;
    }
    saveRatings(ratings);
    renderMovies();
}

function createStars(movieId) {
    const current = getRating(movieId);
    const container = document.createElement("div");
    container.classList.add("stars");
    container.dataset.movieId = movieId;

    for (let i = 1; i <= 5; i++) {
        const star = document.createElement("span");
        star.classList.add("star");
        star.dataset.value = i;
        star.textContent = "★";
        if (i <= current) {
            star.classList.add("active");
        }
        container.append(star);
    }

    container.addEventListener("click", function (event) {
        if (!event.target.classList.contains("star")) {
            return;
        }
        const value = Number(event.target.dataset.value);
        const oldValue = getRating(movieId);
        if (oldValue === value) {
            setRating(movieId, 0);
        } else {
            setRating(movieId, value);
        }
    });

    return container;
}

function getReviews() {
    const saved = localStorage.getItem("reviews");
    if (saved === null) {
        return {};
    }
    try {
        return JSON.parse(saved);
    } catch (error) {
        return {};
    }
}

function saveReviews(reviews) {
    localStorage.setItem("reviews", JSON.stringify(reviews));
}

function getMovieReviews(movieId) {
    const all = getReviews();
    if (all[movieId] === undefined) {
        return [];
    }
    return all[movieId];
}

function addReview(movieId, text) {
    const trimmed = text.trim();
    if (trimmed === "") {
        return;
    }
    const all = getReviews();
    if (all[movieId] === undefined) {
        all[movieId] = [];
    }
    all[movieId].unshift({
        id: Date.now(),
        text: trimmed
    });
    saveReviews(all);
    renderMovies();
}

function removeReview(movieId, reviewId) {
    const all = getReviews();
    if (all[movieId] === undefined) {
        return;
    }
    all[movieId] = all[movieId].filter(function (review) {
        return review.id !== reviewId;
    });
    saveReviews(all);
    renderMovies();
}

function createReviews(movieId) {
    const reviews = getMovieReviews(movieId);

    const wrapper = document.createElement("div");
    wrapper.classList.add("reviews");

    const toggle = document.createElement("button");
    toggle.textContent = "Отзывы (" + reviews.length + ")";

    const body = document.createElement("div");
    body.classList.add("reviews-body");

    const list = document.createElement("div");
    list.classList.add("reviews-list");

    reviews.forEach(function (review) {
        const item = document.createElement("div");
        item.classList.add("review");

        const text = document.createElement("span");
        text.textContent = review.text;

        const del = document.createElement("button");
        del.textContent = "Удалить";
        del.addEventListener("click", function () {
            removeReview(movieId, review.id);
        });

        item.append(text, del);
        list.append(item);
    });

    const input = document.createElement("input");
    input.type = "text";
    input.placeholder = "Написать отзыв...";

    const send = document.createElement("button");
    send.textContent = "Отправить";
    send.addEventListener("click", function () {
        addReview(movieId, input.value);
    });

    body.append(list, input, send);
    wrapper.append(toggle, body);

    toggle.addEventListener("click", function () {
        body.classList.toggle("collapsed");
    });

    return wrapper;
}


resetButton.addEventListener("click", function(){
    searchInput.value = "";
    genreFilter.value = "all";
    watchedFilter.value = "all";
    ratingFilter.value = "all";

    renderMovies();
});

genreFilter.addEventListener("change", function(){
    renderMovies();
})

ratingFilter.addEventListener("change", function(){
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
        watched: false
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


function loadMovies(){
    const saved = localStorage.getItem("movies");

    if (saved === null){
        return [];
    }

    try {
        const data = JSON.parse(saved);
        
        return Array.isArray(data) ? data: [];
    }

    catch(error){
        console.error("Ошибка", error);
        return [];
    }

}

let movies = loadMovies();


function renderMovies(){
    movieList.innerHTML = "";

    const text = searchInput.value.toLowerCase();
    const selectedGenre = genreFilter.value;
    const selectedStatus = watchedFilter.value;
    const selectedRating = ratingFilter.value;

    const filteredMovies = movies.filter(function(movie){
        const matchesSearch = movie.title.toLowerCase().includes(text);
        const matchesGenre = selectedGenre === "all" || movie.genre === selectedGenre;
        const matchesStatus = selectedStatus === "all" || 
            (selectedStatus === "watched" && movie.watched) ||
            (selectedStatus === "unwatched" && !movie.watched);

        const rating = getRating(movie.id);
        let matchesRating = true;
        if (selectedRating === "none") {
            matchesRating = rating === 0;
        } else if (selectedRating === "3+") {
            matchesRating = rating >= 3;
        } else if (selectedRating === "4+") {
            matchesRating = rating >= 4;
        } else if (selectedRating === "5") {
            matchesRating = rating === 5;
        }

        return matchesSearch && matchesGenre && matchesStatus && matchesRating;
    });

    filteredMovies.forEach(function(movie) {
        const card = document.createElement("div");
        card.classList.add("movie-card");

        const title = document.createElement("h3");
        title.textContent = movie.title;

        const info = document.createElement("p");
        info.textContent = `${movie.year} - ${movie.genre}`;

        const deletebtn = document.createElement("button");
        const watched = document.createElement("button");
        const editBtn = document.createElement("button");

        editBtn.textContent = "Редактировать";
        editBtn.addEventListener("click", function(){
            editingMovie = movie;
            titleInput.value = movie.title;
            yearInput.value = movie.year;
            genreInput.value = movie.genre;
            form.querySelector("button[type='submit']").textContent = "Сохранить изменения";
            titleInput.focus();
        });

        watched.textContent = movie.watched ? "Не просмотрен" : "Просмотрен";
        watched.addEventListener("click", function(){
            movie.watched = !movie.watched;
            renderMovies();
        });

        deletebtn.textContent = "X";

        const stars = createStars(movie.id);
        const reviewsBlock = createReviews(movie.id);

        card.append(title, info, stars, deletebtn, watched, editBtn, reviewsBlock);

        deletebtn.addEventListener("click", () => {
            movies = movies.filter(m => m.id !== movie.id);
            renderMovies();
            saveMovies();
        });

        movieList.append(card);

        emptyMessage.hidden = movies.length > 0;
    });
}

renderMovies();