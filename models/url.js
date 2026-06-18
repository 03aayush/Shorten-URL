const mongoose=require("mongoose");

const urlschema=mongoose.Schema({
    shortId:{
        type:String,
        required:true,
        unique:true,
    },
    redirecturl:{
        type:String,
        required:true,
    },
    visithistory:[{
        timestamp:{type:Number}
    }]
},{
    timestamp:true
}
);

const URL=mongoose.model('url', urlschema);

module.exports=URL;