const express=require("express");
const {connecttomongodb}=require('./connect')
const urlrouter=require('./routes/url')
const URL=require("./models/url")
const app = express();
const cors = require("cors");
const PORT=8001;
connecttomongodb("mongodb://localhost:27017/short-url");
app.use(cors());
app.use(express.json());
app.get('/:shortId',async(req,res)=>{
    const shortId=req.params.shortId;
    const entry=await URL.findOneAndUpdate({
        shortId
    },{
        $push:{
            visithistory:{
                timestamp:Date.now()
            }
        }
    });
    res.redirect(entry.redirecturl)
})
app.use("/url",urlrouter);
app.listen(PORT,()=> console.log('Server Started'))