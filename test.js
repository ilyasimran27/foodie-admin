const numbers = [3, -1, 2, -7, 5, -4, 1];

// Extract positive numbers and sort them
const positiveNumbers = numbers.filter(num => num >= 0).sort((a, b) => a - b);

// Create result array by replacing positive numbers with sorted ones
let positiveIndex = 0;
const sortedArray = numbers.map(num => {
  if (num >= 0) {
    // console.log("positiove number-->",positiveNumbers[positiveIndex++], positiveIndex++)
    return positiveNumbers[positiveIndex++];
  }
  return num; // Keep negative numbers in place
});

console.log(sortedArray); // [1, -1, 2, -7, 3, -4, 5]