require('dotenv').config
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Restaurant = require('../models/restaurants.js');
const authenticateMiddleware = require('../middleware/auth.js');
const { checkAdmin } = require('../middleware/checkAdmin.js');
const { registerLimiter } = require('../middleware/registerLimiter.js');
const Joi = require('joi');

const router = express.Router();
const adminKey = process.env.ADMIN_KEY;
const secretKey  = "my-key-secret"


router.post('/registerRestaurant', checkAdmin, async (req, res) => {
    if (!adminKey) throw new Error('SECRET_KEY required');
    const { name, password, user } = req.body;
    const schema = Joi.object({
    name: Joi.string().min(3).max(50).required(),
    password: Joi.string().min(8).pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/).required(),
    user: Joi.string().optional()
    });
    const { error } = schema.validate(req.body);
    if (error) return res.status(400).json({ error: error.details[0].message });


    if (!name || !password) {
        return res.status(400).json({ error: 'Name and password are required' });
    }

    try {
        const existingRestaurant = await Restaurant.findOne({ where: { name } });
        if (existingRestaurant) {
            return res.status(400).json({ error: 'Name already registered' });
        }

        const passwordHash = bcrypt.hashSync(password, 10);
        const restaurant = await Restaurant.create({ name, password: passwordHash, user });

        res.status(201).json({ message: 'Restaurant registered successfully' });
    } catch (err) {
        res.status(500).json({ error: 'Error registering restaurant', 
            message: err.message || 'Unknown error',
            stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
         });
    }
});

router.post('/login', registerLimiter, async (req, res) => {

    const { name, password } = req.body;
    try {
        const restaurant = await Restaurant.findOne({ where: { name } });
        if (!restaurant || !bcrypt.compareSync(password, restaurant.password)) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const token = jwt.sign({ id: restaurant.id }, secretKey, { expiresIn: '5m' });
        res.json({
            token,
            restaurant: { id: restaurant.id, name: restaurant.name }
        });
    } catch (err) {
        res.status(500).json({ error: 'Error logging in' ,
            message: err.message || 'Unknown error',
            stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
        });
    }
});

router.get('/admin', checkAdmin, async (req, res) => {
    if (!adminKey) {
        return res.status(401).json({ error: 'Key undefined' });
    } else if (adminKey) {
        return res.status(200).json({ message: 'Admin logout' });
    }
});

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
        res.status(500).json({ error: 'Error fetching restaurant',
            message: err.message || 'Unknown error',
            stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
         });
    }
});

router.get('/admin/restaurants', checkAdmin, async (req, res) => {
    try {
        const restaurants = await Restaurant.findAll({
            attributes: ['id', 'name']
        });
        res.json(restaurants);
    } catch (err) {
        res.status(500).json({ error: 'Error listing restaurants', err });
    }
});

router.put('/updateRestaurant/:id', checkAdmin, async (req, res) => {
    const { id } = req.params;
    const { name } = req.body;

    // Validate input
    if (!name || typeof name !== 'string' || name.trim() === '') {
        return res.status(400).json({ error: 'A valid restaurant name is required' });
    }

    try {
        const restaurant = await Restaurant.findOne({
            where: { id }
        });
        if (!restaurant) {
            return res.status(404).json({ error: 'Unauthorized: Restaurant not found',
                message: err.message || 'Unknown error',
            stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
             });
        }

        // Update the restaurant name
        restaurant.name = name.trim();
        await restaurant.save();

        // Respond with updated restaurant data
        res.json({
            message: 'Restaurant updated successfully',
            restaurant: { id: restaurant.id, name: restaurant.name }
        });
    } catch (err) {
        console.error('Error updating restaurant:', err);
        res.status(500).json({ error: 'Failed updating restaurant', 
            message: err.message || 'Unknown error',
            stack: process.env.NODE_ENV === 'development' ? err.stack : undefined });
    }
});

router.delete('/admin/restaurants/:id', checkAdmin, async (req, res) => {
    const { id } = req.params;

    try {
        // Validate the ID
        if (!id || isNaN(id)) {
            return res.status(400).json({ 
                error: 'Invalid restaurant ID',
            message: err.message || 'Unknown error',
            stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
         });
        }

        // Verify if the restaurant exists using findByPk
        const restaurant = await Restaurant.findByPk(id);

        if (!restaurant) {
            return res.status(404).json({ error: 'Restaurant not found' });
        }

        // Execute deletion using the destroy method
        await restaurant.destroy();

        res.json({ message: 'Restaurant successfully deleted' });
    } catch (err) {
        console.error('Falha ao excluir restaurante:', err.message, err.stack);
        res.status(500).json({
            error: 'Failed to delete restaurant',
            message: err.message || 'Unknown error',
            stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
        });
    }
});

module.exports = router;