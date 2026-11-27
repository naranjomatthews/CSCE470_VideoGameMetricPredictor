from ranking import bm25ranker,runRanker
from fastapi import FastAPI
from pydantic import BaseModel, Field


#used to get parameters needed to run ranker (input from frontend)
#docsToReturn determines how many of the top documents are returned
#tags is a list of tags used to filter out games by tag
#genres is a list of genres used to filter out games by genre
class Params(BaseModel):
    query: str
    docsToReturn: int = Field(default=10,ge=1)
    tags: list[str] = []
    genres: list[str] = []

#used to deliver list of rankings to frontend(output from backend)
class rankData(BaseModel):
    rank: int
    docID: str
    score: float
    title: str
    description: str
    tags: list[str]
    genres: list[str]
    rating: float
    positive: int
    negative: int
    recommendations: int
    downloads: int

# creating app
app = FastAPI()


@app.post("/ranking/")
async def getRanking(params: Params) -> list[rankData]:
    newRanking = runRanker(params.docsToReturn,params.query,params.tags,params.genres)
    return newRanking

"""
def main():
    bm25f = bm25ranker()
    GameFetcher = GameData(DATA_DIR)
    
    #get the games and inverted index
    #games = ijson.kvitems(open(GAMES_PATH, "rb"),'')
    #invertedIndex = ijson.kvitems(open(INVERTED_INDEX_PATH, "rb"),'')
    
    bm25f.calcAverageFieldLengths()
    #for now, the ranker will take in queries by command line, this will change with the UI
    while(True):
        query = input("Enter query to search(leave blank to exit): ")
        if(query == ""):
            break
    
        top_games_and_scores = bm25f.runQuery(query)
        top_IDs = [game_score[0] for game_score in top_games_and_scores] 

        # print("TOP IDS: " + str(top_IDs))

        top_games_info = GameFetcher.getGameData(top_IDs)

        # print(top_games_info)
        save_rankings(query, top_games_and_scores, top_games_info, RESULTS_PATH,bm25f.topX)
if __name__ == "__main__":
    main()

"""