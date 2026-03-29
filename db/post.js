 const mongoose = require("mongoose")

const postSchema = new mongoose.Schema({

image:String,
caption:String,

user:{
type:mongoose.Schema.Types.ObjectId,
ref:"User"
},
savedPosts:[{
type:mongoose.Schema.Types.ObjectId,
ref:"Post"
}],
likes:[
{
type:mongoose.Schema.Types.ObjectId,
ref:"User"
}
],
 comments:[
{
user:{
type:mongoose.Schema.Types.ObjectId,
ref:"User"
},
text:String
}
]

})


module.exports = mongoose.model("Post",postSchema)