import express from 'express';
import Product from '../models/products.js';
import authenticateMiddleware from '../middleware/auth.js';

const router = express.Router();

router.post('/registerProducts', authenticateMiddleware, async (req, res) => {
    const { name, sku_code, sector, price, promotional_price, quantity, brand, supplier_id, status, barcode, cost, unit_of_measure } = req.body;

    if (!name || !sku_code || !sector || !price || !quantity || !brand || status === undefined) {
        return res.status(400).json({ error: 'Missing required fields' });
    }

    try {
        const created_at = new Date().toISOString().slice(0, 19).replace('T', ' ');
        const product = await Product.create({
            name,
            sku_code,
            sector,
            price,
            promotional_price,
            quantity,
            brand,
            supplier_id,
            status,
            barcode,
            cost,
            unit_of_measure,
            created_at,
            restaurantId: req.restaurant.id // Associar ao restaurante autenticado
        });
        res.status(201).json({ message: 'Product registered successfully', product });
    } catch (err) {
        res.status(500).json({ error: 'Error registering product' });
    }
});

router.get('/products', authenticateMiddleware, async (req, res) => {
    try {
        const products = await Product.findAll({
            where: { restaurantId: req.restaurant.id }, // Filtra por restaurante
            attributes: ['uid', 'name', 'sku_code', 'sector', 'price', 'promotional_price', 'quantity', 'brand', 'supplier_id', 'status', 'barcode', 'cost', 'unit_of_measure', 'created_at']
        });
        res.json(products);
    } catch (err) {
        res.status(500).json({ error: 'Error listing products' });
    }
});

export default router;