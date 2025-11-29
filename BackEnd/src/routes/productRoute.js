const express=require('express');
const {getAllProducts,skipLimit,keySet,filterKeyset}=require('../controllers/fetchProducts');
const ProductRoute=express.Router();
ProductRoute.get('/allproducts',getAllProducts);
ProductRoute.get('/skip-limit/',skipLimit);
ProductRoute.get('/keyset',keySet);
ProductRoute.get('/filter',filterKeyset);
module.exports=ProductRoute;