const express=require('express');
const app=express();
require('dotenv').config();
const master=require('./config/db');
const ProductRoute=require('./routes/productRoute');

app.use(express.json());

app.use('/products',ProductRoute);

const InitializeConnection=async()=>{
    try{
        await Promise.all([master()]);
        console.log(`Connected to the database successfully`);
        app.listen(process.env.BACKEND_PORT,()=>{
            console.log(`BackEnd server running at port ${process.env.BACKEND_PORT}`);
        })
    }catch(err){
        console.log(`Error occured while connecting to the database`+err);
    }
}
InitializeConnection();