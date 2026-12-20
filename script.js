const form = document.querySelector("#movieForm");
const submitBtn = form.querySelector("button[type='submit']");

const titleInput = document.querySelector("#title");
const yearInput = document.querySelector("#year");
const genreInput = document.querySelector("#genre");

const movieList = document.querySelector("#movieList");
const emptyMessage = document.querySelector("#emptyMessage");

const searchInput = document.querySelector("#movieSearch");
const genreFilter = document.querySelector("#genreFilter");
const watchedFilter = document.querySelector("#watchedFilter");
const resetButton = document.querySelector("#resetFilter");

let editingMovie = null;

resetButton.addEventListener("click", function () {
    searchInput.value = "";
    genreFilter.value = "all";
    watchedFilter.value = "all";

    renderMovies();
});

genreFilter.addEventListener("change", renderMovies);
watchedFilter.addEventListener("change", renderMovies);
searchInput.addEventListener("input", renderMovies);

form.addEventListener("submit", function (event) {
    event.preventDefault();

    const title = titleInput.value.trim();
    const year = Number(yearInput.value);
    const genre = genreInput.value;

    if (title === "" || yearInput.value === "") {
        return;
    }

    if (editingMovie !== null) {
        editingMovie.title = title;
        editingMovie.year = year;
        editingMovie.genre = genre;

        editingMovie = null;
        submitBtn.textContent = "Добавить фильм";
    } else {
        const movie = {
            id: crypto.randomUUID(),
            title: title,
            year: year,
            genre: genre,
            watched: false,
            rating: 0,
            reviews: [],
            reviewsCollapsed: false
        };
        movies.push(movie);
    }

    saveMovies();
    renderMovies();

    form.reset();
});

function saveMovies() {
    localStorage.setItem("movies", JSON.stringify(movies));
}

function normalizeMovie(movie) {
    return {
        ...movie,
        rating: movie.rating || 0,
        reviews: Array.isArray(movie.reviews) ? movie.reviews : [],
        reviewsCollapsed: Boolean(movie.reviewsCollapsed)
    };
}

function loadMovies() {
    const saved = localStorage.getItem("movies");

    if (saved === null) {
        return [];
    }

    try {
        const data = JSON.parse(saved);
        return Array.isArray(data) ? data.map(normalizeMovie) : [];
    } catch (error) {
        console.error("Ошибка", error);
        return [];
    }
}

let movies = loadMovies();

function createReviewsBlock(movie) {
    const box = document.createElement("div");
    box.classList.add("reviews");

    const header = document.createElement("div");
    header.classList.add("reviews-header");

    const reviewsTitle = document.createElement("h4");
    reviewsTitle.textContent = `Отзывы: ${movie.reviews.length}`;
    header.append(reviewsTitle);

    if (movie.reviews.length > 0) {
        const toggleBtn = document.createElement("button");
        toggleBtn.type = "button";
        toggleBtn.textContent = movie.reviewsCollapsed ? "Развернуть" : "Свернуть";

        toggleBtn.addEventListener("click", function () {
            movie.reviewsCollapsed = !movie.reviewsCollapsed;

            saveMovies();
            renderMovies();
        });

        header.append(toggleBtn);
    }

    box.append(header);

    if (movie.reviews.length === 0) {
        const emptyReviews = document.createElement("p");
        emptyReviews.classList.add("empty-reviews");
        emptyReviews.textContent = "Отзывов пока нет";
        box.append(emptyReviews);
    } else if (!movie.reviewsCollapsed) {
        const list = document.createElement("ul");
        list.classList.add("review-list");

        movie.reviews.forEach(function (review) {
            const item = document.createElement("li");
            item.classList.add("review-item");

            const text = document.createElement("span");
            text.textContent = review.text;

            const deleteReviewBtn = document.createElement("button");
            deleteReviewBtn.type = "button";
            deleteReviewBtn.classList.add("review-delete");
            deleteReviewBtn.textContent = "Удалить";

            deleteReviewBtn.addEventListener("click", function () {
                movie.reviews = movie.reviews.filter(r => r.id !== review.id);

                saveMovies();
                renderMovies();
            });

            item.append(text, deleteReviewBtn);
            list.append(item);
        });

        box.append(list);
    }

    const reviewForm = document.createElement("form");
    reviewForm.classList.add("review-form");

    const reviewInput = document.createElement("input");
    reviewInput.type = "text";
    reviewInput.placeholder = "Напишите отзыв...";

    const sendBtn = document.createElement("button");
    sendBtn.type = "submit";
    sendBtn.textContent = "Отправить";

    reviewInput.addEventListener("input", function () {
        reviewInput.classList.remove("invalid");
    });

    reviewForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const text = reviewInput.value.trim();

        if (text === "") {
            reviewInput.classList.add("invalid");
            reviewInput.focus();
            return;
        }

        movie.reviews.unshift({
            id: crypto.randomUUID(),
            text: text
        });
        movie.reviewsCollapsed = false;

        saveMovies();
        renderMovies();
    });

    reviewForm.append(reviewInput, sendBtn);
    box.append(reviewForm);

    return box;
}

function renderMovies() {
    movieList.innerHTML = "";

    const text = searchInput.value.toLowerCase();
    const selectedGenre = genreFilter.value;
    const selectedStatus = watchedFilter.value;

    const filteredMovies = movies.filter(function (movie) {
        const matchesSearch = movie.title.toLowerCase().includes(text);
        const matchesGenre = selectedGenre === "all" || movie.genre === selectedGenre;
        const matchesStatus =
            selectedStatus === "all" ||
            (selectedStatus === "watched" && movie.watched) ||
            (selectedStatus === "unwatched" && !movie.watched);

        return matchesSearch && matchesGenre && matchesStatus;
    });

    filteredMovies.forEach(function (movie) {
        const card = document.createElement("div");
        card.classList.add("movie-card");

        const title = document.createElement("h3");
        title.textContent = movie.title;

        const info = document.createElement("p");
        info.textContent = `${movie.year} - ${movie.genre}`;

        const ratingBox = document.createElement("div");
        const currentRating = movie.rating || 0;

        for (let i = 1; i <= 5; i++) {
            const star = document.createElement("button");
            star.type = "button";
            star.textContent = "★";
            star.classList.add("star");
            star.setAttribute("aria-label", `Оценка ${i} из 5`);

            if (i <= currentRating) {
                star.classList.add("active");
            }

            star.addEventListener("click", function () {
                movie.rating = currentRating === i ? 0 : i;

                saveMovies();
                renderMovies();
            });

            ratingBox.append(star);
        }

        const editBtn = document.createElement("button");
        editBtn.textContent = "Редактировать";

        editBtn.addEventListener("click", function () {
            editingMovie = movie;
            titleInput.value = movie.title;
            yearInput.value = movie.year;
            genreInput.value = movie.genre;

            submitBtn.textContent = "Сохранить изменения";
            titleInput.focus();
        });

        const watched = document.createElement("button");
        watched.textContent = movie.watched ? "Не просмотрен" : "Просмотрен";

        watched.addEventListener("click", function () {
            movie.watched = !movie.watched;

            saveMovies();
            renderMovies();
        });

        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "X";

        deleteBtn.addEventListener("click", function () {
            movies = movies.filter(m => m.id !== movie.id);

            if (editingMovie === movie) {
                editingMovie = null;
                form.reset();
                submitBtn.textContent = "Добавить фильм";
            }

            saveMovies();
            renderMovies();
        });

        const reviewsBox = createReviewsBlock(movie);

        card.append(title, info, ratingBox, deleteBtn, watched, editBtn, reviewsBox);
        movieList.append(card);
    });

    emptyMessage.hidden = movies.length > 0;
}

renderMovies();