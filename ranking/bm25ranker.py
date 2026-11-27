from pathlib import Path
import math
import ijson
import json
import re #helps extract numbers from a string

from project_paths import DATA_DIR, DATA_PATH
from getGameData.GameDataLookup import GameData


#paths to access game and inverted index data
GAMES_PATH = DATA_DIR / "preprocessed_games.json"
INVERTED_INDEX_PATH = DATA_DIR / "inverted_index.json"

#paths to the the original game data and ranking results
RAW_GAMES_PATH = DATA_PATH
RANKINGS_PATH = DATA_DIR / "rankings.json"

RESULTS_PATH = DATA_DIR / "search_results.json"

class bm25ranker:

    def __init__(self,explicitX = 10):
        
        self.k1 = 1.0
        self.gameCount = 0.0
        self.specialTagWeight = 0.9
        self.specialGenresWeight = 0.9

        #how many games will be output in final ranking 
        self.topX = explicitX
        """
        collection of fields and their relevant data, can be manually adjusted to
        incorporate
            -lengthKey - allows retrieval of field length from preprocessed game data
            -bowKey - allows retrieval of field bow from preprocessed game data
            -weight - the general weight of the given field
            -bWeight - the BM25 specific weight of the given field
            -avgLength - average length of the field
        """
        self.fieldData = {
            "title" : {
                "lengthKey" : "title_length",
                "bowKey" : "title_bow",
                "weight" : 0.9,
                "bWeight" : 0.1,
                "avgLength" : 0.0
            },
            "description" : {
                "lengthKey" : "description_length",
                "bowKey" : "description_bow",
                "weight" : 0.3,
                "bWeight" : 0.7,
                "avgLength" : 0.0
            },
            "tags" : {
                "lengthKey" : "tags_length",
                "bowKey" : "tags_bow",
                "weight" : 0.7,
                "bWeight" : 0.1,
                "avgLength" : 0.0
            },
            "genres" : {
                "lengthKey" : "genres_length",
                "bowKey" : "genres_bow",
                "weight" : 0.9,
                "bWeight" : 0.1,
                "avgLength" : 0.0
            }
        }

        
        #collection of non-textual features, includes lambda and lambda prime of each
        #can be manually adjusted
        self.ntfs = {
            "rating" :{
                "lambda" : 0.05,
                "lambdaPrime" : 1.0
            },
            "positive" :{
                "lambda" : 0.05,
                "lambdaPrime" : 1.0
            },
            "negative" :{
                "lambda" : 0.05,
                "lambdaPrime" : 1.0
            },
            "recommendations" :{
                "lambda" : 0.05,
                "lambdaPrime" : 1.0
            },
            "downloads" :{
                "lambda" : 0.05,
                "lambdaPrime" : 1.0
            }
        }
        
        #dictionary of top X games and their scores: Game ID -> score
        self.topScores = {}

        #dictionary of non-textual feature scores
        self.ntfScores = {}

    def runQuery(self, query, tags, genres):

        # construct bag of words for query and compute scores 
        queryBow= {}
        queryWords = query.lower().split()
        for word in queryWords:
            if(word not in queryBow.keys()):
                queryBow[word] = 1
            else:
                queryBow[word] += 1

        results = self.calculateScore(queryBow, tags, genres)

        return results


    def calculateScore(self,queryBow, tags, genres):
        with open(INVERTED_INDEX_PATH, "rb") as indexFile:
                index = json.load(indexFile)
                with open(GAMES_PATH, "rb") as gamesFile:
                    games = ijson.kvitems(gamesFile,'')
                    self.topScores= {}
                    count = 0
                    for gameID, game in games:
                        score = 0.0

                        #remove game from consideration if it does not contain supplied tag
                        if(len(tags) > 0):
                            gameHasTag = False
                            for tag in tags:
                                tempTag = tag.lower().split()
                                if(set(tempTag).issubset(game["tags_bow"].keys())):
                                    gameHasTag = True
                                    break
                            if(gameHasTag != True):
                                continue

                        #remove game from consideration if it does not contain supplied genres
                        if(len(genres) > 0):
                            gameHasGenre = False
                            for genre in genres:
                                tempGenre = genre.lower().split()
                                if(set(tempGenre).issubset(game["genres_bow"].keys())):
                                    gameHasGenre = True
                                    break
                            if(gameHasGenre != True):
                                continue

                        fieldDenominators = {}
                        for field in self.fieldData.keys():
                            if(game[self.fieldData[field]["lengthKey"]] == 0):
                                continue
                            fieldDenominators[field] = ((1.0 - self.fieldData[field]["bWeight"]) + (self.fieldData[field]["bWeight"] * (game[self.fieldData[field]["lengthKey"]] / self.fieldData[field]["avgLength"])))

                        for term in queryBow.keys():
                            termWeight = 0.0
                            for field in self.fieldData.keys():
                                if((game[self.fieldData[field]["lengthKey"]] == 0) or (term not in game[self.fieldData[field]["bowKey"]])):
                                    continue
                                normalizedTF = game[self.fieldData[field]["bowKey"]][term] / fieldDenominators[field]
                                termWeight += (self.fieldData[field]["weight"] * normalizedTF)
                                

                            
                            if(termWeight == 0.0):
                                continue
                            termIDF = math.log(self.gameCount / len(index[term]["docList"]))
                            adjWeight = (termWeight / (termWeight + self.k1))
                            score += (adjWeight * termIDF)

                        for ntf in self.ntfScores[gameID].keys():
                            score += self.ntfScores[gameID][ntf]

                        if(len(self.topScores) < self.topX):
                            self.topScores[gameID] = score
                        else:
                            self.updateTopScores(gameID,score)
        
        # Sort top (gameID, score)s and return
        results = sorted(self.topScores.items(), key=lambda item: (-item[1], item[0]))
        return results 
        
        

    def updateTopScores(self,gameID,score):
        lowestScore = score
        lowestID = gameID
        for game in self.topScores.keys():
            if(self.topScores[game] < lowestScore):
                lowestScore = self.topScores[game]
                lowestID = game
        if(lowestID != gameID):
            self.topScores.pop(lowestID)
            self.topScores[gameID] = score


    def calcAverageFieldLengths(self):
        with open(GAMES_PATH, "rb") as gamesFile:
            games = ijson.kvitems(gamesFile,'')
            for gameID, game in games:
                self.gameCount += 1
                for key in self.fieldData.keys():
                    self.fieldData[key]["avgLength"] += game[self.fieldData[key]["lengthKey"]]

                self.ntfScores[gameID] = {}
                for ntf in self.ntfs.keys():
                    if((ntf == "negative") and (float(game[ntf]) > 0.0)):
                        self.ntfScores[gameID][ntf] = -(self.ntfs[ntf]["lambda"] * (math.log(self.ntfs[ntf]["lambdaPrime"] + float(game[ntf]))))
                    else:
                        self.ntfScores[gameID][ntf] = (self.ntfs[ntf]["lambda"] * (math.log(self.ntfs[ntf]["lambdaPrime"] + float(game[ntf]))))
            
            for key in self.fieldData.keys():
                self.fieldData[key]["avgLength"] /= self.gameCount 

    #retrieve game info using list of docIDs
    def getGameData(self, docIDs):
        #store id of games wanted
        wanted = {str(docID) for docID in docIDs}

        #store games that are found
        found = {}

        with open(RAW_GAMES_PATH, "rb") as game_file:
            for gameID, game in ijson.kvitems(game_file, "", use_float=True):
                if gameID not in wanted:
                    continue
                #retrieve and convert tag dicts to lists
                tags = game.get("tags", [])
                if isinstance(tags, dict):
                    tags = list(tags.keys())

                # retrieve review counts
                positive = int(game.get("positive") or 0)
                negative = int(game.get("negative") or 0)
                votes = positive + negative

                #retrieve number of estimated owners
                owner_numbers = re.findall(r"\d+", str(game.get("estimated_owners", "")).replace(",", ""))

                #retrieve download estimates
                downloads = (sum(int(n) for n in owner_numbers) if owner_numbers else 0)

                #store the relevant game info in the dict
                found[gameID] = {
                    "title": game.get("name", ""),
                    "description": game.get("about_the_game", "") or game.get("short_description", ""),
                    "tags": tags,
                    "genres": game.get("genres", []),
                    "rating": round(positive / votes, 4) if votes else 0.0,
                    "positive": positive,
                    "negative": negative,
                    "recommendations": int(game.get("recommendations") or 0),
                    "downloads": downloads
                }

                #exit loop once all games are found
                if len(found) == len(wanted):
                    break

        return found

    #sort by score and save games in a JSON file

def save_rankings(query, sorted_scores, game_data, out_path, topX):

    if len(sorted_scores) != len(game_data):
        raise ValueError("game data doesn't match size of sorted scores")

    rankings = []

    for rank, (gameID, score) in enumerate(sorted_scores, start=1):
        result = {
            "rank": rank,
            "docID": gameID,
            "score": round(score, 6)
        }

        result.update(game_data[rank - 1])
        rankings.append(result)

    with open(out_path, "w", encoding="utf-8") as output_file:
        json.dump(
            {
                "query": query,
                "rankings": rankings
            },
            output_file,
            indent=2
        )

    print("Wrote top " + str(topX) + " results to " + str(out_path))

    return rankings

def runRanker(numReturnDocs, query, tags, genres):
    bm25f = bm25ranker(numReturnDocs)
    GameFetcher = GameData(DATA_DIR)
    
    #get the games and inverted index
    #games = ijson.kvitems(open(GAMES_PATH, "rb"),'')
    #invertedIndex = ijson.kvitems(open(INVERTED_INDEX_PATH, "rb"),'')
    
    bm25f.calcAverageFieldLengths()
    top_games_and_scores = bm25f.runQuery(query,tags,genres)
    top_IDs = [game_score[0] for game_score in top_games_and_scores] 

    # print("TOP IDS: " + str(top_IDs))
    top_games_info = GameFetcher.getGameData(top_IDs)
    
    # print(top_games_info)
    return save_rankings(query, top_games_and_scores, top_games_info, RESULTS_PATH,bm25f.topX)