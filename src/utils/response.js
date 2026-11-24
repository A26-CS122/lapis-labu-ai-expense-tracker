const success = (res, data = null, message = 'Berhasil', status = 200) =>
    res.status(status).json({ status: 'success', message, data });

const error = (res, message = 'Terjadi kesalahan', status = 500, errors) => {
    const body = { status: 'error', message };
    if (errors) body.errors = errors;
    return res.status(status).json(body);
};

module.exports = { success, error };