const nodemailer = require('nodemailer');
const crypto = require('crypto'); // Pour générer un token sécurisé
// Configuration Nodemailer

// Ajoute ces champs au userSchema (remplace l'ancien)
const userSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    resetPasswordToken: String,
    resetPasswordExpires: Date,
});

// Hash du mot de passe avant de sauvegarder
userSchema.pre('save', async function (next) {
    if (this.isModified('password')) {
        this.password = await bcrypt.hash(this.password, 10);
    }
    next();
});

const User = mongoose.model('User', userSchema);