const maxNumber = async (client, table) => {
    const r = await client.query(
        `SELECT COALESCE(MAX(CAST(SUBSTRING(id FROM '[0-9]+$') AS INTEGER)), 0) AS max FROM ${table}`
    );
    return r.rows[0].max;
};
const formatId = (prefix, n, pad) => `${prefix}-${String(n).padStart(pad, '0')}`;
module.exports = { maxNumber, formatId };
