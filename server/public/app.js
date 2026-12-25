const API = "/api";

const form = document.querySelector("#add-form");
const list = document.querySelector("#list");
const statusEl = document.querySelector("#status");
const summary = document.querySelector("#summary");
const filters = document.querySelector("#filters");

let todos = [];
let filter = "all";

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function setStatus(message, isError = false) {
  statusEl.textContent = message;
  statusEl.classList.toggle("error", isError);
}

async function request(path, options = {}) {
  const response = await fetch(`${API}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  const data = await response.json().catch(() => ({}));

  if (!response.ok || data.success === false) {
    throw new Error(data.message || "Request failed");
  }

  return data;
}

async function loadTodos() {
  const data = await request("/");
  todos = data.todos || [];
  render();
}

function visibleTodos() {
  if (filter === "open") return todos.filter((todo) => !todo.isCompleted);
  if (filter === "done") return todos.filter((todo) => todo.isCompleted);
  return todos;
}

function render() {
  const visible = visibleTodos();
  const openCount = todos.filter((todo) => !todo.isCompleted).length;

  summary.textContent = todos.length
    ? `${openCount} open · ${todos.length - openCount} done`
    : "Nothing on the list yet";

  if (!visible.length) {
    list.innerHTML = `<li class="empty">${
      todos.length ? "Nothing in this view." : "Add a task to get started."
    }</li>`;
    return;
  }

  list.innerHTML = visible
    .map(
      (todo) => `
        <li class="card ${todo.isCompleted ? "done" : ""}" data-id="${todo._id}">
          <label class="check">
            <input type="checkbox" data-action="toggle" ${todo.isCompleted ? "checked" : ""} />
            <span></span>
          </label>
          <div class="body">
            <h2>${escapeHtml(todo.title)}</h2>
            ${todo.description ? `<p>${escapeHtml(todo.description)}</p>` : ""}
          </div>
          <div class="actions">
            <button type="button" data-action="edit">Edit</button>
            <button type="button" data-action="delete" class="danger">Delete</button>
          </div>
        </li>
      `
    )
    .join("");
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const title = form.title.value.trim();
  const description = form.description.value.trim();

  if (!title) {
    setStatus("Title is required", true);
    return;
  }

  try {
    setStatus("Saving...");
    await request("/add", {
      method: "POST",
      body: JSON.stringify({ title, description }),
    });
    form.reset();
    await loadTodos();
    setStatus("Task added");
  } catch (error) {
    setStatus(error.message, true);
  }
});

list.addEventListener("click", async (event) => {
  const action = event.target.dataset.action;
  const card = event.target.closest(".card");
  if (!card || !action || action === "toggle") return;

  const todo = todos.find((item) => item._id === card.dataset.id);
  if (!todo) return;

  if (action === "cancel") {
    render();
    return;
  }

  if (action === "edit") {
    card.querySelector(".actions").hidden = true;
    card.querySelector(".body").innerHTML = `
      <form class="edit-form">
        <input name="title" value="${escapeHtml(todo.title)}" required />
        <textarea name="description" rows="2">${escapeHtml(todo.description || "")}</textarea>
        <div class="actions">
          <button type="submit">Save</button>
          <button type="button" data-action="cancel">Cancel</button>
        </div>
      </form>
    `;
    card.querySelector("input").focus();
    return;
  }

  if (action === "delete") {
    try {
      setStatus("Deleting...");
      await request(`/${todo._id}`, { method: "DELETE" });
      await loadTodos();
      setStatus("Task deleted");
    } catch (error) {
      setStatus(error.message, true);
    }
  }
});

list.addEventListener("change", async (event) => {
  if (event.target.dataset.action !== "toggle") return;

  const card = event.target.closest(".card");
  const checked = event.target.checked;

  try {
    await request(`/${card.dataset.id}`, {
      method: "PUT",
      body: JSON.stringify({ isCompleted: checked }),
    });
    await loadTodos();
    setStatus(checked ? "Marked done" : "Marked open");
  } catch (error) {
    setStatus(error.message, true);
    await loadTodos();
  }
});

list.addEventListener("submit", async (event) => {
  if (!event.target.classList.contains("edit-form")) return;
  event.preventDefault();

  const card = event.target.closest(".card");
  const title = event.target.title.value.trim();
  const description = event.target.description.value.trim();

  if (!title) {
    setStatus("Title is required", true);
    return;
  }

  try {
    setStatus("Updating...");
    await request(`/${card.dataset.id}`, {
      method: "PUT",
      body: JSON.stringify({ title, description }),
    });
    await loadTodos();
    setStatus("Task updated");
  } catch (error) {
    setStatus(error.message, true);
    await loadTodos();
  }
});

filters.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;

  filter = button.dataset.filter;
  filters.querySelectorAll("button").forEach((item) => {
    item.classList.toggle("active", item === button);
  });
  render();
});

loadTodos().catch((error) => setStatus(error.message, true));
