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

resetButton.addEventListener("click", function() {
    searchInput.value = "";
    genreFilter.value = "all";
    watchedFilter.value = "all";

    renderMovies();
});

genreFilter.addEventListener("change", function() {
    renderMovies();
});

watchedFilter.addEventListener("change", function() {
    renderMovies();
});

searchInput.addEventListener("input", function() {
    renderMovies();
});

form.addEventListener("submit", function(event) {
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
    } else {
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
    }

    saveMovies();
    renderMovies();
    form.reset();
});

function saveMovies() {
    localStorage.setItem("movies", JSON.stringify(movies));
}

function loadMovies() {
    const saved = localStorage.getItem("movies");

    if (saved === null) {
        return [];
    }

    try {
        const data = JSON.parse(saved);
        return Array.isArray(data) ? data : [];
    } catch (error) {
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

    const filteredMovies = movies.filter(function(movie) {
        const matchesSearch = movie.title.toLowerCase().includes(text);
        const matchesGenre = selectedGenre === "all" || movie.genre === selectedGenre;
        const matchesStatus = selectedStatus === "all" ||
            (selectedStatus === "watched" && movie.watched) ||
            (selectedStatus === "unwatched" && !movie.watched);

        return matchesSearch && matchesGenre && matchesStatus;
    });

    filteredMovies.forEach(function(movie) {
        if (!Array.isArray(movie.reviews)) {
            movie.reviews = [];
        }

        const card = document.createElement("div");
        card.classList.add("movie-card");

        const title = document.createElement("h3");
        title.textContent = movie.title;

        const info = document.createElement("p");
        info.textContent = `${movie.year} - ${movie.genre}`;

        // Блок оценки (5 звёзд)
        const ratingContainer = document.createElement("div");
        ratingContainer.classList.add("rating");
        const currentRating = movie.rating || 0;

        for (let i = 1; i <= 5; i++) {
            const star = document.createElement("span");
            star.textContent = "★";
            star.classList.add("star");

            if (i <= currentRating) {
                star.classList.add("active");
            }

            star.addEventListener("click", function() {
                movie.rating = (movie.rating === i) ? 0 : i;
                saveMovies();
                renderMovies();
            });

            ratingContainer.append(star);
        }

        const deletebtn = document.createElement("button");
        deletebtn.textContent = "X";
        deletebtn.addEventListener("click", () => {
            movies = movies.filter(m => m.id !== movie.id);
            saveMovies();
            renderMovies();
        });

        const watched = document.createElement("button");
        watched.textContent = movie.watched ? "Не просмотрен" : "Просмотрен";
        watched.addEventListener("click", function() {
            movie.watched = !movie.watched;
            saveMovies();
            renderMovies();
        });

        const editBtn = document.createElement("button");
        editBtn.textContent = "Редактировать";
        editBtn.addEventListener("click", function() {
            editingMovie = movie;
            titleInput.value = movie.title;
            yearInput.value = movie.year;
            genreInput.value = movie.genre;

            form.querySelector("button[type='submit']").textContent = "Сохранить изменения";
            titleInput.focus();
        });

        const reviewsSection = document.createElement("div");
        reviewsSection.classList.add("reviews-section");

        const reviewsHeader = document.createElement("div");
        reviewsHeader.classList.add("reviews-header");

        const reviewsCount = document.createElement("strong");
        reviewsCount.textContent = `Отзывы (${movie.reviews.length})`;

        const toggleReviewsBtn = document.createElement("button");
        toggleReviewsBtn.type = "button";
        toggleReviewsBtn.textContent = movie.reviewsCollapsed ? "Развернуть" : "Свернуть";

        reviewsHeader.append(reviewsCount, toggleReviewsBtn);

        const reviewForm = document.createElement("form");
        reviewForm.classList.add("review-form");

        const reviewInput = document.createElement("input");
        reviewInput.type = "text";
        reviewInput.placeholder = "Напишите отзыв...";

        const addReviewBtn = document.createElement("button");
        addReviewBtn.type = "submit";
        addReviewBtn.textContent = "Отправить";

        reviewForm.append(reviewInput, addReviewBtn);

        const reviewList = document.createElement("ul");
        reviewList.classList.add("review-list");
        reviewList.hidden = Boolean(movie.reviewsCollapsed);

        toggleReviewsBtn.addEventListener("click", function() {
            movie.reviewsCollapsed = !movie.reviewsCollapsed;
            saveMovies();
            renderMovies();
        });

        reviewForm.addEventListener("submit", function(e) {
            e.preventDefault();
            const text = reviewInput.value.trim();
            if (!text) return;

            movie.reviews.unshift({
                id: crypto.randomUUID(),
                text: text
            });
            movie.reviewsCollapsed = false;

            saveMovies();
            renderMovies();
        });

        movie.reviews.forEach(function(review) {
            const item = document.createElement("li");
            item.classList.add("review-item");

            const reviewText = document.createElement("span");
            reviewText.textContent = review.text;

            const deleteReviewBtn = document.createElement("button");
            deleteReviewBtn.type = "button";
            deleteReviewBtn.textContent = "Удалить";
            deleteReviewBtn.classList.add("review-delete");

            deleteReviewBtn.addEventListener("click", function() {
                movie.reviews = movie.reviews.filter(r => r.id !== review.id);
                saveMovies();
                renderMovies();
            });

            item.append(reviewText, deleteReviewBtn);
            reviewList.append(item);
        });

        reviewsSection.append(reviewsHeader, reviewForm, reviewList);

        card.append(title, info, ratingContainer, deletebtn, watched, editBtn, reviewsSection);
        movieList.append(card);
    });

    emptyMessage.hidden = movies.length > 0;
}

renderMovies();