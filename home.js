const navLinks = document.querySelectorAll(".nav-link");
const tabSections = document.querySelectorAll(".tab-section");

navLinks.forEach(link => {
  link.addEventListener("click", e => {
    e.preventDefault();
    const target = link.dataset.tab;
    navLinks.forEach(l => l.classList.remove("active"));
    link.classList.add("active");
    tabSections.forEach(s => s.classList.toggle("active", s.id === target));
  });
});

let array =[85,20,45,10,95,30,60];
let comparisons = 0;
let swaps = 0;
let isSorting = false;

const arrayContainer = document.getElementById("arrayContainer");
const customInput = document.getElementById("customInput");
const loadBtn = document.getElementById("loadBtn");
const randomBtn = document.getElementById("randomBtn");
const speedSlider = document.getElementById("speedSlider");
const speedValue = document.getElementById("speedValue");
const algoButtons = document.querySelectorAll(".algo-btn");
const algoNameEl = document.getElementById("algoName");
const complexityEl = document.getElementById("complexity");
const compCountEl = document.getElementById("compCount");
const swapCountEl = document.getElementById("swapCount");
const statusText = document.getElementById("statusText");

const complexities = {
  bubble: "O(n²)",
  selection: "O(n²)",
  insertion: "O(n²)",
  merge: "O(n log n)",
  quick: "O(n log n)",
  heap: "O(n log n)"
};

const getDelay = () => 1050 - parseInt(speedSlider.value);
const sleep = ms => new Promise(res => setTimeout(res, ms));

speedSlider.addEventListener("input", () => {
  const v = parseInt(speedSlider.value);
  speedValue.textContent = v < 300 ? "Slow" : v < 750 ? "Medium" : "Fast";
});

function resetStats() {
  comparisons = 0;
  swaps = 0;
  compCountEl.textContent = "0";
  swapCountEl.textContent = "0";
}

function renderBoxes(comp = [], swp = [], sort = []) {
  arrayContainer.innerHTML = "";
  array.forEach((val, idx) => {
    const wrap = document.createElement("div");
    wrap.className = "box-wrapper";
    const box = document.createElement("div");
    box.className = "array-box";
    box.textContent = val;

    if (sort.includes(idx)) box.classList.add("sorted");
    else if (swp.includes(idx)) box.classList.add("swap");
    else if (comp.includes(idx)) box.classList.add("compare");

    const lbl = document.createElement("span");
    lbl.className = "box-index";
    lbl.textContent = idx;
    wrap.append(box, lbl);
    arrayContainer.appendChild(wrap);
  });
}

function toggleControls(state) {
  isSorting = state;
  loadBtn.disabled = state;
  randomBtn.disabled = state;
  customInput.disabled = state;
  algoButtons.forEach(b => (b.disabled = state));
}

loadBtn.addEventListener("click", () => {
  const parsed = customInput.value.split(",").map(s => Number(s.trim())).filter(n => !isNaN(n));
  if (parsed.length < 2 || parsed.length > 20) {
    statusText.textContent = "Enter 2 to 20 valid numbers!";
    return;
  }
  array = parsed;
  resetStats();
  renderBoxes();
  statusText.textContent = "Array loaded! Select an algorithm.";
});

randomBtn.addEventListener("click", () => {
  const len = Math.floor(Math.random() * 5) + 7;
  array = Array.from({ length: len }, () => Math.floor(Math.random() * 95) + 5);
  customInput.value = array.join(", ");
  resetStats();
  renderBoxes();
  statusText.textContent = "Random array generated!";
});

async function bubbleSort() {
  const n = array.length, sorted = [];
  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < n - i - 1; j++) {
      compCountEl.textContent = ++comparisons;
      renderBoxes([j, j + 1], [], sorted);
      await sleep(getDelay());
      if (array[j] > array[j + 1]) {
        [array[j], array[j + 1]] = [array[j + 1], array[j]];
        swapCountEl.textContent = ++swaps;
        renderBoxes([], [j, j + 1], sorted);
        await sleep(getDelay());
      }
    }
    sorted.push(n - 1 - i);
  }
  sorted.push(0);
  renderBoxes([], [], sorted);
}

async function selectionSort() {
  const n = array.length, sorted = [];
  for (let i = 0; i < n; i++) {
    let min = i;
    for (let j = i + 1; j < n; j++) {
      compCountEl.textContent = ++comparisons;
      renderBoxes([min, j], [], sorted);
      await sleep(getDelay());
      if (array[j] < array[min]) min = j;
    }
    if (min !== i) {
      [array[i], array[min]] = [array[min], array[i]];
      swapCountEl.textContent = ++swaps;
      renderBoxes([], [i, min], sorted);
      await sleep(getDelay());
    }
    sorted.push(i);
  }
  renderBoxes([], [], sorted);
}

async function insertionSort() {
  for (let i = 1; i < array.length; i++) {
    let key = array[i], j = i - 1;
    while (j >= 0) {
      compCountEl.textContent = ++comparisons;
      renderBoxes([j, j + 1], [], []);
      await sleep(getDelay());
      if (array[j] > key) {
        array[j + 1] = array[j];
        swapCountEl.textContent = ++swaps;
        renderBoxes([], [j, j + 1], []);
        await sleep(getDelay());
        j--;
      } else break;
    }
    array[j + 1] = key;
  }
  renderBoxes([], [], array.map((_, i) => i));
}

async function mergeSort(l = 0, r = array.length - 1) {
  if (l >= r) return;
  const m = Math.floor((l + r) / 2);
  await mergeSort(l, m);
  await mergeSort(m + 1, r);
  const left = array.slice(l, m + 1), right = array.slice(m + 1, r + 1);
  let i = 0, j = 0, k = l;
  while (i < left.length && j < right.length) {
    compCountEl.textContent = ++comparisons;
    renderBoxes([l + i, m + 1 + j], [], []);
    await sleep(getDelay());
    array[k] = left[i] <= right[j] ? left[i++] : right[j++];
    swapCountEl.textContent = ++swaps;
    renderBoxes([], [k++], []);
    await sleep(getDelay());
  }
  while (i < left.length) {
    array[k] = left[i++];
    swapCountEl.textContent = ++swaps;
    renderBoxes([], [k++], []);
    await sleep(getDelay());
  }
  while (j < right.length) {
    array[k] = right[j++];
    swapCountEl.textContent = ++swaps;
    renderBoxes([], [k++], []);
    await sleep(getDelay());
  }
  if (l === 0 && r === array.length - 1) renderBoxes([], [], array.map((_, idx) => idx));
}

async function quickSort(low = 0, high = array.length - 1) {
  if (low < high) {
    const pivot = array[high];
    let i = low - 1;
    for (let j = low; j < high; j++) {
      compCountEl.textContent = ++comparisons;
      renderBoxes([j, high], [], []);
      await sleep(getDelay());
      if (array[j] < pivot) {
        i++;
        [array[i], array[j]] = [array[j], array[i]];
        swapCountEl.textContent = ++swaps;
        renderBoxes([], [i, j], []);
        await sleep(getDelay());
      }
    }
    [array[i + 1], array[high]] = [array[high], array[i + 1]];
    swapCountEl.textContent = ++swaps;
    renderBoxes([], [i + 1, high], []);
    await sleep(getDelay());
    const pi = i + 1;
    await quickSort(low, pi - 1);
    await quickSort(pi + 1, high);
  }
  if (low === 0 && high === array.length - 1) renderBoxes([], [], array.map((_, idx) => idx));
}

async function heapSort() {
  const n = array.length, sorted = [];
  const heapify = async (len, i) => {
    let max = i, l = 2 * i + 1, r = 2 * i + 2;
    if (l < len) {
      compCountEl.textContent = ++comparisons;
      renderBoxes([max, l], [], sorted);
      await sleep(getDelay());
      if (array[l] > array[max]) max = l;
    }
    if (r < len) {
      compCountEl.textContent = ++comparisons;
      renderBoxes([max, r], [], sorted);
      await sleep(getDelay());
      if (array[r] > array[max]) max = r;
    }
    if (max !== i) {
      [array[i], array[max]] = [array[max], array[i]];
      swapCountEl.textContent = ++swaps;
      renderBoxes([], [i, max], sorted);
      await sleep(getDelay());
      await heapify(len, max);
    }
  };
  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) await heapify(n, i);
  for (let i = n - 1; i > 0; i--) {
    [array[0], array[i]] = [array[i], array[0]];
    swapCountEl.textContent = ++swaps;
    sorted.push(i);
    renderBoxes([], [0, i], sorted);
    await sleep(getDelay());
    await heapify(i, 0);
  }
  sorted.push(0);
  renderBoxes([], [], sorted);
}

algoButtons.forEach(btn => {
  btn.addEventListener("click", async () => {
    if (isSorting) return;
    const algo = btn.dataset.algo;
    algoNameEl.textContent = btn.textContent;
    complexityEl.textContent = complexities[algo];
    resetStats();
    toggleControls(true);
    statusText.textContent = "Running " + btn.textContent + "...";

    if (algo === "bubble") await bubbleSort();
    else if (algo === "selection") await selectionSort();
    else if (algo === "insertion") await insertionSort();
    else if (algo === "merge") await mergeSort();
    else if (algo === "quick") await quickSort();
    else if (algo === "heap") await heapSort();

    statusText.textContent = btn.textContent + " Completed!";
    toggleControls(false);
  });
});

customInput.value = array.join(", ");
renderBoxes();