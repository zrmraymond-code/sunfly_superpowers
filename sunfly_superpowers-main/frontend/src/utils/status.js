export const ORDER_STATUS_MAP = {
    pending: '待支付',
    paid: '已支付',
    shipped: '已发货',
    completed: '已完成',
    cancelled: '已取消',
    refunded: '已退款'
};
export function orderStatusText(status) {
    return ORDER_STATUS_MAP[status] || status;
}
export const PRODUCT_STATUS_MAP = {
    published: '已上架',
    draft: '草稿',
    removed: '已下架'
};
export function productStatusText(status) {
    return PRODUCT_STATUS_MAP[status] || status;
}
