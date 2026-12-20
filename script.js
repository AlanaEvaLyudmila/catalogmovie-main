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

const resetButton = document.querySelector('#resetFilter');

const collectionForm = document.querySelector('#collectionForm');
const collectionNameInput = document.querySelector('#collectionName');
const collectionList = document.querySelector('#collectionList');
const collectionsEmpty = document.querySelector('#collectionsEmpty');

const statsBody = document.querySelector('#statsBody');

const genres = ["Фэнтези", "Драма", "Триллер", "Комедия"];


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

ratingFilter.addEventListener("change", function(){
    renderMovies();
})

collectionFilter.addEventListener("change", function(){
    renderMovies();
})

searchInput.addEventListener("input",function(){
    renderMovies();
})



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
        reviewsHidden: false
        };
        movies.push(movie);
    };


    saveMovies();
    renderCollections();
    renderMovies();

    form.reset();


});


collectionForm.addEventListener("submit", function(event){
    event.preventDefault();

    const name = collectionNameInput.value.trim();

    if (name === ""){
        alert("Введите название подборки");
        return;
    }

    const exists = collections.some(function(c){
        return c.name.toLowerCase() === name.toLowerCase();
    });

    if (exists){
        alert("Подборка с таким названием уже есть");
        return;
    }

    collections.push({
        id: crypto.randomUUID(),
        name: name,
        movieIds: []
    });

    saveCollections();
    renderCollections();
    renderMovies();

    collectionForm.reset();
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

        if (!Array.isArray(data)){
            return [];
        }

        data.forEach(function(movie){
            if (movie.rating === undefined){
                movie.rating = 0;
            }
            if (!Array.isArray(movie.reviews)){
                movie.reviews = [];
            }
            if (movie.reviewsHidden === undefined){
                movie.reviewsHidden = false;
            }
        });

        return data;
    }

    catch(error){
        console.error("Ошибка", error);
        return [];
    }

}


function saveCollections(){
    localStorage.setItem("collections", JSON.stringify(collections));
}


function loadCollections(){
    const saved = localStorage.getItem("collections");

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

function isInCollection(movieId){
    return collections.some(function(c){
        return c.movieIds.includes(movieId);
    });
}

function createStars(movie){
    const stars = document.createElement("div");

    for (let i = 1; i <= 5; i++){
        const star = document.createElement("button");
        star.type = "button";
        star.textContent = "★";
        star.classList.add("star");

        if (i <= movie.rating){
            star.classList.add("active");
        }

        star.addEventListener("click", function(){
            if (movie.rating === i){
                movie.rating = 0;
            }
            else {
                movie.rating = i;
            }

            saveMovies();
            renderMovies();
        });

        stars.append(star);
    }

    return stars;
}

function createReviews(movie){
    const box = document.createElement("div");
    box.classList.add("reviews");

    const header = document.createElement("span");
    header.textContent = `Отзывы: ${movie.reviews.length}`;

    const toggleBtn = document.createElement("button");
    toggleBtn.type = "button";
    toggleBtn.textContent = movie.reviewsHidden ? "Развернуть" : "Свернуть";

    toggleBtn.addEventListener("click", function(){
        movie.reviewsHidden = !movie.reviewsHidden;

        saveMovies();
        renderMovies();
    });

    const reviewInput = document.createElement("input");
    reviewInput.type = "text";
    reviewInput.placeholder = "Ваш отзыв...";

    const sendBtn = document.createElement("button");
    sendBtn.type = "button";
    sendBtn.textContent = "Отправить";

    sendBtn.addEventListener("click", function(){
        const text = reviewInput.value.trim();

        if (text === ""){
            alert("Нельзя отправить пустой отзыв");
            return;
        }

        movie.reviews.unshift({
            id: crypto.randomUUID(),
            text: text
        });

        saveMovies();
        renderMovies();
    });

    box.append(header, toggleBtn, reviewInput, sendBtn);

    if (!movie.reviewsHidden){
        movie.reviews.forEach(function(review){
            const item = document.createElement("div");
            item.classList.add("review");

            const text = document.createElement("span");
            text.textContent = review.text;

            const deleteReview = document.createElement("button");
            deleteReview.type = "button";
            deleteReview.textContent = "Удалить";

            deleteReview.addEventListener("click", function(){
                movie.reviews = movie.reviews.filter(r => r.id !== review.id);

                saveMovies();
                renderMovies();
            });

            item.append(text, deleteReview);
            box.append(item);
        });
    }

    return box;
}

function createCollectionControls(movie){
    const box = document.createElement("div");

    if (collections.length === 0){
        const note = document.createElement("p");
        note.textContent = "Создайте подборку, чтобы добавить в неё фильм";
        box.append(note);

        return box;
    }

    const select = document.createElement("select");

    collections.forEach(function(collection){
        const option = document.createElement("option");
        option.value = collection.id;
        option.textContent = collection.name;
        select.append(option);
    });

    const addBtn = document.createElement("button");
    addBtn.type = "button";
    addBtn.textContent = "В подборку";

    addBtn.addEventListener("click", function(){
        const collection = collections.find(c => c.id === select.value);

        if (collection.movieIds.includes(movie.id)){
            alert("Этот фильм уже есть в подборке");
            return;
        }

        collection.movieIds.push(movie.id);

        saveCollections();
        renderCollections();
        renderMovies();
    });

    box.append(select, addBtn);

    return box;
}

function renderCollections(){
    collectionList.innerHTML = "";

    collectionsEmpty.hidden = collections.length > 0;

    collections.forEach(function(collection){
        const box = document.createElement("div");
        box.classList.add("collection");

        const title = document.createElement("h3");
        title.textContent = `${collection.name} (фильмов: ${collection.movieIds.length})`;

        const deleteCollection = document.createElement("button");
        deleteCollection.type = "button";
        deleteCollection.textContent = "Удалить подборку";

        deleteCollection.addEventListener("click", function(){
            collections = collections.filter(c => c.id !== collection.id);

            saveCollections();
            renderCollections();
            renderMovies();
        });

        box.append(title, deleteCollection);

        collection.movieIds.forEach(function(movieId){
            const movie = movies.find(m => m.id === movieId);

            if (movie === undefined){
                return;
            }

            const row = document.createElement("div");

            const name = document.createElement("span");
            name.textContent = `${movie.title} (${movie.year})`;

            const removeBtn = document.createElement("button");
            removeBtn.type = "button";
            removeBtn.textContent = "Убрать";

            removeBtn.addEventListener("click", function(){
                collection.movieIds = collection.movieIds.filter(id => id !== movieId);

                saveCollections();
                renderCollections();
                renderMovies();
            });

            row.append(name, removeBtn);
            box.append(row);
        });

        collectionList.append(box);
    });
}

function renderStats(list){
    statsBody.innerHTML = "";

    genres.forEach(function(genre){
        const genreMovies = list.filter(m => m.genre === genre);
        const ratedMovies = genreMovies.filter(m => m.rating > 0);

        let sum = 0;
        ratedMovies.forEach(function(m){
            sum += m.rating;
        });

        let average = "—";
        if (ratedMovies.length > 0){
            average = (sum / ratedMovies.length).toFixed(1);
        }

        let reviewsCount = 0;
        genreMovies.forEach(function(m){
            reviewsCount += m.reviews.length;
        });

        const row = document.createElement("tr");

        const values = [genre, genreMovies.length, ratedMovies.length, average, reviewsCount];

        values.forEach(function(value){
            const cell = document.createElement("td");
            cell.textContent = value;
            row.append(cell);
        });

        statsBody.append(row);
    });
}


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

        const matchesRating = selectedRating === "all" ||
        (selectedRating === "none" && movie.rating === 0) ||
        (selectedRating === "from3" && movie.rating >= 3) ||
        (selectedRating === "from4" && movie.rating >= 4) ||
        (selectedRating === "5" && movie.rating === 5);

        const inCollection = isInCollection(movie.id);

        const matchesCollection = selectedCollection === "all" ||
        (selectedCollection === "none" && !inCollection) ||
        (selectedCollection === "custom" && inCollection);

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

        watched.textContent = movie.watched ? "Не просмотрен": "Просмотрен";

        watched.addEventListener("click", function(){
            movie.watched = !movie.watched;

            saveMovies();
            renderMovies();
        })

        deletebtn.textContent = "X";

        card.append(title, info, createStars(movie), deletebtn, watched, editBtn, createCollectionControls(movie), createReviews(movie));

        deletebtn.addEventListener("click",() => {
            // movies.splice(index, 1);
            movies = movies.filter(m => m.id !== movie.id);

            collections.forEach(function(c){
                c.movieIds = c.movieIds.filter(id => id !== movie.id);
            });

            saveMovies();
            saveCollections();
            renderCollections();
            renderMovies();
        });

        movieList.append(card);
    })

    emptyMessage.hidden = movies.length > 0;

    renderStats(filteredMovies);
}

renderCollections();
renderMovies();
