const mongoose = require('mongoose');
const ApiError = require('./ApiError');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const HEX_RE = /^#[0-9a-fA-F]{6}$/;

// Runs simple rule checks and throws a 400 ApiError listing every problem.
// rules: { field: [ [conditionFn, message], ... ] }
function check(body, rules) {
  const errors = {};
  for (const [field, list] of Object.entries(rules)) {
    for (const [ok, message] of list) {
      if (!ok(body[field], body)) {
        errors[field] = message;
        break;
      }
    }
  }
  if (Object.keys(errors).length) {
    throw new ApiError(400, Object.values(errors)[0], errors);
  }
}

const isId = (v) => mongoose.Types.ObjectId.isValid(v);
const required = (v) => v !== undefined && v !== null && String(v).trim() !== '';
const minLen = (n) => (v) => typeof v === 'string' && v.trim().length >= n;
const maxLen = (n) => (v) => v === undefined || (typeof v === 'string' && v.trim().length <= n);
const optionalHex = (v) => v === undefined || HEX_RE.test(v);

function assertId(id, label = 'id') {
  if (!isId(id)) throw new ApiError(400, `Invalid ${label}`);
}

module.exports = { check, isId, required, minLen, maxLen, optionalHex, assertId, EMAIL_RE };
