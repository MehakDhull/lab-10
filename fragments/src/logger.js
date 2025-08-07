/**
 * Simple logger module
 */

function log(level, data, message) {
  const timestamp = new Date().toISOString();
  if (typeof data === 'string') {
    console.log(`[${timestamp}] ${level.toUpperCase()}: ${data}`);
  } else {
    console.log(`[${timestamp}] ${level.toUpperCase()}: ${message || ''}`);
    if (data) {
      console.log(JSON.stringify(data, null, 2));
    }
  }
}

module.exports = {
  debug: (data, message) => log('debug', data, message),
  info: (data, message) => log('info', data, message),
  warn: (data, message) => log('warn', data, message),
  error: (data, message) => log('error', data, message),
};
