const express = require('express');
const Product = require('../models/products.js');
const sequelize = require('../config/database.js');
const authenticateMiddleware = require('../middleware/auth.js');

const router = express.Router();

// Register a new product
router.post('/registerProducts', authenticateMiddleware, async (req, res) => {
    const { name, sku_code, sector, price, promotional_price, quantity, brand, supplier_id, status, barcode, cost, unit_of_measure } = req.body;

    if (!name || !sku_code || !sector || !price || !quantity || !brand || status === undefined) {
        return res.status(400).json({ error: 'Missing required fields: name, sku_code, sector, price, quantity, brand, status' });
    }

    try {
        const product = await Product.create({
            name: name.trim(),
            sku_code: sku_code.trim(),
            sector: sector.trim(),
            price: parseFloat(price),
            promotional_price: promotional_price ? parseFloat(promotional_price) : null,
            quantity: parseInt(quantity),
            brand: brand.trim(),
            supplier_id: supplier_id ? parseInt(supplier_id) : null,
            status: status.trim(),
            barcode: barcode ? barcode.trim() : null,
            cost: cost ? parseFloat(cost) : null,
            unit_of_measure: unit_of_measure ? unit_of_measure.trim() : null,
            created_at: new Date(),
            restaurantId: req.restaurant.id
        });
        res.status(201).json({ message: 'Product registered successfully', product });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Error registering product' ,
            message: err.message || 'Unknown error',
            stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
        });
    }
});

// List all products for the authenticated restaurant
router.get('/products', authenticateMiddleware, async (req, res) => {
    try {
        const products = await Product.findAll({
            where: { restaurantId: req.restaurant.id },
            attributes: ['id', 'name', 'sku_code', 'sector', 'price', 'promotional_price', 'quantity', 'brand', 'supplier_id', 'status', 'barcode', 'cost', 'unit_of_measure', 'created_at']
        });
        res.json(products);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Error listing products' });
    }
});

// Update a product
router.put('/products/:id', authenticateMiddleware, async (req, res) => {
    const { id } = req.params;
    const { name, sku_code, sector, price, promotional_price, quantity, brand, supplier_id, status, barcode, cost, unit_of_measure } = req.body;

    if (!name || typeof name !== 'string' || name.trim() === '') {
        return res.status(400).json({ error: 'A valid name is required' });
    }
    if (!sku_code || typeof sku_code !== 'string' || sku_code.trim() === '') {
        return res.status(400).json({ error: 'A valid SKU code is required' });
    }
    if (!sector || typeof sector !== 'string' || sector.trim() === '') {
        return res.status(400).json({ error: 'A valid sector is required' });
    }
    if (!price || isNaN(price)) {
        return res.status(400).json({ error: 'A valid price is required' });
    }
    if (!quantity || isNaN(quantity)) {
        return res.status(400).json({ error: 'A valid quantity is required' });
    }
    if (!brand || typeof brand !== 'string' || brand.trim() === '') {
        return res.status(400).json({ error: 'A valid brand is required' });
    }
    if (status === undefined || typeof status !== 'string') {
        return res.status(400).json({ error: 'A valid status is required' });
    }

    try {
        const product = await Product.findOne({
            where: {
                id,
                restaurantId: req.restaurant.id
            }
        });

        if (!product) {
            return res.status(404).json({ error: 'Unauthorized: Product not found' });
        }

        product.name = name.trim();
        product.sku_code = sku_code.trim();
        product.sector = sector.trim();
        product.price = parseFloat(price);
        product.promotional_price = promotional_price ? parseFloat(promotional_price) : null;
        product.quantity = parseInt(quantity);
        product.brand = brand.trim();
        product.supplier_id = supplier_id ? parseInt(supplier_id) : null;
        product.status = status.trim();
        product.barcode = barcode ? barcode.trim() : null;
        product.cost = cost ? parseFloat(cost) : null;
        product.unit_of_measure = unit_of_measure ? unit_of_measure.trim() : null;

        await product.save();

        res.json({ message: 'Product updated successfully', product });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Error updating product',
            message: err.message || 'Unknown error',
            stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
         });
    }
});

// Delete a product
router.delete('/products/:id', authenticateMiddleware, async (req, res) => {
    const { id } = req.params;

    try {
        const product = await Product.findOne({
            where: {
                id,
                restaurantId: req.restaurant.id
            }
        });

        if (!product) {
            return res.status(404).json({ error: 'Product not found' });
        }

        await product.destroy();

        res.json({ message: 'Product deleted successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Error deleting product' ,
            message: err.message || 'Unknown error',
            stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
        });
    }
});

module.exports = router;