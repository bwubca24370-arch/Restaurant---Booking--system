const mongoose = require("mongoose");
const tableSchema = new mongoose.Schema({
  restaurantId: {type:String, required:true}, number: Number, zone: String,
  seats: Number, status: {type:String, enum:["available","maintenance"], default:"available"}
});
module.exports = mongoose.model("Table", tableSchema);