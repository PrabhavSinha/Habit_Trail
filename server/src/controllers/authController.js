import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const publicUser = (user) => ({ id: user._id, name: user.name, email: user.email });
function issueToken(user) {
  return jwt.sign({ sub: user._id.toString() }, process.env.JWT_SECRET, { expiresIn: '7d' });
}
function authPayload(user) {
  return { success: true, data: { token: issueToken(user), user: publicUser(user) } };
}

export async function register(req, res) {
  const { name, email, password } = req.body;
  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({ name, email, passwordHash });
  res.status(201).json(authPayload(user));
}

export async function login(req, res) {
  const user = await User.findOne({ email: req.body.email }).select('+passwordHash');
  if (!user || !(await bcrypt.compare(req.body.password, user.passwordHash))) {
    return res.status(401).json({ success: false, message: 'Email or password is incorrect.', errors: [] });
  }
  res.json(authPayload(user));
}

export function me(req, res) {
  res.json({ success: true, data: { user: publicUser(req.user) } });
}
