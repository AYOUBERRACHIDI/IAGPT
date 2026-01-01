const jwt = require('jsonwebtoken');

const authMiddleware = (req, res, next) => {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    if (!token) return res.status(401).json({ error: 'Accès refusé' });

    try {
        const decoded = jwt.verify(token, 'votre_secret_jwt');
        req.userId = decoded.id;
        next();
    } catch (error) {
        res.status(400).json({ error: 'Token invalide' });
    }
};

module.exports = authMiddleware;