const { parse } = require('path');
const Products=require('../model/product');

// Fetching all plants: we are performing a simple read operation with an empty query, this is good for smaller databases, but our sever may crash when we have our data in millions.

// empty query--> find({})

//Also here I have used .lean(), which optimizes our query performance by simply returning plain JS object, without converting the result to a mongoose document.
const getAllProducts=async(req,res)=>{
    try{
        const allProducts=await Products.find({}).lean();
        console.log(allProducts.length);
        res.status(200).json({
            message:"All products fetched successfully",
            allProducts:allProducts,
        })
    }catch(err){
        console.log(`Error occured while fecting all products`+err);
        res.send("Error Occured while fecting all products "+err)
    }
}

// Type:1 Pagination Skip limit is a traditional pagination also called as offset pagination method which is much simpler to implement but reduces efficiency like to read and display the content of 100th page it would first read first 99 pages and skip them to finally produce result of the 100th page.

const skipLimit=async(req,res)=>{
    try{
        const page=parseInt(req.query.page)||1;
        const limit=parseInt(req.query.pageSize)||5
        const products=await Products.find({}).limit(limit*1).skip((page-1)*limit).sort({price:1,_id:1}).lean();
        // console.log(typeof limit);
        // console.log(products.length);
        res.status(200).json({
            message:"Products with skip limit pagination fecthed succesfullly",
            products:products,
        })

    }catch(err){
        console.log(`Error occured while fetching products with the skip limit pagination ${err}`);
        res.send(`Error occured while fetching products with skip limit pagination ${err}`);
    }
}

// Keyset Pagination: , it is highly efficient pagination technique also called as cursor based pagination.

// I would like to explain this with a simple example like we want to read a page in a book, so in offset pagination to read 100th page we need go through all the previous 99 pages just to check on which page number we are currently, this increase the db operation but in cursor based pagination we we have a bookmark and we can directly start reading with the page 100 with the hepl bookmark w/o reading the first 100 pages....

//here our bookmark is made up of lastprice and lastid

const keySet=async(req,res)=>{
    const lastPrice=parseInt(req.query.lastPrice);
    const lastId=parseInt(req.query.lastId);
    const limit=parseInt(req.query.pageSize)||5;

    // keyset pagination requires sorting so we did it here.. we have sorted based on the price first but what if two products have same price, to handle this edge case we have used id as well for sorting which is unique also called as tiebreaker
    const sortOrder={price:1,_id:1};

    // now this is the core logic of our keyset pagination:
    let query={}
    if(!isNaN(lastPrice)&&lastId){

        // building a query: since we have already sorted the docs.
        query.$or=[
            // this basically finds all the products having price greater than the lastprice
            {price:{$gt:lastPrice}},
            {
                price:lastPrice,
                
                // now this case will run when the price of previous and next product is same, since the docs are sorted with the help of id as well so next procduct will definitely have greater id value then the previous one.
                _id:{$gt:lastId}
            }
        ];
    }
    try{

        // we simply find the products with the query we built earlier by passing it as find(query)
        const products=await Products.find(query).sort(sortOrder).limit(limit).lean();

        // setting up the lastprice and lastid for the next page
        let nextLastPrice=null;
        let nextLastId=null;

        // below code will not run for last page as we might have enough products left to match the limit.
        if(products.length===limit){
            const lastProduct=products[products.length-1];
            nextLastPrice=lastProduct.price;
            nextLastId=lastProduct._id;
        }
        res.status(200).json({
            message:"Products fetched successfully with keyset pagination",
            products:products,
            nextLastPrice:nextLastPrice, 
            nextLastId:nextLastId
        })
    }catch(err){
        console.log(`An error occured while fetching products using keyset paginatio`+err);
        res.send(`Error Occured while fetching products using keyset paginatio ${err}`);
    }

}

const filterKeyset=async(req,res)=>{
    // same initial logic for pagination...
    const lastPrice = req.query.lastPrice ? parseInt(req.query.lastPrice) : null;
    const lastId = req.query.lastId ? parseInt(req.query.lastId) : null; 
    const limit = parseInt(req.query.pageSize) || 5;

    // Get Filter Parameters
    const categoryFilter = req.query.category;
    const ratingFilter = req.query.rating?parseFloat(req.query.rating):null;

    // sorting based on the price as well id, in ascending order id acts as a tie breaker here, induces uniqueness to our prodcuts or documents..
    const sortOrder={price:1,_id:1};
    
    // build the Base Filter Query for category as well as rating with help of empty object...
    let baseFilter={};

    // I am checking if this exist or not than only i would pass it too baseFilter empty object.
    // this category filter category filter can be Electronics or Books etc..
    if (categoryFilter){
        baseFilter.category=categoryFilter; 
    }

    if (ratingFilter!==null) {
        // Since the requirement is rating>=4, we use the $gte operator
        // we are using greater than as well as equal too operator here which is represented as $gte..
        baseFilter.rating={$gte:ratingFilter}; 
    }
    
    // Build the Keyset Pagination query
    let keysetQuery={};
    if (lastPrice!==null&&lastId!==null) { 
        keysetQuery.$or=[
            {price:{$gt:lastPrice}},
            {
                price:lastPrice,
                _id:{$gt:lastId }
            }
        ];
    }
    
    // Combine Filter and Pagination Queries using $and
    let finalQuery={};

    // If both filter and keyset queries exist, combine them with $and
    if (Object.keys(baseFilter).length>0&&Object.keys(keysetQuery).length>0) {
        finalQuery.$and=[baseFilter,keysetQuery];
    } 
    // If only keyset (i.e., first page with filters)
    else if (Object.keys(keysetQuery).length>0) {
        finalQuery = keysetQuery;
    }
    // If only filter (i.e., first page of the filtered dataset)
    else {
        finalQuery = baseFilter;
    }

    try {
        const products = await Products.find(finalQuery).sort(sortOrder).limit(limit).lean();
        
        // Calculate Next Page Keys
        let nextLastPrice = null;
        let nextLastId = null;
        if (products.length === limit) {
            const lastProduct = products[products.length - 1];
            nextLastPrice = lastProduct.price;
            nextLastId = lastProduct._id;
        }

        res.status(200).json({
            message: "Products fetched successfully with combined filtering and keyset pagination",
            products: products,
            nextLastPrice: nextLastPrice,
            nextLastId: nextLastId
        });
        
    } catch (err) {
        console.error(`Error occurred while fetching products: ${err}`);
        res.status(500).send(`Error Occurred: ${err}`);
    }
}

module.exports={getAllProducts,skipLimit,keySet,filterKeyset};