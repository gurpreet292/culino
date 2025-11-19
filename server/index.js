require('dotenv').config()
const express = require('express')
const cors = require('cors')
const { connectDB } = require('./db')
const generateRoute = require('./routes/generateRecipe')

const app = express()
app.use(cors())
app.use(express.json())

app.use('/api/generate-recipe', generateRoute)

const PORT = process.env.PORT || 4000

// Connect to MongoDB and start server
connectDB().then(()=>{
  app.listen(PORT, ()=>{
    console.log('Culina server listening on', PORT)
  })
})
