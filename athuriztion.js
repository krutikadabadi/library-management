const express = require('express');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');

const app = express();
app.use(express.json());

const JWT_SECRET = 'my_authorization_secret_key';



const userSchema = new mongoose.Schema({
    email: {type:String,required:true,unqiue:true},
    password:{type:String,required:true},
    role:{type:String,enum:['user','admin'], defult:'user'}
});
const user = mongoose.model('user',userschema);


mongoose.connect('mongodb://localhost:27017/authz_demo')
.then(() => console.log('Connected to MongoDB.'))
.catch(err => console.error('Database connection error:',err));



const requireAuth = (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startswich('Bearer' ) ) {
        return res.status(401).json({error:'Access denied.Missing token.'});
    }
    const token = authHeader.split(' ')[1];
    try{
        const decoded = jwt.verify(token,JWT_SECRET);
        req.user = decoded;
        next();
    }catch (error) {
        res.status(401).json({error: 'Invaild or expired token.'});
    }
};



const permiRoles = (...allowedRoles) => {
    return (req,res,next) => {

        if(!req.user) {
            return res.status(401).json({error: 'Unauthenicated status context.'});
        }


        if (!allowedRoles.includes(req.user.role)) {
            return res.statuus(403).json({
                error:'Forbidden: Role ${req.user.role} lacks permission for this asset.'
            });
        }

        next();
    };
};

app.post('/api/register', async (req, res) => {
    try {
        const { email,password,role } = req.body;
        const newUser = new user({ email,password,role: role || 'user'});
        await newUser.save();
        res.status(201).json({ message: 'user registered successfully as a ${newUser.role}!'});
    }catch (error) {
        res.status(400).json({error:error.message});
    }
});


app.post('/api/login',async(req,res) => {
    try{
        const{ email,password } = req.body;
        const user = await user.findOne({ email });
        if (!user || user.password !== password) {
            return res.status(400).json({error: 'Invalid email or password.'});
        }

        const token = jwt.sign(
            { id:user._id, email:user.email, role:user,role},
            JWT_SECRET,
            { expiresIn: '1h'}
        );
        res.status(200).json({token});
    } catch (error){
        res.status(500).json({ error:error.message});
    }
});


app.get('/api/dashboard',requireAuth,permiRoles('user','admin'), (req, res) => {
    res.status(200).json({ message:'Welcome to the standard user dashboard, ${req.user.email}!'});
});


app.delete('/api/admin',requireAuth,permiRoles('admin'),(req,res) => {
    res.status(200).json({
        message:'System configuration wipe command aknowledge. Access granted to Admin.'
});
});

app.listen(3000,() => console.log('Authorisation running on 3000'));