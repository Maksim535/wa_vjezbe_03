
import express from 'express';
import { pizze } from '../data/data.js';

const router = express.Router();

// GET /pizze - Dohvati sve pizze
router.get('/', (req, res) => {
    if (pizze.length === 0) {
        return res.status(404).json({
            message: 'Nema dostupnih pizza.'
        });
    }

    res.status(200).json(pizze);
});

// GET /pizze/:naziv - Dohvati pojedinu pizzu
router.get('/:naziv', (req, res) => {
    const naziv = req.params.naziv;

    const pizza = pizze.find(
        p => p.naziv.toLowerCase() === naziv.toLowerCase()
    );

    if (!pizza) {
        return res.status(404).json({
            message: `Pizza s nazivom '${naziv}' nije pronađena.`
        });
    }

    res.status(200).json(pizza);
});

export default router;
