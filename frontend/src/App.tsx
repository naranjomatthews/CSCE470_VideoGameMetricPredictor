import { FormEvent, useEffect, useMemo, useRef, useState } from "react";

type Game = {
  title: string;
  description: string;
  image: string;
  genres: string[];
  tags: string[];
  rating: number;
  downloads: number;
  price: number;
  reviews: string;
  playtime: string;
  players: string;
  released: string;
};

const images = [
  "https://images.unsplash.com/photo-1672872476232-da16b45c9001?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1518162899679-9c6f9c4b037c?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1710254301648-2e3803eb5c51?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1668532074546-0b42cd2e89b0?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1611770830979-c9451af1a2bd?auto=format&fit=crop&w=900&q=85",
  "https://images.unsplash.com/photo-1584905399334-110483dd2627?auto=format&fit=crop&w=900&q=85",
];

const games: Game[] = [
  {
    title: "The Signal Below",
    description:
      "Descend into a drowned research station where every transmission changes the world around you.",
    image: images[0],
    genres: ["Adventure", "Indie"],
    tags: ["Atmospheric", "Exploration", "Story Rich"],
    rating: 94,
    downloads: 312000,
    price: 19.99,
    reviews: "12,482",
    playtime: "8.5 hours",
    players: "Single-player",
    released: "October 2024",
  },
  {
    title: "Hollow Meridian",
    description:
      "Chart a quiet, hand-crafted wilderness filled with ancient machines and forgotten footpaths.",
    image: images[1],
    genres: ["Adventure", "RPG"],
    tags: ["Exploration", "Open World", "Relaxing"],
    rating: 91,
    downloads: 205000,
    price: 24.99,
    reviews: "8,193",
    playtime: "24 hours",
    players: "Single-player",
    released: "March 2024",
  },
  {
    title: "Afterlight",
    description:
      "A cinematic journey through a city that only appears during the final hour before dawn.",
    image: images[2],
    genres: ["Adventure", "Indie"],
    tags: ["Atmospheric", "Story Rich", "Mystery"],
    rating: 89,
    downloads: 168000,
    price: 14.99,
    reviews: "6,711",
    playtime: "6 hours",
    players: "Single-player",
    released: "June 2023",
  },
  {
    title: "Northbound",
    description:
      "Survive a beautiful, frozen frontier alone or with friends as the seasons turn against you.",
    image: images[3],
    genres: ["Simulation", "Adventure"],
    tags: ["Survival", "Open World", "Co-op"],
    rating: 87,
    downloads: 525000,
    price: 29.99,
    reviews: "21,006",
    playtime: "31 hours",
    players: "1–4 online co-op",
    released: "January 2025",
  },
  {
    title: "Quiet Hours",
    description:
      "Walk the rain-soaked streets, collect lost memories, and piece together one impossible night.",
    image: images[4],
    genres: ["Indie", "Casual"],
    tags: ["Atmospheric", "Walking Simulator", "Relaxing"],
    rating: 96,
    downloads: 120000,
    price: 9.99,
    reviews: "4,820",
    playtime: "4 hours",
    players: "Single-player",
    released: "August 2024",
  },
  {
    title: "Neon Divide",
    description:
      "Build your crew and take back a shifting cyber-city in this tactical role-playing adventure.",
    image: images[5],
    genres: ["RPG", "Strategy"],
    tags: ["Cyberpunk", "Turn-Based", "Choices Matter"],
    rating: 92,
    downloads: 460000,
    price: 34.99,
    reviews: "18,421",
    playtime: "42 hours",
    players: "Single-player",
    released: "November 2023",
  },
  {
    title: "Fallow",
    description:
      "Restore an abandoned valley one garden, workshop, and unlikely friendship at a time.",
    image: images[1],
    genres: ["Simulation", "Casual"],
    tags: ["Cozy", "Farming Sim", "Relaxing"],
    rating: 88,
    downloads: 255000,
    price: 19.99,
    reviews: "10,204",
    playtime: "36 hours",
    players: "Single-player",
    released: "May 2024",
  },
  {
    title: "Red Static",
    description:
      "Outrun a signal that knows your next move in a relentless retro-inspired action thriller.",
    image: images[2],
    genres: ["Action", "Indie"],
    tags: ["Fast-Paced", "Retro", "Difficult"],
    rating: 85,
    downloads: 176000,
    price: 14.99,
    reviews: "7,032",
    playtime: "11 hours",
    players: "Single-player",
    released: "February 2025",
  },
  {
    title: "Nocturne Archive",
    description: "Investigate paranormal case files in a richly illustrated detective anthology.",
    image: images[4],
    genres: ["Adventure", "Puzzle"],
    tags: ["Mystery", "Story Rich", "Detective"],
    rating: 93,
    downloads: 240000,
    price: 24.99,
    reviews: "9,614",
    playtime: "15 hours",
    players: "Single-player",
    released: "September 2024",
  },
  {
    title: "Wayward Atlas",
    description:
      "Sail beyond the edge of every known map in a procedural world of strange islands.",
    image: images[0],
    genres: ["Adventure", "RPG"],
    tags: ["Exploration", "Open World", "Procedural"],
    rating: 86,
    downloads: 358000,
    price: 29.99,
    reviews: "14,332",
    playtime: "28 hours",
    players: "1–2 online co-op",
    released: "April 2023",
  },
  {
    title: "Last Stop, Anywhere",
    description:
      "A meditative road trip across a country that rearranges itself whenever you stop.",
    image: images[3],
    genres: ["Indie", "Adventure"],
    tags: ["Atmospheric", "Driving", "Narrative"],
    rating: 90,
    downloads: 129000,
    price: 12.99,
    reviews: "5,143",
    playtime: "7 hours",
    players: "Single-player",
    released: "December 2024",
  },
  {
    title: "Circuit Saint",
    description:
      "Master an expressive combat system and challenge the champions of a luminous megacity.",
    image: images[5],
    genres: ["Action", "RPG"],
    tags: ["Cyberpunk", "Combat", "Character Customization"],
    rating: 84,
    downloads: 425000,
    price: 0,
    reviews: "16,995",
    playtime: "22 hours",
    players: "Single-player",
    released: "July 2023",
  },
];

const genres = [
  "Adventure",
  "Action",
  "RPG",
  "Indie",
  "Simulation",
  "Strategy",
  "Casual",
  "Puzzle",
];
const tags = [...new Set(games.flatMap((game) => game.tags))].sort((a, b) => a.localeCompare(b));
const PAGE_SIZE = 5;

function Icon({
  name,
  size = 18,
}: {
  name: "search" | "sliders" | "arrow" | "close" | "chevron" | "steam" | "chart";
  size?: number;
}) {
  const paths = {
    chart: (
      <>
        <path d="M4 3v17h17M9 15v-4M14 15V6M19 15V9" />
      </>
    ),
    search: (
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-4-4" />
      </>
    ),
    sliders: (
      <>
        <path d="M4 7h10M18 7h2M4 17h2M10 17h10" />
        <circle cx="16" cy="7" r="2" />
        <circle cx="8" cy="17" r="2" />
      </>
    ),
    arrow: (
      <>
        <path d="M5 12h14M14 7l5 5-5 5" />
      </>
    ),
    close: (
      <>
        <path d="m6 6 12 12M18 6 6 18" />
      </>
    ),
    chevron: (
      <>
        <path d="m9 18 6-6-6-6" />
      </>
    ),
    steam: (
      <>
        <circle cx="9" cy="15" r="3" />
        <circle cx="17" cy="7" r="4" />
        <path d="m11.5 13.3 3.2-3.2M6.2 16.2l-3-1.2" />
      </>
    ),
  };
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  );
}

function FilterPicker({
  options,
  label,
  selected,
  onToggle,
}: {
  options: string[];
  label: "tags" | "genres";
  selected: string[];
  onToggle: (value: string) => void;
}) {
  const [filterQuery, setFilterQuery] = useState("");
  const term = filterQuery.trim().toLowerCase();
  const matches = term
    ? options.filter((value) => !selected.includes(value) && value.toLowerCase().includes(term))
    : [];

  return (
    <div className="tag-picker">
      <label className="tag-search">
        <Icon name="search" size={15} />
        <input
          type="search"
          aria-label={`Search ${label}`}
          placeholder={`Search ${label}…`}
          value={filterQuery}
          onChange={(event) => setFilterQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") event.preventDefault();
          }}
        />
      </label>
      {selected.length > 0 && (
        <div className="selected-tags" role="group" aria-label={`Selected ${label}`}>
          <p className="tag-picker-label">Selected ({selected.length})</p>
          {selected.map((tag) => (
            <label className="tag-option selected" key={tag}>
              <input type="checkbox" checked onChange={() => onToggle(tag)} />
              <span>{tag}</span>
            </label>
          ))}
        </div>
      )}
      <div className="tag-matches" role="group" aria-label={`Matching ${label}`}>
        {matches.map((tag) => (
          <label className="tag-option" key={tag}>
            <input type="checkbox" checked={false} onChange={() => onToggle(tag)} />
            <span>{tag}</span>
          </label>
        ))}
      </div>
      <p className="tag-picker-hint" role="status">
        {!term
          ? `Search ${options.length} ${label} to add more.`
          : matches.length === 0
            ? `No more matching ${label}. Try another search.`
            : `${matches.length} matching ${matches.length === 1 ? label.slice(0, -1) : label}`}
      </p>
    </div>
  );
}

function ResultStatistics({
  results,
  sortLabel,
  onClose,
}: {
  results: Game[];
  sortLabel: string;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [topK, setTopK] = useState(Math.min(PAGE_SIZE, results.length));
  const topGames = results.slice(0, topK);
  const average = (getValue: (game: Game) => number) =>
    topGames.length ? topGames.reduce((sum, game) => sum + getValue(game), 0) / topGames.length : 0;
  const number = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
  const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

  useEffect(() => {
    const dialog = dialogRef.current;
    const previousOverflow = document.body.style.overflow;
    dialog?.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      dialog?.close();
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className="statistics-modal"
      aria-labelledby="statistics-title"
      aria-describedby="statistics-description"
      onCancel={onClose}
      onClose={(event) => {
        // Ignore a queued cleanup event if Strict Mode has already reopened the dialog.
        if (!event.currentTarget.open) onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="statistics-content">
        <button className="modal-close" onClick={onClose} aria-label="Close statistics">
          <Icon name="close" size={20} />
        </button>
        <h2 id="statistics-title">Game statistics</h2>
        <p id="statistics-description" className="statistics-description">
          Averages across your filtered results, ordered by {sortLabel.toLowerCase()}.
        </p>
        <div className="statistics-controls">
          <label htmlFor="statistics-top-k">
            Analyze top
            <select
              id="statistics-top-k"
              value={topK}
              onChange={(event) => setTopK(Number(event.target.value))}
            >
              {results.map((_, index) => (
                <option key={index + 1} value={index + 1}>
                  {index + 1}
                </option>
              ))}
            </select>
            {topK === 1 ? "game" : "games"}
          </label>
        </div>
        <div className="statistics-grid" aria-live="polite" aria-atomic="true">
          {[
            {
              label: "Avg. downloads",
              value: number.format(average((game) => game.downloads)),
            },
            {
              label: "Avg. price",
              value: currency.format(average((game) => game.price)),
            },
            {
              label: "Avg. rating",
              value: `${average((game) => game.rating).toFixed(1)}%`,
            },
            {
              label: "Avg. playtime",
              value: `${average((game) => parseFloat(game.playtime)).toFixed(1)} hrs`,
            },
          ].map((metric) => (
            <div className="statistics-metric" key={metric.label}>
              <span>{metric.label}</span>
              <strong>{metric.value}</strong>
            </div>
          ))}
        </div>
        <p className="statistics-disclaimer">
          Mock data · Prices in USD · Ratings are % positive · Main-story playtime
        </p>
      </div>
    </dialog>
  );
}

function App() {
  const [query, setQuery] = useState("");
  const [activeQuery, setActiveQuery] = useState("");
  const [hasSearched, setHasSearched] = useState(false);
  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [page, setPage] = useState(1);
  const [selectedGame, setSelectedGame] = useState<Game | null>(null);
  const [mobileFilters, setMobileFilters] = useState(false);
  const [sortMode, setSortMode] = useState("match");
  const [landingTagOpen, setLandingTagOpen] = useState(false);
  const [statisticsOpen, setStatisticsOpen] = useState(false);

  const filteredGames = useMemo(() => {
    const terms = activeQuery
      .toLowerCase()
      .split(/\s+/)
      .filter((term) => term.length > 2);
    const matches = games.filter((game) => {
      const matchesGenre =
        selectedGenres.length === 0 || selectedGenres.some((genre) => game.genres.includes(genre));
      const matchesTag =
        selectedTags.length === 0 || selectedTags.some((tag) => game.tags.includes(tag));
      const searchable = [game.title, game.description, ...game.genres, ...game.tags]
        .join(" ")
        .toLowerCase();
      const matchesQuery = terms.length === 0 || terms.some((term) => searchable.includes(term));
      return matchesGenre && matchesTag && matchesQuery;
    });
    if (sortMode === "rating") return matches.sort((a, b) => b.rating - a.rating);
    if (sortMode === "newest") {
      return matches.sort(
        (a, b) => new Date(b.released).getTime() - new Date(a.released).getTime(),
      );
    }
    return matches;
  }, [activeQuery, selectedGenres, selectedTags, sortMode]);

  const pageCount = Math.max(1, Math.ceil(filteredGames.length / PAGE_SIZE));
  const visibleGames = filteredGames.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  function toggle(item: string, selected: string[], setSelected: (value: string[]) => void) {
    setSelected(
      selected.includes(item) ? selected.filter((value) => value !== item) : [...selected, item],
    );
    setPage(1);
  }

  function search(event: FormEvent) {
    event.preventDefault();
    const nextQuery = query.trim();
    if (!nextQuery && selectedTags.length === 0) return;
    setActiveQuery(nextQuery);
    setHasSearched(true);
    setPage(1);
  }

  const renderSearchForm = (landing = false) => (
    <form className={landing ? "search-form landing-search-form" : "search-form"} onSubmit={search}>
      <Icon name="search" size={21} />
      <input
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        aria-label="Search games"
        placeholder="Try “cozy survival with a great story”"
        autoFocus={landing}
      />
      {landing && (
        <div className="landing-tag-picker">
          <button
            className={
              selectedTags.length > 0 ? "landing-tag-trigger active" : "landing-tag-trigger"
            }
            type="button"
            aria-expanded={landingTagOpen}
            onClick={() => setLandingTagOpen((open) => !open)}
          >
            <Icon name="sliders" size={16} />
            <span>Tags</span>
            {selectedTags.length > 0 && (
              <span className="landing-tag-count">{selectedTags.length}</span>
            )}
          </button>
          {landingTagOpen && (
            <div className="landing-tag-menu">
              <div className="landing-tag-menu-heading">
                <div>
                  <strong>Refine with tags</strong>
                  <span>Search and select any that fit</span>
                </div>
                {selectedTags.length > 0 && (
                  <button type="button" onClick={() => setSelectedTags([])}>
                    Clear
                  </button>
                )}
              </div>
              <FilterPicker
                options={tags}
                label="tags"
                selected={selectedTags}
                onToggle={(tag) => toggle(tag, selectedTags, setSelectedTags)}
              />
            </div>
          )}
        </div>
      )}
      <button type="submit" aria-label="Search">
        <span>Search</span>
        <Icon name="arrow" size={17} />
      </button>
    </form>
  );

  if (!hasSearched) {
    return (
      <div className="app-shell landing-shell">
        <main className="landing-main">
          <section className="landing-content">
            <div className="landing-brand">
              <span className="landing-brand-mark">
                <Icon name="steam" size={34} />
              </span>
              <span>
                Game<span>Over</span>flow
              </span>
            </div>
            <p>What do you want to play?</p>
            {renderSearchForm(true)}
            <span className="landing-hint">Search by mood, mechanic, setting, or story</span>
          </section>
        </main>
      </div>
    );
  }

  const renderFilters = () => (
    <>
      <div className="statistics-sidebar">
        <button
          className="statistics-button"
          disabled={filteredGames.length === 0}
          aria-haspopup="dialog"
          onClick={() => {
            setMobileFilters(false);
            setStatisticsOpen(true);
          }}
        >
          <Icon name="chart" size={18} />
          View statistics
        </button>
        {filteredGames.length === 0 && <p>No results to analyze.</p>}
      </div>
      <div className="filter-heading">
        <span>Genres</span>
        <span className="filter-hint">Search to add</span>
      </div>
      <FilterPicker
        options={genres}
        label="genres"
        selected={selectedGenres}
        onToggle={(genre) => toggle(genre, selectedGenres, setSelectedGenres)}
      />
      <div className="filter-rule" />
      <div className="filter-heading">
        <span>Tags</span>
        <span className="filter-hint">Search to add</span>
      </div>
      <FilterPicker
        options={tags}
        label="tags"
        selected={selectedTags}
        onToggle={(tag) => toggle(tag, selectedTags, setSelectedTags)}
      />
      {(selectedGenres.length > 0 || selectedTags.length > 0) && (
        <button
          className="clear-button"
          onClick={() => {
            setSelectedGenres([]);
            setSelectedTags([]);
            setPage(1);
          }}
        >
          Clear all filters
        </button>
      )}
    </>
  );

  return (
    <div className="app-shell">
      <header>
        <a
          className="brand"
          href="#"
          aria-label="Game Overflow"
          onClick={(event) => {
            event.preventDefault();
            setHasSearched(false);
            setActiveQuery("");
            setQuery("");
          }}
        >
          <span className="brand-mark">
            <Icon name="steam" size={20} />
          </span>
          <span>
            Game<span>Over</span>flow
          </span>
        </a>
        <span className="header-note">Find your next game</span>
      </header>

      <main>
        <section className="intro">
          <p className="eyebrow">Discover something worth playing</p>
          <h1>Search less. Play more.</h1>
          <p className="intro-copy">
            Describe the kind of game you want, then narrow it down by genre and tag.
          </p>
          {renderSearchForm()}
        </section>

        <div className="content-grid">
          <aside className="filters">
            <div className="aside-title">
              <Icon name="sliders" size={17} />
              <span>Filter results</span>
            </div>
            {renderFilters()}
          </aside>

          <section className="results">
            <div className="results-top">
              <div>
                <p className="result-count">{filteredGames.length} curated games found</p>
                <h2>
                  {activeQuery ? (
                    <>Results for “{activeQuery}”</>
                  ) : selectedTags.length > 0 ? (
                    `Games tagged ${selectedTags.join(", ")}`
                  ) : (
                    "Recommended for you"
                  )}
                </h2>
              </div>
              <button className="mobile-filter-button" onClick={() => setMobileFilters(true)}>
                <Icon name="sliders" size={16} /> Filters
              </button>
              <label className="sort-select">
                Sort by
                <select
                  aria-label="Sort results"
                  value={sortMode}
                  onChange={(event) => {
                    setSortMode(event.target.value);
                    setPage(1);
                  }}
                >
                  <option value="match">Best match</option>
                  <option value="rating">Top rated</option>
                  <option value="newest">Newest</option>
                </select>
              </label>
            </div>

            <div className="game-list">
              {visibleGames.map((game) => (
                <button
                  className="game-card"
                  key={game.title}
                  onClick={() => setSelectedGame(game)}
                >
                  <div className="game-image-wrap">
                    <img src={game.image} alt="" className="game-image" />
                    <span className="rating">
                      <span>●</span> {game.rating}%
                    </span>
                  </div>
                  <div className="game-info">
                    <div className="game-title-row">
                      <h3>{game.title}</h3>
                      <span className="view-arrow">
                        <Icon name="arrow" size={18} />
                      </span>
                    </div>
                    <p>{game.description}</p>
                    <div className="chips">
                      {game.genres.slice(0, 1).map((genre) => (
                        <span className="genre-chip" key={genre}>
                          {genre}
                        </span>
                      ))}
                      {game.tags.slice(0, 3).map((tag) => (
                        <span key={tag}>{tag}</span>
                      ))}
                    </div>
                  </div>
                </button>
              ))}
              {visibleGames.length === 0 && (
                <div className="empty-state">
                  <span>
                    <Icon name="search" size={24} />
                  </span>
                  <h3>No games matched</h3>
                  <p>Try a broader prompt or remove one of your filters.</p>
                  <button
                    onClick={() => {
                      setActiveQuery("");
                      setQuery("");
                      setSelectedGenres([]);
                      setSelectedTags([]);
                    }}
                  >
                    Reset search
                  </button>
                </div>
              )}
            </div>

            <nav className="pagination" aria-label="Result pages">
              <button
                aria-label="Previous page"
                disabled={page === 1}
                onClick={() => setPage(Math.max(1, page - 1))}
              >
                <Icon name="chevron" size={17} />
              </button>
              {Array.from({ length: pageCount }, (_, index) => index + 1).map((number) => (
                <button
                  key={number}
                  className={page === number ? "active" : ""}
                  onClick={() => setPage(number)}
                >
                  {number}
                </button>
              ))}
              <button
                aria-label="Next page"
                disabled={page === pageCount}
                onClick={() => setPage(Math.min(pageCount, page + 1))}
              >
                <Icon name="chevron" size={17} />
              </button>
            </nav>
          </section>
        </div>
      </main>

      <footer>
        <span>GameOverflow</span>
        <span>Independent discovery interface — not affiliated with Valve.</span>
      </footer>

      {selectedGame && (
        <div
          className="modal-backdrop"
          role="presentation"
          onMouseDown={() => setSelectedGame(null)}
        >
          <article
            className="game-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="game-modal-title"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <button
              className="modal-close"
              onClick={() => setSelectedGame(null)}
              aria-label="Close"
            >
              <Icon name="close" size={20} />
            </button>
            <div className="modal-hero">
              <img src={selectedGame.image} alt="" />
              <div className="modal-fade" />
            </div>
            <div className="modal-content">
              <p className="eyebrow">{selectedGame.genres.join(" · ")}</p>
              <h2 id="game-modal-title">{selectedGame.title}</h2>
              <p className="modal-description">
                {selectedGame.description} Explore a carefully constructed world where patient
                observation is just as important as quick decisions. Your path and the details you
                uncover shape the story.
              </p>
              <div className="stats">
                <div>
                  <span>Rating</span>
                  <strong className="positive">{selectedGame.rating}% positive</strong>
                  <small>{selectedGame.reviews} reviews</small>
                </div>
                <div>
                  <span>Avg. playtime</span>
                  <strong>{selectedGame.playtime}</strong>
                  <small>main story</small>
                </div>
                <div>
                  <span>Players</span>
                  <strong>{selectedGame.players}</strong>
                  <small>Steam support</small>
                </div>
                <div>
                  <span>Released</span>
                  <strong>{selectedGame.released}</strong>
                  <small>PC</small>
                </div>
              </div>
              <button className="steam-button">
                View on Steam <Icon name="arrow" size={18} />
              </button>
            </div>
          </article>
        </div>
      )}

      {statisticsOpen && (
        <ResultStatistics
          results={filteredGames}
          sortLabel={
            sortMode === "rating" ? "Top rated" : sortMode === "newest" ? "Newest" : "Best match"
          }
          onClose={() => setStatisticsOpen(false)}
        />
      )}

      {mobileFilters && (
        <div className="mobile-panel">
          <div className="mobile-panel-top">
            <h2>Filters</h2>
            <button onClick={() => setMobileFilters(false)} aria-label="Close filters">
              <Icon name="close" />
            </button>
          </div>
          {renderFilters()}
          <button className="apply-button" onClick={() => setMobileFilters(false)}>
            Show {filteredGames.length} games
          </button>
        </div>
      )}
    </div>
  );
}

export default App;
