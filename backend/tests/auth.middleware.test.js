const test = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');

const authMiddleware = require('../src/middlewares/auth.middleware');
const userModel = require('../src/models/user.model');

test('accepts bearer token from Authorization header', async () => {
  process.env.JWT_SECRET = 'test-secret';
  const originalFindOne = userModel.findOne;
  userModel.findOne = async () => ({ _id: 'user-id', email: 'test@example.com' });

  const token = jwt.sign({ id: 'user-id' }, process.env.JWT_SECRET);
  const req = {
    headers: { authorization: `Bearer ${token}` },
    cookies: {}
  };

  let responseStatus;
  let responseBody;
  const res = {
    status(code) {
      responseStatus = code;
      return this;
    },
    json(payload) {
      responseBody = payload;
      return this;
    }
  };

  let nextCalled = false;
  const next = () => {
    nextCalled = true;
  };

  await authMiddleware(req, res, next);

  assert.equal(responseStatus, undefined);
  assert.equal(nextCalled, true);
  assert.equal(req.user._id, 'user-id');

  userModel.findOne = originalFindOne;
});
