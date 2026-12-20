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

const ratingFilter = document.querySelector('#ratingFilter');
const collectionFilter = document.querySelector('#collectionFilter');

const collectionForm = document.querySelector("#collectionForm");
const collectionNameInput = document.querySelector("#collectionName");
const collectionsList = document.querySelector("#collectionsList");
const emptyCollectionsMessage = document.querySelector("#emptyCollectionsMessage");

const statsBody = document.querySelector('#statsBody');



let editingMovie = null;

resetButton.addEventListener("click", function () {
    searchInput.value = "";
    genreFilter.value = "all";
    watchedFilter.value = "all";
    ratingFilter.value = "all";
    collectionFilter.value = "all";

    renderMovies();
});

ratingFilter.addEventListener("change", function () {
    renderMovies();
});

collectionFilter.addEventListener("change", function () {
    renderMovies();
});


genreFilter.addEventListener("change", function () {
    renderMovies();
});

watchedFilter.addEventListener("change", function () {
    renderMovies();
});

searchInput.addEventListener("input", function () {
    renderMovies();
});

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

collectionForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const name = collectionNameInput.value.trim();
    if (!name) return;

    const isDuplicate = collections.some(
        c => c.name.toLowerCase() === name.toLowerCase()
    );

    if (isDuplicate) {
        alert("Подборка с таким названием уже существует!");
        return;
    }

    collections.push({
        id: crypto.randomUUID(),
        name: name,
        movieIds: []
    });

    saveCollections();
    renderAll();
    collectionForm.reset();
});


function renderStats(moviesToAnalyze) {
    statsBody.innerHTML = "";

    const genres = ["Фэнтези", "Драма", "Триллер", "Комедия"];

    genres.forEach(function (genre) {
        const genreMovies = moviesToAnalyze.filter(m => m.genre === genre);
        const ratedMovies = genreMovies.filter(m => (m.rating || 0) > 0);

        const totalRating = ratedMovies.reduce((sum, m) => sum + m.rating, 0);
        const averageRating = ratedMovies.length > 0
            ? (totalRating / ratedMovies.length).toFixed(1)
            : "—";

        const totalReviews = genreMovies.reduce(
            (sum, m) => sum + (Array.isArray(m.reviews) ? m.reviews.length : 0),
            0
        );

        const row = document.createElement("tr");
        row.innerHTML = `
            <td>${genre}</td>
            <td>${genreMovies.length}</td>
            <td>${ratedMovies.length}</td>
            <td>${averageRating}</td>
            <td>${totalReviews}</td>
        `;

        statsBody.append(row);
    });
}


function updateCollectionFilterOptions() {
    const currentValue = collectionFilter.value;

    collectionFilter.innerHTML = `
        <option value="all">Все подборки</option>
        <option value="none">Без подборки</option>
    `;

    collections.forEach(function (col) {
        const option = document.createElement("option");
        option.value = col.id;
        option.textContent = col.name;
        collectionFilter.append(option);
    });

    if (currentValue === "all" || currentValue === "none" || collections.some(c => c.id === currentValue)) {
        collectionFilter.value = currentValue;
    } else {
        collectionFilter.value = "all";
    }
}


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

function saveCollections() {
    localStorage.setItem("collections", JSON.stringify(collections));
}

function loadCollections() {
    const saved = localStorage.getItem("collections");
    if (saved === null) return [];

    try {
        const data = JSON.parse(saved);
        return Array.isArray(data) ? data : [];
    } catch (error) {
        console.error("Ошибка", error);
        return [];
    }
}

let collections = loadCollections();

function renderCollections() {
    collectionsList.innerHTML = "";
    collectionsList.classList.add("collections-grid");

    collections.forEach(function (collection) {
        if (!Array.isArray(collection.movieIds)) {
            collection.movieIds = [];
        }

        const collectionMovies = collection.movieIds
            .map(id => movies.find(m => m.id === id))
            .filter(Boolean);

        const card = document.createElement("div");
        card.classList.add("collection-card");

        const header = document.createElement("div");
        header.classList.add("collection-header");

        const title = document.createElement("strong");
        title.textContent = `${collection.name} (${collectionMovies.length})`;

        const deleteColBtn = document.createElement("button");
        deleteColBtn.type = "button";
        deleteColBtn.classList.add("review-delete");
        deleteColBtn.textContent = "Удалить";

        deleteColBtn.addEventListener("click", function () {
            collections = collections.filter(c => c.id !== collection.id);
            saveCollections();
            renderAll();
        });

        header.append(title, deleteColBtn);
        card.append(header);

        const list = document.createElement("ul");
        list.classList.add("collection-movies");

        collectionMovies.forEach(function (movie) {
            const item = document.createElement("li");
            item.classList.add("collection-movie-item");

            const movieTitle = document.createElement("span");
            movieTitle.textContent = movie.title;

            const removeMovieBtn = document.createElement("button");
            removeMovieBtn.type = "button";
            removeMovieBtn.classList.add("review-delete");
            removeMovieBtn.textContent = "Убрать";

            removeMovieBtn.addEventListener("click", function () {
                collection.movieIds = collection.movieIds.filter(id => id !== movie.id);
                saveCollections();
                renderAll();
            });

            item.append(movieTitle, removeMovieBtn);
            list.append(item);
        });

        card.append(list);
        collectionsList.append(card);
    });

    emptyCollectionsMessage.hidden = collections.length > 0;
    updateCollectionFilterOptions();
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
        const matchesStatus = selectedStatus === "all" ||
            (selectedStatus === "watched" && movie.watched) ||
            (selectedStatus === "unwatched" && !movie.watched);

        const rating = movie.rating || 0;
        const matchesRating =
            selectedRating === "all" ||
            (selectedRating === "without" && rating === 0) ||
            (selectedRating === "3more" && rating >= 3) ||
            (selectedRating === "4more" && rating >= 4) ||
            (selectedRating === "5" && rating === 5);


        const matchesCollection =
            selectedCollection === "all" ||
            (selectedCollection === "none" && !collections.some(c => c.movieIds.includes(movie.id))) ||
            collections.some(c => c.id === selectedCollection && c.movieIds.includes(movie.id));

        return matchesSearch && matchesGenre && matchesStatus && matchesRating && matchesCollection;
    });


    filteredMovies.forEach(function (movie) {
        if (!Array.isArray(movie.reviews)) {
            movie.reviews = [];
        }

        const card = document.createElement("div");
        card.classList.add("movie-card");

        const title = document.createElement("h3");
        title.textContent = movie.title;

        const info = document.createElement("p");
        info.textContent = `${movie.year} - ${movie.genre}`;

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

            star.addEventListener("click", function () {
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
            collections.forEach(c => {
                c.movieIds = c.movieIds.filter(id => id !== movie.id);
            });
            saveMovies();
            saveCollections();
            renderAll();
        });


        const watched = document.createElement("button");
        watched.textContent = movie.watched ? "Не просмотрен" : "Просмотрен";
        watched.addEventListener("click", function () {
            movie.watched = !movie.watched;
            saveMovies();
            renderMovies();
        });

        const editBtn = document.createElement("button");
        editBtn.textContent = "Редактировать";
        editBtn.addEventListener("click", function () {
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

        toggleReviewsBtn.addEventListener("click", function () {
            movie.reviewsCollapsed = !movie.reviewsCollapsed;
            saveMovies();
            renderMovies();
        });

        reviewForm.addEventListener("submit", function (e) {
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

        movie.reviews.forEach(function (review) {
            const item = document.createElement("li");
            item.classList.add("review-item");

            const reviewText = document.createElement("span");
            reviewText.textContent = review.text;

            const deleteReviewBtn = document.createElement("button");
            deleteReviewBtn.type = "button";
            deleteReviewBtn.textContent = "Удалить";
            deleteReviewBtn.classList.add("review-delete");

            deleteReviewBtn.addEventListener("click", function () {
                movie.reviews = movie.reviews.filter(r => r.id !== review.id);
                saveMovies();
                renderMovies();
            });

            item.append(reviewText, deleteReviewBtn);
            reviewList.append(item);
        });

        reviewsSection.append(reviewsHeader, reviewForm, reviewList);

        const movieCollectionsBox = document.createElement("div");
        movieCollectionsBox.classList.add("movie-collections-box");

        const availableCollections = collections.filter(
            c => !c.movieIds.includes(movie.id)
        );

        if (collections.length > 0) {
            const select = document.createElement("select");
            if (availableCollections.length === 0) {
                const opt = document.createElement("option");
                opt.textContent = "Добавлен во все подборки";
                select.append(opt);
                select.disabled = true;
            } else {
                availableCollections.forEach(col => {
                    const opt = document.createElement("option");
                    opt.value = col.id;
                    opt.textContent = col.name;
                    select.append(opt);
                });
            }

            const addToColBtn = document.createElement("button");
            addToColBtn.type = "button";
            addToColBtn.textContent = "В подборку";
            addToColBtn.disabled = availableCollections.length === 0;

            addToColBtn.addEventListener("click", function () {
                const targetCol = collections.find(c => c.id === select.value);
                if (targetCol && !targetCol.movieIds.includes(movie.id)) {
                    targetCol.movieIds.push(movie.id);
                    saveCollections();
                    renderAll();
                }
            });

            movieCollectionsBox.append(select, addToColBtn);
        }

        const movieCollections = collections.filter(c => c.movieIds.includes(movie.id));
        if (movieCollections.length > 0) {
            const tagsWrap = document.createElement("div");
            tagsWrap.classList.add("collection-tags");

            movieCollections.forEach(col => {
                const tag = document.createElement("span");
                tag.classList.add("collection-tag");
                tag.textContent = col.name;

                const removeTagBtn = document.createElement("button");
                removeTagBtn.type = "button";
                removeTagBtn.textContent = "×";
                removeTagBtn.addEventListener("click", function () {
                    col.movieIds = col.movieIds.filter(id => id !== movie.id);
                    saveCollections();
                    renderAll();
                });

                tag.append(removeTagBtn);
                tagsWrap.append(tag);
            });

            movieCollectionsBox.append(tagsWrap);
        }


        card.append(title, info, ratingContainer, deletebtn, watched, editBtn, movieCollectionsBox, reviewsSection);

        movieList.append(card);
    });

    emptyMessage.hidden = movies.length > 0;
    renderStats(filteredMovies);
}

function renderAll() {
    renderCollections();
    renderMovies();
}

renderAll();

