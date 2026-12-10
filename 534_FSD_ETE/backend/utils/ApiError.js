// Error with an HTTP status code, thrown from controllers and handled by middleware/error.js
class ApiError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

module.exports = ApiError;
