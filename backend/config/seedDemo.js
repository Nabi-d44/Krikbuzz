const Match = require("../models/Match")

exports.seedDemo = async ()=>{
    await Match.updateOne({_id : "demo"}, {$setOnInsert : {teamA : "India",teamB : "Aus"}},
        {upsert : true}
    )
}