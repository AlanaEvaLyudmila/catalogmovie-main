const form = document.querySelector("#movieForm");

const titleInput = document.querySelector("#title");
const yearInput = document.querySelector('#year');
const genreInput = document.querySelector('#genre');

const movieList = document.querySelector("#movieList");

const emptyMessage = document.querySelector("#emptyMessage");

const searchInput = document.querySelector('#movieSearch');

const genreFilter = document.querySelector('#genreFilter');
const watchedFilter = document.querySelector('#watchedFilter');

const ratingFilter = document.querySelector("#ratingFilter");
const collectionFilter = document.querySelector("#collectionFilter");

const resetButton = document.querySelector('#resetFilter');


// sessionStorage.setItem("nameuser", "Анна Иванова");

// const name = sessionStorage.getItem("nameuser");

// console.log(name);

let editingMovie = null;



resetButton.addEventListener("click", function(){
    searchInput.value = "";
    genreFilter.value = "all";
    watchedFilter.value = "all";
    ratingFilter.value = "all";
    collectionFilter.value = "all";

    renderMovies();
});

genreFilter.addEventListener("change", function(){
    renderMovies();
})

watchedFilter.addEventListener("change", function(){
    renderMovies();
})

ratingFilter.addEventListener("change", renderMovies);
collectionFilter.addEventListener("change", renderMovies);

searchInput.addEventListener("input",function(){
    renderMovies();
})



form.addEventListener("submit", function(event){
    event.preventDefault();

    const title = titleInput.value.trim();
    const year = Number(yearInput.value);
    const genre = genreInput.value;

    if (!title || !Number.isInteger(year) || year < 1800 || year > 2100) {
        return;
    }

    if (editingMovie !== null) {
        editingMovie.title = title;
        editingMovie.year = year;
        editingMovie.genre = genre;

        editingMovie = null;

        form.querySelector("button[type='submit']").textContent = "Добавить фильм";
    }
    else {
        const movie = {
        id: createId(),
        title: title,
        year: year,
        genre: genre,
        watched: false,
        rating: 0,
        reviews: [],
        reviewsHidden: false
        };
        movies.push(movie);
    };


    saveMovies();
    renderMovies();

    form.reset();

    
});


function createId() {
    return globalThis.crypto?.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2);
}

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
let collections = loadCollections();

const collectionForm = document.querySelector("#collectionForm");
const collectionName = document.querySelector("#collectionName");
const collectionList = document.querySelector("#collectionList");
const collectionMessage = document.querySelector("#collectionMessage");

collectionForm.addEventListener("submit", function(event) {
    event.preventDefault();
    const name = collectionName.value.trim();
    if (!name) {
        collectionMessage.textContent = "Введите название подборки.";
        return;
    }
    if (collections.some(c => c.name.toLowerCase() === name.toLowerCase())) {
        collectionMessage.textContent = "Подборка с таким названием уже существует.";
        return;
    }

    collections.push({ id: createId(), name: name, movieIds: [] });
    saveCollections();
    collectionForm.reset();
    collectionMessage.textContent = "";
    renderMovies();
});


function renderMovies(){
    renderCollections();
    renderCollectionFilter();
    movieList.innerHTML = "";


    
    const text = searchInput.value.trim().toLowerCase();

    const selectedGenre = genreFilter.value;
    const selectedStatus = watchedFilter.value;
    const selectedRating = ratingFilter.value;
    const selectedCollection = collectionFilter.value;

    const filteredMovies = movies.filter(function(movie){

        const matchesSearch = movie.title.toLowerCase().includes(text);

        const matchesGenre = selectedGenre === "all" || movie.genre === selectedGenre;

        const matchesStatus = selectedStatus === "all" || 
        (selectedStatus === "watched" && movie.watched) ||
        (selectedStatus === "unwatched" && !movie.watched);

        const rating = movie.rating || 0;
        const matchesRating = selectedRating === "all" ||
            (selectedRating === "none" && rating === 0) ||
            (selectedRating !== "none" && rating >= Number(selectedRating));

        const matchesCollection = selectedCollection === "all" ||
            (selectedCollection === "none" && !collections.some(c => c.movieIds.includes(movie.id))) ||
            collections.some(c => c.id === selectedCollection && c.movieIds.includes(movie.id));

        return matchesSearch && matchesGenre && matchesStatus && matchesRating && matchesCollection;
    });

    filteredMovies.forEach(function(movie) {
        const editBtn = document.createElement("button");
        const card = document.createElement("div");

        card.classList.add("movie-card");

        const title = document.createElement("h3");
        title.textContent = movie.title;

        const info = document.createElement("p");
        info.textContent = `${movie.year} - ${movie.genre}`;

        const deletebtn = document.createElement("button");

        const watched = document.createElement("button");

        editBtn.textContent = "Редактировать";

        editBtn.addEventListener("click", function(){
            editingMovie = movie;
            titleInput.value = movie.title;
            yearInput.value = movie.year;
            genreInput.value = movie.genre;

            form.querySelector("button[type='submit']").textContent = "Сохранить изменения";

            titleInput.focus();
        });

        watched.textContent = movie.watched ? "Не просмотрен": "Просмотрен";

        watched.addEventListener("click", function(){
            movie.watched = !movie.watched;
            saveMovies();

            renderMovies();
        })

        deletebtn.textContent = "X";

        card.append(title, info, deletebtn, watched, editBtn);

        deletebtn.addEventListener("click",() => {
            // movies.splice(index, 1);
            movies = movies.filter(m => m.id !== movie.id);
            collections.forEach(function(collection) {
                collection.movieIds = collection.movieIds.filter(id => id !== movie.id);
            });
            saveCollections();
            if (editingMovie === movie) {
                editingMovie = null;
                form.reset();
                form.querySelector("button[type='submit']").textContent = "Добавить фильм";
            }
            renderMovies();
            saveMovies();
        });

        card.append(createRating(movie), createReviews(movie), createMovieCollections(movie));
        movieList.append(card);
    });

    emptyMessage.hidden = filteredMovies.length > 0;
    emptyMessage.textContent = movies.length === 0
        ? "Фильмов пока нет. Добавьте первый!"
        : "По выбранным фильтрам ничего не найдено.";
    renderStatistics(filteredMovies);
}


// Задание 1. Оценка фильма
function createRating(movie) {
    const block = document.createElement("div");
    block.className = "rating";
    const label = document.createElement("span");
    label.textContent = movie.rating ? "Оценка: " + movie.rating + "/5" : "Без оценки";
    block.append(label);

    for (let i = 1; i <= 5; i++) {
        const star = document.createElement("button");
        star.type = "button";
        star.className = "star";
        star.textContent = i <= (movie.rating || 0) ? "★" : "☆";
        star.classList.toggle("selected", i <= (movie.rating || 0));
        star.setAttribute("aria-label", "Оценить на " + i + " из 5");
        star.setAttribute("aria-pressed", String(movie.rating === i));
        star.addEventListener("click", function() {
            movie.rating = movie.rating === i ? 0 : i;
            saveMovies();
            renderMovies();
        });
        block.append(star);
    }
    return block;
}

// Задание 2. Отзывы
function createReviews(movie) {
    const block = document.createElement("section");
    block.className = "reviews";
    const reviews = movie.reviews || [];

    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.textContent = (movie.reviewsHidden ? "Показать" : "Скрыть") + " отзывы (" + reviews.length + ")";
    toggle.setAttribute("aria-expanded", String(!movie.reviewsHidden));
    const list = document.createElement("div");
    list.className = "review-list";
    list.hidden = Boolean(movie.reviewsHidden);

    toggle.addEventListener("click", function() {
        movie.reviewsHidden = !movie.reviewsHidden;
        saveMovies();
        list.hidden = movie.reviewsHidden;
        toggle.textContent = (movie.reviewsHidden ? "Показать" : "Скрыть") + " отзывы (" + reviews.length + ")";
        toggle.setAttribute("aria-expanded", String(!movie.reviewsHidden));
    });

    if (reviews.length === 0) {
        const message = document.createElement("p");
        message.textContent = "Отзывов пока нет.";
        list.append(message);
    }

    reviews.forEach(function(review) {
        const item = document.createElement("div");
        item.className = "review-item";
        const text = document.createElement("p");
        text.textContent = review.text;
        const remove = document.createElement("button");
        remove.type = "button";
        remove.textContent = "Удалить отзыв";
        remove.addEventListener("click", function() {
            movie.reviews = reviews.filter(r => r.id !== review.id);
            saveMovies();
            renderMovies();
        });
        item.append(text, remove);
        list.append(item);
    });

    const reviewForm = document.createElement("form");
    const input = document.createElement("textarea");
    input.placeholder = "Напишите отзыв...";
    input.setAttribute("aria-label", "Новый отзыв");
    input.required = true;
    input.rows = 2;
    const send = document.createElement("button");
    send.type = "submit";
    send.textContent = "Отправить отзыв";

    reviewForm.addEventListener("submit", function(event) {
        event.preventDefault();
        const text = input.value.trim();
        if (!text) {
            input.setCustomValidity("Введите текст отзыва.");
            input.reportValidity();
            return;
        }
        movie.reviews = [{ id: createId(), text: text }, ...reviews];
        movie.reviewsHidden = false;
        saveMovies();
        renderMovies();
    });
    input.addEventListener("input", function() {
        input.setCustomValidity("");
    });
    reviewForm.append(input, send);
    block.append(toggle, list, reviewForm);
    return block;
}

// Задание 3. Подборки
function loadCollections() {
    try {
        const data = JSON.parse(localStorage.getItem("collections"));
        return Array.isArray(data) ? data : [];
    } catch (error) {
        return [];
    }
}

function saveCollections() {
    localStorage.setItem("collections", JSON.stringify(collections));
}

function renderCollections() {
    collectionList.innerHTML = "";
    if (collections.length === 0) {
        collectionList.textContent = "Подборок пока нет.";
    }

    collections.forEach(function(collection) {
        const row = document.createElement("div");
        row.className = "collection-row";

        const name = document.createElement("strong");
        name.textContent = collection.name + " (" + collection.movieIds.length + ")";
        const remove = document.createElement("button");
        remove.type = "button";
        remove.textContent = "Удалить подборку";
        remove.addEventListener("click", function() {
            collections = collections.filter(c => c.id !== collection.id);
            saveCollections();
            collectionMessage.textContent = "";
            renderMovies();
        });

        row.append(name, remove);
        collectionList.append(row);
    });
}

function createMovieCollections(movie) {
    const block = document.createElement("section");
    block.className = "movie-collections";
    const label = document.createElement("p");
    label.textContent = "Подборки фильма:";
    block.append(label);

    if (collections.length === 0) {
        block.append("Сначала создайте подборку.");
    }

    collections.forEach(function(collection) {
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = collection.movieIds.includes(movie.id);

        checkbox.addEventListener("change", function() {
            if (checkbox.checked && !collection.movieIds.includes(movie.id)) {
                collection.movieIds.push(movie.id);
            } else if (!checkbox.checked) {
                collection.movieIds = collection.movieIds.filter(id => id !== movie.id);
            }
            saveCollections();
            renderMovies();
        });

        const option = document.createElement("label");
        option.append(checkbox, collection.name);
        block.append(option);
    });
    return block;
}

// Задание 4. Обновление списка подборок в фильтре
function renderCollectionFilter() {
    const oldValue = collectionFilter.value;
    collectionFilter.replaceChildren(
        new Option("Все подборки", "all"),
        new Option("Без подборки", "none")
    );
    collections.forEach(function(collection) {
        collectionFilter.append(new Option(collection.name, collection.id));
    });

    // Если выбранная подборка удалена, возвращаемся ко всем фильмам.
    collectionFilter.value = Array.from(collectionFilter.options).some(o => o.value === oldValue)
        ? oldValue : "all";
}

// Задание 5. Статистика по текущему списку фильмов
function renderStatistics(filteredMovies) {
    const statsBody = document.querySelector("#statsBody");
    statsBody.innerHTML = "";
    const genres = Array.from(genreInput.options).map(option => option.value);

    genres.forEach(function(genre) {
        const genreMovies = filteredMovies.filter(movie => movie.genre === genre);
        const ratedMovies = genreMovies.filter(movie => movie.rating > 0);
        const ratingSum = ratedMovies.reduce((sum, movie) => sum + movie.rating, 0);
        const average = ratedMovies.length > 0
            ? (ratingSum / ratedMovies.length).toFixed(2)
            : "—";
        const reviewsCount = genreMovies.reduce((sum, movie) => sum + (movie.reviews || []).length, 0);

        const row = document.createElement("tr");
        const values = [genre, genreMovies.length, ratedMovies.length, average, reviewsCount];
        values.forEach(function(value, index) {
            const cell = document.createElement(index === 0 ? "th" : "td");
            if (index === 0) {
                cell.scope = "row";
            }
            cell.textContent = value;
            row.append(cell);
        });
        statsBody.append(row);
    });
}

renderMovies();