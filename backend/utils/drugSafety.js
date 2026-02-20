/**
 * Simple rule-based engine for checking drug interactions.
 * In a production app, this would query a professional medical API (like RxNav).
 */

const INTERACTIONS = [
    {
        pair: ['Aspirin', 'Warfarin'],
        severity: 'high',
        message: 'High risk of severe bleeding. Do not combine without strict medical supervision.'
    },
    {
        pair: ['Ibuprofen', 'Lisinopril'],
        severity: 'medium',
        message: 'Likely to reduce the effectiveness of blood pressure medication.'
    },
    {
        pair: ['Amoxicillin', 'Birth Control'],
        severity: 'medium',
        message: 'Antibiotics may temporarily reduce the effectiveness of oral contraceptives.'
    },
    {
        pair: ['Statins', 'Grapefruit Juice'],
        severity: 'low',
        message: 'Grapefruit can increase levels of statins in your blood, increasing side effects.'
    }
];

const checkInteractions = (currentMeds, newMedName) => {
    const alerts = [];
    const normalizedNew = newMedName.trim().toLowerCase();

    currentMeds.forEach(med => {
        const normalizedExisting = med.name.trim().toLowerCase();

        INTERACTIONS.forEach(interaction => {
            const pair = interaction.pair.map(p => p.toLowerCase());
            if (pair.includes(normalizedNew) && pair.includes(normalizedExisting)) {
                alerts.push({
                    severity: interaction.severity,
                    message: interaction.message,
                    conflictingWith: med.name
                });
            }
        });
    });

    return alerts;
};

module.exports = { checkInteractions };
