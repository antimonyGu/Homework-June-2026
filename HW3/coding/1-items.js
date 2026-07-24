// HW3 Coding Problem 1
// Do not use for loop. Use the built-in methods.

const itemsObject = [
  { quantity: 1, price: 200 },
  { quantity: 3, price: 350 },
  { quantity: 5, price: 400 },
];

// a) Return a new array which doubles the quantity and price in each object.
//    (Non-mutating: map produces new objects, leaving the originals untouched.)
function doubleItems(items) {
  return items.map((item) => ({
    quantity: item.quantity * 2,
    price: item.price * 2,
  }));
}

// b) Return a new array containing only items with quantity > 2 AND price > 300.
function filterItems(items) {
  return items.filter((item) => item.quantity > 2 && item.price > 300);
}

// c) Calculate the total value of the items (sum of quantity * price).
function totalValue(items) {
  return items.reduce((total, item) => total + item.quantity * item.price, 0);
}

console.log("doubleItems:", doubleItems(itemsObject));
// [ { quantity: 2, price: 400 }, { quantity: 6, price: 700 }, { quantity: 10, price: 800 } ]

console.log("filterItems:", filterItems(itemsObject));
// [ { quantity: 3, price: 350 }, { quantity: 5, price: 400 } ]

console.log("totalValue:", totalValue(itemsObject));
// 1*200 + 3*350 + 5*400 = 200 + 1050 + 2000 = 3250

module.exports = { doubleItems, filterItems, totalValue };
