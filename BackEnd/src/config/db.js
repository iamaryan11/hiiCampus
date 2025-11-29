const mongoose=require('mongoose');
async function master(){
    await mongoose.connect(process.env.DB_URI);
}
module.exports=master;