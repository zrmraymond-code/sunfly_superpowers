const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const { success, fail } = require('../utils/response');
const { getCategoryTree, getCategory, getCategoryContents, getFishFlies, addFishFly, removeFishFly } = require('../services/categories');
router.get('/', (req, res) => {
    const type = req.query.type;
    const tree = getCategoryTree(type || null);
    success(res, {
        categories: tree
    });
});
router.get('/:id', (req, res) => {
    const cat = getCategory(parseInt(req.params.id, 10));
    if (!cat) {
        return fail(res, '分类不存在', 404);
    }
    success(res, {
        category: cat
    });
});
router.get('/:id/contents', (req, res) => {
    const page = parseInt(req.query.page, 10) || 1;
    const contents = getCategoryContents(parseInt(req.params.id, 10), page);
    success(res, {
        contents,
        page
    });
});
router.get('/:id/flies', (req, res) => {
    const flies = getFishFlies(parseInt(req.params.id, 10));
    success(res, {
        flies
    });
});
router.post('/:id/flies', auth, (req, res) => {
    const { content_id, sort_order } = req.body;
    if (!content_id) {
        return fail(res, '缺少content_id', 422);
    }
    addFishFly(parseInt(req.params.id, 10), content_id, sort_order || 0);
    success(res, {}, '关联已添加', 201);
});
router.delete('/:id/flies/:contentId', auth, (req, res) => {
    removeFishFly(parseInt(req.params.id, 10), parseInt(req.params.contentId, 10));
    success(res, {}, '关联已删除');
});
module.exports = router;
