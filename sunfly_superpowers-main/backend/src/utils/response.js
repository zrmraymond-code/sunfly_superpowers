function success(res, data = {}, message = 'ok', status = 200) {
    return res.status(status).json({
        success: true,
        data,
        message
    });
}
function fail(res, message = 'error', status = 400, data = {}) {
    return res.status(status).json({
        success: false,
        data,
        message
    });
}
module.exports = {
    success,
    fail
};
