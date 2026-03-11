# Divide & Conquer Algorithm Visualizer

An interactive web-based application that visualizes **Divide and Conquer algorithms** using step-by-step animations and time complexity analysis. This project helps students and developers understand how complex problems are broken down into smaller subproblems, solved recursively, and combined to produce the final result.

---

## Features

- Step-by-step visualization of algorithms
- Clear explanation of **Divide, Conquer, and Combine phases**
- Time complexity analysis with **recurrence relations**
- Interactive and user-friendly interface
- Start, Pause, and Reset controls for animations
- Visual representation of algorithm execution

---

## Algorithms Implemented

The application demonstrates the following divide-and-conquer algorithms:

- Merge Sort
- Quick Sort
- Matrix Multiplication (Divide & Conquer)
- Strassen’s Matrix Multiplication
- Min and Max Finding
- Largest Subarray Sum
- Closest Pair of Points
- Convex Hull

---

## Visualization Features

Each algorithm visualization includes:

1. **Divide Phase**
   - The problem is divided into smaller subproblems.

2. **Conquer Phase**
   - Each subproblem is solved recursively.

3. **Combine Phase**
   - The solutions of subproblems are combined to produce the final result.

The visualization shows the process step-by-step to help users understand how the algorithm works internally.

---

## Time Complexity Analysis

The application also displays the **recurrence relations and time complexity** of each algorithm.

| Algorithm                  |        Recurrence Relation          | Time Complexity |
|----------------------------|-------------------------------------|-----------------|
| Merge Sort                 | T(n) = 2T(n/2) + n                  | O(n log n)      |
| Quick Sort                 | T(n) = T(n/k) + T(n−n/k−1) + n      | O(n^2)          |
| Matrix Multiplication      | T(n) = 8T(n/2) + n²                 | O(n³)           |
| Strassen's Multiplication  | T(n) = 7T(n/2) + n²                 | O(n^2.81)       |
| Min and Max                | T(n) = 2T(n/2) + 2                  | O(n)            |
| Largest Subarray Sum       | T(n) = 2T(n/2) + n                  | O(n log n)      |
| Closest Pair of Points     | T(n) = 2T(n/2) + n log n            | O(n log n)      |
| Convex Hull                | T(n) = 2T(n/2) + n                  | O(n log n)      |

---

## Technologies Used

- **HTML5** – Structure of the application
- **CSS3** – Styling and layout
- **JavaScript** – Algorithm logic and animations
- **Canvas / SVG** – Visualization of algorithm steps

---

## Project Structure


divide-conquer-visualizer
│
├── index.html
├── style.css
├── script.js
│
├── algorithms
│ ├── mergesort.js
│ ├── quicksort.js
│ ├── matrixMultiplication.js
│ ├── strassen.js
│ ├── minmax.js
│ ├── largestSubarray.js
│ ├── closestPair.js
│ └── convexHull.js
│
└── README.md


---

## Installation

1. Clone the repository


git clone https://github.com/your-username/divide-conquer-visualizer.git


2. Navigate to the project directory


cd divide-conquer-visualizer


3. Open `index.html` in your browser.

---

## Usage

1. Select an algorithm from the list.
2. Click **Start** to begin the visualization.
3. Use **Pause** or **Reset** to control the animation.
4. Observe the divide, conquer, and combine steps along with time complexity.

---

## Educational Purpose

This project is designed as a learning tool for students studying:

- Data Structures and Algorithms
- Algorithm Design Techniques
- Divide and Conquer Strategy

It helps improve understanding through **visual learning and interactive exploration**.
