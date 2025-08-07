const MemoryDB = require('./memory-db');

// In-memory storage for fragment data (separate from metadata)
const fragmentData = new Map();

// Write fragment data
async function writeFragmentData(ownerId, id, data) {
  const key = `${ownerId}/${id}`;
  // Handle different data types properly
  let bufferData;
  if (Buffer.isBuffer(data)) {
    bufferData = data;
  } else if (typeof data === 'object' && data !== null) {
    // For JSON objects, stringify them first
    bufferData = Buffer.from(JSON.stringify(data));
  } else {
    // For strings and other primitive types
    bufferData = Buffer.from(data);
  }
  fragmentData.set(key, bufferData);
}

// Read fragment data
async function readFragmentData(ownerId, id) {
  const key = `${ownerId}/${id}`;
  return fragmentData.get(key);
}

// Delete fragment data
async function deleteFragmentData(ownerId, id) {
  const key = `${ownerId}/${id}`;
  return fragmentData.delete(key);
}

// Write fragment metadata
async function writeFragment(fragment) {
  MemoryDB.writeFragment(fragment);
}

// Read fragment metadata
async function readFragment(ownerId, id) {
  return MemoryDB.readFragment(ownerId, id);
}

// Delete fragment (both metadata and data)
async function deleteFragment(ownerId, id) {
  // Delete data first
  await deleteFragmentData(ownerId, id);
  // Then delete metadata
  return MemoryDB.deleteFragment(ownerId, id);
}

// List fragments
async function listFragments(ownerId, expand = false) {
  return MemoryDB.listFragments(ownerId, expand);
}

module.exports = {
  writeFragment,
  readFragment,
  writeFragmentData,
  readFragmentData,
  deleteFragment,
  listFragments
};
