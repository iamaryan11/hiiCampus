## Product API with Keyset (Cursor-Based) Pagination:

This repository contains a simple, highly performant Node.js/Express API designed to fetch product data using Keyset Pagination (also known as Cursor-Based Pagination). This method is significantly more efficient for large datasets than traditional offset-based pagination.


## Features:
Keyset Pagination: Implements efficient, index-based pagination using a combination of sort keys (price and _id).

MongoDB Integration: Uses Mongoose to connect to a MongoDB database.

Stable Sorting: Ensures consistent results by sorting on two fields: price (primary key) and _id (tie-breaker).

Clear Next Cursor: Returns the necessary cursor values (nextLastPrice and nextLastId) for fetching the next page.

Setup and Installation:

Prerequisites
Node.js (LTS recommended)

MongoDB Instance (Local or Cloud-based)

Steps
Clone the Repository:

Bash

git clone [Your-Repo-L]
cd [Your-Project-Folder]
Install Dependencies:

Bash

npm install
Configure Environment Variables: Create a .env file in the root directory and add your MongoDB connection string:

MONGODB_URI="mongodb://localhost:27017/your_database_name"
PORT=3000
(Note: You'll also need a Products model and some seed data for testing.)

Run the Server:

Bash

node src/index.js
The API will be available at http://localhost:1111.


## Api Endpoints:

Request Type: GET

1.) to fetch all products: localhost:1111/products/allproducts

2.) to fetch products with skip-limit pagination: localhost:1111/products/skip-limit/?page=1&pageSize=5

3.) to fetch products using keyset pagination for page 1: localhost:1111/products/keyset?pageSize=5

for next pages and so on: localhost:1111/products/keyset?lastPrice=90&lastId=7&pageSize=5

4.) to fetch products using keyset and filter: localhost:1111/products/filter?category=Books&rating=4&pageSize=5