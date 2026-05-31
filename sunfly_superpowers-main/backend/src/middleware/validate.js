const { fail } = require('../utils/response');
function requireFields(...fields) {
    return (req, res, next) => {
        for (const f of fields) {
            if (!req.body[f] && req.body[f] !== 0 && req.body[f] !== false) {
                return fail(res, `缺少必要字段: ${f}`, 422);
            }
        }
        next();
    };
}
module.exports = {
    requireFields
};
