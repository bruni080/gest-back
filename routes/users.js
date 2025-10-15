const express = require('express');
const User = require('../models/user.js');
const sequelize = require('../config/database.js');
const authenticateMiddleware = require('../middleware/auth.js');

const router = express.Router();

// Registrar um novo usuário
router.post('/registerUser', authenticateMiddleware, async (req, res) => {
    const { name, typeofUser } = req.body;

    if (!name || !typeofUser) {
        return res.status(400).json({ error: 'Campos obrigatórios ausentes: name e typeofUser' });
    }

    try {
        const user = await User.create({
            name,
            typeofUser,
            restaurantId: req.restaurant.id // Associar ao restaurante autenticado
        });
        res.status(201).json({ message: 'Usuário registrado com sucesso', user });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Erro ao registrar usuário' });
    }
});

// Listar todos os usuários do restaurante autenticado
router.get('/users', authenticateMiddleware, async (req, res) => {
    try {
        const users = await User.findAll({
            where: { restaurantId: req.restaurant.id }, // Filtra por restaurante
            attributes: ['id', 'name', 'typeofUser', 'restaurantId', 'createdAt', 'updatedAt']
        });
        res.json(users);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Erro ao listar usuários' });
    }
});

// Atualizar um usuário
router.put('/users/:id', authenticateMiddleware, async (req, res) => {
    const { id } = req.params;
    const { name, typeofUser } = req.body;

    // Validar input
    if (!name || typeof name !== 'string' || name.trim() === '') {
        return res.status(400).json({ error: 'Um nome válido é obrigatório' });
    }
    if (!typeofUser || typeof typeofUser !== 'string' || typeofUser.trim() === '') {
        return res.status(400).json({ error: 'Um tipo de usuário válido é obrigatório' });
    }

    try {
        const user = await User.findOne({
            where: {
                id,
                restaurantId: req.restaurant.id // Garante que o usuário pertence ao restaurante autenticado
            }
        });

        if (!user) {
            return res.status(404).json({ error: 'Não autorizado: Usuário não encontrado' });
        }

        // Atualizar os campos
        user.name = name.trim();
        user.typeofUser = typeofUser.trim();
        await user.save();

        res.json({ message: 'Usuário atualizado com sucesso', user });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Erro ao atualizar usuário' });
    }
});

// Deletar um usuário
router.delete('/users/:id', authenticateMiddleware, async (req, res) => {
    const { id } = req.params;

    try {
        const user = await User.findOne({
            where: {
                id,
                restaurantId: req.restaurant.id
            }
        });

        if (!user) {
            return res.status(404).json({ error: 'Usuário não encontrado' });
        }

        await user.destroy();

        res.json({ message: 'Usuário deletado com sucesso' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Erro ao deletar usuário' });
    }
});

module.exports = router;