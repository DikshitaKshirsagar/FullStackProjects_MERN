const express = require('express');
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');
const contactController = require('../controllers/contactController');

const router = express.Router();

router.get('/', auth, contactController.getContacts);
router.post('/', auth, upload.imageUpload('contacts'), contactController.addContact);
router.get('/:id', auth, contactController.getContact);
router.put('/:id', auth, upload.imageUpload('contacts'), contactController.editContact);
router.delete('/:id', auth, contactController.deleteContact);

module.exports = router;