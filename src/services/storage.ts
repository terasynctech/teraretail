
let activeBusinessId = "";

const LEGACY_BUSINESS_ID = "5e821d65-f601-42bc-84d9-c7ba7de3e481";

function getScopedKey(key: string): string {
  if (!activeBusinessId) {
    throw new Error("TeraRetail storage scope has not been initialized.");
  }

  return `teraretail:business:${activeBusinessId}:${key}`;
}

export function setStorageScope(businessId: string): void {
  if (!businessId) {
    throw new Error("A valid business ID is required.");
  }

  activeBusinessId = businessId;

  // Transfer existing browser records to TeraSyncTech only.
  if (businessId === LEGACY_BUSINESS_ID) {
    const legacyKeys: string[] = [];

    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);

      if (key?.startsWith("teraretail_")) {
        legacyKeys.push(key);
      }
    }

    for (const key of legacyKeys) {
      const scopedKey = getScopedKey(key);

      if (localStorage.getItem(scopedKey) === null) {
        const oldValue = localStorage.getItem(key);

        if (oldValue !== null) {
          localStorage.setItem(scopedKey, oldValue);
        }
      }
    }
  }
}

export function readStorage<T>(key: string, fallback: T): T {
  try {
    const saved = localStorage.getItem(getScopedKey(key));
    return saved === null ? fallback : (JSON.parse(saved) as T);
  } catch (error) {
    console.error(`TeraRetail: Unable to read ${key}`, error);
    return fallback;
  }
}

export function writeStorage<T>(key: string, value: T): boolean {
  try {
    localStorage.setItem(getScopedKey(key), JSON.stringify(value));
    return true;
  } catch (error) {
    console.error(`TeraRetail: Unable to save ${key}`, error);
    return false;
  }
}

export function removeStorage(key: string): boolean {
  try {
    localStorage.removeItem(getScopedKey(key));
    return true;
  } catch (error) {
    console.error(`TeraRetail: Unable to remove ${key}`, error);
    return false;
  }
}
