require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const morgan = require('morgan');
const sequelize = require('./config/database.js');
const Restaurant = require('./models/restaurants.js');
const Product = require('./models/products.js');
const User = require('./models/user.js');
const restaurantRoutes = require('./routes/restaurants.js');
const productRoutes = require('./routes/products.js');
const usersRoutes = require('./routes/users.js');
const cors = require('cors');
const https = require('https'); // Adicionado para HTTPS
const fs = require('fs'); // Adicionado para ler certificados

const app = express();
const port = process.env.PORT || 3000;

// Configurar CORS (descomente e ajuste conforme necessário)
//app.use(cors({
 // origin: ['https://meuapp.com', 'https://localhost:3000'], // Permite apenas HTTPS
  //methods: ['GET', 'POST', 'PUT', 'DELETE'],
  //credentials: true
//}));



// Configurar Helmet com HSTS
app.use(helmet({
  hsts: {
    maxAge: 31536000, // 1 ano
    includeSubDomains: true,
    preload: true
  },
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"]
    }
  }
}));

app.use(morgan('combined'));
app.use(express.json());

// Testar conexão com o banco
sequelize.authenticate()
  .then(() => console.log('Connected to MySQL'))
  .catch(err => console.error('Error connecting to MySQL:', err));

// Definir relação um-para-muitos
Restaurant.hasMany(Product, { foreignKey: 'restaurantId' });
Restaurant.hasMany(User, { foreignKey: 'restaurantId' });
Product.belongsTo(Restaurant, { foreignKey: 'restaurantId' });
User.belongsTo(Restaurant, {
  foreignKey: 'restaurantId',
  as: 'restaurant'
});

// Sincronizar modelos com o banco
sequelize.sync({ force: false }).then(() => {
  console.log('Tables synchronized');
});

// Registrar rotas
app.use(restaurantRoutes);
app.use(usersRoutes);
app.use(productRoutes);

// Route: Health check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', message: 'Servidor rodando e banco conectado' });
});

// Carregar certificados TLS
//const options = {
  //key: fs.readFileSync('key.pem'), // Caminho para a chave privada
  //cert: fs.readFileSync('cert.pem') // Caminho para o certificado
//};

// Iniciar servidor HTTPS
app.listen(port, () => {
  console.log(`Server running at https://localhost:${port}`);
});