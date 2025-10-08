import dotenv from 'dotenv';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import sequelize from './config/database.js';
import Restaurant from './models/restaurants.js';
import Product from './models/products.js';
import restaurantRoutes from './routes/restaurants.js';
import productRoutes from './routes/products.js';

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(helmet());
app.use(morgan('dev'));
app.use(express.json());

// Testar conexão com o banco
sequelize.authenticate()
    .then(() => console.log('Connected to MySQL'))
    .catch(err => console.error('Error connecting to MySQL:', err));

// Definir relação um-para-muitos
Restaurant.hasMany(Product, { foreignKey: 'restaurantId' });
Product.belongsTo(Restaurant, { foreignKey: 'restaurantId' });

// Sincronizar modelos com o banco
sequelize.sync({ force: false }).then(() => {
    console.log('Tables synchronized');
});

// Registrar rotas
app.use('/api/restaurants', restaurantRoutes);
app.use('/api/products', productRoutes);

// Route: Health check
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'OK', message: 'Servidor rodando e banco conectado' });
});

// Start server
app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});