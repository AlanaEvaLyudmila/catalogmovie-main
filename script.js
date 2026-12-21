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
        watched: false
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

        const rating = parseInt(localStorage.getItem("rating-" + movie.id), 10) || 0;

        let matchesRating = true;
        if (selectedRating === "none") matchesRating = rating === 0;
        else if (selectedRating === "3") matchesRating = rating >= 3;
        else if (selectedRating === "4") matchesRating = rating >= 4;
        else if (selectedRating === "5") matchesRating = rating === 5;

        const inAnyCollection = collections.some(c => c.movieIds.includes(movie.id));

        let matchesCollection = true;
        if (selectedCollection === "none") matchesCollection = !inAnyCollection;
        else if (selectedCollection === "any") matchesCollection = inAnyCollection;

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

        card.append(title, info, deletebtn, watched, editBtn);
        card.append(createRating(movie));
        addReviews(card, movie);
        addCollectionControls(movie, card);

        deletebtn.addEventListener("click",() => {
            movies = movies.filter(m => m.id !== movie.id);
            collections.forEach(c => c.movieIds = c.movieIds.filter(id => id !== movie.id));
            saveCollections();
            renderCollections();
            renderMovies();
            saveMovies();
        });
        movieList.append(card);

        emptyMessage.hidden = movies.length > 0;
    })
    renderStats();   
}

const RATING_PREFIX = "rating-";

function plural(n) {
  const m10 = n % 10, m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return "звезда";
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return "звезды";
  return "звёзд";
}

function createRating(movie) {
  const box = document.createElement("div");
  box.className = "stars";

  for (let value = 5; value >= 1; value--) {
    const star = document.createElement("span");
    star.className = "star";
    star.dataset.value = value;
    star.textContent = "★";
    box.appendChild(star);
  }

  const storageKey = RATING_PREFIX + movie.id;

  const paint = () => {
    const current = parseInt(localStorage.getItem(storageKey), 10) || 0;
    box.querySelectorAll(".star").forEach(star => {
      star.classList.toggle("active", Number(star.dataset.value) <= current);
    });
  };

  const setRating = (value) => {
    const current = parseInt(localStorage.getItem(storageKey), 10) || 0;
    const next = (value === current) ? 0 : value; // повторное нажатие снимает
    if (next) localStorage.setItem(storageKey, String(next));
    else localStorage.removeItem(storageKey);
    paint();
    renderStats();
  };

  box.addEventListener("click", (e) => {
    const star = e.target.closest(".star");
    if (star) setRating(Number(star.dataset.value));
  });
  box.addEventListener("mouseover", (e) => {
  const star = e.target.closest(".star");
  if (!star) return;
  const value = Number(star.dataset.value);
  box.querySelectorAll(".star").forEach(s => {
    s.classList.toggle("active", Number(s.dataset.value) <= value);
  });
});

  box.addEventListener("mouseleave", paint);

  paint();
  return box;
}


const reviewsStore = {};  

function addReviews(card, movie) {
  card.insertAdjacentHTML('beforeend', `
    <button class="reviews-toggle" type="button">Свернуть</button>
    <h4>Отзывы (<span class="reviews-count">0</span>)</h4>
    <ul class="reviews-list"></ul>
    <input type="text" class="reviews-input" placeholder="Ваш отзыв">
    <button class="reviews-add" type="button">Отправить</button>
  `);

  const list = card.querySelector('.reviews-list');
  const count = card.querySelector('.reviews-count');
  const input = card.querySelector('.reviews-input');
  const toggle = card.querySelector('.reviews-toggle');

  function updateCount() {
    count.textContent = list.children.length;
  }

  (reviewsStore[movie.id] || []).forEach(function (text) {
    const li = document.createElement('li');
    li.textContent = text;

    const del = document.createElement('button');
    del.textContent = '✕';
    del.addEventListener('click', function () {
      li.remove();
      reviewsStore[movie.id] = reviewsStore[movie.id].filter(t => t !== text);
      updateCount();
      renderStats();
    });
    li.appendChild(del);
    list.appendChild(li);
  });
  updateCount();

  card.querySelector('.reviews-add').addEventListener('click', function () {
    const text = input.value.trim();
    if (text === '') return; 

    if (!reviewsStore[movie.id]) reviewsStore[movie.id] = [];
    reviewsStore[movie.id].push(text);

    const li = document.createElement('li');
    li.textContent = text;

    const del = document.createElement('button');
    del.textContent = '✕';
    del.addEventListener('click', function () {
      li.remove();
      reviewsStore[movie.id] = reviewsStore[movie.id].filter(t => t !== text);
      updateCount();
      renderStats();
    });
    li.appendChild(del);

    list.prepend(li); 
    input.value = '';
    updateCount();
    renderStats();
  });

  toggle.addEventListener('click', function () {
    list.classList.toggle('hidden');
    toggle.textContent = list.classList.contains('hidden') ? 'Развернуть' : 'Свернуть';
  });
}



const collectionNameInput = document.querySelector("#collectionName");
const addCollectionBtn = document.querySelector("#addCollection");
const collectionList = document.querySelector("#collectionList");

let collections = loadCollections();

function loadCollections() {
  try {
    const data = JSON.parse(localStorage.getItem("collections"));
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function saveCollections() {
  localStorage.setItem("collections", JSON.stringify(collections));
}

function renderCollections() {
  collectionList.innerHTML = "";

  collections.forEach(function (collection) {
    const item = document.createElement("div");
    item.classList.add("collection-item");

    const name = document.createElement("span");
    name.textContent = `${collection.name} (${collection.movieIds.length})`;

    const del = document.createElement("button");
    del.textContent = "X";
    del.addEventListener("click", function () {
      collections = collections.filter(c => c.id !== collection.id);
      saveCollections();
      renderCollections();
      renderMovies();
    });

    const moviesEl = document.createElement("ul");
    collection.movieIds.forEach(function (movieId) {
      const movie = movies.find(m => m.id === movieId);
      if (!movie) return;

      const li = document.createElement("li");
      li.textContent = movie.title;

      const remove = document.createElement("button");
      remove.textContent = "✕";
      remove.addEventListener("click", function () {
        collection.movieIds = collection.movieIds.filter(id => id !== movieId);
        saveCollections();
        renderCollections();
      });
      li.append(remove);
      moviesEl.append(li);
    });

    item.append(name, del, moviesEl);
    collectionList.append(item);
  });
}

addCollectionBtn.addEventListener("click", function () {
  const name = collectionNameInput.value.trim();
  if (name === "") return;

  const exists = collections.some(c => c.name.toLowerCase() === name.toLowerCase());
  if (exists) return;

  collections.push({
    id: crypto.randomUUID(),
    name: name,
    movieIds: []
  });

  collectionNameInput.value = "";
  saveCollections();
  renderCollections();
  renderMovies();
});

function addCollectionControls(movie, card) {
  const wrap = document.createElement("div");
  wrap.classList.add("collection-controls");

  const select = document.createElement("select");
  const emptyOption = document.createElement("option");
  emptyOption.value = "";
  emptyOption.textContent = "Выберите подборку";
  select.append(emptyOption);

  collections.forEach(function (c) {
    const option = document.createElement("option");
    option.value = c.id;
    option.textContent = c.name;
    select.append(option);
  });

  const addBtn = document.createElement("button");
  addBtn.textContent = "В подборку";
  addBtn.addEventListener("click", function () {
    const collection = collections.find(c => c.id === select.value);
    if (!collection) return;

    if (collection.movieIds.includes(movie.id)) return;

    collection.movieIds.push(movie.id);
    saveCollections();
    renderCollections();
  });

  wrap.append(select, addBtn);
  card.append(wrap);
}


function renderStats() {
  const statsBody = document.querySelector('#statsBody');
  statsBody.innerHTML = "";

  const genres = [...new Set(movies.map(m => m.genre))];

  genres.forEach(function (genre) {
    const genreMovies = movies.filter(m => m.genre === genre);

    const rated = genreMovies
      .map(m => parseInt(localStorage.getItem("rating-" + m.id), 10) || 0)
      .filter(r => r > 0);

    const avg = rated.length
      ? (rated.reduce((sum, r) => sum + r, 0) / rated.length).toFixed(1)
      : "—";

    const reviewCount = genreMovies.reduce(function (sum, m) {
      return sum + (reviewsStore[m.id] ? reviewsStore[m.id].length : 0);
    }, 0);

    const tr = document.createElement("tr");

    [genre, String(genreMovies.length), String(rated.length), String(avg), String(reviewCount)]
      .forEach(function (value) {
        const td = document.createElement("td");
        td.textContent = value;
        tr.append(td);
      });

    statsBody.append(tr);
  });
}

renderMovies();