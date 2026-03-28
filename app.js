const initialData = {
  "Санкт-Петербург": [
    { id: 1, nick: "Roman_Nevsky", org: "УМВД", date: "10.03", status: "Лидер", vk: "#" },
    { id: 2, nick: "Nikita_Smolin", org: "Больница", date: "14.03", status: "Лидер", vk: "#" },
    { id: 3, nick: "Broken_Grozny", org: "Воинская часть", date: "17.03", status: "Лидер", vk: "#" },
    { id: 4, nick: "Denil_Strokov", org: "Центральная больница", date: "21.03", status: "Лидер", vk: "#" },
    { id: 5, nick: "Loki_Blood", org: "ФСБ", date: "21.03", status: "Лидер", vk: "#" },
    { id: 6, nick: "Egor_Richman", org: "СМИ", date: "21.03", status: "Лидер", vk: "#" }
  ],
};

const STORAGE_KEY = "leaders-with-tabs-v1";
const AUTH_KEY = "leaders-with-tabs-auth-v1";
const THEME_KEY = "leaders-with-tabs-theme-v1";
const ADMIN_PASSWORD = "123456";

const saved = localStorage.getItem(STORAGE_KEY);
const data = saved ? JSON.parse(saved) : initialData;

const body = document.body;
const themeToggle = document.getElementById("themeToggle");
const themeToggleIcon = document.getElementById("themeToggleIcon");

const tabsEl = document.getElementById("tabs");
const tableBody = document.getElementById("tableBody");
const searchInput = document.getElementById("searchInput");
const emptyState = document.getElementById("emptyState");

const openPanel = document.getElementById("openPanel");
const closePanel = document.getElementById("closePanel");
const panelModal = document.getElementById("panelModal");

const loginModal = document.getElementById("loginModal");
const closeLoginModal = document.getElementById("closeLoginModal");
const adminPasswordInput = document.getElementById("adminPasswordInput");
const loginBtn = document.getElementById("loginBtn");
const loginError = document.getElementById("loginError");
const logoutBtn = document.getElementById("logoutBtn");

const confirmClearModal = document.getElementById("confirmClearModal");
const closeConfirmClearModal = document.getElementById("closeConfirmClearModal");
const confirmClearBtn = document.getElementById("confirmClearBtn");
const cancelClearBtn = document.getElementById("cancelClearBtn");

const bulkInput = document.getElementById("bulkInput");
const bulkImportBtn = document.getElementById("bulkImportBtn");
const bulkClearBtn = document.getElementById("bulkClearBtn");

const addId = document.getElementById("addId");
const addCity = document.getElementById("addCity");
const addDate = document.getElementById("addDate");
const addNick = document.getElementById("addNick");
const addOrg = document.getElementById("addOrg");
const addStatus = document.getElementById("addStatus");
const addVk = document.getElementById("addVk");
const addLeaderBtn = document.getElementById("addLeaderBtn");

const editSearchNick = document.getElementById("editSearchNick");
const loadLeaderBtn = document.getElementById("loadLeaderBtn");
const editorBox = document.getElementById("editorBox");

const editId = document.getElementById("editId");
const editCity = document.getElementById("editCity");
const editDate = document.getElementById("editDate");
const editNick = document.getElementById("editNick");
const editOrg = document.getElementById("editOrg");
const editStatus = document.getElementById("editStatus");
const editVk = document.getElementById("editVk");
const saveEditBtn = document.getElementById("saveEditBtn");
const deleteLeaderBtn = document.getElementById("deleteLeaderBtn");

let activeCity = "Санкт-Петербург";
let currentEditRef = null;
let isAdminAuthenticated = localStorage.getItem(AUTH_KEY) === "true";

function persist() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function setAuthState(value) {
  isAdminAuthenticated = value;
  localStorage.setItem(AUTH_KEY, value ? "true" : "false");
}

function applyTheme(theme) {
  if (theme === "dark") {
    body.classList.add("dark-theme");
    themeToggleIcon.textContent = "☀️";
  } else {
    body.classList.remove("dark-theme");
    themeToggleIcon.textContent = "🌙";
  }
  localStorage.setItem(THEME_KEY, theme);
}

function initTheme() {
  const savedTheme = localStorage.getItem(THEME_KEY) || "light";
  applyTheme(savedTheme);
}

function normalizeIds(city) {
  data[city]
    .sort((a, b) => Number(a.id) - Number(b.id))
    .forEach((item, index) => {
      item.id = index + 1;
    });
}

function normalizeAllCities() {
  Object.keys(data).forEach(normalizeIds);
}

function sortCityById(city) {
  data[city].sort((a, b) => Number(a.id) - Number(b.id));
}

function getNextId(city) {
  return data[city].length + 1;
}

function renderTabs() {
  tabsEl.innerHTML = "";

  Object.keys(data).forEach((city) => {
    const btn = document.createElement("button");
    btn.className = "tab-btn" + (city === activeCity ? " active" : "");
    btn.textContent = city;

    btn.addEventListener("click", () => {
      activeCity = city;
      addCity.value = city;
      addId.value = getNextId(city);
      renderTabs();
      renderTable();
    });

    tabsEl.appendChild(btn);
  });
}

function renderTable() {
  sortCityById(activeCity);

  const query = searchInput.value.trim().toLowerCase();
  const rows = data[activeCity].filter((item) =>
    item.nick.toLowerCase().includes(query)
  );

  tableBody.innerHTML = "";

  if (!rows.length) {
    emptyState.style.display = "block";
    return;
  }

  emptyState.style.display = "none";

  rows.forEach((item) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td data-label="Игровой ник" class="nick">${item.nick}</td>
      <td data-label="Организация">${item.org}</td>
      <td data-label="Дата назначения">${item.date}</td>
      <td data-label="Статус"><span class="status">${item.status}</span></td>
      <td data-label="VK"><a class="vk-link" href="${item.vk}" target="_blank" rel="noopener noreferrer">vk</a></td>
    `;
    tableBody.appendChild(tr);
  });
}

function openLogin() {
  loginModal.classList.add("active");
  adminPasswordInput.value = "";
  loginError.style.display = "none";
  setTimeout(() => adminPasswordInput.focus(), 50);
}

function closeLogin() {
  loginModal.classList.remove("active");
}

function openLeaderPanel() {
  panelModal.classList.add("active");
  addCity.value = activeCity;
  addId.value = getNextId(activeCity);
}

function closeLeaderPanel() {
  panelModal.classList.remove("active");
}

function openConfirmClear() {
  confirmClearModal.classList.add("active");
}

function closeConfirmClear() {
  confirmClearModal.classList.remove("active");
}

function insertByRank(city, leader, targetId) {
  sortCityById(city);

  const list = data[city].slice();
  const safeId = Math.max(1, Math.min(Number(targetId) || 1, list.length + 1));
  const insertIndex = safeId - 1;

  list.splice(insertIndex, 0, leader);

  list.forEach((item, index) => {
    item.id = index + 1;
  });

  data[city] = list;
}

function findLeaderByNick(nick) {
  const normalized = nick.trim().toLowerCase();

  for (const city of Object.keys(data)) {
    const index = data[city].findIndex(
      (item) => item.nick.toLowerCase() === normalized
    );

    if (index !== -1) {
      return {
        city,
        index,
        item: data[city][index]
      };
    }
  }

  return null;
}

themeToggle.addEventListener("click", () => {
  const next = body.classList.contains("dark-theme") ? "light" : "dark";
  applyTheme(next);
});

openPanel.addEventListener("click", () => {
  if (isAdminAuthenticated) {
    openLeaderPanel();
  } else {
    openLogin();
  }
});

closePanel.addEventListener("click", closeLeaderPanel);
closeLoginModal.addEventListener("click", closeLogin);
closeConfirmClearModal.addEventListener("click", closeConfirmClear);
cancelClearBtn.addEventListener("click", closeConfirmClear);

loginModal.addEventListener("click", (e) => {
  if (e.target === loginModal) closeLogin();
});

panelModal.addEventListener("click", (e) => {
  if (e.target === panelModal) closeLeaderPanel();
});

confirmClearModal.addEventListener("click", (e) => {
  if (e.target === confirmClearModal) closeConfirmClear();
});

loginBtn.addEventListener("click", () => {
  const password = adminPasswordInput.value.trim();

  if (password === ADMIN_PASSWORD) {
    setAuthState(true);
    loginError.style.display = "none";
    closeLogin();
    openLeaderPanel();
  } else {
    loginError.style.display = "block";
  }
});

adminPasswordInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") loginBtn.click();
});

logoutBtn.addEventListener("click", () => {
  setAuthState(false);
  closeLeaderPanel();
});

bulkClearBtn.addEventListener("click", () => {
  openConfirmClear();
});

confirmClearBtn.addEventListener("click", () => {
  data[activeCity] = [];
  persist();
  renderTable();
  addId.value = 1;
  closeConfirmClear();
});

bulkImportBtn.addEventListener("click", () => {
  const raw = bulkInput.value.trim();

  if (!raw) {
    alert("Вставь данные для импорта.");
    return;
  }

  const lines = raw.split("\n").map(line => line.trim()).filter(Boolean);

  for (const line of lines) {
    const parts = line.split("|").map(p => p.trim());
    if (parts.length < 7) continue;

    const [idRaw, city, nick, org, date, status, vk] = parts;
    if (!data[city] || !nick || !org || !date) continue;

    insertByRank(
      city,
      {
        id: 1,
        nick,
        org,
        date,
        status: status || "Лидер",
        vk: vk || "#"
      },
      Number(idRaw) || getNextId(city)
    );
  }

  persist();
  renderTabs();
  renderTable();
  addId.value = getNextId(activeCity);
});

addLeaderBtn.addEventListener("click", () => {
  const city = addCity.value.trim();
  const nick = addNick.value.trim();
  const org = addOrg.value.trim();
  const date = addDate.value.trim();
  const status = addStatus.value.trim() || "Лидер";
  const vk = addVk.value.trim() || "#";
  const targetId = Number(addId.value) || getNextId(city);

  if (!nick || !org || !date) {
    alert("Заполни ник, организацию и дату.");
    return;
  }

  insertByRank(
    city,
    { id: 1, nick, org, date, status, vk },
    targetId
  );

  activeCity = city;
  persist();
  renderTabs();
  renderTable();

  addCity.value = city;
  addId.value = getNextId(city);
  addNick.value = "";
  addOrg.value = "";
  addDate.value = "";
  addStatus.value = "Лидер";
  addVk.value = "#";
});

loadLeaderBtn.addEventListener("click", () => {
  const query = editSearchNick.value.trim();

  if (!query) {
    alert("Введи ник для поиска.");
    return;
  }

  const found = findLeaderByNick(query);

  if (!found) {
    currentEditRef = null;
    editorBox.classList.remove("active");
    alert("Лидер не найден.");
    return;
  }

  currentEditRef = { originalNick: found.item.nick };

  editId.value = found.item.id;
  editCity.value = found.city;
  editDate.value = found.item.date;
  editNick.value = found.item.nick;
  editOrg.value = found.item.org;
  editStatus.value = found.item.status;
  editVk.value = found.item.vk;

  editorBox.classList.add("active");
});

saveEditBtn.addEventListener("click", () => {
  if (!currentEditRef) {
    alert("Сначала загрузи лидера.");
    return;
  }

  const found = findLeaderByNick(currentEditRef.originalNick);
  if (!found) {
    alert("Исходная запись не найдена.");
    return;
  }

  const updatedLeader = {
    id: 1,
    nick: editNick.value.trim(),
    org: editOrg.value.trim(),
    date: editDate.value.trim(),
    status: editStatus.value.trim() || "Лидер",
    vk: editVk.value.trim() || "#"
  };

  const newCity = editCity.value.trim();
  const targetId = Number(editId.value) || 1;

  if (!updatedLeader.nick || !updatedLeader.org || !updatedLeader.date) {
    alert("Заполни ник, организацию и дату.");
    return;
  }

  data[found.city].splice(found.index, 1);
  normalizeIds(found.city);
  insertByRank(newCity, updatedLeader, targetId);
  normalizeAllCities();

  currentEditRef = { originalNick: updatedLeader.nick };
  activeCity = newCity;

  persist();
  renderTabs();
  renderTable();
});

deleteLeaderBtn.addEventListener("click", () => {
  if (!currentEditRef) {
    alert("Сначала загрузи лидера.");
    return;
  }

  const found = findLeaderByNick(currentEditRef.originalNick);
  if (!found) {
    alert("Лидер уже не найден.");
    return;
  }

  if (!confirm("Удалить этого лидера?")) return;

  data[found.city].splice(found.index, 1);
  normalizeIds(found.city);

  persist();
  renderTable();

  currentEditRef = null;
  editorBox.classList.remove("active");

  editSearchNick.value = "";
  editId.value = "";
  editCity.value = "Москва";
  editDate.value = "";
  editNick.value = "";
  editOrg.value = "";
  editStatus.value = "";
  editVk.value = "";
});

searchInput.addEventListener("input", renderTable);

initTheme();
normalizeAllCities();
persist();
renderTabs();
renderTable();
addCity.value = activeCity;
addId.value = getNextId(activeCity);