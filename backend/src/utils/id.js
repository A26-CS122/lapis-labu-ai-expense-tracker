// Pembuatan ID berurutan: PREFIX-001 (pad 3), PRD-001, DTL-0001 (pad 4)
const maxNumber = async (client, table) => {
    const r = await client.query(
        `SELECT COALESCE(MAX(CAST(SUBSTRING(id FROM '[0-9]+$') AS INTEGER)), 0) AS max FROM ${table}`
    );
    return r.rows[0].max;
};

const formatId = (prefix, n, pad) => `${prefix}-${String(n).padStart(pad, '0')}`;

module.exports = { maxNumber, formatId };
