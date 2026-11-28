const list = document.querySelector("#internshipList");
const statusLine = document.querySelector("#listStatus");
const emptyState = document.querySelector("#emptyState");
const loadError = document.querySelector("#loadError");
const searchInput = document.querySelector("#searchInput");
const domainFilter = document.querySelector("#domainFilter");
const internshipSelect = document.querySelector("#internshipId");
const form = document.querySelector("#applicationForm");
const submitButton = document.querySelector("#submitButton");
const formStatus = document.querySelector("#formStatus");

let allInternships = [];

function createCard(item) {
  const article = document.createElement("article");
  article.className = "internship-card";
  const top = document.createElement("div");
  top.className = "card-top";
  const mark = document.createElement("span");
  mark.className = "mark";
  mark.setAttribute("aria-hidden", "true");
  mark.textContent = item.company.slice(0, 1).toUpperCase();
  const tag = document.createElement("span");
  tag.className = "tag";
  tag.textContent = item.domain;
  top.append(mark, tag);

  const title = document.createElement("h3");
  title.textContent = item.title;
  const company = document.createElement("p");
  company.className = "company";
  company.textContent = item.company;
  const meta = document.createElement("p");
  meta.className = "meta";
  meta.textContent = `${item.duration} · ${item.location}`;
  const foot = document.createElement("div");
  foot.className = "card-foot";
  const stipend = document.createElement("span");
  stipend.textContent = `₹${Number(item.stipend).toLocaleString("en-IN")} / month`;
  const apply = document.createElement("a");
  apply.className = "apply-now";
  apply.href = "#apply";
  apply.textContent = "Apply ↗";
  apply.addEventListener("click", () => { internshipSelect.value = String(item.id); });
  foot.append(stipend, apply);
  article.append(top, title, company, meta, foot);
  return article;
}

function renderList() {
  const term = searchInput.value.trim().toLowerCase();
  const selectedDomain = domainFilter.value;
  const filtered = allInternships.filter(item => {
    const matchesDomain = !selectedDomain || item.domain === selectedDomain;
    const haystack = `${item.title} ${item.company} ${item.domain} ${item.description}`.toLowerCase();
    return matchesDomain && haystack.includes(term);
  });
  list.replaceChildren(...filtered.map(createCard));
  emptyState.hidden = filtered.length !== 0;
  statusLine.textContent = `Showing ${filtered.length} of ${allInternships.length} opportunities`;
}

async function loadInternships() {
  statusLine.textContent = "Loading opportunities…";
  loadError.hidden = true;
  emptyState.hidden = true;
  list.replaceChildren();
  try {
    const response = await fetch("/api/internships", { headers: { Accept: "application/json" } });
    if (!response.ok) throw new Error(`Request failed (${response.status})`);
    const payload = await response.json();
    if (!payload.success || !Array.isArray(payload.data)) throw new Error("Unexpected API response");
    allInternships = payload.data;
    internshipSelect.replaceChildren(new Option("Select an opportunity", ""));
    allInternships.forEach(item => internshipSelect.add(new Option(`${item.title} — ${item.company}`, item.id)));
    renderList();
  } catch (error) {
    console.error("Could not load internships:", error);
    statusLine.textContent = "Opportunities are temporarily unavailable.";
    loadError.hidden = false;
  }
}

function clearFieldErrors() {
  document.querySelectorAll(".field-error").forEach(node => node.textContent = "");
  form.querySelectorAll(".invalid").forEach(node => node.classList.remove("invalid"));
}
function showFieldErrors(errors) {
  clearFieldErrors();
  Object.entries(errors || {}).forEach(([field, message]) => {
    const input = form.elements.namedItem(field);
    const target = document.querySelector(`[data-error="${field}"]`);
    if (input && input.classList) input.classList.add("invalid");
    if (target) target.textContent = message;
  });
}

function validateOnClient(data) {
  const errors = {};
  if (!data.internshipId) errors.internshipId = "Choose an internship.";
  if (data.fullName.trim().length < 2 || data.fullName.trim().length > 80) errors.fullName = "Name must be 2–80 characters.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email.trim())) errors.email = "Enter a valid email address.";
  if (!/^[0-9+()\-\s]{7,20}$/.test(data.phone.trim())) errors.phone = "Enter a valid phone number.";
  if (data.education.trim().length < 2 || data.education.trim().length > 120) errors.education = "Education must be 2–120 characters.";
  if (data.coverNote.trim().length < 20 || data.coverNote.trim().length > 1000) errors.coverNote = "Cover note must be 20–1000 characters.";
  return errors;
}

form.addEventListener("submit", async event => {
  event.preventDefault();
  clearFieldErrors();
  formStatus.textContent = "";
  formStatus.className = "form-status";
  const data = Object.fromEntries(new FormData(form).entries());
  const errors = validateOnClient(data);
  if (Object.keys(errors).length) {
    showFieldErrors(errors);
    formStatus.textContent = "Please check the highlighted fields.";
    formStatus.classList.add("failure");
    return;
  }

  submitButton.disabled = true;
  submitButton.textContent = "Submitting…";
  try {
    const response = await fetch("/api/applications", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ ...data, internshipId: Number(data.internshipId) })
    });
    const payload = await response.json();
    if (!response.ok) {
      if (payload.error?.details) showFieldErrors(payload.error.details);
      throw new Error(payload.error?.message || "Application could not be submitted.");
    }
    form.reset();
    formStatus.textContent = `✓ ${payload.data.message} Reference: #${payload.data.applicationId}`;
    formStatus.classList.add("success");
  } catch (error) {
    formStatus.textContent = error.message || "Network error. Please try again.";
    formStatus.classList.add("failure");
  } finally {
    submitButton.disabled = false;
    submitButton.innerHTML = 'Submit application <span>↗</span>';
  }
});

searchInput.addEventListener("input", renderList);
domainFilter.addEventListener("change", renderList);
document.querySelector("#retryButton").addEventListener("click", loadInternships);
loadInternships();
