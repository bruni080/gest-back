require('dotenv').config
const jwt = require('jsonwebtoken');
const Restaurant = require('../models/restaurants.js');

const secretKey =  process.env.ADMIN_KEY;

const authenticateMiddleware = async (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'Token not provided' });

    try {
        const decoded = jwt.verify(token, secretKey);
        const restaurant = await Restaurant.findByPk(decoded.id);
        if (!restaurant) return res.status(401).json({ error: 'Restaurant not found' });
        req.restaurant = restaurant;
        next();
    } catch (err) {
        res.status(401).json({ error: 'Invalid token',
            message: err.message || 'Unknown error',
            stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
         });
    }
};

module.exports = authenticateMiddleware;