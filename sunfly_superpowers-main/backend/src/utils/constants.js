const ROLES = {
    CREATOR: 'creator',
    SHOP_ADMIN: 'shop_admin',
    ADMIN: 'admin'
};
const CONTENT_STATUS = {
    DRAFT: 'draft',
    PENDING: 'pending',
    PUBLISHED: 'published',
    REJECTED: 'rejected'
};
const NOTIF_TYPE = {
    LIKE: 'like',
    COMMENT: 'comment',
    REVIEW_APPROVED: 'review_approved',
    REVIEW_REJECTED: 'review_rejected'
};
const REVIEW_ACTION = {
    APPROVE: 'approve',
    REJECT: 'reject'
};
module.exports = {
    ROLES,
    CONTENT_STATUS,
    NOTIF_TYPE,
    REVIEW_ACTION
};
