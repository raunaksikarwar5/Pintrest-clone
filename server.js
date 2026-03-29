 const app=require('./src/app')
const mongoose=require('mongoose')

mongoose.connect("mongodb://127.0.0.1:27017/suruwat")
 app.listen(3000,()=>{
console.log('server run')
 })