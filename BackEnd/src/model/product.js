
const mongoose=require('mongoose');
const {Schema}=mongoose;
const ProductSchema=new Schema({
    _id: {
        type: Number,
        required: true,
    },
    name:{
        type:String,
        required:true,
        minLength:15,
        maxLength:25,
    },
    category:{
        type:String,
        required:true,
        minLength:50,
        maxLength:100,
    },
    price:{
        type:Number,
        required:true,
        minLength:5,
        maxLength:15,
    },
    rating:{
        type:Number,
        minLength:5,
        maxLength:20,
    }
},{timestamps:true,}
);
const Products=mongoose.model("products",ProductSchema);
module.exports=Products;