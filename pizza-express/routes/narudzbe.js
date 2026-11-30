
import express from 'express';
import { narudzbe, pizze } from '../data/data.js';

const router = express.Router();

// POST /narudzbe - Izrada nove narudžbe
router.post('/', (req, res) => {
    const { narucene_pizze, podaci_dostava } = req.body || {};

    if (!Array.isArray(narucene_pizze) || narucene_pizze.length === 0) {
        return res.status(400).json({
            message: 'Nisu specificirane naručene pizze.'
        });
    }

    if (
        !podaci_dostava ||
        typeof podaci_dostava.prezime !== 'string' ||
        !podaci_dostava.prezime.trim() ||
        typeof podaci_dostava.adresa !== 'string' ||
        !podaci_dostava.adresa.trim() ||
        typeof podaci_dostava.telefon !== 'string' ||
        !podaci_dostava.telefon.trim()
    ) {
        return res.status(400).json({
            message: 'Podaci za dostavu nisu potpuni.'
        });
    }

    let ukupna_cijena = 0;

    for (const narucena of narucene_pizze) {
        if (
            !narucena ||
            typeof narucena.naziv !== 'string' ||
            typeof narucena.velicina !== 'string' ||
            !Number.isInteger(narucena.kolicina) ||
            narucena.kolicina <= 0
        ) {
            return res.status(400).json({
                message: 'Neispravni podaci o naručenoj pizzi.'
            });
        }

        const pizza = pizze.find(
            p => p.naziv.toLowerCase() === narucena.naziv.toLowerCase()
        );

        if (!pizza) {
            return res.status(400).json({
                message: `Pizza s nazivom '${narucena.naziv}' nije dostupna.`
            });
        }

        const cijena = pizza.cijene[narucena.velicina.toLowerCase()];

        if (cijena === undefined) {
            return res.status(400).json({
                message: `Veličina '${narucena.velicina}' nije dostupna za pizzu '${narucena.naziv}'.`
            });
        }

        ukupna_cijena += cijena * narucena.kolicina;
    }

    ukupna_cijena = Number(ukupna_cijena.toFixed(2));

    const nova_narudzba = {
        id: Math.max(0, ...narudzbe.map(n => n.id)) + 1,
        narucene_pizze,
        ukupna_cijena,
        podaci_dostava
    };

    narudzbe.push(nova_narudzba);

    console.log('Primljena narudžba:', nova_narudzba);

    return res.status(201).json({
        message: 'Narudžba je uspješno kreirana.',
        narudzba: nova_narudzba
    });
});

export default router;
