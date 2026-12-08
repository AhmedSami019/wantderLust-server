const express = require('express')
const dotenv = require('dotenv')
const { MongoClient } = require('mongodb')
dotenv.config()
const port = process.env.PORT 


const app = express()

// ROOT ROUTE
app.get('/', (req, res)=> {
    res.send('the server is running good')
})
const run = async()=> {
    
    // mongodb related documents
    const uri = process.env.MONGODB_URI
    const client = new MongoClient(uri);

    try {
        await client.connect()
        console.log('mongodb connect successfully');
        
    } catch (error) {
        console.dir(error);
    }
}
run()


app.listen(port , ()=> {
    console.log(`the server is running form port : ${port}`);
})