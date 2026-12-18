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
const rolledReviews = new Set();

resetButton.addEventListener("click", function () {
    searchInput.value = "";
    genreFilter.value = "all";
    watchedFilter.value = "all";

    renderMovies();
});

genreFilter.addEventListener("change", function () {
    renderMovies();
})

watchedFilter.addEventListener("change", function () {
    renderMovies();
})

searchInput.addEventListener("input", function () {
    renderMovies();
})


form.addEventListener("submit", function (event) {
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
            rating: 0,
            reviews: []
        };
        movies.push(movie);
    };


    saveMovies();
    renderMovies();

    form.reset();


});


function saveMovies() {
    localStorage.setItem("movies", JSON.stringify(movies));
}

function receiveMovies(raw) {
    const { id, title, year, genre, watched, rating: r, reviews: rawReviews = [] } = raw ?? {};

    const cleanRating = (v) => {
        const n = Number(v);
        return Number.isInteger(n) && n >= 1 && n <= 5 ? n : 0;
    };
    const cleanReviews = Array.isArray(rawReviews) ? rawReviews.filter(rev => rev && typeof rev.text === "string").map(rolledReviews) : [];

    return {
        id: id || crypto.randomUUID(),
        title: title || "",
        year: isFinite(year) ? +year : 0,
        genre: genre || "",
        watched: Boolean(watched),
        rating: cleanRating(r),
        reviews: cleanReviews
    };
}


function loadMovies() {
    const saved = localStorage.getItem("movies");

    if (saved === null) {
        return [];
    }

    try {
        const data = JSON.parse(saved);

        return Array.isArray(data) ? data.map(receiveMovies) : [];
    }

    catch (error) {
        console.error("Ошибка", error);
        return [];
    }

}

let movies = loadMovies();


function renderMovies() {
    movieList.innerHTML = "";
    const text = searchInput.value.toLowerCase();

    const selectedGenre = genreFilter.value;
    const selectedStatus = watchedFilter.value;

    const filteredMovies = movies.filter(function (movie) {

        const matchesSearch = movie.title.toLowerCase().includes(text);

        const matchesGenre = selectedGenre === "all" || movie.genre === selectedGenre;

        const matchesStatus = selectedStatus === "all" ||
            (selectedStatus === "watched" && movie.watched) ||
            (selectedStatus === "unwatched" && !movie.watched);

        return matchesSearch && matchesGenre && matchesStatus;
    });

    filteredMovies.forEach(function (movie) {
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

    editBtn.addEventListener("click", function () {
        editingMovie = movie;
        titleInput.value = movie.title;
        yearInput.value = movie.year;
        genreInput.value = movie.genre;

        form.querySelector("button[type='submit']").textContent = "Сохранить изменения";

        titleInput.focus();
    });

    card.append(title, info, ratingRow, deletebtn, watchedbtn, editBtn);
    card.append(createReviews(movie));
    return card;
}

function createReviews(movie) {
    const wrap = document.createElement("div");
    wrap.classList.add("reviews");

    const rolled = rolledReviews.has(movie.id);

    const toggleBtn = document.createElement("button");
    toggleBtn.type = "button";
    toggleBtn.classList.add("link-btn");
    toggleBtn.textContent = `Отзывы (${movie.reviews.length}) ${rolled ? "▸" : "▾"}`;
    toggleBtn.addEventListener("click", function () {
        if (rolledReviews.has(movie.id)) {
            rolledReviews.delete(movie.id);
        } else {
            rolledReviews.add(movie.id);
        }
        renderMovies();
    });
    wrap.append(toggleBtn);

    if (rolled) return wrap;

    const reviewForm = document.createElement("form");
    reviewForm.classList.add("review-form");

    const reviewInput = document.createElement("input");
    reviewInput.type = "text";
    reviewInput.placeholder = "Напишите отзыв...";

    const submitBtn = document.createElement("button");
    submitBtn.type = "submit";
    submitBtn.textContent = "Отправить";

    reviewForm.append(reviewInput, submitBtn);

    reviewForm.addEventListener("submit", function (event) {
        event.preventDefault();
        const text = reviewInput.value.trim();
        if (!text) {
            reviewInput.focus();
            return;
        }
        movie.reviews.unshift({
            id: crypto.randomUUID(),
            text: text,
            createdAt: Date.now()
        });
        saveMovies();
        renderMovies();
    });
    wrap.append(reviewForm);


    if (movie.reviews.length === 0) {
        const empty = document.createElement("p");
        empty.classList.add("muted");
        empty.textContent = "Отзывов пока нет.";
        wrap.append(empty);
    } else {
        const list = document.createElement("ul");
        list.classList.add("review-list");

        movie.reviews.forEach(function (review) {
            const item = document.createElement("li");
            item.classList.add("review-item");

            const text = document.createElement("span");
            text.textContent = review.text;

            const deletebtn = document.createElement("button");
            deletebtn.type = "button";
            deletebtn.classList.add("danger", "small");
            deletebtn.textContent = "Удалить";
            deletebtn.addEventListener("click", function () {
                movie.reviews = movie.reviews.filter(r => r.id !== review.id);
                saveMovies();
                renderMovies();
            });

            item.append(text, deletebtn);
            list.append(item);
        });

        wrap.append(list);
    }

    return wrap;
}
