const express = require('express');
const router = express.Router();
const {
  getInquiries, getInquiry, createInquiry,
  updateInquiryStatus, updateInquiryNotes, deleteInquiry
} = require('../controllers/inquiry.controller');
const { protect } = require('../middleware/auth.middleware');

router.get('/', protect, getInquiries);
router.get('/:id', protect, getInquiry);
router.post('/vendor/:vendorId', createInquiry);
router.patch('/:id/status', protect, updateInquiryStatus);
router.patch('/:id/notes', protect, updateInquiryNotes);
router.delete('/:id', protect, deleteInquiry);

module.exports = router;
