import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import pool from '../config/db.js';
import { sendEmail } from '../utils/email.js';
import { generateReferralCode } from '../utils/referral.js';
import {
  getUserByEmail,
  getUserByReferralCode,
  createUserQuery,
} from '../queries/userQueries.js';
import {
  createOtpQuery,
  getOtpByEmail,
  markOtpUsed,
} from '../queries/otpQueries.js';

dotenv.config();

const OTP_EXPIRY_MINUTES = 10;

function createToken(user) {
  return jwt.sign(
    { userId: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
}

function generateOtp() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export async function signup(req, res) {
  try {
    const { email, role, referralCode } = req.body;
    if (!email || !role) {
      return res.status(400).json({ message: 'Email and role are required' });
    }

    const [existing] = await pool.execute(getUserByEmail, [email]);
    if (existing.length) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    if (role === 'customer') {
      if (!referralCode) {
        return res.status(400).json({ message: 'Referral code is required for customers' });
      }

      const [milkmanUser] = await pool.execute(getUserByReferralCode, [referralCode]);
      if (!milkmanUser.length) {
        return res.status(400).json({ message: 'Invalid referral code' });
      }
    }

    const otp = generateOtp();
    const expiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);
    await pool.execute(createOtpQuery, [email, otp, expiresAt]);

    await sendEmail('Your Milkman OTP', email, `Your OTP code is ${otp}. It expires in ${OTP_EXPIRY_MINUTES} minutes.`);

    return res.json({ message: 'OTP sent to email' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Signup failed', error: error.message });
  }
}

export async function verifyOtp(req, res) {
  try {
    const { email, otp, password, role, referralCode } = req.body;
    if (!email || !otp || !password || !role) {
      return res.status(400).json({ message: 'Email, OTP, password and role are required' });
    }

    const [otpRows] = await pool.execute(getOtpByEmail, [email]);
    if (!otpRows.length) {
      return res.status(400).json({ message: 'OTP not found' });
    }

    const otpRow = otpRows[0];
    if (otpRow.otp !== otp) {
      return res.status(400).json({ message: 'Invalid OTP' });
    }

    if (otpRow.is_used) {
      return res.status(400).json({ message: 'OTP already used' });
    }

    if (new Date(otpRow.expires_at) < new Date()) {
      return res.status(400).json({ message: 'OTP expired' });
    }

    const [existing] = await pool.execute(getUserByEmail, [email]);
    if (existing.length) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    let milkmanId = null;
    let generatedReferralCode = null;

    if (role === 'customer') {
      if (!referralCode) {
        return res.status(400).json({ message: 'Referral code is required for customers' });
      }

      const [milkmanUser] = await pool.execute(getUserByReferralCode, [referralCode]);
      if (!milkmanUser.length) {
        return res.status(400).json({ message: 'Invalid referral code' });
      }

      milkmanId = milkmanUser[0].id;
    }

    if (role === 'milkman') {
      generatedReferralCode = generateReferralCode();
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    await pool.execute(createUserQuery, [
      email,
      hashedPassword,
      role,
      1,
      milkmanId,
      generatedReferralCode,
      role === 'milkman' ? 0 : null,
    ]);

    await pool.execute(markOtpUsed, [otpRow.id]);

    const [newUserRows] = await pool.execute(getUserByEmail, [email]);
    const token = createToken(newUserRows[0]);

    return res.json({ message: 'User created', token });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'OTP verification failed', error: error.message });
  }
}

export async function login(req, res) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const [rows] = await pool.execute(getUserByEmail, [email]);
    if (!rows.length) {
      return res.status(400).json({ message: 'Invalid email or password' });
    }

    const user = rows[0];
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid email or password' });
    }

    const token = createToken(user);
    return res.json({ message: 'Login successful', token });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Login failed', error: error.message });
  }
}

export async function logout(req, res) {
  return res.json({ message: 'Logout successful' });
}

export async function getProfile(req, res) {
  try {
    const user = { ...req.user };
    delete user.password;
    return res.json({ user });
  } catch (error) {
    return res.status(500).json({ message: 'Unable to fetch profile', error: error.message });
  }
}
