const express = require('express')
const cors = require("cors")
const dotenv = require('dotenv')
const { MongoClient } = require('mongodb')
dotenv.config()
const port = process.env.PORT 


const app = express()

app.use(express.json())
app.use(cors())

// ROOT ROUTE
app.get('/', (req, res)=> {
    res.send('the server is running good')
})
const run = async()=> {
    
    // mongodb related documents
    const uri = process.env.MONGODB_URI
    const client = new MongoClient(uri);

    try {
        // connect to mongodb
        await client.connect()

        // database and collections
        const db = client.db("wanderlust")
        const destinationCollection = db.collection("destination")


        app.get('/destinations', async(req, res)=>{
            const query = {}
            const destinationData = await destinationCollection.find(query).toArray()
            res.send(destinationData)
        })

        app.post('/destinations', async(req, res)=> {
            const destinationData = req.body
            const result = await destinationCollection.insertOne(destinationData)
            res.send(result)
        })

    } catch (error) {
        console.dir(error);
    }
}
run()


app.listen(port , ()=> {
    console.log(`the server is running form port : ${port}`);
})