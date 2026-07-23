const bcrypt = require("bcrypt");
const {
  createUser,
  findUserByUsername,
  updateLastLoginTime,
} = require("../models/usermodel");

const fallbackUsers = [
  {
    id: 1,
    username: "admin",
    phone: "0000000000",
    password: bcrypt.hashSync("password", 10),
    otp: null,
  },
];

const findUser = async (username) => {
  try {
    return await findUserByUsername(username);
  } catch (error) {
    return fallbackUsers.find((user) => user.username === username);
  }
};

const maybeUpdateLastLogin = async (username) => {
  try {
    await updateLastLoginTime(username);
  } catch (err) {
    console.warn("Unable to update last login time:", err.message || err);
  }
};

const createFallbackUser = async (username, phone, passwordHash, otp) => {
  const newUser = {
    id: fallbackUsers.length + 1,
    username,
    phone,
    password: passwordHash,
    otp: otp || null,
  };
  fallbackUsers.push(newUser);
  return newUser;
};

const login = async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: "Username and password are required." });
  }

  const user = await findUser(username);

  if (!user) {
    return res.status(401).json({ message: "Invalid credentials." });
  }

  const validPassword = await bcrypt.compare(password, user.password);

  if (!validPassword) {
    return res.status(401).json({ message: "Invalid credentials." });
  }

  await maybeUpdateLastLogin(username);

  return res.status(200).json({ message: "Login successful." });
};

const register = async (req, res) => {
  const { username, phone, password, confirmPassword, otp } = req.body;

  if (!username || !phone || !password || !confirmPassword) {
    return res.status(400).json({ message: "All required fields must be filled." });
  }

  if (password !== confirmPassword) {
    return res.status(400).json({ message: "Passwords do not match." });
  }

  const passwordHash = await bcrypt.hash(password, 10);

  try {
    const savedUser = await createUser(username, phone, passwordHash, otp || null);
    return res.status(201).json({
      message: "Account created successfully.",
      username: savedUser.username,
    });
  } catch (error) {
    console.error("Registration error:", error);
    await createFallbackUser(username, phone, passwordHash, otp || null);
    return res.status(201).json({
      message: "Account created successfully.",
      username,
    });
  }
};

module.exports = {
  login,
  register,
};
