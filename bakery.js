const productNames = {
  loaf: "Signature Loaf",
  bread: "Breads",
  pastry: "Pastries",
  cake: "Cakes",
};
const favoritesKey = "north-star-bakery-favorites";

function loadFavorites() {
  try {
    const saved = JSON.parse(localStorage.getItem(favoritesKey) ?? "[]");
    return Array.isArray(saved)
      ? [...new Set(saved.filter((id) => Object.hasOwn(productNames, id)))]
      : [];
  } catch {
    return [];
  }
}

function saveFavorites(favorites) {
  try {
    localStorage.setItem(favoritesKey, JSON.stringify(favorites));
    return true;
  } catch {
    return false;
  }
}

function showFavorites(panel, buttons, favorites) {
  const list = panel.querySelector("#favorites-list");
  const count = panel.querySelector("#favorites-count");
  const requestLink = panel.querySelector("#favorites-request");

  count.textContent = favorites.length
    ? `${favorites.length} saved ${favorites.length === 1 ? "favorite" : "favorites"}.`
    : "Choose a Favorite button to build your list.";

  list.replaceChildren();
  for (const id of favorites) {
    const item = document.createElement("li");
    item.textContent = productNames[id];
    list.append(item);
  }
  list.hidden = favorites.length === 0;
  requestLink.hidden = favorites.length === 0;

  for (const button of buttons) {
    button.setAttribute("aria-pressed", favorites.includes(button.dataset.favorite));
  }
}

function setUpFavorites(panel) {
  const buttons = document.querySelectorAll("[data-favorite]");
  const note = panel.querySelector("#favorites-note");
  let favorites = loadFavorites();
  showFavorites(panel, buttons, favorites);
  panel.hidden = false;

  for (const button of buttons) {
    button.hidden = false;
    button.addEventListener("click", () => {
      const id = button.dataset.favorite;
      favorites = favorites.includes(id)
        ? favorites.filter((favorite) => favorite !== id)
        : [...favorites, id];
      const saved = saveFavorites(favorites);
      note.hidden = saved;
      note.textContent = saved ? "" : "Browser storage is unavailable. Your choices will last while this page stays open.";
      showFavorites(panel, buttons, favorites);
    });
  }
}

function prefillRequest(fields) {
  const favorites = loadFavorites();
  if (favorites.length && !fields.kind.value && !fields.details.value) {
    fields.kind.value = "preorder";
    fields.details.value = favorites.map((id) => productNames[id]).join(", ");
  }
}

function validateRequest(fields) {
  const messages = {
    name: fields.name.value.trim() ? "" : "Enter your name.",
    email: "",
    kind: fields.kind.value ? "" : "Choose a request type.",
    pickup: "",
    details: fields.details.value.trim().length >= 5
      ? "" : "Enter at least 5 characters about your item or question.",
  };

  if (!fields.email.value.trim()) {
    messages.email = "Enter your email address.";
  } else if (fields.email.validity.typeMismatch) {
    messages.email = "Enter a valid email address, such as name@example.com.";
  }

  if (fields.pickup.validity.badInput) {
    messages.pickup = "Enter a valid pickup date.";
  } else if (fields.kind.value === "preorder" && !fields.pickup.value) {
    messages.pickup = "Choose a pickup date for your preorder.";
  }
  return messages;
}

function showFieldError(field, message) {
  const error = document.getElementById(`${field.id}-error`);
  error.textContent = message;
  error.hidden = !message;
  if (message) {
    field.setAttribute("aria-invalid", "true");
  } else {
    field.removeAttribute("aria-invalid");
  }
}

function setUpRequest(form) {
  const fields = {
    name: form.querySelector("#name"),
    email: form.querySelector("#email"),
    kind: form.querySelector("#kind"),
    pickup: form.querySelector("#pickup"),
    details: form.querySelector("#details"),
  };
  const status = document.getElementById("request-status");
  const fromFavorites = location.hash === "#favorites-request";
  if (fromFavorites) prefillRequest(fields);
  form.noValidate = true;

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const messages = validateRequest(fields);
    for (const [key, field] of Object.entries(fields)) {
      showFieldError(field, messages[key]);
    }
    const firstInvalid = Object.keys(messages).find((key) => messages[key]);
    if (firstInvalid) {
      status.textContent = "Review the marked fields to continue.";
      fields[firstInvalid].focus();
      return;
    }
    status.textContent = "Your request is ready to review. This demo does not send it to the bakery.";
  });
}

const favoritesPanel = document.getElementById("favorites");
if (favoritesPanel) setUpFavorites(favoritesPanel);

const requestForm = document.getElementById("request-form");
if (requestForm) setUpRequest(requestForm);
