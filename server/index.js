import express from 'express';

import todoRoutes from './routes/todo.routes.js'
import cors from 'cors';
const app=express();


import dotenv from 'dotenv'
import  connectDB  from './config/db.js'


dotenv.config();

const PORT = process.env.PORT || 3000;

//middileware
app.use(cors());
app.use(express.json());
connectDB();
//routes
app.use('/api',todoRoutes);

app.get('/',(req,res)=>{
    res.send('hello world')
})

app.get('/add',(req,res)=>{
    res.send('to do list add')
})

app.get('/update',(req,res)=>{
    res.send('to do list update')
})




app.listen(PORT,()=>{
console.log("server is running")
})