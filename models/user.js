const { Sequelize, DataTypes } = require('sequelize');
const sequelize = require('../config/database.js');
const Restaurant = require('./restaurants.js');

const User = sequelize.define('User', {
    name: {
        type: DataTypes.STRING,
        allowNull: false
    },
    
    
    typeofUser: {
        type: DataTypes.STRING,
        allowNull: false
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
    tableName: 'Users',
    timestamps: false
});

module.exports = User;