import dotenv from 'dotenv';
const adminKey = process.env.ADMIN_KEY; 


dotenv.config();


export const checkAdmin = (req, res, next) => {
    const providedKey = req.headers['x-admin-key']; // Header customizado
    if (!providedKey || providedKey !== adminKey) {
        return res.status(403).json({ error: 'unauthorized access.' });
    }
    next();
};