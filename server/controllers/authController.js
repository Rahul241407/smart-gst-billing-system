
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");

// REGISTER
const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "All fields are required"
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must contain at least 8 characters"
      });
    }

    const existingUser = await User.findOne({
      email: email.toLowerCase()
    });

    if (existingUser) {
      return res.status(409).json({
        message: "Email already registered"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashedPassword
    });

    res.status(201).json({
      message: "Registration successful",
      user: {
        id: user._id,
        name: user.name,
        email: user.email
      }
    });

  } catch (error) {
    console.error("Registration error:", error.message);
    res.status(500).json({ message: "Registration failed" });
  }
};

// LOGIN
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required"
      });
    }

    const user = await User.findOne({
      email: email.toLowerCase()
    }).select("+password");

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    const isMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid email or password"
      });
    }

    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email
      }
    });

  } catch (error) {
    console.error("Login error:", error.message);
    res.status(500).json({ message: "Login failed" });
  }
};

// FORGOT PASSWORD
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        message: "Email is required"
      });
    }

    const user = await User.findOne({
      email: email.toLowerCase()
    });

    // Same response whether the account exists or not.
    const message =
      "If an account exists with this email, a password reset link has been sent.";

    if (!user) {
      return res.status(200).json({ message });
    }

    // Generate a secure random token.
    const resetToken = crypto.randomBytes(32).toString("hex");

    // Store only the SHA-256 hash in MongoDB.
    user.passwordResetToken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    // Link expires after 15 minutes.
    user.passwordResetExpires = Date.now() + 15 * 60 * 1000;

    await user.save();

    const resetUrl =
      `${process.env.CLIENT_URL}/reset-password?token=${resetToken}`;

    // Send reset email using Brevo API.
    const emailResponse = await fetch(
      "https://api.brevo.com/v3/smtp/email",
      {
        method: "POST",
        headers: {
          "accept": "application/json",
          "api-key": process.env.BREVO_API_KEY,
          "content-type": "application/json"
        },
        body: JSON.stringify({
          sender: {
            name: "Smart GST Billing System",
            email: process.env.BREVO_SENDER_EMAIL
          },
          to: [
            {
              email: user.email,
              name: user.name
            }
          ],
          subject: "Reset Your Smart GST Billing Password",
          htmlContent: `
            <div style="font-family: Arial, sans-serif;">
              <h2>Password Reset Request</h2>
              <p>Hello ${user.name},</p>
              <p>We received a request to reset your password.</p>
              <p>Click the button below to create a new password.</p>
              <a href="${resetUrl}"
                 style="display:inline-block;padding:12px 20px;
                 background:#2563eb;color:white;text-decoration:none;
                 border-radius:6px;">
                Reset Password
              </a>
              <p>This link expires in 15 minutes.</p>
              <p>If you did not request this, you can ignore this email.</p>
            </div>
          `
        })
      }
    );

    if (!emailResponse.ok) {
      const errorText = await emailResponse.text();
      console.error("Brevo email error:", errorText);

      return res.status(500).json({
        message: "Unable to send reset email. Please try again later."
      });
    }

    res.status(200).json({ message });

  } catch (error) {
    console.error("Forgot password error:", error.message);
    res.status(500).json({
      message: "Unable to process your request"
    });
  }
};

// RESET PASSWORD
const resetPassword = async (req, res) => {
  try {
    const { token, password } = req.body;

    if (!token || !password) {
      return res.status(400).json({
        message: "Token and new password are required"
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must contain at least 8 characters"
      });
    }

    const hashedToken = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    const user = await User.findOne({
      passwordResetToken: hashedToken,
      passwordResetExpires: { $gt: Date.now() }
    }).select("+passwordResetToken +passwordResetExpires");

    if (!user) {
      return res.status(400).json({
        message: "Reset link is invalid or has expired"
      });
    }

    user.password = await bcrypt.hash(password, 10);

    // Make the reset link unusable after successful reset.
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;

    await user.save();

    res.status(200).json({
      message: "Password reset successful. Please log in."
    });

  } catch (error) {
    console.error("Reset password error:", error.message);
    res.status(500).json({
      message: "Unable to reset password"
    });
  }
};

module.exports = {
  register,
  login,
  forgotPassword,
  resetPassword
};
