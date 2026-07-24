// HW3 Coding Problem 2
// Do not use for loop. Use the built-in methods.

const string =
  " Perhaps The Easiest-to-understand Case For Reduce Is To Return The Sum Of All The Elements In An Array  ";

// Remove all non-alphabet characters and extra spaces, then lowercase.
// - Replace any run of non-letter characters with a single space.
// - Trim the leading/trailing space.
// - Lowercase the whole result.
function cleanString(str) {
  return str
    .replace(/[^a-zA-Z]+/g, " ") // non-letters (incl. the hyphen) -> single space
    .trim()                       // drop leading/trailing space
    .toLowerCase();
}

console.log(cleanString(string));
// "perhaps the easiest to understand case for reduce is to return
//  the sum of all the elements in an array"

module.exports = { cleanString };
