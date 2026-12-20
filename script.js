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
const collectionFilter = document.querySelector('#collectionFilter');

const genreStatsBody = document.querySelector("#genreStatsBody");

const resetButton = document.querySelector('#resetFilter');


// sessionStorage.setItem("nameuser", "Анна Иванова");

// const name = sessionStorage.getItem("nameuser");

// console.log(name);

let editingMovie = null;
let collections = loadCollections();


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

searchInput.addEventListener("input",function(){
    renderMovies();
})

ratingFilter.addEventListener("change", function () {
    renderMovies();
});

collectionFilter.addEventListener("change", function () {
    renderMovies();
});


const collectionForm = document.querySelector("#collectionForm");
const collectionNameInput = document.querySelector("#collectionName");
const collectionList = document.querySelector("#collectionList");
const collectionMessage = document.querySelector("#collectionMessage");

collectionForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const name = collectionNameInput.value.trim();

    if (name === "") {
        return;
    }

    const exists = collections.some(function (c) {
        return c.name.toLowerCase() === name.toLowerCase();
    });

    if (exists) {
        alert("Подборка с таким названием уже есть");
        return;
    }

    collections.push({
        id: Date.now(),
        name: name,
        movies: []
    });

    saveCollections();
    renderCollections();
    collectionForm.reset();
});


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
        rating: null,
        reviews: []   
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

    const editBtn = document.createElement("button");

    
    const text = searchInput.value.toLowerCase();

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

        let matchesRating = true;

        if (selectedRating === "none") {
            matchesRating = !movie.rating;
        } else if (selectedRating !== "all") {
            matchesRating = movie.rating >= Number(selectedRating);
        }

        let matchesCollection = true;

        if (selectedCollection === "none") {
            const inAny = collections.some(function (c) {
                return c.movies.includes(movie.id);
            });
            matchesCollection = !inAny;
        } else if (selectedCollection !== "all") {
            const collection = collections.find(function (c) {
                return String(c.id) === String(selectedCollection);
            });
            matchesCollection = collection ? collection.movies.includes(movie.id) : false;
        }

        return matchesSearch && matchesGenre && matchesStatus && matchesRating && matchesCollection;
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

            renderMovies();
        })

        deletebtn.textContent = "X";
        deletebtn.classList.add("delete-btn");

        const starsContainer = document.createElement("div");
        starsContainer.classList.add("stars");

        for (let i = 1; i <= 5; i++) {
            const star = document.createElement("span");
            star.classList.add("star");
            star.textContent = "★";
            star.dataset.value = i;

            if (movie.rating && i <= movie.rating) {
                star.classList.add("active");
            }

            star.addEventListener("click", function () {
                if (movie.rating === i) {
                    movie.rating = null;
                } else {
                    movie.rating = i;
                }
                saveMovies();
                renderMovies();
            });

            starsContainer.append(star);
        }

        if (!Array.isArray(movie.reviews)) {
            movie.reviews = [];
        }

        const reviewsBlock = document.createElement("div");
        reviewsBlock.classList.add("reviews");

        const reviewsHeader = document.createElement("div");
        reviewsHeader.classList.add("reviews-header");

        const reviewsCount = document.createElement("span");
        reviewsCount.classList.add("reviews-count");
        reviewsCount.textContent = `Отзывы: ${movie.reviews.length}`;

        const toggleBtn = document.createElement("button");
        toggleBtn.type = "button";
        toggleBtn.classList.add("toggle-reviews");
        toggleBtn.textContent = "Свернуть";

        reviewsHeader.append(reviewsCount, toggleBtn);

        const reviewsList = document.createElement("div");
        reviewsList.classList.add("reviews-list");

        movie.reviews.forEach(function (review) {
            const reviewItem = document.createElement("div");
            reviewItem.classList.add("review-item");

            const reviewText = document.createElement("span");
            reviewText.classList.add("review-text");
            reviewText.textContent = review.text;

            const deleteReviewBtn = document.createElement("button");
            deleteReviewBtn.type = "button";
            deleteReviewBtn.classList.add("delete-btn");
            deleteReviewBtn.textContent = "X";
            deleteReviewBtn.addEventListener("click", function () {
                movie.reviews = movie.reviews.filter(r => r.id !== review.id);
                saveMovies();
                renderMovies();
            });

            reviewItem.append(reviewText, deleteReviewBtn);
            reviewsList.append(reviewItem);
        });

        const reviewForm = document.createElement("div");
        reviewForm.classList.add("review-form");

        const reviewInput = document.createElement("input");
        reviewInput.type = "text";
        reviewInput.classList.add("review-input");
        reviewInput.placeholder = "Написать отзыв...";

        const sendReviewBtn = document.createElement("button");
        sendReviewBtn.type = "button";
        sendReviewBtn.classList.add("send-review");
        sendReviewBtn.textContent = "Отправить";

        sendReviewBtn.addEventListener("click", function () {
            const text = reviewInput.value.trim();
            if (text === "") {
                return;
            }
            movie.reviews.unshift({
                id: Date.now(),
                text: text
            });
            saveMovies();
            renderMovies();
        });

        reviewForm.append(reviewInput, sendReviewBtn);

        toggleBtn.addEventListener("click", function () {
        const isHidden = reviewsList.hidden;
        reviewsList.hidden = !isHidden;
        reviewForm.hidden = !isHidden;
        toggleBtn.textContent = isHidden ? "Свернуть" : "Развернуть";
        });

        reviewsBlock.append(reviewsHeader, reviewsList, reviewForm);

        card.append(title, starsContainer, info, deletebtn, watched, editBtn, reviewsBlock);

        deletebtn.addEventListener("click",() => {
            // movies.splice(index, 1);
            movies = movies.filter(m => m.id !== movie.id);
            renderMovies();
            saveMovies();
        });

        movieList.append(card);

        emptyMessage.hidden = movies.length > 0;
    })
    renderCollections();
    renderGenreStats(filteredMovies);
}



function saveCollections() {
    localStorage.setItem("collections", JSON.stringify(collections));
}

function loadCollections() {
    const saved = localStorage.getItem("collections");

    if (saved === null) {
        return [];
    }

    try {
        const data = JSON.parse(saved);
        return Array.isArray(data) ? data : [];
    }
    catch (error) {
        console.error("Ошибка", error);
        return [];
    }
}




function renderCollections() {
    collectionList.innerHTML = "";

    collectionMessage.hidden = collections.length > 0;

    collections.forEach(function (collection) {
        const card = document.createElement("div");
        card.classList.add("collection-card");

        const name = document.createElement("h3");
        name.textContent = collection.name;

        const count = document.createElement("p");
        count.textContent = `Фильмов: ${collection.movies.length}`;

        const deleteBtn = document.createElement("button");
        deleteBtn.type = "button";
        deleteBtn.textContent = "Удалить подборку";

        deleteBtn.addEventListener("click", function () {
            collections = collections.filter(function (c) {
                return c.id !== collection.id;
            });
            saveCollections();
            renderCollections();
        });

        const select = document.createElement("select");

        movies.forEach(function (movie) {
            const option = document.createElement("option");
            option.value = movie.id;
            option.textContent = movie.title;
            select.append(option);
        });

        const addBtn = document.createElement("button");
        addBtn.type = "button";
        addBtn.textContent = "Добавить фильм";

        addBtn.addEventListener("click", function () {
            const movieId = select.value;

            const already = collection.movies.includes(movieId);

            if (already) {
                alert("Этот фильм уже есть в подборке");
                return;
            }

            collection.movies.push(movieId);
            saveCollections();
            renderCollections();
        });

        const moviesList = document.createElement("div");

        collection.movies.forEach(function (movieId) {
            const movie = movies.find(function (m) {
                return m.id === movieId;
            });

            if (!movie) {
                return;
            }

            const item = document.createElement("div");
            item.classList.add("collection-movie");

            const title = document.createElement("span");
            title.textContent = movie.title;

            const removeBtn = document.createElement("button");
            removeBtn.type = "button";
            removeBtn.textContent = "X";
            removeBtn.classList.add("delete-btn");

            removeBtn.addEventListener("click", function () {
                collection.movies = collection.movies.filter(function (id) {
                    return id !== movieId;
                });
                saveCollections();
                renderCollections();
            });

            item.append(title, removeBtn);
            moviesList.append(item);
        });

        card.append(name, count, deleteBtn, select, addBtn, moviesList);
        collectionList.append(card);
    });
    updateCollectionFilter();
}

function updateCollectionFilter() {
    const current = collectionFilter.value;

    collectionFilter.innerHTML = `
        <option value="all">Все фильмы</option>
        <option value="none">Без подборки</option>
    `;

    collections.forEach(function (collection) {
        const option = document.createElement("option");
        option.value = collection.id;
        option.textContent = collection.name;
        collectionFilter.append(option);
    });

    const stillExists = Array.from(collectionFilter.options).some(function (o) {
        return o.value === current;
    });
    collectionFilter.value = stillExists ? current : "all";
}

function renderGenreStats(list) {
    genreStatsBody.innerHTML = "";

    const genres = ["Фэнтези", "Драма", "Триллер", "Комедия"];

    genres.forEach(function (genre) {
        const genreMovies = list.filter(function (movie) {
            return movie.genre === genre;
        });

        const total = genreMovies.length;

        const rated = genreMovies.filter(function (movie) {
            return movie.rating;
        });

        const ratedCount = rated.length;

        let average = "—";

        if (ratedCount > 0) {
            let sum = 0;
            rated.forEach(function (movie) {
                sum = sum + movie.rating;
            });
            average = (sum / ratedCount).toFixed(1);
        }

        let reviewsCount = 0;
        genreMovies.forEach(function (movie) {
            if (Array.isArray(movie.reviews)) {
                reviewsCount = reviewsCount + movie.reviews.length;
            }
        });

        const row = document.createElement("tr");

        const values = [genre, total, ratedCount, average, reviewsCount];

        values.forEach(function (value) {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.append(cell);
        });

        genreStatsBody.append(row);
    });
}

renderCollections();
renderMovies();
updateCollectionFilter();