const Contact = require('../models/Contact');
const Activity = require('../models/Activity');
const { validateContactPayload, isValidCategory } = require('../utils/validators');
const mongoose = require('mongoose');

function isValidObjectId(value) {
  return mongoose.Types.ObjectId.isValid(value);
}

async function logActivity(user, contactId, action, details) {
  await Activity.create({ user, contact: contactId, action, details });
}

exports.getContacts = async (req, res) => {
  try {
    const contacts = await Contact.find({ user: req.userId }).sort({ createdAt: -1 });
    res.json(contacts);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Unable to fetch contacts.' });
  }
};

exports.addContact = async (req, res) => {
  try {
    const error = validateContactPayload(req.body);
    if (error) return res.status(400).json({ error });

    const contactData = {
      user: req.userId,
      name: req.body.name.trim(),
      email: req.body.email.trim().toLowerCase(),
      phone: req.body.phone.trim(),
      address: req.body.address?.trim() || '',
      category: req.body.category?.trim() || 'Friends',
      favourite: req.body.favourite === true || req.body.favourite === 'true',
      photo: req.file ? `/uploads/contacts/${req.file.filename}` : '',
    };

    if (!isValidCategory(contactData.category)) {
      return res.status(400).json({ error: 'Category is required and must be valid.' });
    }

    const existingEmail = await Contact.findOne({ user: req.userId, email: contactData.email });
    if (existingEmail) return res.status(400).json({ error: 'Email already exists.' });

    const existingPhone = await Contact.findOne({ user: req.userId, phone: contactData.phone });
    if (existingPhone) return res.status(400).json({ error: 'Phone number already exists.' });

    const contact = await Contact.create(contactData);
    await logActivity(req.userId, contact._id, 'Added Contact', `Added ${contact.name}`);

    res.status(201).json(contact);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Unable to create contact.' });
  }
};

exports.getContact = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid contact ID.' });

    const contact = await Contact.findOne({ _id: req.params.id, user: req.userId });
    if (!contact) return res.status(404).json({ error: 'Contact not found.' });

    res.json(contact);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Unable to fetch contact.' });
  }
};

exports.editContact = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid contact ID.' });

    const existingContact = await Contact.findOne({ _id: req.params.id, user: req.userId });
    if (!existingContact) return res.status(404).json({ error: 'Contact not found.' });

    const updates = {};
    const allowed = ['name', 'email', 'phone', 'address', 'category', 'favourite'];
    allowed.forEach((field) => {
      if (typeof req.body[field] !== 'undefined') {
        updates[field] = typeof req.body[field] === 'string' ? req.body[field].trim() : req.body[field];
      }
    });

    if (req.file) {
      updates.photo = `/uploads/contacts/${req.file.filename}`;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ error: 'No valid fields provided.' });
    }

    if (updates.email && updates.email !== existingContact.email) {
      const duplicateEmail = await Contact.findOne({ user: req.userId, email: updates.email });
      if (duplicateEmail) return res.status(400).json({ error: 'Email already exists.' });
    }

    if (updates.phone && updates.phone !== existingContact.phone) {
      const duplicatePhone = await Contact.findOne({ user: req.userId, phone: updates.phone });
      if (duplicatePhone) return res.status(400).json({ error: 'Phone number already exists.' });
    }

    if (updates.category && !isValidCategory(updates.category)) {
      return res.status(400).json({ error: 'Category must be valid.' });
    }

    const merged = { ...existingContact.toObject(), ...updates };
    const validationError = validateContactPayload(merged);
    if (validationError) return res.status(400).json({ error: validationError });

    const contact = await Contact.findOneAndUpdate(
      { _id: req.params.id, user: req.userId },
      { $set: updates },
      { new: true },
    );

    await logActivity(req.userId, contact._id, 'Updated Contact', `Updated ${contact.name}`);
    res.json(contact);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Unable to update contact.' });
  }
};

exports.deleteContact = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) return res.status(400).json({ error: 'Invalid contact ID.' });

    const contact = await Contact.findOneAndDelete({ _id: req.params.id, user: req.userId });
    if (!contact) return res.status(404).json({ error: 'Contact not found.' });

    await logActivity(req.userId, contact._id, 'Deleted Contact', `Deleted ${contact.name}`);
    res.json({ message: 'Contact deleted successfully.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Unable to delete contact.' });
  }
};
