const express = require('express')
const dotenv = require('dotenv')
dotenv.config()
const port = process.env.PORT 


const app = express()

app.get('/', (req, res)=> {
    res.send('the server is running good')
})

app.listen(port , ()=> {
    console.log(`the server is running form port : ${port}`);
})