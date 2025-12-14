const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const jwtConfig = require('../config/jwt');

function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function signAccessToken(user) {
  return jwt.sign(
    {
      userId: user.id,
      role: user.role,
      timestamp: Date.now(),
    },
    jwtConfig.accessTokenSecret,
    { expiresIn: jwtConfig.accessTokenExpiresIn }
  );
}

function signRefreshToken(user) {
  return jwt.sign(
    {
      userId: user.id,
      role: user.role,
      timestamp: Date.now(),
    },
    jwtConfig.refreshTokenSecret,
    { expiresIn: jwtConfig.refreshTokenExpiresIn }
  );
}

async function storeRefreshToken(prisma, userId, refreshToken) {
  const decoded = jwt.decode(refreshToken);
  const expiresAt = decoded?.exp ? new Date(decoded.exp * 1000) : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  return prisma.refreshToken.create({
    data: {
      userId,
      tokenHash: hashToken(refreshToken),
      expiresAt,
    },
  });
}

module.exports = {
  hashToken,
  signAccessToken,
  signRefreshToken,
  storeRefreshToken,
};
