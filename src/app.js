 const express = require("express")
const multer = require("multer")
const bcrypt = require("bcrypt")
const session = require("express-session")

const User = require("../db/user")
const Post = require("../db/post")

const app = express()

/* MIDDLEWARE */

app.use(express.static("public"))
app.use("/uploads", express.static("uploads"))

app.use(express.json())
app.use(express.urlencoded({extended:true}))

/* SESSION */

app.use(session({
secret:"secretkey",
resave:false,
saveUninitialized:false
}))

/* MULTER STORAGE */

const storage = multer.diskStorage({

destination:function(req,file,cb){
cb(null,"uploads/")
},

filename:function(req,file,cb){
cb(null,Date.now()+"-"+file.originalname)
}

})

const upload = multer({storage})

/* =========================
REGISTER
========================= */

app.post("/register", async (req,res)=>{

const hashedPassword = await bcrypt.hash(req.body.password,10)

await User.create({

username:req.body.username,
email:req.body.email,
name:req.body.name,
password:hashedPassword,
profileImage:"default.png",
posts:[],
comments:[]

})

res.redirect("/login.html")

})

/* =========================
LOGIN
========================= */

app.post("/login", async (req,res)=>{

const user = await User.findOne({email:req.body.email})

if(!user){
return res.send("User not found")
}

const match = await bcrypt.compare(req.body.password,user.password)

if(!match){
return res.send("Wrong Password")
}

/* SAVE USER IN SESSION */

req.session.userId = user._id

res.redirect("/feed.html")

})

/* =========================
CURRENT USER
========================= */

app.get("/currentuser", async (req,res)=>{

if(!req.session.userId){
return res.json(null)
}

const user = await User.findById(req.session.userId)

res.json(user)

})

/* =========================
CREATE POST
========================= */

 app.post("/createpost", upload.single("image"), async (req,res)=>{

try{

const user = await User.findById(req.session.userId)

if(!user){
return res.send("User not logged in")
}

if(!req.file){
return res.send("Image not uploaded")
}

const post = await Post.create({

image:req.file.filename,
caption:req.body.caption,
user:user._id,
likes:[]

})

user.posts.push(post._id)

await user.save()

res.redirect("/feed.html")

}

catch(err){

console.log(err)
res.send("Post error")

}

})

 
 
 
 app.delete("/deletepost/:id", async (req,res)=>{

try{

await Post.findByIdAndDelete(req.params.id)

res.json({success:true})

}

catch(err){

console.log(err)

res.json({success:false})

}

})
app.get("/follow/:id", async(req,res)=>{

const user = await User.findById(req.params.id)
const me = await User.findById(req.session.userId)

me.following.push(user._id)
user.followers.push(me._id)

await me.save()
await user.save()

res.redirect("/profile.html?user="+user.username)

})

/* =========================
FEED
========================= */

app.get("/feed", async (req,res)=>{

const posts = await Post.find().populate("user")

res.json(posts)

})

/* =========================
LIKE POST
========================= */

app.get("/like/:id", async (req,res)=>{

const post = await Post.findById(req.params.id)

post.likes.push(req.session.userId)

await post.save()

res.json(post)

})


/*cumment*/
 /* ADD COMMENT */

 app.post("/comment/:id", async (req,res)=>{

const post = await Post.findById(req.params.id)

post.comments.push({
user:req.session.userId,
text:req.body.text
})

await post.save()

res.json({success:true})

})
app.delete("/deletecomment/:postId/:commentId", async (req,res)=>{

const post = await Post.findById(req.params.postId)

post.comments = post.comments.filter(
c => c._id.toString() !== req.params.commentId
)

await post.save()

res.json({success:true})

})

/* GET COMMENTS */

app.get("/comments/:id", async (req,res)=>{

const post = await Post.findById(req.params.id)
.populate("comments.user")

res.json(post.comments)

})


/* =========================
PROFILE DATA
========================= */

app.get("/profile/:username", async (req,res)=>{

const user = await User.findOne({username:req.params.username})
.populate("posts")

if(!user){
return res.send("User not found")
}

res.json(user)

})

/* =========================
PROFILE IMAGE UPLOAD
========================= */

app.post("/uploadprofile", upload.single("profile"), async (req,res)=>{

const user = await User.findById(req.session.userId)

if(!user){
return res.send("User not logged in")
}

user.profileImage = req.file.filename

await user.save()

res.redirect("/profile.html?user="+user.username)

})

module.exports = app