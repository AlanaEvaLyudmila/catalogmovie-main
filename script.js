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

const mainBlock = document.querySelector("main");

const collectionsTitle = document.createElement("h2");
collectionsTitle.textContent = "Мои подборки";

const collectionForm = document.createElement("form");

const collectionNameInput = document.createElement("input");
collectionNameInput.type = "text";
collectionNameInput.placeholder = "Название подборки";

const createCollectionBtn = document.createElement("button");
createCollectionBtn.type = "submit";
createCollectionBtn.textContent = "Создать подборку";

collectionForm.append(collectionNameInput, createCollectionBtn);

const collectionsList = document.createElement("div");

mainBlock.append(collectionsTitle, collectionForm, collectionsList);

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
        return Array.isArray(data) ? data : [];
    }
    catch(error){
        console.error("Ошибка", error);
        return [];
    }
}

let collections = loadCollections();

collectionForm.addEventListener("submit", function(event){
    event.preventDefault();

    const name = collectionNameInput.value.trim();

    if (name === "") {
        return;
    }

    const exists = collections.some(function(c){
        return c.name.toLowerCase() === name.toLowerCase();
    });

    if (exists) {
        alert("Подборка с таким названием уже существует");
        return;
    }

    const collection = {
        id: crypto.randomUUID(),
        name: name,
        movieIds: []
    };

    collections.push(collection);
    saveCollections();
    renderCollections();
    renderMovies();

    collectionForm.reset();
});

function renderCollections(){
    collectionsList.innerHTML = "";

    collections.forEach(function(collection){
        const box = document.createElement("div");
        box.classList.add("movie-card");

        const header = document.createElement("h3");
        header.textContent = `${collection.name} (${collection.movieIds.length})`;

        const delColBtn = document.createElement("button");
        delColBtn.type = "button";
        delColBtn.textContent = "Удалить подборку";

        delColBtn.addEventListener("click", function(){
            collections = collections.filter(c => c.id !== collection.id);
            saveCollections();
            renderCollections();
            renderMovies();
        });

        const list = document.createElement("div");

        collection.movieIds.forEach(function(movieId){
            const movie = movies.find(m => m.id === movieId);

            if (movie) {
                const item = document.createElement("div");

                const nameSpan = document.createElement("span");
                nameSpan.textContent = movie.title;

                const removeBtn = document.createElement("button");
                removeBtn.type = "button";
                removeBtn.textContent = "Убрать из подборки";

                removeBtn.addEventListener("click", function(){
                    collection.movieIds = collection.movieIds.filter(id => id !== movieId);
                    saveCollections();
                    renderCollections();
                    renderMovies();
                });

                item.append(nameSpan, removeBtn);
                list.append(item);
            }
        });

        box.append(header, delColBtn, list);
        collectionsList.append(box);
    });

    const currentCollectionValue = collectionFilter.value;
    collectionFilter.innerHTML = "";

    const allColOpt = document.createElement("option");
    allColOpt.value = "all";
    allColOpt.textContent = "Все подборки";

    const noneColOpt = document.createElement("option");
    noneColOpt.value = "none";
    noneColOpt.textContent = "Без подборки";

    collectionFilter.append(allColOpt, noneColOpt);

    collections.forEach(function(collection){
        const opt = document.createElement("option");
        opt.value = collection.id;
        opt.textContent = collection.name;
        collectionFilter.append(opt);
    });

    if (Array.from(collectionFilter.options).some(opt => opt.value === currentCollectionValue)) {
        collectionFilter.value = currentCollectionValue;
    } else {
        collectionFilter.value = "all";
    }
}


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

searchInput.addEventListener("input",function(){
    renderMovies();
})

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

        const currentRating = movie.rating || 0;
        const matchesRating = selectedRating === "all" ||
        (selectedRating === "unrated" && currentRating === 0) ||
        (selectedRating === "3" && currentRating >= 3) ||
        (selectedRating === "4" && currentRating >= 4) ||
        (selectedRating === "5" && currentRating === 5);

        const inAnyCollection = collections.some(function(c){
            return c.movieIds.includes(movie.id);
        });

        const matchesCollection = selectedCollection === "all" ||
        (selectedCollection === "none" && !inAnyCollection) ||
        collections.some(function(c){
            return c.id === selectedCollection && c.movieIds.includes(movie.id);
        });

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
            star.textContent = i <= currentRating ? "★" : "☆";
            star.style.cursor = "pointer";
            star.style.fontSize = "22px";
            star.style.color = i <= currentRating ? "orange" : "gray";

            star.addEventListener("click", function(){
                if (movie.rating === i) {
                    movie.rating = 0;
                }
                else {
                    movie.rating = i;
                }
                saveMovies();
                renderMovies();
            });

            ratingBox.append(star);
        }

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

            renderMovies();
        })

        deletebtn.textContent = "X";

        if (!Array.isArray(movie.reviews)) {
            movie.reviews = [];
        }

        const reviewsBox = document.createElement("div");

        const reviewsCount = document.createElement("p");
        reviewsCount.textContent = `Отзывы: ${movie.reviews.length}`;

        const toggleReviewsBtn = document.createElement("button");
        toggleReviewsBtn.type = "button";
        toggleReviewsBtn.textContent = movie.reviewsCollapsed ? "Развернуть отзывы" : "Свернуть отзывы";

        const reviewsContent = document.createElement("div");
        reviewsContent.hidden = Boolean(movie.reviewsCollapsed);

        toggleReviewsBtn.addEventListener("click", function(){
            movie.reviewsCollapsed = !movie.reviewsCollapsed;
            reviewsContent.hidden = movie.reviewsCollapsed;
            toggleReviewsBtn.textContent = movie.reviewsCollapsed ? "Развернуть отзывы" : "Свернуть отзывы";
        });

        const reviewInput = document.createElement("input");
        reviewInput.type = "text";
        reviewInput.placeholder = "Напишите отзыв...";

        const reviewBtn = document.createElement("button");
        reviewBtn.type = "button";
        reviewBtn.textContent = "Отправить";

        reviewBtn.addEventListener("click", function(){
            const reviewText = reviewInput.value.trim();

            if (reviewText === "") {
                return;
            }

            const newReview = {
                id: crypto.randomUUID(),
                text: reviewText
            };

            movie.reviews.unshift(newReview);
            movie.reviewsCollapsed = false;
            saveMovies();
            renderMovies();
        });

        const reviewsList = document.createElement("div");

        movie.reviews.forEach(function(review){
            const reviewItem = document.createElement("div");

            const reviewSpan = document.createElement("span");
            reviewSpan.textContent = review.text;

            const delReviewBtn = document.createElement("button");
            delReviewBtn.type = "button";
            delReviewBtn.textContent = "Удалить";

            delReviewBtn.addEventListener("click", function(){
                movie.reviews = movie.reviews.filter(r => r.id !== review.id);
                saveMovies();
                renderMovies();
            });

            reviewItem.append(reviewSpan, delReviewBtn);
            reviewsList.append(reviewItem);
        });

        reviewsContent.append(reviewInput, reviewBtn, reviewsList);
        reviewsBox.append(reviewsCount, toggleReviewsBtn, reviewsContent);

        const colBox = document.createElement("div");

        const colSelect = document.createElement("select");

        const defaultOpt = document.createElement("option");
        defaultOpt.value = "";
        defaultOpt.textContent = "Выберите подборку";
        colSelect.append(defaultOpt);

        collections.forEach(function(collection){
            const opt = document.createElement("option");
            opt.value = collection.id;
            opt.textContent = collection.name;
            colSelect.append(opt);
        });

        const addToColBtn = document.createElement("button");
        addToColBtn.type = "button";
        addToColBtn.textContent = "В подборку";

        addToColBtn.addEventListener("click", function(){
            const selectedId = colSelect.value;

            if (selectedId === "") {
                return;
            }

            const targetCol = collections.find(c => c.id === selectedId);

            if (!targetCol) {
                return;
            }

            if (targetCol.movieIds.includes(movie.id)) {
                alert("Фильм уже есть в этой подборке");
                return;
            }

            targetCol.movieIds.push(movie.id);
            saveCollections();
            renderCollections();
        });

        colBox.append(colSelect, addToColBtn);

        card.append(title, info, ratingBox, deletebtn, watched, editBtn, colBox, reviewsBox);

        deletebtn.addEventListener("click",() => {
            // movies.splice(index, 1);
            movies = movies.filter(m => m.id !== movie.id);
            
            collections.forEach(function(collection){
                collection.movieIds = collection.movieIds.filter(id => id !== movie.id);
            });
            saveCollections();
            renderCollections();

            renderMovies();
            saveMovies();
        });

        movieList.append(card);

        emptyMessage.hidden = movies.length > 0;
    })
}

renderCollections();
renderMovies();