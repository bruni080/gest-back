const { Sequelize, DataTypes } = require('sequelize');
const sequelize = require('../config/database.js');
const Restaurant = require('./restaurants.js');

const Product = sequelize.define('Product', {
    name: {
        type: DataTypes.STRING,
        allowNull: false
    },
    sku_code: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
    },
    sector: {
        type: DataTypes.STRING,
        allowNull: true
    },
    price: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
    },
    promotional_price: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: true
    },
    quantity: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0
    },
    brand: {
        type: DataTypes.STRING,
        allowNull: true
    },
    supplier_id: {
        type: DataTypes.INTEGER,
        allowNull: true
    },
    status: {
        type: DataTypes.STRING,
        allowNull: true
    },
    barcode: {
        type: DataTypes.STRING,
        allowNull: true,
        unique: true
    },
    cost: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: true
    },
    unit_of_measure: {
        type: DataTypes.STRING,
        allowNull: true
    },
    created_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
    },
    restaurantId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: Restaurant,
            key: 'id'
        }
    }
}, {
    tableName: 'products',
    timestamps: false
});

module.exports = Product;