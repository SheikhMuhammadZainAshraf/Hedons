const ContactMessage = require('../models/ContactMessage');

function clean(value) {
  return String(value || '').trim();
}

function isEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

async function createMessage(req, res, next) {
  try {
    const name = clean(req.body.name);
    const email = clean(req.body.email).toLowerCase();
    const subject = clean(req.body.subject);
    const message = clean(req.body.message);

    if (!name || !email || !subject || !message) {
      res.status(400);
      throw new Error('All contact fields are required');
    }

    if (!isEmail(email)) {
      res.status(400);
      throw new Error('A valid email is required');
    }

    if (name.length > 80 || subject.length > 120 || message.length > 1000) {
      res.status(400);
      throw new Error('Contact message is too long');
    }

    const savedMessage = await ContactMessage.create({ name, email, subject, message });
    res.status(201).json(savedMessage);
  } catch (error) {
    next(error);
  }
}

async function getMessages(req, res, next) {
  try {
    const messages = await ContactMessage.find().sort({ createdAt: -1 });
    res.json(messages);
  } catch (error) {
    next(error);
  }
}

module.exports = { createMessage, getMessages };
