const express = require('express')
const cors = require("cors")
const dotenv = require('dotenv')
const { MongoClient, ObjectId } = require('mongodb')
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
            const result = await destinationCollection.find(query).toArray()
            res.send(result)
        })

        app.get('/destinations/:id', async(req, res)=>{
            const id = req.params.id
            const query = {
                _id : new ObjectId(id)
            }
            const result = await destinationCollection.findOne(query)
            res.send(result)
        })

        app.patch('/destinations/:id', async(req, res)=>{
            const id = req.params.id
            const updatedData = req.body

            const filter = {
                _id : new ObjectId(id)
            }
            const updatedDocument = {
                $set: updatedData
            }
            const result = await destinationCollection.updateOne(filter, updatedDocument)
            res.send(result)
        })

        app.post('/destinations', async(req, res)=> {
            const destinationData = req.body
            const result = await destinationCollection.insertOne(destinationData)
            res.send(result)
        })

        app.delete("/destinations/:id", async(req, res)=>{
            const id = req.params.id
            const query = {
            _id : new ObjectId(id)
            }
            const result = await destinationCollection.deleteOne(query)
            res.send(result)
            console.log(result, "result form server");
        })

    } catch (error) {
        console.dir(error);
    }
}
run()


app.listen(port , ()=> {
    console.log(`the server is running form port : ${port}`);
})