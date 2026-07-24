// HW3 Coding Problem 3
// Do not use for loop. Use the built-in methods.

const first = [
  { uuid: 2, name: "test" },
  { uuid: 5, name: "test5" },
  { uuid: 3, name: "test3" },
];

const second = [
  { uuid: 6, role: "pm" },
  { uuid: 4, role: "engineer" },
  { uuid: 1, role: "manager" },
  { uuid: 2, role: "associate" },
];

// Merge two arrays of objects on uuid.
// - first has { uuid, name }, second has { uuid, role }.
// - Missing property is filled with null.
// - Result is sorted by uuid ascending.
function mergeByUuid(a, b) {
  const merged = new Map();

  // Seed the map with every object from both arrays, keyed by uuid.
  // Later entries with the same uuid merge into (override matching keys of)
  // the earlier ones.
  [...a, ...b].forEach((item) => {
    const existing = merged.get(item.uuid) || {};
    merged.set(item.uuid, { ...existing, ...item });
  });

  // Normalize each merged object so both name and role always exist,
  // defaulting missing ones to null, then sort by uuid.
  return [...merged.values()]
    .map(({ uuid, name = null, role = null }) => ({ uuid, name, role }))
    .sort((x, y) => x.uuid - y.uuid);
}

console.log(mergeByUuid(first, second));
// [
//   { uuid: 1, name: null,   role: 'manager'   },
//   { uuid: 2, name: 'test', role: 'associate' },
//   { uuid: 3, name: 'test3',role: null        },
//   { uuid: 4, name: null,   role: 'engineer'  },
//   { uuid: 5, name: 'test5',role: null        },
//   { uuid: 6, name: null,   role: 'pm'        },
// ]

module.exports = { mergeByUuid };
