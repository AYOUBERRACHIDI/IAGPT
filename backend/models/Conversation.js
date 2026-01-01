const mongoose = require('mongoose');

const conversationSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    messages: [{ sender: String, text: String, timestamp: { type: Date, default: Date.now } }],
});

module.exports = mongoose.model('Conversation', conversationSchema);