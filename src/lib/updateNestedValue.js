export function cloneNestedValue(value) {
  return JSON.parse(JSON.stringify(value));
}

export function getNestedValue(object, path) {
  return path.split(".").reduce((value, key) => value?.[key], object);
}

export function updateNestedValue(object, path, nextValue) {
  const keys = path.split(".");
  const result = Array.isArray(object) ? [...object] : { ...object };
  let target = result;

  keys.forEach((key, index) => {
    if (index === keys.length - 1) {
      target[key] = nextValue;
      return;
    }

    const current = target[key];
    target[key] = Array.isArray(current) ? [...current] : { ...(current || {}) };
    target = target[key];
  });

  return result;
}
