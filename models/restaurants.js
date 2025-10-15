const { Sequelize, DataTypes } = require('sequelize');
const sequelize = require('../config/database.js');

const Restaurant = sequelize.define('Restaurant', {
    name: {
        type: DataTypes.STRING,
        allowNull: false
    },
    
    password: {
        type: DataTypes.STRING,
        allowNull: false
    },
    
}, {
    tableName: 'Restaurants',
    timestamps: false
});

module.exports = Restaurant;