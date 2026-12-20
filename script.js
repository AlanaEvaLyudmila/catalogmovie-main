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



resetButton.addEventListener("click", function(){
    searchInput.value = "";
    genreFilter.value = "all";
    watchedFilter.value = "all";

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


let movies = loadMovies();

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


function renderMovies(){
    movieList.innerHTML = "";


    const text = searchInput.value.toLowerCase();

    const selectedGenre = genreFilter.value;
    const selectedStatus = watchedFilter.value;

    const filteredMovies = movies.filter(function(movie){

        const matchesSearch = movie.title.toLowerCase().includes(text);

        const matchesGenre = selectedGenre === "all" || movie.genre === selectedGenre;

        const matchesStatus = selectedStatus === "all" ||
        (selectedStatus === "watched" && movie.watched) ||
        (selectedStatus === "unwatched" && !movie.watched);

        return matchesSearch && matchesGenre && matchesStatus;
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

        card.append(title, info, createStars(movie), deletebtn, watched, editBtn, createReviews(movie));

        deletebtn.addEventListener("click",() => {
            // movies.splice(index, 1);
            movies = movies.filter(m => m.id !== movie.id);

            saveMovies();
            renderMovies();
        });

        movieList.append(card);
    })

    emptyMessage.hidden = movies.length > 0;
}

renderMovies();
