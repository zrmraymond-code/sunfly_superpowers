function getPagination(query, defaultSize = 20) {
    const page = parseInt(query.page, 10) || 1;
    return {
        page,
        pageSize: defaultSize,
        offset: (page - 1) * defaultSize
    };
}
module.exports = {
    getPagination
};
