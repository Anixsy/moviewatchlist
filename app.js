// Level 1: App Execution Controller Strategy Implementation [cite: 147]
let watchlist = new Watchlist(); // [cite: 153]

// Active filter trackers
let currentStatusFilter = null; // null = All, true = Watched, false = Unwatched [cite: 135]
let currentGenreFilter = null;  // null = All Genres

// Intercept payload variable for custom duplicate prompt staging
let stagedDuplicateMoviePayload = null;

// DOM Cache Elements [cite: 158, 161]
const titleInput = document.getElementById("titleInput"); // [cite: 161]
const yearInput = document.getElementById("yearInput"); // [cite: 161]
const genresInput = document.getElementById("genresInput"); // [cite: 161]
const movieListContainer = document.getElementById("movieList"); // [cite: 161]
const messageDiv = document.getElementById("message"); // [cite: 161]
const genreButtonsContainer = document.getElementById("genreButtonsContainer");
const sortSelect = document.getElementById("sortSelect");
const sourceGenreSelect = document.getElementById("sourceGenreSelect");
const targetGenreSelect = document.getElementById("targetGenreSelect");

// Duplicate Resolution Dialog Elements
const duplicateModal = document.getElementById("duplicateModal");
const duplicateModalMessage = document.getElementById("duplicateModalMessage");

// Global Event Registration Binding Context [cite: 191, 203, 207, 213, 217, 235]
window.addEventListener("DOMContentLoaded", () => {
    // Level 3 Initialization Setup [cite: 283]
    let loadedData = watchlist.loadFromLocalStorage(); // [cite: 283]
    
    if (!loadedData) {
        // Level 1: Seed default values if profile data does not exist [cite: 154]
        watchlist.addMovie("Inception", 2010, ["Sci-Fi", "Thriller"]); // [cite: 155]
        watchlist.addMovie("The Matrix", 1999, ["Sci-Fi", "Action"]); // [cite: 156]
        watchlist.addMovie("Titanic", 1997, ["Romance", "Drama"]); // [cite: 156]
        watchlist.saveToLocalStorage();
    }

    setupEventHandlers();
    syncUI();
    showMessage("Welcome to your Movie Watchlist!"); // [cite: 247]
});

function setupEventHandlers() {
    // Add Movie Trigger Entrypoint [cite: 193]
    document.getElementById("addBtn").addEventListener("click", handleAddMovieProcess); // [cite: 193]

    // View Status Toggle Navigation Buttons [cite: 204, 209, 215]
    document.getElementById("showAllBtn").addEventListener("click", (e) => setActiveFilterStatus(e.target, null)); // [cite: 204]
    document.getElementById("showWatchedBtn").addEventListener("click", (e) => setActiveFilterStatus(e.target, true)); // [cite: 210]
    document.getElementById("showUnwatchedBtn").addEventListener("click", (e) => setActiveFilterStatus(e.target, false)); // [cite: 215]

    // Search Execution Event Listener [cite: 219]
    document.getElementById("searchBtn").addEventListener("click", executeSearchAction); // [cite: 219]
    
    // Sort Modification Updates
    sortSelect.addEventListener("change", renderFilteredView);

    // Event Delegation for Cards Action [cite: 232, 235]
    movieListContainer.addEventListener("click", handleCardActionDelegation); // [cite: 235]

    // Custom Interactive Utility Buttons [cite: 298]
    document.getElementById("suggestBtn").addEventListener("click", evaluateSmartRecommendation);
    document.getElementById("anomaliesBtn").addEventListener("click", auditSystemAnomalies);
    document.getElementById("mergeBtn").addEventListener("click", processGenreMergeForm);

    // Dialog Flow Resolution Clicks [cite: 295]
    document.getElementById("dupAddAnywayBtn").addEventListener("click", duplicateActionAddAnyway); // [cite: 295]
    document.getElementById("dupUpdateExistingBtn").addEventListener("click", duplicateActionUpdateExisting); // [cite: 295]
    document.getElementById("dupSkipBtn").addEventListener("click", dismissDuplicateModal); // [cite: 295]
}

// Global Core Sync Refresh Engine [cite: 200, 240, 284, 303, 316]
function syncUI() {
    watchlist.saveToLocalStorage(); // [cite: 284]
    renderFilteredView(); // [cite: 200, 240]
    populateGenreRibbonControls(); // [cite: 303]
    refreshStatisticsPanel(); // [cite: 316]
    updateMergeDropdowns();
}

function setActiveFilterStatus(clickedButton, statusValue) {
    document.querySelectorAll(".control-btn").forEach(btn => btn.classList.remove("active"));
    clickedButton.classList.add("active");
    currentStatusFilter = statusValue;
    renderFilteredView();
}

// UI Form Submission Workflow Engine [cite: 194, 268, 294]
function handleAddMovieProcess() {
    let title = titleInput.value.trim(); // [cite: 194]
    let year = parseInt(yearInput.value.trim()); // [cite: 194]
    let rawGenres = genresInput.value.trim(); // [cite: 194]

    // Level 2 / Level 3 Data Integrity Validation Matrix [cite: 195, 268, 269]
    if (!title) { // [cite: 270]
        showMessage("Validation Error: Movie title field is blank.", true); // [cite: 273]
        return;
    }
    if (isNaN(year) || year < 1888 || year > 2026) { // [cite: 271]
        showMessage("Validation Error: Please register a logical year scalar (1888 - 2026).", true); // [cite: 273]
        return;
    }
    if (!rawGenres) { // [cite: 272]
        showMessage("Validation Error: Include at least one categorized taxonomy tag entry.", true); // [cite: 273]
        return;
    }

    // Clean comma separated string inputs into formatted array [cite: 196]
    let genresArray = rawGenres.split(",")
                               .map(g => g.trim())
                               .filter(g => g.length > 0);

    // Save payload data to stage area [cite: 294]
    stagedDuplicateMoviePayload = { title, year, genresArray };

    // Level 3 Part A: Intercept check algorithm for validation duplication workflows [cite: 291, 294]
    let detectedDuplicates = watchlist.findDuplicates(title, year); // [cite: 294]
    if (detectedDuplicates.length > 0) { // [cite: 294]
        openDuplicateModal(detectedDuplicates[0]); // [cite: 294]
    } else {
        // Execute direct operational route if clean
        commitStagedMovieInsertion();
    }
}

function commitStagedMovieInsertion() {
    if (!stagedDuplicateMoviePayload) return;
    let { title, year, genresArray } = stagedDuplicateMoviePayload;
    
    let msg = watchlist.addMovie(title, year, genresArray); // [cite: 197]
    showMessage(msg, false); // [cite: 202]
    
    // Clear Form inputs [cite: 201]
    titleInput.value = "";
    yearInput.value = "";
    genresInput.value = "";
    
    stagedDuplicateMoviePayload = null;
    syncUI();
}

// Modal Interactivity Logic Layers [cite: 295]
function openDuplicateModal(existingMovie) {
    duplicateModalMessage.innerHTML = `⚠️ <strong>Possible duplicate found:</strong> "${existingMovie.title}" (${existingMovie.year}).<br>What operational path would you like to take?`; // [cite: 294]
    duplicateModal.classList.add("show");
}

function dismissDuplicateModal() {
    duplicateModal.classList.remove("show");
    stagedDuplicateMoviePayload = null;
}

function duplicateActionAddAnyway() { // [cite: 295]
    dismissDuplicateModal();
    commitStagedMovieInsertion(); // Force write route execution
}

function duplicateActionUpdateExisting() { // [cite: 295]
    if (!stagedDuplicateMoviePayload) return;
    let { title, year, genresArray } = stagedDuplicateMoviePayload;
    
    let duplicates = watchlist.findDuplicates(title, year);
    if (duplicates.length > 0) {
        let existingId = duplicates[0].id;
        watchlist.updateMovie(existingId, duplicates[0].title, duplicates[0].year, genresArray);
        showMessage(`Updated tags for existing record entry successfully!`);
    }
    dismissDuplicateModal();
    syncUI();
}

// Filtering View Core Display Routing [cite: 163, 164, 303, 316]
function renderFilteredView() {
    // 1. Filter out primary state by status tracking constraints [cite: 210, 215]
    let displaySet = watchlist.getMoviesByStatus(currentStatusFilter);

    // 2. Filter down by genre taxonomy bounds if designated [cite: 303]
    if (currentGenreFilter !== null) {
        displaySet = displaySet.filter(m => m.genres.includes(currentGenreFilter));
    }

    // 3. Process layout ordering transformations according to Level 4 settings [cite: 316]
    let sortingChoice = sortSelect.value;
    if (sortingChoice === "titleAZ") {
        displaySet.sort((a, b) => a.title.localeCompare(b.title));
    } else if (sortingChoice === "titleZA") {
        displaySet.sort((a, b) => b.title.localeCompare(a.title));
    } else if (sortingChoice === "yearNew") {
        displaySet.sort((a, b) => b.year - a.year);
    } else if (sortingChoice === "yearOld") {
        displaySet.sort((a, b) => a.year - b.year);
    }

    // Pass downstream to active drawing engine
    renderMoviesToDOM(displaySet);
}

// Primary Output Rendering Engine [cite: 164, 165, 166, 167, 168]
function renderMoviesToDOM(moviesArray) {
    movieListContainer.innerHTML = ""; // Clear current nodes [cite: 165]

    if (moviesArray.length === 0) { // [cite: 166]
        movieListContainer.innerHTML = `<div class="no-movies-msg" style="color: var(--text-muted); width: 100%; text-align: center; padding: 40px 0;">No matching movies located.</div>`; // [cite: 166]
        return;
    }

    moviesArray.forEach(movie => { // [cite: 167]
        // Create full structural HTML card components [cite: 168]
        const card = document.createElement("div");
        card.className = `movie-card ${movie.isWatched ? 'watched' : 'unwatched'}`; // [cite: 263]
        
        // Parse dynamic tag assemblies using persistent configuration mapping paths [cite: 315]
        let tagsHTML = movie.genres.map(g => {
            let color = watchlist.getGenreColor(g);
            return `<span class="genre-tag" style="background-color: ${color};">${g}</span>`;
        }).join("");

        card.innerHTML = `
            <div class="movie-main-content">
                <div class="movie-header">
                    <div>
                        <span class="movie-title">${movie.title}</span> <span class="movie-year">(${movie.year})</span> </div>
                    <span class="status-badge ${movie.isWatched ? 'watched-label' : 'unwatched-label'}">
                        ${movie.isWatched ? '✓ Watched' : '○ Unwatched'} </span>
                </div>
                <div class="movie-genres-tags">
                    ${tagsHTML || '<span style="color:var(--text-muted); font-size:0.75rem;">None</span>'} </div>
            </div>
            <div class="movie-actions">
                ${!movie.isWatched ? `<button class="btn watch-btn" data-id="${movie.id}">Mark as Watched</button>` : ''} <button class="btn edit-btn" data-id="${movie.id}">✏️ Edit</button> <button class="btn delete-btn" data-id="${movie.id}">🗑️ Delete</button> </div>
        `;

        movieListContainer.appendChild(card); // [cite: 178]
    });
}

// Delegated Interaction Actions Controller [cite: 232, 235]
function handleCardActionDelegation(event) {
    const target = event.target;
    const movieId = target.getAttribute("data-id");
    if (!movieId) return;

    // Route Actions dynamically by signature matches [cite: 236]
    if (target.classList.contains("watch-btn")) { // [cite: 236]
        let movie = watchlist.findMovieById(movieId); // [cite: 238]
        if (movie) {
            movie.markAsWatched(); // [cite: 239]
            showMessage(`Marked "${movie.title}" as watched!`, false); // [cite: 241]
            syncUI(); // [cite: 240]
        }
    } 
    else if (target.classList.contains("delete-btn")) {
        let movie = watchlist.findMovieById(movieId);
        if (movie && confirm(`Are you sure you want to delete "${movie.title}"?`)) {
            watchlist.removeMovie(movieId);
            showMessage(`Removed target movie entry.`);
            syncUI();
        }
    } 
    else if (target.classList.contains("edit-btn")) {
        initiateInlineCardEditWorkflow(movieId);
    }
}

// Inline Modal Input Prompt Operations Wrapper [cite: 290]
function initiateInlineCardEditWorkflow(id) {
    let movie = watchlist.findMovieById(id);
    if (!movie) return;

    let newTitle = prompt("Update Movie Title:", movie.title); // [cite: 290]
    if (newTitle === null) return; // User cancelled
    newTitle = newTitle.trim();
    if (!newTitle) {
        showMessage("Edit Error: Title cannot be empty.", true);
        return;
    }

    let newYearStr = prompt("Update Release Year:", movie.year);
    if (newYearStr === null) return;
    let newYear = parseInt(newYearStr.trim());
    if (isNaN(newYear) || newYear < 1888 || newYear > 2026) {
        showMessage("Edit Error: Invalid year provided.", true);
        return;
    }

    let newGenresStr = prompt("Update Genres (comma-separated entries):", movie.genres.join(", "));
    if (newGenresStr === null) return;
    let newGenres = newGenresStr.split(",").map(g => g.trim()).filter(g => g.length > 0);
    if (newGenres.length === 0) {
        showMessage("Edit Error: Must supply at least one genre tag.", true);
        return;
    }

    watchlist.updateMovie(id, newTitle, newYear, newGenres);
    showMessage(`Successfully saved changes for "${newTitle}".`);
    syncUI();
}

// User Filter Term Actions Parser [cite: 217, 219]
function executeSearchAction() {
    let searchTerm = document.getElementById("searchInput").value.trim(); // [cite: 219]
    if (searchTerm === "") { // [cite: 220]
        showMessage("Please enter a search term.", true); // [cite: 221]
        return; // [cite: 222]
    }

    let foundMovie = watchlist.findMovieByTitle(searchTerm); // [cite: 226]
    if (foundMovie === null) { // [cite: 227]
        showMessage(`Movie "${searchTerm}" not found!`, true); // [cite: 228]
    } else {
        renderMoviesToDOM([foundMovie]); // Focus display list viewport exclusively onto matches [cite: 230]
        showMessage(`Match display filter locked to title parameters.`);
    }
}

// Dynamic Genre Ribbon Engine UI Controllers [cite: 303]
function populateGenreRibbonControls() {
    genreButtonsContainer.innerHTML = "";
    let distinctGenres = watchlist.getAllGenreNames(); // [cite: 303]

    // Master Unlocked Option
    const allPill = document.createElement("button");
    allPill.className = `genre-pill-btn ${currentGenreFilter === null ? 'active' : ''}`;
    allPill.textContent = "All Genres";
    allPill.addEventListener("click", () => {
        currentGenreFilter = null;
        document.querySelectorAll(".genre-pill-btn").forEach(b => b.classList.remove("active"));
        allPill.classList.add("active");
        renderFilteredView();
    });
    genreButtonsContainer.appendChild(allPill);

    // Populate discrete taxonomy tracking options [cite: 303]
    distinctGenres.forEach(genreName => {
        const pill = document.createElement("button");
        pill.className = `genre-pill-btn ${currentGenreFilter === genreName ? 'active' : ''}`;
        pill.textContent = genreName;
        
        let customBg = watchlist.getGenreColor(genreName);
        pill.style.borderLeft = `3px solid ${customBg}`;

        pill.addEventListener("click", () => {
            currentGenreFilter = genreName; // [cite: 303]
            document.querySelectorAll(".genre-pill-btn").forEach(b => b.classList.remove("active"));
            pill.classList.add("active"); // [cite: 303]
            renderFilteredView(); // [cite: 303]
        });
        genreButtonsContainer.appendChild(pill);
    });
}

// Automated System Utilities Engine Calls [cite: 298, 316]
function evaluateSmartRecommendation() {
    let targetSuggestion = watchlist.suggestMovie(); // [cite: 296]
    if (!targetSuggestion) {
        alert("🎉 Excellent! All current movie items in your directory have been watched.");
        return;
    }
    alert(`🎲 Smart Recommendation Suggestion:\n\nWe suggest watching: "${targetSuggestion.title}" (${targetSuggestion.year})\nGenres: ${targetSuggestion.genres.join(', ')}`);
}

function auditSystemAnomalies() {
    let foundAnomalies = watchlist.findAnomalies();
    if (foundAnomalies.length === 0) {
        alert("✅ Integrity Scan Complete: No profile metadata anomalies identified.");
        return;
    }

    let logs = foundAnomalies.map((a, index) => {
        return `${index + 1}. [Severity: ${a.severity.toUpperCase()}] "${a.movie.title}": ${a.issue}`;
    }).join("\n");

    alert(`🔍 Dynamic Profile Anomaly Check Output Reports:\n\n${logs}`);
}

function processGenreMergeForm() { // [cite: 309]
    let src = sourceGenreSelect.value;
    let dest = targetGenreSelect.value;

    if (!src || !dest) {
        showMessage("Select discrete options for conversion workflows.", true);
        return;
    }
    if (src === dest) { // [cite: 308]
        showMessage("Source genre must differ from target genre destination configurations.", true);
        return;
    }

    if (confirm(`Confirm Merge: Convert all "${src}" mappings over to "${dest}"? (This removes "${src}" from your application)`)) { // [cite: 309]
        let outLog = watchlist.mergeGenres(src, dest);
        showMessage(outLog);
        if (currentGenreFilter === src) currentGenreFilter = null;
        syncUI(); // [cite: 309]
    }
}

function updateMergeDropdowns() {
    let genres = watchlist.getAllGenreNames();
    
    sourceGenreSelect.innerHTML = "";
    targetGenreSelect.innerHTML = "";

    if(genres.length === 0) {
        let opt = document.createElement("option");
        opt.textContent = "No genres available";
        sourceGenreSelect.appendChild(opt);
        targetGenreSelect.appendChild(opt.cloneNode(true));
        return;
    }

    genres.forEach(g => {
        let opt1 = document.createElement("option");
        opt1.value = g; opt1.textContent = g;
        sourceGenreSelect.appendChild(opt1);

        let opt2 = document.createElement("option");
        opt2.value = g; opt2.textContent = g;
        targetGenreSelect.appendChild(opt2);
    });
}

// Analytical Statistics View Calculations Dashboard Render [cite: 316]
function refreshStatisticsPanel() {
    const total = watchlist.getMovieCount(); // [cite: 316]
    const watched = watchlist.getWatchedCount(); // [cite: 316]
    const unwatched = watchlist.getUnwatchedCount(); // [cite: 316]

    const watchedPct = total > 0 ? Math.round((watched / total) * 100) : 0; // [cite: 316]
    const unwatchedPct = total > 0 ? Math.round((unwatched / total) * 100) : 0; // [cite: 316]

    // Find the most frequent genre
    let genreCounts = {};
    watchlist.movies.forEach(m => {
        m.genres.forEach(g => {
            genreCounts[g] = (genreCounts[g] || 0) + 1;
        });
    });
    let topGenre = "N/A";
    let max = 0;
    for (let g in genreCounts) {
        if (genreCounts[g] > max) {
            max = genreCounts[g];
            topGenre = g;
        }
    }
    if(topGenre !== "N/A") {
        topGenre = `${topGenre} (${max})`; // [cite: 316]
    }

    const targetStatsUIContainer = document.getElementById("statsContainer");
    if (targetStatsUIContainer) {
        targetStatsUIContainer.innerHTML = `
            <div class="stat-box">
                <div class="stat-val">${total}</div>
                <div class="stat-lbl">Total Movies</div>
            </div>
            <div class="stat-box">
                <div class="stat-val">${watched} <span style="font-size:0.8rem; font-weight:normal;">(${watchedPct}%)</span></div>
                <div class="stat-lbl">Watched</div>
            </div>
            <div class="stat-box">
                <div class="stat-val">${unwatched} <span style="font-size:0.8rem; font-weight:normal;">(${unwatchedPct}%)</span></div>
                <div class="stat-lbl">Unwatched</div>
            </div>
            <div class="stat-box">
                <div class="stat-val" style="font-size:1.1rem; padding: 4px 0;">${topGenre}</div>
                <div class="stat-lbl">Top Genre</div>
            </div>
        `;
    }
}

// User Informational Messages Popup Box Alerts Toast Alerts [cite: 182, 183]
let currentMessageTimeout;
function showMessage(text, isError = false) { // [cite: 183, 185]
    messageDiv.textContent = text; // [cite: 184]
    messageDiv.style.display = "block";
    
    if (isError) { // [cite: 186]
        messageDiv.style.backgroundColor = "var(--error-bg)"; // [cite: 103, 186]
        messageDiv.style.border = "1px solid var(--error-border)"; // [cite: 103]
        messageDiv.style.color = "#ff8a80";
    } else {
        messageDiv.style.backgroundColor = "var(--success-bg)"; // [cite: 103, 186]
        messageDiv.style.border = "1px solid var(--success-border)"; // [cite: 103]
        messageDiv.style.color = "#b9f6ca";
    }

    clearTimeout(currentMessageTimeout);
    currentMessageTimeout = setTimeout(() => { // [cite: 187]
        messageDiv.style.display = "none"; // [cite: 187]
    }, 3000); // [cite: 187]
}