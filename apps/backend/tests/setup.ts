/**
 * Jest setup file
 * Runs before all tests
 */

// Set test environment variables
process.env.NODE_ENV = "test";
process.env.JWT_PRIVATE_KEY =
  "-----BEGIN RSA PRIVATE KEY-----\nMIIEpAIBAAKCAQEA...\n-----END RSA PRIVATE KEY-----";
process.env.JWT_PUBLIC_KEY =
  "-----BEGIN PUBLIC KEY-----\nMIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA...\n-----END PUBLIC KEY-----";
process.env.JWT_REFRESH_SECRET = "test-refresh-secret-min-32-chars-long";
process.env.MONGODB_URI = "mongodb://localhost:27017/ecommerce-test";
process.env.REDIS_URL = "redis://localhost:6379";
