const mongoose = require("mongoose");
const bookingSchema = new mongoose.Schema({
  code: {type:String, required:true, unique:true},
  name: {type:String, required:true}, phone: {type:String, required:true},
  email: String, date: {type:String, required:true}, time: {type:String, required:true},
  guests: {type:Number, required:true}, restaurantId: String, restaurantName: String,
  tableId: String, requests: String, occasion: String,
  status: {type:String, enum:["confirmed","seated","completed","cancelled"], default:"confirmed"}
}, {timestamps:true});
module.exports = mongoose.model("Booking", bookingSchema);