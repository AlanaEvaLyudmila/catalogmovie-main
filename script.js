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
            rating: 0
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

        card.append(title, info, ratingBox, deleteBtn, watched, editBtn);
        movieList.append(card);
    });

    emptyMessage.hidden = movies.length > 0;
}

renderMovies();