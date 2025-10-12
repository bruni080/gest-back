import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import Restaurant from '../models/restaurants.js';
import authenticateMiddleware from '../middleware/auth.js';
import { checkAdmin } from '../middleware/checkAdmin.js';
import { registerLimiter } from '../middleware/registerLimiter.js';

const router = express.Router();
const secretKey = process.env.SECRET_KEY || 'your-very-secure-secret-key';
const adminKey = process.env.ADMIN_KEY; 


router.post('/registerRestaurant', checkAdmin, async (req, res) => {
    const { name, password } = req.body;

    if (!name && !password) {
        return res.status(400).json({ error: 'Name, and password are required' });
    }

    try {
        const existingRestaurant = await Restaurant.findOne({ where: { name } });
        if (existingRestaurant) {
            return res.status(400).json({ error: 'name already registered' });
        }

        const passwordHash = bcrypt.hashSync(password, 10);
        const restaurant = await Restaurant.create({ name,  password: passwordHash });

        res.status(201).json({ message: 'Restaurant registered successfully' });
    } catch (err) {
        res.status(500).json({ error: 'Error registering restaurant', err });
    }
});

router.post('/login', registerLimiter, async (req, res) => {
    const { 
        name, password } = req.body;

    try {
        const restaurant = await Restaurant.findOne({ where: { name } });
        if (!restaurant || !bcrypt.compareSync(password, restaurant.password)) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const token = jwt.sign({ id: restaurant.id }, secretKey, { expiresIn: '1h' });
        res.json({
            token,
            restaurant: { id: restaurant.id, name: restaurant.name}
        });
    } catch (err) {
        res.status(500).json({ error: 'Error logging in' });
    }
});

router.get('/admin',registerLimiter,async(req,res)=>{
    if(!adminKey){
        return res.status(401).json({error:'key undefied'})
    }
    else if(adminKey){
        return res.status(200).json({message:'admin logout'})
    }
})

router.get('/restaurants', authenticateMiddleware, async (req, res) => {
    try {
        const restaurant = await Restaurant.findByPk(req.restaurant.id, {
            attributes: ['id', 'name']
        });
        if (!restaurant) {
            return res.status(404).json({ error: 'Restaurant not found' });
        }
        res.json(restaurant);
    } catch (err) {
        res.status(500).json({ error: 'Error fetching restaurant' });
    }
});

router.get('/admin/restaurants', checkAdmin, async (req, res) => {
    try {
        const restaurants = await Restaurant.findAll({
            attributes: ['id', 'name']
        });
        res.json(restaurants);
    } catch (err) {
        res.status(500).json({ error: 'Error listing restaurants' ,err});
    }
});

router.put('/updateRestaurant', authenticateMiddleware, async (req, res) => {
    const { name } = req.body;

    // Validate input
    if (!name || typeof name !== 'string' || name.trim() === '') {
        return res.status(400).json({ error: 'A valid restaurant name is required' });
    }

    // Verify req.restaurant exists
    if (!req.restaurant) {
        return res.status(401).json({ error: 'Unauthorized: Restaurant not found' });
    }

    try {
        // Update the restaurant name
        req.restaurant.name = name.trim();
        await req.restaurant.save();

        // Respond with updated restaurant data
        res.json({
            message: 'Restaurant updated successfully',
            restaurant: { id: req.restaurant.id, name: req.restaurant.name }
        });
    } catch (err) {
        console.error('Error updating restaurant:', err);
        res.status(500).json({ error: 'Error updating restaurant' });
    }
});

export default router;