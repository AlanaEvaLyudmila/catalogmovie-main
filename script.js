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

        card.append(title, info, ratingBox, deletebtn, watched, editBtn, reviewsBox);

        deletebtn.addEventListener("click",() => {
            // movies.splice(index, 1);
            movies = movies.filter(m => m.id !== movie.id);
            renderMovies();
            saveMovies();
        });

        movieList.append(card);

        emptyMessage.hidden = movies.length > 0;
    })
}

renderMovies();