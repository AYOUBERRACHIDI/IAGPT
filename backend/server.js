require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const nodemailer = require('nodemailer');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const app = express();
const PORT = process.env.PORT || 5000;

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

if (!process.env.MONGO_URI) {
  console.error('Erreur : MONGO_URI n\'est pas défini dans le .env');
  process.exit(1);
}

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('Connecté à MongoDB Atlas'))
  .catch(err => {
    console.error('Erreur de connexion à MongoDB:', err);
    process.exit(1);
  });

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  otpCode: String,
  otpExpires: Date,
});

userSchema.pre('save', async function (next) {
  if (this.isModified('password')) {
    this.password = await bcrypt.hash(this.password, 10);
  }
  next();
});

const conversationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  messages: [{ sender: String, text: String, timestamp: { type: Date, default: Date.now } }],
});

const User = mongoose.model('User', userSchema);
const Conversation = mongoose.model('Conversation', conversationSchema);

app.use(cors());
app.use(express.json());

const authMiddleware = (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'Accès refusé' });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.id;
    next();
  } catch (error) {
    res.status(400).json({ error: 'Token invalide' });
  }
};


app.post('/register', async (req, res) => {
  const { username, password } = req.body;
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({ username, password: hashedPassword });
    await user.save();
    res.status(201).json({ message: 'Utilisateur créé avec succès' });
  } catch (error) {
    res.status(400).json({ error: 'Erreur lors de la création' });
  }
});

app.post('/login', async (req, res) => {
  const { username, password } = req.body;
  try {
    const user = await User.findOne({ username });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(400).json({ error: 'Identifiants incorrects' });
    }
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1h' });
    res.json({ token });
  } catch (error) {
    res.status(500).json({ error: 'Erreur serveur' });
  }
});


app.post('/forgot-password', async (req, res) => {
  const { username } = req.body;
  try {
    const user = await User.findOne({ username });
    if (!user) {
      return res.json({ message: 'Si un compte existe, un code OTP a été envoyé par email.' });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    user.otpCode = otp;
    user.otpExpires = Date.now() + 600000; 
    await user.save();

    const mailOptions = {
      from: process.env.EMAIL_FROM || '"Chatbot IA" <no-reply@chatbot.com>',
      to: user.username,
      subject: 'Ton code de réinitialisation - Chatbot IA',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 30px; text-align: center; border: 1px solid #eee; border-radius: 16px;">
          <h1 style="color: #10b981;">🔒 Réinitialisation de mot de passe</h1>
          <p style="font-size: 18px; color: #444;">
            Salut <strong>${user.username}</strong>,
          </p>
          <p style="font-size: 16px; color: #666;">
            Voici ton code de vérification :
          </p>
          <div style="font-size: 36px; font-weight: bold; color: #10b981; letter-spacing: 8px; margin: 30px 0; padding: 20px; background: #f0fdf4; border-radius: 12px;">
            ${otp}
          </div>
          <p style="color: #666;">
            Ce code expire dans <strong>10 minutes</strong>.<br>
            Si tu n'as pas demandé cela, ignore cet email.
          </p>
          <hr style="margin: 30px 0; border: none; border-top: 1px solid #eee;">
          <p style="color: #999; font-size: 14px;">Chatbot IA © 2026</p>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);
    res.json({ message: 'Si un compte existe, un code OTP a été envoyé par email.' });
  } catch (error) {
    console.error('Erreur envoi OTP:', error);
    res.status(500).json({ error: 'Erreur lors de l\'envoi du code' });
  }
});

app.post('/verify-otp-reset', async (req, res) => {
  const { username, otp, newPassword } = req.body;

  try {
    const user = await User.findOne({
      username,
      otpCode: otp,
      otpExpires: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({ error: 'Code OTP invalide ou expiré' });
    }

    user.password = newPassword;
    user.otpCode = undefined;
    user.otpExpires = undefined;
    await user.save();

    res.json({ message: 'Mot de passe réinitialisé avec succès ! Tu peux te connecter.' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erreur lors de la réinitialisation' });
  }
});

app.post('/conversations', authMiddleware, async (req, res) => {
  try {
    const conv = new Conversation({ userId: req.userId });
    await conv.save();
    res.status(201).json(conv);
  } catch (error) {
    res.status(500).json({ error: 'Erreur création conversation' });
  }
});

app.get('/conversations', authMiddleware, async (req, res) => {
  try {
    const convs = await Conversation.find({ userId: req.userId }).sort({ createdAt: -1 });
    res.json(convs);
  } catch (error) {
    res.status(500).json({ error: 'Erreur récupération' });
  }
});

app.post('/chat', authMiddleware, async (req, res) => {
  const { message, convId } = req.body;
  try {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    const result = await model.generateContent(message);
    const text = result.response.text();

    let conv;
    if (convId) {
      conv = await Conversation.findById(convId);
      if (!conv || conv.userId.toString() !== req.userId) {
        return res.status(404).json({ error: 'Conversation non trouvée' });
      }
    } else {
      conv = new Conversation({ userId: req.userId });
    }

    conv.messages.push({ sender: 'user', text: message });
    conv.messages.push({ sender: 'bot', text });

    if (conv.messages.length === 2) {
      const titleRes = await model.generateContent(`Génère un titre court (max 5 mots) pour cette conversation : ${message}`);
      conv.title = titleRes.response.text().trim();
    }

    await conv.save();
    res.json({ reply: text, convId: conv._id });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erreur chat' });
  }
});

app.get('/conversations/search', authMiddleware, async (req, res) => {
    const { query } = req.query;
    try {
        const conversations = await Conversation.find({
            userId: req.userId,
            'messages.text': { $regex: query, $options: 'i' },
        });
        res.json(conversations);
    } catch (error) {
        res.status(500).json({ error: 'Erreur lors de la recherche' });
    }
});

app.delete('/conversations/:id', authMiddleware, async (req, res) => {
  try {
    await Conversation.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    res.json({ message: 'Conversation supprimée' });
  } catch (error) {
    res.status(500).json({ error: 'Erreur suppression' });
  }
});

app.listen(PORT, () => {
    console.log(`Serveur backend en écoute sur le port ${PORT}`);
});