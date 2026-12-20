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
const ratingFilter = document.querySelector("#ratingFilter");
const collectionFilter = document.querySelector("#collectionFilter");
const resetButton = document.querySelector("#resetFilter");

const collectionForm = document.querySelector("#collectionForm");
const collectionNameInput = document.querySelector("#collectionName");
const collectionError = document.querySelector("#collectionError");
const collectionList = document.querySelector("#collectionList");
const emptyCollections = document.querySelector("#emptyCollections");

const statsBody = document.querySelector("#statsBody");
const genres = Array.from(genreInput.options).map(option => option.value);

let editingMovie = null;

resetButton.addEventListener("click", function () {
    searchInput.value = "";
    genreFilter.value = "all";
    watchedFilter.value = "all";
    ratingFilter.value = "all";
    collectionFilter.value = "all";

    renderMovies();
});

genreFilter.addEventListener("change", renderMovies);
watchedFilter.addEventListener("change", renderMovies);
ratingFilter.addEventListener("change", renderMovies);
collectionFilter.addEventListener("change", renderMovies);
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
    renderAll();

    form.reset();
});

collectionNameInput.addEventListener("input", function () {
    collectionError.hidden = true;
});

collectionForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const name = collectionNameInput.value.trim();

    if (name === "") {
        showCollectionError("Введите название подборки");
        return;
    }

    const exists = collections.some(function (collection) {
        return collection.name.toLowerCase() === name.toLowerCase();
    });

    if (exists) {
        showCollectionError("Подборка с таким названием уже есть");
        return;
    }

    collections.push({
        id: crypto.randomUUID(),
        name: name,
        movieIds: []
    });

    saveCollections();

    collectionForm.reset();
    collectionError.hidden = true;

    renderAll();
});

function showCollectionError(message) {
    collectionError.textContent = message;
    collectionError.hidden = false;
}

function saveMovies() {
    localStorage.setItem("movies", JSON.stringify(movies));
}

function saveCollections() {
    localStorage.setItem("collections", JSON.stringify(collections));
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

function loadCollections() {
    const saved = localStorage.getItem("collections");

    if (saved === null) {
        return [];
    }

    try {
        const data = JSON.parse(saved);

        if (!Array.isArray(data)) {
            return [];
        }

        const existingIds = new Set(movies.map(movie => movie.id));

        return data.map(function (collection) {
            const ids = Array.isArray(collection.movieIds) ? collection.movieIds : [];

            return {
                ...collection,
                movieIds: Array.from(new Set(ids)).filter(id => existingIds.has(id))
            };
        });
    } catch (error) {
        console.error("Ошибка", error);
        return [];
    }
}

let movies = loadMovies();
let collections = loadCollections();

function renderAll() {
    renderMovies();
    renderCollections();
}

function renderCollections() {
    collectionList.innerHTML = "";

    collections.forEach(function (collection) {
        const card = document.createElement("div");
        card.classList.add("collection-card");

        const header = document.createElement("div");
        header.classList.add("collection-header");

        const name = document.createElement("h3");
        name.textContent = collection.name;

        const count = document.createElement("span");
        count.classList.add("collection-count");
        count.textContent = `Фильмов: ${collection.movieIds.length}`;

        const deleteCollectionBtn = document.createElement("button");
        deleteCollectionBtn.type = "button";
        deleteCollectionBtn.classList.add("danger-btn");
        deleteCollectionBtn.textContent = "Удалить подборку";

        deleteCollectionBtn.addEventListener("click", function () {
            collections = collections.filter(c => c.id !== collection.id);

            saveCollections();
            renderAll();
        });

        header.append(name, count, deleteCollectionBtn);
        card.append(header);

        if (collection.movieIds.length === 0) {
            const emptyCollection = document.createElement("p");
            emptyCollection.classList.add("empty-collection");
            emptyCollection.textContent = "В подборке пока нет фильмов";
            card.append(emptyCollection);
        } else {
            const list = document.createElement("ul");
            list.classList.add("collection-movies");

            collection.movieIds.forEach(function (movieId) {
                const movie = movies.find(m => m.id === movieId);

                if (!movie) {
                    return;
                }

                const item = document.createElement("li");
                item.classList.add("collection-movie");

                const movieTitle = document.createElement("span");
                movieTitle.textContent = `${movie.title} (${movie.year})`;

                const removeBtn = document.createElement("button");
                removeBtn.type = "button";
                removeBtn.classList.add("danger-btn");
                removeBtn.textContent = "Убрать";

                removeBtn.addEventListener("click", function () {
                    collection.movieIds = collection.movieIds.filter(id => id !== movieId);

                    saveCollections();
                    renderAll();
                });

                item.append(movieTitle, removeBtn);
                list.append(item);
            });

            card.append(list);
        }

        collectionList.append(card);
    });

    emptyCollections.hidden = collections.length > 0;
}

function createCollectionPicker(movie) {
    const box = document.createElement("div");
    box.classList.add("movie-collections");

    const memberOf = collections.filter(c => c.movieIds.includes(movie.id));

    const label = document.createElement("p");
    label.classList.add("movie-collections-label");
    label.textContent = memberOf.length > 0
        ? `В подборках: ${memberOf.map(c => c.name).join(", ")}`
        : "Не в подборках";

    box.append(label);

    const available = collections.filter(c => !c.movieIds.includes(movie.id));

    if (collections.length === 0) {
        const hint = document.createElement("p");
        hint.classList.add("empty-collection");
        hint.textContent = "Создайте подборку, чтобы добавлять в неё фильмы";
        box.append(hint);
    } else if (available.length === 0) {
        const hint = document.createElement("p");
        hint.classList.add("empty-collection");
        hint.textContent = "Фильм уже во всех подборках";
        box.append(hint);
    } else {
        const select = document.createElement("select");

        const placeholder = document.createElement("option");
        placeholder.value = "";
        placeholder.textContent = "Выберите подборку";
        select.append(placeholder);

        available.forEach(function (collection) {
            const option = document.createElement("option");
            option.value = collection.id;
            option.textContent = collection.name;
            select.append(option);
        });

        const addBtn = document.createElement("button");
        addBtn.type = "button";
        addBtn.textContent = "Добавить в подборку";

        addBtn.addEventListener("click", function () {
            if (select.value === "") {
                return;
            }

            const collection = collections.find(c => c.id === select.value);

            if (!collection || collection.movieIds.includes(movie.id)) {
                return;
            }

            collection.movieIds.push(movie.id);

            saveCollections();
            renderAll();
        });

        box.append(select, addBtn);
    }

    return box;
}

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

function renderStats(list) {
    statsBody.innerHTML = "";

    genres.forEach(function (genre) {
        const genreMovies = list.filter(movie => movie.genre === genre);
        const ratedMovies = genreMovies.filter(movie => movie.rating > 0);

        let ratingSum = 0;
        ratedMovies.forEach(function (movie) {
            ratingSum += movie.rating;
        });

        let reviewsCount = 0;
        genreMovies.forEach(function (movie) {
            reviewsCount += movie.reviews.length;
        });

        const average = ratedMovies.length > 0
            ? (ratingSum / ratedMovies.length).toFixed(1)
            : "—";

        const row = document.createElement("tr");

        [genre, genreMovies.length, ratedMovies.length, average, reviewsCount].forEach(function (value) {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.append(cell);
        });

        statsBody.append(row);
    });
}

function renderMovies() {
    movieList.innerHTML = "";

    const text = searchInput.value.toLowerCase();
    const selectedGenre = genreFilter.value;
    const selectedStatus = watchedFilter.value;
    const selectedRating = ratingFilter.value;
    const selectedCollection = collectionFilter.value;

    const filteredMovies = movies.filter(function (movie) {
        const matchesSearch = movie.title.toLowerCase().includes(text);
        const matchesGenre = selectedGenre === "all" || movie.genre === selectedGenre;
        const matchesStatus =
            selectedStatus === "all" ||
            (selectedStatus === "watched" && movie.watched) ||
            (selectedStatus === "unwatched" && !movie.watched);

        const rating = movie.rating || 0;
        const matchesRating =
            selectedRating === "all" ||
            (selectedRating === "none" && rating === 0) ||
            (selectedRating === "3" && rating >= 3) ||
            (selectedRating === "4" && rating >= 4) ||
            (selectedRating === "5" && rating === 5);

        const inCollection = collections.some(c => c.movieIds.includes(movie.id));
        const matchesCollection =
            selectedCollection === "all" ||
            (selectedCollection === "none" && !inCollection) ||
            (selectedCollection === "custom" && inCollection);

        return matchesSearch && matchesGenre && matchesStatus && matchesRating && matchesCollection;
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

            collections.forEach(function (collection) {
                collection.movieIds = collection.movieIds.filter(id => id !== movie.id);
            });

            if (editingMovie === movie) {
                editingMovie = null;
                form.reset();
                submitBtn.textContent = "Добавить фильм";
            }

            saveMovies();
            saveCollections();
            renderAll();
        });

        const collectionPicker = createCollectionPicker(movie);
        const reviewsBox = createReviewsBlock(movie);

        card.append(title, info, ratingBox, deleteBtn, watched, editBtn, collectionPicker, reviewsBox);
        movieList.append(card);
    });

    renderStats(filteredMovies);

    emptyMessage.hidden = movies.length > 0;
}

renderAll();