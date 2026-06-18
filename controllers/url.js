const { nanoid }=require("nanoid");
const URL=require('../models/url')

async function handleGenerateNewUrl(req,res) {
    const body=req.body;
    if(!body.url) return res.status(400).json({error: 'url is required'})
    const shortId=nanoid(7);
    await URL.create({
        shortId:shortId,
        redirecturl:body.url,
        visithistory:[],
    })
    return res.json({id:shortId})
}
module.exports={handleGenerateNewUrl}