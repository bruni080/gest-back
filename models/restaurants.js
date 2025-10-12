import { Sequelize, DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Restaurant = sequelize.define('Restaurant', {
    name: {
        type: DataTypes.STRING,
        allowNull: false
    },
    
    password: {
        type: DataTypes.STRING,
        allowNull: false
    }
}, {
    tableName: 'Restaurants',
    timestamps: false
});

export default Restaurant;