// --- Screen Navigation ---
const homeScreen = document.getElementById("home-screen");
const addScreen = document.getElementById("add-screen");
const viewScreen = document.getElementById("view-screen");

const addWorkoutBtn = document.getElementById("add-workout");
const backHomeBtn = document.getElementById("back-home");
const viewWorkoutsBtn = document.getElementById("view-workouts");
const backHomeBtn2 = document.getElementById("back-home2");

addWorkoutBtn.addEventListener("click", () => {
  homeScreen.style.display = "none";
  addScreen.style.display = "block";
});

backHomeBtn.addEventListener("click", () => {
  addScreen.style.display = "none";
  homeScreen.style.display = "block";
});

viewWorkoutsBtn.addEventListener("click", () => {
  homeScreen.style.display = "none";
  viewScreen.style.display = "block";
  renderWorkouts();
});

backHomeBtn2.addEventListener("click", () => {
  viewScreen.style.display = "none";
  homeScreen.style.display = "block";
});

// --- Add Workout ---
const workoutBox = document.getElementById("workout-text");
const keywordButtons = document.querySelectorAll(".keyword");
const miscButtons = document.querySelectorAll(".misc-btn");
const finishBtn = document.getElementById("Finish");
const workoutTitle = document.getElementById("workout-title");

// Keyword buttons
keywordButtons.forEach(button => {
  button.addEventListener("click", () => {
    const word = button.getAttribute("data-word");
    workoutBox.value += word + " ";
  });
});

// Misc buttons
miscButtons.forEach(btn => {
  btn.addEventListener("click", () => {
    const action = btn.getAttribute("data-action");
    if (action === "enter") workoutBox.value += "\n";
    else if (action === "backspace") {
      let value = workoutBox.value.trimEnd(); // remove trailing spaces first
      const lastSpace = value.lastIndexOf(" ");
      workoutBox.value = lastSpace >= 0 ? value.substring(0, lastSpace + 1) : "";
    }
    else if (action === "X") {
      workoutBox.value += "X "; // Append an X
    }
  });
});

// Finish button: save workout
finishBtn.addEventListener("click", () => {
  const addCheckboxes = document.querySelectorAll('#add-screen input[type="checkbox"]');

  const tags = Array.from(addCheckboxes)
    .filter(cb => cb.checked)
    .map(cb => cb.value);

  const title = workoutTitle.value.trim();
  const description = workoutBox.value.trim();

  if (!title || !description) {
    alert("Please enter a title and description before saving!");
    return;
  }

  const workout = { title, description, tags };
  let workouts = JSON.parse(localStorage.getItem("workouts")) || [];
  workouts.push(workout);
  localStorage.setItem("workouts", JSON.stringify(workouts));

  workoutTitle.value = "";
  workoutBox.value = "";
  addCheckboxes.forEach(cb => (cb.checked = false));

  renderWorkouts();
  alert("Workout saved!");
});

// --- Render Workouts & Delete ---
const workoutList = document.getElementById("workout-list");
const detailTitle = document.getElementById("detail-title");
const detailTags = document.getElementById("detail-tags");
const detailDescription = document.getElementById("detail-description");
const filterCheckboxes = document.querySelectorAll(".filter-checkbox");
let currentSelectedIndex = null;

filterCheckboxes.forEach(cb => {
  cb.addEventListener("change", renderWorkouts);
});

function renderWorkouts() {
  if (!workoutList) return;

  const workouts = JSON.parse(localStorage.getItem("workouts")) || [];
  workoutList.innerHTML = "";

  const activeFilters = Array.from(filterCheckboxes)
    .filter(cb => cb.checked)
    .map(cb => cb.value);

  workouts.forEach((w, index) => {
    if (activeFilters.length > 0 && !activeFilters.every(f => w.tags.includes(f))) return;

    const div = document.createElement("div");
    div.style.border = "1px solid #ccc";
    div.style.margin = "6px 0";
    div.style.padding = "6px";
    div.style.cursor = "pointer";
    div.textContent = w.title + " " + w.tags.join(" ");

    div.addEventListener("click", () => {
      detailTitle.textContent = w.title;
      detailTags.textContent = w.tags.join(" ");
      detailDescription.innerHTML = w.description.replace(/\n/g, "<br>");
      currentSelectedIndex = index;
    });

    workoutList.appendChild(div);
  });
}

// --- Delete Button ---
const deleteBtn = document.getElementById("delete-workout"); // Use existing button
deleteBtn.addEventListener("click", () => {
  if (currentSelectedIndex === null) {
    alert("Please select a workout to delete.");
    return;
  }

  if (confirm(`Are you sure you want to delete "${detailTitle.textContent}"?`)) {
    let workouts = JSON.parse(localStorage.getItem("workouts")) || [];
    workouts.splice(currentSelectedIndex, 1);
    localStorage.setItem("workouts", JSON.stringify(workouts));

    // Clear detail panel
    detailTitle.textContent = "Select a workout";
    detailTags.textContent = "";
    detailDescription.textContent = "";
    currentSelectedIndex = null;

    renderWorkouts();
  }
});

// --- Copy Workout ---
const copyBtn = document.getElementById("copy-workout");

copyBtn.addEventListener("click", () => {
  const title = detailTitle.textContent;
  if (title === "Select a workout") return alert("Please select a workout first.");

  const workouts = JSON.parse(localStorage.getItem("workouts")) || [];
  const workout = workouts.find(w => w.title === title && w.tags.join(" ") === detailTags.textContent);

  if (!workout) return alert("Workout not found.");

  const textToCopy = `Title: ${workout.title}\nTags: ${workout.tags.join(" ")}\n\n${workout.description}`;

  navigator.clipboard.writeText(textToCopy)
    .then(() => alert("Workout copied!"))
    .catch(err => alert("Failed to copy: " + err));
});

// Initial render
renderWorkouts();







