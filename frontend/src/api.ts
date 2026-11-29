// Strips any trailing slash from VITE_API_URL so paths never double-slash
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

// ==========================================
// 1. TypeScript Interfaces (Matching Pydantic)
// ==========================================

export interface AvailableFilters {
  tags: string[];
  genres: string[];
}

export interface RankingParams {
  query: string;
  docsToReturn?: number; // Defaults to 10 on backend
  tags?: string[];
  genres?: string[];
}

export interface GameData {
  docID: string;
  title: string;
  description: string;
  short_description: string;
  detailed_description: string;
  tags: string[];
  genres: string[];
  rating: number;
  positive: number;
  negative: number;
  recommendations: number;
  downloads: number;
  header_image: string;
  developers: string[];
  publishers: string[];
  release_date: string;
  price: number;
  average_playtime: number;
  median_playtime: number;
  peak_ccu: number;
}

export interface RankData extends GameData {
  rank: number;
  score: number;
}

export interface SummaryParams {
  docIDs: string[];
}

export interface SummaryResponse {
  count: number;
  games: GameData[];
  average_rating: number | null;
  average_downloads: number | null;
  average_price: number | null;
  typical_playtime: number | null;
  rated_game_count?: number;
  playtime_game_count?: number;
}

// ==========================================
// 2. Shared Request Handler
// ==========================================

async function request<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
  });

  if (!response.ok) {
    // Extracts FastAPI's HTTPException `detail` message if available
    let errorMessage = `Request failed (${response.status})`;
    try {
      const errorBody = await response.json();
      if (errorBody?.detail) {
        errorMessage = typeof errorBody.detail === "string"
          ? errorBody.detail
          : JSON.stringify(errorBody.detail);
      }
    } catch {
      // Fallback to status message if body isn't JSON
    }
    throw new Error(errorMessage);
  }

  return response.json() as Promise<T>;
}

// ==========================================
// 3. API Endpoint Functions
// ==========================================

/** GET /filters/ - Fetch available tags and genres for search dropdowns/chips */
export async function getFilters(): Promise<AvailableFilters> {
  return request<AvailableFilters>("/filters/");
}

/** POST /ranking/ - Search and rank top K games */
export async function getRanking(params: RankingParams): Promise<RankData[]> {
  return request<RankData[]>("/ranking/", {
    method: "POST",
    body: JSON.stringify({
      query: params.query,
      docsToReturn: params.docsToReturn ?? 10,
      tags: params.tags ?? [],
      genres: params.genres ?? [],
    }),
  });
}

/** GET /game/{docID}/ - Fetch detailed metadata for a single game */
export async function getGame(docID: string): Promise<GameData> {
  return request<GameData>(`/game/${encodeURIComponent(docID)}/`);
}

/** POST /summary/ - Calculate aggregate developer metrics for a list of docIDs */
export async function getSummary(docIDs: string[]): Promise<SummaryResponse> {
  return request<SummaryResponse>("/summary/", {
    method: "POST",
    body: JSON.stringify({ docIDs }),
  });
}