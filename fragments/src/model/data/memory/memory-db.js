/**
 * In-memory database for fragments metadata
 */
class MemoryDB {
  constructor() {
    this.fragments = new Map();
  }

  // Store fragment metadata
  writeFragment(fragment) {
    this.fragments.set(fragment.id, fragment);
  }

  // Read fragment metadata
  readFragment(ownerId, id) {
    const fragment = this.fragments.get(id);
    if (fragment && fragment.ownerId === ownerId) {
      return fragment;
    }
    return null;
  }

  // Delete fragment metadata
  deleteFragment(ownerId, id) {
    const fragment = this.fragments.get(id);
    if (fragment && fragment.ownerId === ownerId) {
      this.fragments.delete(id);
      return true;
    }
    return false;
  }

  // List fragments for an owner
  listFragments(ownerId, expand = false) {
    const userFragments = [];
    for (const fragment of this.fragments.values()) {
      if (fragment.ownerId === ownerId) {
        if (expand) {
          userFragments.push(fragment);
        } else {
          userFragments.push(fragment.id);
        }
      }
    }
    return userFragments;
  }
}

// Create a single instance to be shared
module.exports = new MemoryDB();
