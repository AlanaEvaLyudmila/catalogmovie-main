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

const collectionForm = document.querySelector("#collectionForm");
const collectionNameInput = document.querySelector("#collectionName");
const collectionsList = document.querySelector("#collectionsList");

const statsBody = document.querySelector("#statsBody");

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
});

watchedFilter.addEventListener("change", function(){
    renderMovies();
});

searchInput.addEventListener("input",function(){
    renderMovies();
});

ratingFilter.addEventListener("change", function(){
    renderMovies();
});

collectionFilter.addEventListener("change", function(){
    renderMovies();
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
        rating: 0,
        reviews: [],
        isReviewsOpen: false
        };
        movies.push(movie);
    };


    saveMovies();
    renderMovies();
    renderCollections();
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


collectionForm.addEventListener("submit", function(event){
    event.preventDefault();

    const colName = collectionNameInput.value.trim();
    if (colName === "") {
        return;
    }

    for (let i = 0; i < collections.length; i++) {
        if (collections[i].name.toLowerCase() === colName.toLowerCase()) {
            return;
        }
    }

    const newCollection = {
        id: String(Date.now()),
        name: colName,
        movieIds: []
    };

    collections.push(newCollection);
    saveCollections();
    renderCollections();
    updateCollectionFilter()
    renderMovies();

    collectionForm.reset();
});

function saveCollections(){
    localStorage.setItem("collections", JSON.stringify(collections));
}

function loadCollections(){
    const saved = localStorage.getItem("collections");
    if (saved === null) return [];

    try {
        const data = JSON.parse(saved);
        return Array.isArray(data) ? data : [];
    } catch(error){
        console.error("Ошибка", error);
        return [];
    }
}

let collections = loadCollections();


function renderMovies(){
    movieList.innerHTML = "";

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
        const movieRating = movie.rating || 0;
        let matchesRating = false;

        if (selectedRating === "all") {
            matchesRating = true;
        } else if (selectedRating === "none") {
            matchesRating = movieRating === 0;
        } else if (selectedRating === "3") {
            matchesRating = movieRating >= 3;
        } else if (selectedRating === "4") {
            matchesRating = movieRating >= 4;
        } else if (selectedRating === "5") {
            matchesRating = movieRating === 5;
        }

        let matchesCollection = false;

        if (selectedCollection === "all") {
            matchesCollection = true;
        } else if (selectedCollection === "none") {
            //проверяем что фильма НЕТ ни в одной подборке
            let inAnyCollection = false;
            for (let i = 0; i < collections.length; i++) {
                if (collections[i].movieIds.indexOf(movie.id) !== -1) {
                    inAnyCollection = true;
                    break;
                }
            }
            matchesCollection = !inAnyCollection;
        } else {
            //проверяем что фильм ЕСТЬ в выбранной подборке
            for (let i = 0; i < collections.length; i++) {
                if (collections[i].id === selectedCollection) {
                    if (collections[i].movieIds.indexOf(movie.id) !== -1) {
                        matchesCollection = true;
                    }
                    break;
                }
            }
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

        const ratingBox = document.createElement("div");
        const currentRating = movie.rating || 0;

        for (let i = 1; i <= 5; i++) {
            const star = document.createElement("span");
            star.textContent = "★";
            star.classList.add("star");

            if (i <= currentRating) {
                star.classList.add("active");
            }

            star.addEventListener("click", function() {
                if (currentRating === i) {
                    movie.rating = 0;
                } else {
                    movie.rating = i;
                }

                saveMovies();
                renderMovies();
            });

            ratingBox.append(star);
        }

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

        const watched = document.createElement("button");
        watched.textContent = movie.watched ? "Не просмотрен": "Просмотрен";

        watched.addEventListener("click", function(){
            movie.watched = !movie.watched;
            saveMovies();
            renderMovies();
        })

        const deletebtn = document.createElement("button");
        deletebtn.textContent = "X";

        deletebtn.addEventListener("click",() => {
            movies = movies.filter(m => m.id !== movie.id);

            for (let i = 0; i < collections.length; i++) {
                collections[i].movieIds = collections[i].movieIds.filter(function(id) {
                    return id !== movie.id;
                });
            }

            saveMovies();
            saveCollections();
            renderMovies();
            renderCollections();
        });

        if (!movie.reviews) {
            movie.reviews = [];
        }

        const reviewsSection = document.createElement("div");
        reviewsSection.classList.add("reviews-section");

        const reviewsHeader = document.createElement("div");

        const reviewsCount = document.createElement("span");
        reviewsCount.textContent = `Отзывы (${movie.reviews.length}) `;

        const toggleBtn = document.createElement("button");
        toggleBtn.textContent = movie.isReviewsOpen ? "Свернуть" : "Развернуть";

        toggleBtn.addEventListener("click", function() {
            movie.isReviewsOpen = !movie.isReviewsOpen;
            saveMovies();
            renderMovies();
        });

        reviewsHeader.append(reviewsCount, toggleBtn);

        const reviewForm = document.createElement("div");

        const reviewInput = document.createElement("input");
        reviewInput.type = "text";
        reviewInput.placeholder = "Напишите отзыв";

        const addReviewBtn = document.createElement("button");
        addReviewBtn.textContent = "Отправить";

        addReviewBtn.addEventListener("click", function() {
            const text = reviewInput.value.trim();//trim убирает пробелы по краям(чтобы не было пустого отзыва) 

            if (text === "") {
                return;
            }

            movie.reviews.unshift(text);
            movie.isReviewsOpen = true;

            saveMovies();
            renderMovies();
        });

        reviewForm.append(reviewInput, addReviewBtn);

        const reviewsList = document.createElement("ul");
        reviewsList.hidden = !movie.isReviewsOpen;

        movie.reviews.forEach(function(reviewText, index) {
            const li = document.createElement("li");
            li.textContent = reviewText + " ";

            const delReviewBtn = document.createElement("button");
            delReviewBtn.textContent = "Удалить";

            delReviewBtn.addEventListener("click", function() {
                movie.reviews.splice(index, 1);
                saveMovies();
                renderMovies();
            });

            li.append(delReviewBtn);
            reviewsList.append(li);
        });


        const collectionBox = document.createElement("div");

        if (collections.length > 0) {
            const colSelect = document.createElement("select");

            for (let i = 0; i < collections.length; i++) {
                const option = document.createElement("option");
                option.value = collections[i].id;
                option.textContent = collections[i].name;
                colSelect.append(option);
            }

            const addToColBtn = document.createElement("button");
            addToColBtn.textContent = "В подборку";

            addToColBtn.addEventListener("click", function(){
                const selectedColId = colSelect.value;

                for (let i = 0; i < collections.length; i++) {
                    if (collections[i].id === selectedColId) {
                        if (collections[i].movieIds.indexOf(movie.id) !== -1) {
                            return;
                        }

                        collections[i].movieIds.push(movie.id);
                        saveCollections();
                        renderCollections();
                        break;
                    }
                }
            });

            collectionBox.append(colSelect, addToColBtn);
        }


        reviewsSection.append(reviewsHeader, reviewForm, reviewsList);
        card.append(title, info, ratingBox, deletebtn, watched, editBtn, reviewsSection, collectionBox );
        movieList.append(card);
    });

    emptyMessage.hidden = movies.length > 0;
    renderStats(filteredMovies);
}


function renderCollections(){
    collectionsList.innerHTML = "";

    if (collections.length === 0) {
        const emptyText = document.createElement("p");
        emptyText.textContent = "Подборок пока нет.";
        collectionsList.append(emptyText);
        return;
    }

    for (let i = 0; i < collections.length; i++) {
        const col = collections[i];

        const colCard = document.createElement("div");
        colCard.classList.add("movie-card");

        const title = document.createElement("h3");
        title.textContent = `${col.name} (фильмов: ${col.movieIds.length})`;

        const delColBtn = document.createElement("button");
        delColBtn.textContent = "Удалить подборку";

        delColBtn.addEventListener("click", function(){
            collections.splice(i, 1);
            saveCollections();
            renderCollections();
            updateCollectionFilter();
            renderMovies();
        });

        const list = document.createElement("ul");

        for (let j = 0; j < col.movieIds.length; j++) {
            const movieId = col.movieIds[j];

            let foundMovie = null;
            for (let k = 0; k < movies.length; k++) {
                if (movies[k].id === movieId) {
                    foundMovie = movies[k];
                    break;
                }
            }

            if (foundMovie !== null) {
                const li = document.createElement("li");
                li.textContent = `${foundMovie.title} (${foundMovie.year}) `;

                const removeMovieBtn = document.createElement("button");
                removeMovieBtn.textContent = "Убрать";

                removeMovieBtn.addEventListener("click", function(){
                    col.movieIds.splice(j, 1);
                    saveCollections();
                    renderCollections();
                });

                li.append(removeMovieBtn);
                list.append(li);
            }
        }

        colCard.append(title, delColBtn, list);
        collectionsList.append(colCard);
    }
}

function updateCollectionFilter() {
    const currentValue = collectionFilter.value;
    collectionFilter.innerHTML = "";

    const allOption = document.createElement("option");
    allOption.value = "all";
    allOption.textContent = "Все подборки";

    const noneOption = document.createElement("option");
    noneOption.value = "none";
    noneOption.textContent = "Без подборки";

    collectionFilter.append(allOption, noneOption);

    for (let i = 0; i < collections.length; i++) {
        const option = document.createElement("option");
        option.value = collections[i].id;
        option.textContent = collections[i].name;
        collectionFilter.append(option);
    }

    collectionFilter.value = currentValue;
    if (collectionFilter.value === "") {
        collectionFilter.value = "all";
    }
}

function renderStats(moviesList) {
    statsBody.innerHTML = "";

    const genres = ["Фэнтези", "Драма", "Триллер", "Комедия"];

    for (let i = 0; i < genres.length; i++) {
        const currentGenre = genres[i];

        let totalMovies = 0;
        let ratedMovies = 0;
        let ratingSum = 0;
        let totalReviews = 0;

        for (let j = 0; j < moviesList.length; j++) {
            const movie = moviesList[j];

            if (movie.genre === currentGenre) {
                totalMovies++;

                const rating = movie.rating || 0;
                if (rating > 0) {
                    ratedMovies++;
                    ratingSum = ratingSum + rating;
                }

                if (movie.reviews) {
                    totalReviews = totalReviews + movie.reviews.length;
                }
            }
        }

        let averageRating = "0";
        if (ratedMovies > 0) {
            averageRating = (ratingSum / ratedMovies).toFixed(1);//toFixed(1) округляет до 1 знака после запятой
        }

        const tr = document.createElement("tr");

        const tdGenre = document.createElement("td");
        tdGenre.textContent = currentGenre;

        const tdTotal = document.createElement("td");
        tdTotal.textContent = totalMovies;

        const tdRated = document.createElement("td");
        tdRated.textContent = ratedMovies;

        const tdAverage = document.createElement("td");
        tdAverage.textContent = averageRating;

        const tdReviews = document.createElement("td");
        tdReviews.textContent = totalReviews;

        tr.append(tdGenre, tdTotal, tdRated, tdAverage, tdReviews);
        statsBody.append(tr);
    }
}

renderCollections();
updateCollectionFilter();
renderMovies();