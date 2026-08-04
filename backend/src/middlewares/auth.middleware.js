const jwt = require('jsonwebtoken')
const userModel = require('../models/user.model')

function getTokenFromRequest(req) {
    const authHeader = req.headers?.authorization || req.headers?.Authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
        return authHeader.slice(7).trim();
    }

    if (req.cookies?.token) {
        return req.cookies.token;
    }

    return null;
}

async function authMiddleware (req,res,next ) {
    const token = getTokenFromRequest(req);
    if (!token){
        return res.status(401).json ({
            message:"unauthorized access, plz login first"
        })
    }
    try{
         const decoded = jwt.verify(token, process.env.JWT_SECRET);

         const user = await userModel.findOne({
            _id:decoded.id
        })
         req.user= user
         next()
   
         
    } catch (err) {
         return res.status(401).json({ message: "Invalid token" });
    }
    

}

module.exports = authMiddleware