// Level 3 Part B: Genre Class [cite: 299]
class Genre {
    constructor(name) {
        this.name = name; // [cite: 299]
    }
}

// Level 1: Movie Class [cite: 106]
class Movie {
    constructor(title, year, genreNames) {
        this.title = title; // [cite: 110]
        this.year = parseInt(year); // [cite: 111]
        this.genres = genreNames; // Expected structure: array of strings [cite: 112]
        this.isWatched = false; // [cite: 112]
        this.id = Date.now() + Math.floor(Math.random() * 1000); // Unique identifier [cite: 113, 114]
    }

    markAsWatched() {
        this.isWatched = true; // [cite: 115]
    }

    getInfo() {
        return `${this.title} (${this.year}) - ${this.genres.join(', ')}`; // [cite: 116, 117]
    }
}

// Level 1: Watchlist Class [cite: 119]
class Watchlist {
    constructor() {
        this.movies = []; // [cite: 122]
        this.genreColors = {}; // Level 4 extension: Store hex assignments per genre name [cite: 314, 315]
    }

    addMovie(title, year, genreNames) {
        let movie = new Movie(title, year, genreNames); // [cite: 126]
        this.movies.push(movie); // [cite: 126]
        
        // Populate custom colors for newly recognized genres
        genreNames.forEach(g => this.getGenreColor(g));
        return `Successfully added "${title}"!`; // [cite: 126]
    }

    // Explicit manual push needed for custom duplicate handling injections
    addMovieObject(movieObj) {
        this.movies.push(movieObj);
        movieObj.genres.forEach(g => this.getGenreColor(g));
    }

    findMovieByTitle(searchTerm) {
        let cleanTerm = searchTerm.toLowerCase().trim(); // [cite: 129]
        for (let movie of this.movies) {
            if (movie.title.toLowerCase().includes(cleanTerm)) { // [cite: 129]
                return movie; // [cite: 130]
            }
        }
        return null; // [cite: 130]
    }

    findMovieById(id) {
        id = parseInt(id); // Ensure correct comparison scalar [cite: 251]
        for (let movie of this.movies) {
            if (movie.id === id) return movie; // [cite: 250, 251]
        }
        return null; // [cite: 253]
    }

    getMoviesByStatus(watchedStatus) {
        if (watchedStatus === null || watchedStatus === undefined) { // [cite: 135]
            return this.movies;
        }
        return this.movies.filter(movie => movie.isWatched === watchedStatus); // [cite: 133, 134, 136]
    }

    getMovieCount() { return this.movies.length; } // [cite: 137, 138]
    getWatchedCount() { return this.movies.filter(m => m.isWatched).length; } // [cite: 140, 141]
    getUnwatchedCount() { return this.movies.filter(m => !m.isWatched).length; } // [cite: 143, 144]

    // Level 3 Part A: Actions [cite: 288, 289, 290]
    removeMovie(id) {
        id = parseInt(id);
        this.movies = this.movies.filter(m => m.id !== id); // [cite: 288]
    }

    updateMovie(id, newTitle, newYear, newGenres) {
        let movie = this.findMovieById(id); // [cite: 289]
        if (movie) {
            movie.title = newTitle;
            movie.year = parseInt(newYear);
            movie.genres = newGenres;
            newGenres.forEach(g => this.getGenreColor(g));
        }
    }

    // Level 3 Part A: Duplicate Matching Matrix [cite: 291, 292]
    _cleanTitle(title) {
        let clean = title.toLowerCase().trim(); // [cite: 292]
        // Remove common leading articles [cite: 292]
        clean = clean.replace(/^(the\s+|a\s+|an\s+)/, '');
        // Wipe away multi-spaces [cite: 292]
        clean = clean.replace(/\s+/g, ' ');
        return clean.trim();
    }

    findDuplicates(title, year) {
        let targetClean = this._cleanTitle(title); // [cite: 292]
        let targetYear = parseInt(year);
        
        return this.movies.filter(movie => {
            let existingClean = this._cleanTitle(movie.title); // [cite: 292]
            let titleMatch = (existingClean === targetClean); // [cite: 292]
            // Within 1 calendar year tolerance parameter [cite: 292]
            let yearMatch = Math.abs(movie.year - targetYear) <= 1; 
            return titleMatch && yearMatch; // [cite: 292]
        });
    }

    // Level 3 Part A: Algorithmic Content Recommendation Engine [cite: 296]
    suggestMovie() {
        let unwatched = this.getMoviesByStatus(false); // [cite: 296]
        if (unwatched.length === 0) return null; // [cite: 296]

        let watched = this.getMoviesByStatus(true); // [cite: 296]
        
        // Extract ranking table of historical favorite preferences
        let genreCounts = {};
        watched.forEach(m => { // [cite: 296]
            m.genres.forEach(g => { // [cite: 296]
                genreCounts[g] = (genreCounts[g] || 0) + 1; // [cite: 296]
            });
        });

        // Convert dict mapping configuration into a sorted array
        let favoriteGenres = Object.keys(genreCounts).sort((a, b) => genreCounts[b] - genreCounts[a]); // [cite: 296]

        // Cycle through historical favorites to see if an unwatched option is ready
        for (let genre of favoriteGenres) {
            let pool = unwatched.filter(m => m.genres.includes(genre)); // [cite: 297]
            if (pool.length > 0) {
                let index = Math.floor(Math.random() * pool.length); // [cite: 297]
                return pool[index]; // [cite: 297]
            } // [cite: 297]
        }

        // Default safety fallback [cite: 297]
        let randIndex = Math.floor(Math.random() * unwatched.length); // [cite: 298]
        return unwatched[randIndex]; // [cite: 298]
    }

    // Level 3 Part B: Many-To-Many Utilities [cite: 299, 301]
    getAllGenreNames() {
        let names = new Set(); // [cite: 301]
        this.movies.forEach(m => { // [cite: 301]
            m.genres.forEach(g => names.add(g)); // [cite: 301]
        });
        return Array.from(names).sort(); // [cite: 301]
    }

    getMoviesByGenre(genreName) {
        return this.movies.filter(m => m.genres.includes(genreName)); // [cite: 301]
    }

    addGenreToMovie(movieId, genreName) {
        let movie = this.findMovieById(movieId); // [cite: 302]
        if (movie && !movie.genres.includes(genreName)) { // [cite: 302]
            movie.genres.push(genreName); // [cite: 302]
            this.getGenreColor(genreName);
        }
    }

    removeGenreFromMovie(movieId, genreName) {
        let movie = this.findMovieById(movieId); // [cite: 302]
        if (movie) {
            movie.genres = movie.genres.filter(g => g !== genreName); // [cite: 302]
        }
    }

    // Level 4: Administrative Data Operations [cite: 303, 304]
    mergeGenres(sourceGenreName, targetGenreName) {
        if (sourceGenreName === targetGenreName) return "Source and target genres are matching; operation cancelled."; // [cite: 308]
        
        let affectedCount = 0;
        this.movies.forEach(movie => { // [cite: 304]
            if (movie.genres.includes(sourceGenreName)) { // [cite: 304]
                affectedCount++; // [cite: 306]
                // 1. Incorporate target if absent [cite: 304]
                if (!movie.genres.includes(targetGenreName)) { // [cite: 304]
                    movie.genres.push(targetGenreName); // [cite: 304]
                    this.getGenreColor(targetGenreName);
                }
                // 2. Drop source element [cite: 304]
                movie.genres = movie.genres.filter(g => g !== sourceGenreName); // [cite: 304]
            }
        });
        return `Successfully completed. Modified total of ${affectedCount} movie records.`; // [cite: 306]
    }

    findAnomalies() {
        let issues = []; // [cite: 310]
        let currentYear = 2026; // System timeline context frame reference alignment [cite: 311]

        this.movies.forEach(movie => { // [cite: 311]
            // Check 1: Pre-cinema threshold timeline audit [cite: 311]
            if (movie.year < 1888) { // [cite: 311]
                issues.push({ movie, issue: "Year seems too old (Pre-dates 1888 cinema birth date)", severity: "low" }); // [cite: 311]
            }
            // Check 2: Future date release mismatch tracking [cite: 311]
            if (movie.year > currentYear) { // [cite: 311]
                issues.push({ movie, issue: `Year is in the future! (Releases after current year ${currentYear})`, severity: "high" }); // [cite: 311]
            }
            // Check 3: Missing taxonomy tag configurations [cite: 311, 312]
            if (!movie.genres || movie.genres.length === 0) { // [cite: 312]
                issues.push({ movie, issue: "No genres assigned to this title", severity: "medium" }); // [cite: 312]
            }
            // Check 4: Full structural duplication identity checks [cite: 312, 313]
            let exactDups = this.movies.filter(m => m.id !== movie.id && m.title.toLowerCase().trim() === movie.title.toLowerCase().trim() && m.year === movie.year); // [cite: 313]
            if (exactDups.length > 0) { // [cite: 313]
                issues.push({ movie, issue: "Identical structural metadata matching duplicate found (Same Title & Year, unique ID key)", severity: "high" }); // [cite: 313]
            }
        });
        return issues;
    }

    // Level 4: Persistent Structural Genre Aesthetic Color Mapping [cite: 314, 315]
    getGenreColor(genreName) {
        if (this.genreColors[genreName]) {
            return this.genreColors[genreName]; // [cite: 314]
        }
        // Generate high vibrancy cinema pill color maps dynamically
        const hues = [15, 35, 145, 185, 200, 275, 325];
        let randomHue = hues[Math.floor(Math.random() * hues.length)];
        let randomPastelHex = `hsl(${randomHue}, 85%, 65%)`;
        
        this.genreColors[genreName] = randomPastelHex; // [cite: 314]
        return randomPastelHex;
    }

    // Level 3 Part A: LocalStorage Data Pipeline [cite: 277, 280, 282]
    saveToLocalStorage() {
        let exportPackage = {
            movies: this.movies, // [cite: 281]
            colors: this.genreColors
        };
        localStorage.setItem('movie_watchlist_data', JSON.stringify(exportPackage)); // [cite: 281, 285]
    }

    loadFromLocalStorage() {
        let raw = localStorage.getItem('movie_watchlist_data');
        if (!raw) return false;

        try {
            let parsed = JSON.parse(raw); // [cite: 285, 287]
            this.genreColors = parsed.colors || {};
            this.movies = []; // [cite: 287]
            
            if (parsed.movies && Array.isArray(parsed.movies)) {
                for (let m of parsed.movies) { // [cite: 287]
                    // Revive full prototypical methods to plain storage instances [cite: 286, 287]
                    let restoredMovie = new Movie(m.title, m.year, m.genres); // [cite: 287]
                    restoredMovie.isWatched = m.isWatched; // [cite: 288]
                    restoredMovie.id = m.id; // [cite: 288]
                    this.movies.push(restoredMovie); // [cite: 288]
                }
            }
            return true;
        } catch (e) {
            console.error("Storage corruption encountered. Creating blank list fallback profile context.", e);
            return false;
        }
    }
}