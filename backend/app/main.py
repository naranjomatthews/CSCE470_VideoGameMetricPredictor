from ranking.bm25ranker import (
    bm25ranker,
    runRanker,
    getAvailableFilters
)

import os 
import json
import urllib.parse
import urllib.request
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from statistics import median
from threading import Lock

EXPAND = True
DATAMUSE_URL = "https://api.datamuse.com/words"


#parameters received from the frontend.
class Params(BaseModel):
    query: str
    docsToReturn: int = Field(default=10, ge=1)
    tags: list[str] = Field(default_factory=list)
    genres: list[str] = Field(default_factory=list)


#information returned for each game.
class gameData(BaseModel):
    docID: str
    title: str
    description: str
    short_description: str
    detailed_description: str
    tags: list[str]
    genres: list[str]
    rating: float
    positive: int
    negative: int
    recommendations: int
    downloads: int
    header_image: str
    developers: list[str]
    publishers: list[str]
    release_date: str
    price: float
    average_playtime: int
    median_playtime: int
    peak_ccu: int


#ranking information for search results.
class rankData(gameData):
    rank: int
    score: float


#receive doc IDs from the results page
class SummaryParams(BaseModel):
    docIDs: list[str]


#creating app
app = FastAPI()

origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:3000"
]

prod_origin = os.getenv("FRONTEND_URL")
if prod_origin:
    prod_origin = prod_origin.strip().rstrip("/")
    print("Found frontend URL: " + str(prod_origin))
    origins.append(prod_origin)
#create static ranker object
ranker = bm25ranker()
ranker.calcAverageFieldLengths()

#lock to prevent ranking race condition
rankingLock = Lock()

#allow requests from react
app.add_middleware(
    CORSMiddleware,
    allow_origins= origins,
    allow_credentials=True,
    allow_methods=["GET", "POST"],
    allow_headers=["*"]
)


#return available tags and genres.
@app.get("/filters/")
def getFilters():
    return getAvailableFilters()

# Expand query with DataMuse
def expandQuery(query: str, numTerms: int = 2) -> str:
    """Send the whole query to Datamuse and append the top few related words."""
    if not query.strip():
        return query

    try:
        qs = urllib.parse.urlencode({
            "ml": query,
            "topics": "video games",
            "max": 10,
        })
        with urllib.request.urlopen(f"{DATAMUSE_URL}?{qs}", timeout=2) as resp:
            results = json.load(resp)
    except Exception:
        # Datamuse down, slow, or returned junk: search with the original query
        return query

    existing = set(query.lower().split())
    extra = []
    for item in results:
        word = item["word"]
        if word.lower() not in existing:
            extra.append(word)
        if len(extra) == numTerms:
            break

    expanded = f"{query} {' '.join(extra)}" if extra else query

    print(
        f"[expand] original: {query!r} | added: {extra} | final: {expanded!r}",
        flush=True,
    )

    return f"{query} {' '.join(extra)}" if extra else query


#return the top k ranked games.
@app.post("/ranking/")
def getRanking(params: Params) -> list[rankData]:
    # Network call stays outside the lock so a slow Datamuse response
    # doesn't block other queries from ranking
    if EXPAND:
        expandedQuery = expandQuery(params.query)
    else:
        expandedQuery = params.query

    # use lock to avoid race condition with multiple queries
    with rankingLock:
        rankings = runRanker(
            params.docsToReturn,
            expandedQuery,
            params.tags,
            params.genres,
            ranker
        )

    return [rankData(**game) for game in rankings]


#return detailed information about selected game.
@app.get("/game/{docID}/")
def getGame(docID: str) -> gameData:
    games = ranker.getGameData([docID])

    if docID not in games:
        raise HTTPException(
            status_code=404,
            detail="Game not found"
        )

    return gameData(
        docID=docID,
        **games[docID]
    )


#calculate statistics for top k games
@app.post("/summary/")
def getSummary(params: SummaryParams):
    docIDs = list(dict.fromkeys(params.docIDs))

    gameInfo = ranker.getGameData(docIDs)

    games = []

    for docID in docIDs:
        if docID not in gameInfo:
            raise HTTPException(
                status_code=404,
                detail=f"Game {docID} not found"
            )

        games.append({
            "docID": docID,
            **gameInfo[docID]
        })

    count = len(games)

    if count == 0:
        return {
            "count": 0,
            "games": [],
            "average_rating": None,
            "average_downloads": None,
            "average_price": None,
            "typical_playtime": None
        }

    ratings = [
        game["rating"]
        for game in games
        if game["positive"] + game["negative"] > 0
    ]

    playtimes = [
        game["median_playtime"]
        for game in games
        if game["median_playtime"] > 0
    ]

    averageRating = (
        round(sum(ratings) / len(ratings), 4)
        if ratings else None
    )

    averageDownloads = (
        sum(game["downloads"] for game in games) / count
    )

    averagePrice = (
        sum(game["price"] for game in games) / count
    )

    typicalPlaytime = (
        median(playtimes) if playtimes else None
    )

    #return statistics to the developer summary page.
    return {
        "count": count,
        "games": games,
        "average_rating": averageRating,
        "average_downloads": round(averageDownloads, 2),
        "average_price": round(averagePrice, 2),
        "typical_playtime": typicalPlaytime,
        "rated_game_count": len(ratings),
        "playtime_game_count": len(playtimes)
    }