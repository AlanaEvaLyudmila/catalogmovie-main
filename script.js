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
        isReviewsOpen: false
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
            // movies.splice(index, 1);
            movies = movies.filter(m => m.id !== movie.id);
            renderMovies();
            saveMovies();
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


        reviewsSection.append(reviewsHeader, reviewForm, reviewsList);
        card.append(title, info, ratingBox, deletebtn, watched, editBtn, reviewsSection);
        movieList.append(card);
    });

    emptyMessage.hidden = movies.length > 0;
}

renderMovies();