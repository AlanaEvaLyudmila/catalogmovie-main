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

const collectionForm = document.querySelector("#collectionForm");
const collectionNameInput = document.querySelector("#collectionName");
const collectionMessage = document.querySelector("#collectionMessage");
const collectionList = document.querySelector("#collectionList");
const emptyCollections = document.querySelector("#emptyCollections");

const ratingFilter = document.querySelector("#ratingFilter");
const collectionFilter = document.querySelector("#collectionFilter");

const statsBody = document.querySelector("#statsBody");

// sessionStorage.setItem("nameuser", "Анна Иванова");

// const name = sessionStorage.getItem("nameuser");

// console.log(name);

let editingMovie = null;
const rolledReviews = new Set();
const openMovieCollections = new Set();
const expandedCollections = new Set();
const GENRES = ["Фэнтези", "Драма", "Триллер", "Комедия"];

resetButton.addEventListener("click", function () {
    searchInput.value = "";
    genreFilter.value = "all";
    watchedFilter.value = "all";
    ratingFilter.value = "all";
    collectionFilter.value = "all";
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

ratingFilter.addEventListener("change", renderMovies);
collectionFilter.addEventListener("change", renderMovies);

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
            reviews: [],
            collectionIds: []
        };
        movies.push(movie);
    };
    saveMovies();
    renderMovies();

    form.reset();
});

collectionForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const name = collectionNameInput.value.trim();
    collectionMessage.hidden = true;

    if (!name) {
        collectionMessage.textContent = "Введите название подборки.";
        collectionMessage.hidden = false;
        collectionNameInput.focus();
        return;
    }

    const duplicate = collections.some(
        c => c.name.trim().toLowerCase() === name.toLowerCase()
    );
    if (duplicate) {
        collectionMessage.textContent = "Подборка с таким названием уже существует.";
        collectionMessage.hidden = false;
        collectionNameInput.focus();
        return;
    }

    collections.push({ id: crypto.randomUUID(), name: name });
    saveCollections();
    collectionNameInput.value = "";
    renderCollectionFilterOptions();
    renderCollections();
    renderMovies();
});

function saveMovies() {
    localStorage.setItem("movies", JSON.stringify(movies));
}

function normalizeReview(raw) {
    const r = raw && typeof raw === "object" ? raw : {};
    return {
        id: typeof r.id === "string" && r.id ? r.id : crypto.randomUUID(),
        text: typeof r.text === "string" ? r.text : "",
        createdAt: typeof r.createdAt === "number" ? r.createdAt : Date.now()
    };
}

function receiveMovies(raw) {
    const { id, title, year, genre, watched, rating: r, reviews: rawReviews = [], collectionIds } = raw ?? {};

    const cleanRating = (v) => {
        const n = Number(v);
        return Number.isInteger(n) && n >= 1 && n <= 5 ? n : 0;
    };
    const cleanReviews = Array.isArray(rawReviews) ? rawReviews
        .filter(rev => rev && typeof rev.text === "string")
        .map(normalizeReview)
        : [];
    const cleanCollectionIds = Array.isArray(collectionIds)
        ? [...new Set(collectionIds.filter(id => typeof id === "string"))]
        : [];

    return {
        id: id || crypto.randomUUID(),
        title: title || "",
        year: isFinite(year) ? +year : 0,
        genre: genre || "",
        watched: Boolean(watched),
        rating: cleanRating(r),
        reviews: cleanReviews,
        collectionIds: cleanCollectionIds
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

function loadCollections() {
    const saved = localStorage.getItem("collections");
    if (saved === null) return [];
    try {
        const data = JSON.parse(saved);
        if (!Array.isArray(data)) return [];
        return data
            .filter(c => c && typeof c.name === "string" && c.name.trim() !== "")
            .map(c => ({
                id: typeof c.id === "string" && c.id ? c.id : crypto.randomUUID(),
                name: c.name
            }));
    } catch (error) {
        console.error("Ошибка", error);
        return [];
    }
}

function saveCollections() {
    localStorage.setItem("collections", JSON.stringify(collections));
}

let collections = loadCollections();

const validIds = new Set(collections.map(c => c.id));
movies.forEach(movie => {
    movie.collectionIds = movie.collectionIds.filter(id => validIds.has(id));
});

function renderMovies() {
    movieList.innerHTML = "";
    const text = searchInput.value.toLowerCase();

    const selectedGenre = genreFilter.value;
    const selectedStatus = watchedFilter.value;

    const selectedRating = ratingFilter.value || "all";
    const selectedCollection = collectionFilter.value || "all";

    const filteredMovies = movies.filter(function (movie) {

        const matchesSearch = movie.title.toLowerCase().includes(text);

        const matchesGenre = selectedGenre === "all" || movie.genre === selectedGenre;

        const matchesStatus = selectedStatus === "all" ||
            (selectedStatus === "watched" && movie.watched) ||
            (selectedStatus === "unwatched" && !movie.watched);

        let matchesRating = true;
        if (selectedRating === "none") {
            matchesRating = movie.rating === 0;
        } else if (selectedRating === "3") {
            matchesRating = movie.rating >= 3;
        } else if (selectedRating === "4") {
            matchesRating = movie.rating >= 4;
        } else if (selectedRating === "5") {
            matchesRating = movie.rating === 5;
        }

        let matchesCollection = true;
        if (selectedCollection === "none") {
            matchesCollection = movie.collectionIds.length === 0;
        } else if (selectedCollection !== "all") {
            matchesCollection = movie.collectionIds.includes(selectedCollection);
        }

        return matchesSearch && matchesGenre && matchesStatus && matchesRating && matchesCollection;
    });

    filteredMovies.forEach(function (movie) {
        movieList.append(createMovieCard(movie));
    });

    emptyMessage.hidden = filteredMovies.length > 0;
    emptyMessage.textContent = movies.length === 0 ? "Фильмов пока нет. Добавьте первый!" : "Ничего не найдено по заданным фильтрам.";
    renderStats(filteredMovies);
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

        if (editingMovie === movie) {
            editingMovie = null;
            form.querySelector("button[type='submit']").textContent = "Добавить фильм";
        }
        saveMovies();
        renderMovies();
        renderCollections();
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
    card.append(createCollections(movie));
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

function createCollections(movie) {
    const details = document.createElement("details");
    details.classList.add("movie-collections");
    details.open = openMovieCollections.has(movie.id);

    details.addEventListener("toggle", function () {
        if (details.open) openMovieCollections.add(movie.id);
        else openMovieCollections.delete(movie.id);
    });

    const summary = document.createElement("summary");
    summary.textContent = `Подборки (${movie.collectionIds.length})`;
    details.append(summary);

    if (collections.length === 0) {
        const p = document.createElement("p");
        p.classList.add("muted");
        p.textContent = "Подборок пока нет. Создайте подборку в разделе «Мои подборки».";
        details.append(p);
        return details;
    }

    collections.forEach(function (collection) {
        const label = document.createElement("label");
        label.classList.add("collection-check");

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = movie.collectionIds.includes(collection.id);

        checkbox.addEventListener("change", function () {
            if (checkbox.checked) {
                if (!movie.collectionIds.includes(collection.id)) {
                    movie.collectionIds.push(collection.id);
                }
            } else {
                movie.collectionIds = movie.collectionIds.filter(id => id !== collection.id);
            }
            saveMovies();
            renderMovies();
            renderCollections();
            renderCollectionFilterOptions();
        });

        const span = document.createElement("span");
        span.textContent = collection.name;

        label.append(checkbox, span);
        details.append(label);
    });

    return details;
}

function renderCollections() {
    collectionList.innerHTML = "";
    emptyCollections.hidden = collections.length > 0;

    collections.forEach(function (collection) {
        const card = document.createElement("div");
        card.classList.add("collection-card");

        const collectionMovies = movies.filter(m => m.collectionIds.includes(collection.id));

        const header = document.createElement("div");
        header.classList.add("collection-header");

        const name = document.createElement("h3");
        name.textContent = collection.name;

        const count = document.createElement("span");
        count.classList.add("collection-count");
        count.textContent = `Фильмов: ${collectionMovies.length}`;

        header.append(name, count);

        const expanded = expandedCollections.has(collection.id);

        const togglebtn = document.createElement("button");
        togglebtn.type = "button";
        togglebtn.textContent = expanded ? "Скрыть фильмы" : "Показать фильмы";
        togglebtn.addEventListener("click", function () {
            if (expandedCollections.has(collection.id)) expandedCollections.delete(collection.id);
            else expandedCollections.add(collection.id);
            renderCollections();
        });

        const deletebtn = document.createElement("button");
        deletebtn.type = "button";
        deletebtn.classList.add("danger");
        deletebtn.textContent = "Удалить подборку";
        deletebtn.addEventListener("click", function () {
            collections = collections.filter(c => c.id !== collection.id);

            movies.forEach(function (movie) {
                movie.collectionIds = movie.collectionIds.filter(id => id !== collection.id);
            });

            expandedCollections.delete(collection.id);
            saveCollections();
            saveMovies();
            renderCollections();
            renderCollectionFilterOptions();
            renderMovies();
        });

        card.append(header, togglebtn, deletebtn);

        if (expanded) {
            const list = document.createElement("ul");
            list.classList.add("collection-movies");

            if (collectionMovies.length === 0) {
                const li = document.createElement("li");
                li.classList.add("muted");
                li.textContent = "В подборке нет фильмов.";
                list.append(li);
            } else {
                collectionMovies.forEach(function (movie) {
                    const li = document.createElement("li");

                    const title = document.createElement("span");
                    title.textContent = `${movie.title} (${movie.year})`;

                    const removeBtn = document.createElement("button");
                    removeBtn.type = "button";
                    removeBtn.classList.add("danger", "small");
                    removeBtn.textContent = "Убрать";
                    removeBtn.addEventListener("click", function () {
                        movie.collectionIds = movie.collectionIds.filter(id => id !== collection.id);
                        saveMovies();
                        renderCollections();
                        renderMovies();
                    });

                    li.append(title, removeBtn);
                    list.append(li);
                });
            }
            card.append(list);
        }

        collectionList.append(card);
    });
}


function renderCollectionFilterOptions() {
    const current = collectionFilter.value;
    collectionFilter.innerHTML = "";

    const allOption = document.createElement("option");
    allOption.value = "all";
    allOption.textContent = "Все фильмы";

    const noneOption = document.createElement("option");
    noneOption.value = "none";
    noneOption.textContent = "Без подборки";

    collectionFilter.append(allOption, noneOption);

    collections.forEach(function (collection) {
        const option = document.createElement("option");
        option.value = collection.id;
        option.textContent = collection.name;
        collectionFilter.append(option);
    });

    const stillExists = [...collectionFilter.options].some(o => o.value === current);
    collectionFilter.value = stillExists ? current : "all";
}

function renderStats(filteredMovies) {
    statsBody.innerHTML = "";

    const genreSet = new Set(GENRES);
    filteredMovies.forEach(function (movie) {
        if (movie.genre) genreSet.add(movie.genre);
    });

    genreSet.forEach(function (genre) {
        const genreMovies = filteredMovies.filter(m => m.genre === genre);
        const ratedMovies = genreMovies.filter(m => m.rating > 0);
        const reviewsCount = genreMovies.reduce((sum, m) => sum + m.reviews.length, 0);

        const average = ratedMovies.length > 0
            ? ratedMovies.reduce((sum, m) => sum + m.rating, 0) / ratedMovies.length
            : null;

        const row = document.createElement("tr");
        const values = [
            genre,
            String(genreMovies.length),
            String(ratedMovies.length),
            average === null ? "—" : average.toFixed(2),
            String(reviewsCount)
        ];

        values.forEach(function (value) {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.append(cell);
        });

        statsBody.append(row);
    });
}

renderCollectionFilterOptions();
renderCollections();
renderMovies();
