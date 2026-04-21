type RangeTuple = [number, number]
type FilterRange = RangeTuple | "all"
type CollectionMap = Record<number, number>
type AffiliateLinks = {
  shop1?: string
  shop2?: string
  shop3?: string
}
type LocalUser = {
  name: string
  pass: string
}
type TeamSection = {
  n: string
  f: string
  s: string
  r: RangeTuple
}
type AppWindow = Window & typeof globalThis & {
  API_MODE?: string
  SHARED_MODE?: boolean
  toggleMenu: () => void
  changeTheme: (theme: string) => void
  scrollFilters: (offset: number) => void
  setFilter: (range: FilterRange, el: HTMLElement) => void
  openExport: () => void
  closeExport: () => void
  copyExport: () => void
  showAuthMode: (mode: "login" | "register") => void
  handleRegister: () => void
  handleLogin: () => void
  logout: () => Promise<void>
  resetCollection: () => void
  saveAffiliateLinks: () => void
  clearAffiliateLinks: () => void
  toggleAffiliateEditor: (show: boolean) => void
}

const appWindow = window as AppWindow

const TOTAL_CORE = 980
const TOTAL_CARDS = 1074
const API_MODE = appWindow.API_MODE === "backend"
const SHARED_MODE = appWindow.SHARED_MODE === true

let collection: CollectionMap = JSON.parse(localStorage.getItem("col_2026") || "{}")
let currentRange: FilterRange = "all"

const selecoesBase: TeamSection[] = [
  { n: "ESPECIAIS", f: "✨", s: "FWC", r: [0, 19] },
  { n: "MEXICO", f: "🇲🇽", s: "MEX", r: [20, 39] },
  { n: "AFRICA DO SUL", f: "🇿🇦", s: "RSA", r: [40, 59] },
  { n: "COREIA SUL", f: "🇰🇷", s: "KOR", r: [60, 79] },
  { n: "REP. TCHECA", f: "🇨🇿", s: "CZE", r: [80, 99] },
  { n: "CANADA", f: "🇨🇦", s: "CAN", r: [100, 119] },
  { n: "BOSNIA", f: "🇧🇦", s: "BIH", r: [120, 139] },
  { n: "CATAR", f: "🇶🇦", s: "QAT", r: [140, 159] },
  { n: "SUICA", f: "🇨🇭", s: "SUI", r: [160, 179] },
  { n: "BRASIL", f: "🇧🇷", s: "BRA", r: [180, 199] },
  { n: "MARROCOS", f: "🇲🇦", s: "MAR", r: [200, 219] },
  { n: "HAITI", f: "🇭🇹", s: "HAI", r: [220, 239] },
  { n: "ESCOCIA", f: "🏴", s: "SCO", r: [240, 259] },
  { n: "EUA", f: "🇺🇸", s: "USA", r: [260, 279] },
  { n: "PARAGUAI", f: "🇵🇾", s: "PAR", r: [280, 299] },
  { n: "AUSTRALIA", f: "🇦🇺", s: "AUS", r: [300, 319] },
  { n: "TURQUIA", f: "🇹🇷", s: "TUR", r: [320, 339] },
  { n: "ALEMANHA", f: "🇩🇪", s: "GER", r: [340, 359] },
  { n: "CURACAO", f: "🇨🇼", s: "CUW", r: [360, 379] },
  { n: "C. MARFIM", f: "🇨🇮", s: "CIV", r: [380, 399] },
  { n: "EQUADOR", f: "🇪🇨", s: "ECU", r: [400, 419] },
  { n: "HOLANDA", f: "🇳🇱", s: "NED", r: [420, 439] },
  { n: "JAPAO", f: "🇯🇵", s: "JPN", r: [440, 459] },
  { n: "SUECIA", f: "🇸🇪", s: "SWE", r: [460, 479] },
  { n: "TUNISIA", f: "🇹🇳", s: "TUN", r: [480, 499] },
  { n: "BELGICA", f: "🇧🇪", s: "BEL", r: [500, 519] },
  { n: "EGITO", f: "🇪🇬", s: "EGY", r: [520, 539] },
  { n: "IRA", f: "🇮🇷", s: "IRN", r: [540, 559] },
  { n: "N. ZELANDIA", f: "🇳🇿", s: "NZL", r: [560, 579] },
  { n: "ESPANHA", f: "🇪🇸", s: "ESP", r: [580, 599] },
  { n: "CABO VERDE", f: "🇨🇻", s: "CPV", r: [600, 619] },
  { n: "A. SAUDITA", f: "🇸🇦", s: "KSA", r: [620, 639] },
  { n: "URUGUAI", f: "🇺🇾", s: "URU", r: [640, 659] },
  { n: "FRANCA", f: "🇫🇷", s: "FRA", r: [660, 679] },
  { n: "SENEGAL", f: "🇸🇳", s: "SEN", r: [680, 699] },
  { n: "IRAQUE", f: "🇮🇶", s: "IRQ", r: [700, 719] },
  { n: "NORUEGA", f: "🇳🇴", s: "NOR", r: [720, 739] },
  { n: "ARGENTINA", f: "🇦🇷", s: "ARG", r: [740, 759] },
  { n: "ARGELIA", f: "🇩🇿", s: "ALG", r: [760, 779] },
  { n: "AUSTRIA", f: "🇦🇹", s: "AUT", r: [780, 799] },
  { n: "JORDANIA", f: "🇯🇴", s: "JOR", r: [800, 819] },
  { n: "PORTUGAL", f: "🇵🇹", s: "POR", r: [820, 839] },
  { n: "CONGO DR", f: "🇨🇩", s: "COD", r: [840, 859] },
  { n: "UZBEQUISTAO", f: "🇺🇿", s: "UZB", r: [860, 879] },
  { n: "COLOMBIA", f: "🇨🇴", s: "COL", r: [880, 899] },
  { n: "INGLATERRA", f: "🏴", s: "ENG", r: [900, 919] },
  { n: "CROACIA", f: "🇭🇷", s: "CRO", r: [920, 939] },
  { n: "GANA", f: "🇬🇭", s: "GHA", r: [940, 959] },
  { n: "PANAMA", f: "🇵🇦", s: "PAN", r: [960, 979] },
  { n: "COCA-COLA", f: "🥤", s: "CC", r: [980, 993] },
  { n: "LEGENDS", f: "⭐", s: "EXT", r: [994, 1073] }
]

const byId = <T extends HTMLElement>(id: string) => document.getElementById(id) as T | null

function saveCollectionLocally() {
  localStorage.setItem("col_2026", JSON.stringify(collection))
}

function toggleMenu() {
  byId<HTMLElement>("sidebar")?.classList.toggle("active")
  byId<HTMLElement>("overlay")?.classList.toggle("active")
}

function changeTheme(theme: string) {
  document.documentElement.setAttribute("data-theme", theme)
  localStorage.setItem("u_theme", theme)
}

function renderFilters() {
  const filters = byId<HTMLDivElement>("filters")
  const expRange = byId<HTMLSelectElement>("exp-range")
  if (!filters || !expRange) return

  filters.innerHTML = "<div class=\"f-item active\" onclick=\"setFilter('all', this)\"><span>🌎</span>Tudo</div>"
  expRange.innerHTML = ""

  const defOpt = document.createElement("option")
  defOpt.value = "all"
  defOpt.text = "Todas as Secoes"
  expRange.add(defOpt)

  selecoesBase.forEach((team) => {
    const item = document.createElement("div")
    item.className = "f-item"
    item.innerHTML = `<span>${team.f}</span>${team.n}`
    item.onclick = () => setFilter(team.r, item)
    filters.appendChild(item)

    const option = document.createElement("option")
    option.value = JSON.stringify(team.r)
    option.text = `${team.f} ${team.n}`
    expRange.add(option)
  })

  setupFilterInteractions()
  updateFilterNavState()
}

function scrollFilters(offset: number) {
  const filters = byId<HTMLDivElement>("filters")
  if (!filters) return
  filters.scrollBy({ left: offset, behavior: "smooth" })
  window.setTimeout(updateFilterNavState, 180)
}

function updateFilterNavState() {
  const filters = byId<HTMLDivElement>("filters")
  const leftBtn = document.querySelector(".filters-nav.left") as HTMLButtonElement | null
  const rightBtn = document.querySelector(".filters-nav.right") as HTMLButtonElement | null

  if (!filters || !leftBtn || !rightBtn) return

  const maxScrollLeft = Math.max(0, filters.scrollWidth - filters.clientWidth)
  const canGoLeft = filters.scrollLeft > 6
  const canGoRight = filters.scrollLeft < maxScrollLeft - 6

  leftBtn.classList.toggle("is-active", canGoLeft)
  leftBtn.classList.toggle("is-hidden", !canGoLeft)
  rightBtn.classList.toggle("is-active", canGoRight)
  rightBtn.classList.toggle("is-hidden", !canGoRight)
}

function setupFilterInteractions() {
  const filters = byId<HTMLDivElement>("filters")
  if (!filters || filters.dataset.ready === "1") return

  filters.dataset.ready = "1"
  let startX = 0
  let startScrollLeft = 0
  let dragging = false

  filters.addEventListener("scroll", updateFilterNavState, { passive: true })

  filters.addEventListener("pointerdown", (event: PointerEvent) => {
    dragging = true
    startX = event.clientX
    startScrollLeft = filters.scrollLeft
    if (filters.setPointerCapture) {
      filters.setPointerCapture(event.pointerId)
    }
  })

  filters.addEventListener("pointermove", (event: PointerEvent) => {
    if (!dragging) return
    const delta = event.clientX - startX
    filters.scrollLeft = startScrollLeft - delta
    updateFilterNavState()
  })

  const stopDragging = () => {
    dragging = false
  }

  filters.addEventListener("pointerup", stopDragging)
  filters.addEventListener("pointercancel", stopDragging)
  filters.addEventListener("pointerleave", stopDragging)
}

function setFilter(range: FilterRange, el: HTMLElement) {
  document.querySelectorAll(".f-item").forEach((item) => item.classList.remove("active"))
  el.classList.add("active")
  currentRange = range
  renderGrid()
}

function getCardLabel(index: number) {
  const sec = selecoesBase.find((team) => index >= team.r[0] && index <= team.r[1])
  if (!sec) return `WC ${index}`

  const numInBlock = index - sec.r[0]
  if (sec.s === "FWC") {
    return numInBlock === 0 ? "FWC00" : `FWC${numInBlock}`
  }

  return `${sec.s} ${numInBlock + 1}`
}

function renderGrid() {
  const grid = byId<HTMLDivElement>("grid")
  if (!grid) return

  grid.innerHTML = ""
  let start = 0
  let end = TOTAL_CARDS - 1

  if (currentRange !== "all") {
    start = currentRange[0]
    end = currentRange[1]
  }

  for (let index = start; index <= end; index += 1) {
    const qty = collection[index] || 0
    const label = getCardLabel(index)
    const card = document.createElement("div")
    card.className = `card ${qty > 0 ? "have" : ""} ${qty > 1 ? "has-qty" : ""}`
    card.innerHTML = `<span class="num-global">#${index + 1}</span><b>${label}</b><div class="qty-badge">${qty}</div>`

    if (!SHARED_MODE) {
      card.onclick = (event) => {
        event.preventDefault()
        updateQty(index, 1)
      }

      card.oncontextmenu = (event) => {
        event.preventDefault()
        updateQty(index, -1)
      }
    }

    let holdTimer = 0

    const startHold = (event: PointerEvent) => {
      if (SHARED_MODE) return
      event.preventDefault()
      window.clearTimeout(holdTimer)
      holdTimer = window.setTimeout(() => {
        updateQty(index, -1)
      }, 600)
    }

    const cancelHold = () => {
      window.clearTimeout(holdTimer)
    }

    card.addEventListener("pointerdown", startHold)
    card.addEventListener("pointerup", cancelHold)
    card.addEventListener("pointerleave", cancelHold)
    card.addEventListener("pointercancel", cancelHold)
    grid.appendChild(card)
  }

  updateStats()
}

function updateQty(id: number, change: number) {
  let qty = (collection[id] || 0) + change
  if (qty <= 0) {
    delete collection[id]
  } else {
    if (qty > 99) qty = 99
    collection[id] = qty
  }

  saveCollectionLocally()
  renderGrid()
  void persistCollection()
}

function updateStats() {
  const keys = Object.keys(collection)
  const hasCore = keys.filter((key) => Number(key) < TOTAL_CORE).length
  const hasTotal = keys.length
  const totalRep = Object.values(collection).reduce((acc, curr) => acc + (curr > 1 ? curr - 1 : 0), 0)
  const perc = ((hasCore / TOTAL_CORE) * 100).toFixed(1)

  const progress = byId<HTMLDivElement>("pb")
  const percent = byId<HTMLElement>("s-perc")
  const total = byId<HTMLElement>("s-total")
  const missing = byId<HTMLElement>("s-miss")
  const repeated = byId<HTMLElement>("s-rep")

  if (progress) progress.style.width = `${perc}%`
  if (percent) percent.innerText = `${perc}%`
  if (total) total.innerText = String(hasTotal)
  if (missing) missing.innerText = String(TOTAL_CORE - hasCore)
  if (repeated) repeated.innerText = String(totalRep)
}

function openExport() {
  toggleMenu()
  const modal = byId<HTMLElement>("exportModal")
  if (modal) modal.style.display = "block"
  generateExport()
}

function closeExport() {
  const modal = byId<HTMLElement>("exportModal")
  if (modal) modal.style.display = "none"
}

function generateExport() {
  const type = byId<HTMLSelectElement>("exp-type")?.value || "missing"
  const rangeVal = byId<HTMLSelectElement>("exp-range")?.value || "all"
  let finalMsg = type === "missing" ? "📋 *MINHAS FALTANTES - 2026*" : "🔄 *MINHAS REPETIDAS - 2026*"
  finalMsg += "\n\n"

  const sections = rangeVal === "all"
    ? selecoesBase
    : [selecoesBase.find((team) => JSON.stringify(team.r) === rangeVal)].filter(Boolean) as TeamSection[]

  sections.forEach((team) => {
    const list: string[] = []
    for (let index = team.r[0]; index <= team.r[1]; index += 1) {
      const qty = collection[index] || 0
      const label = getCardLabel(index)
      if (type === "missing" && qty === 0) list.push(label)
      if (type === "repeated" && qty > 1) list.push(`${label} (${qty - 1}x)`)
    }

    if (list.length > 0) {
      finalMsg += `${team.f} *${team.n.toUpperCase()}*\n${list.join(", ")}\n\n`
    }
  })

  finalMsg += "_Gerenciado por Afiliado Inteligente_"
  const exportText = byId<HTMLTextAreaElement>("export-text")
  if (exportText) exportText.value = finalMsg
}

function copyExport() {
  const exportText = byId<HTMLTextAreaElement>("export-text")
  if (!exportText) return
  exportText.select()
  document.execCommand("copy")
  alert("Copiado!")
}

function showAuthMode(mode: "login" | "register") {
  const loginForm = byId<HTMLElement>("login-form")
  const registerForm = byId<HTMLElement>("register-form")
  const loginTab = byId<HTMLElement>("tab-login")
  const registerTab = byId<HTMLElement>("tab-register")
  const loginActive = mode === "login"

  loginForm?.classList.toggle("hidden", !loginActive)
  registerForm?.classList.toggle("hidden", loginActive)
  loginTab?.classList.toggle("active", loginActive)
  registerTab?.classList.toggle("active", !loginActive)
}

function getLocalUsers(): Record<string, LocalUser> {
  return JSON.parse(localStorage.getItem("local_users_2026") || "{}")
}

function handleRegister() {
  const name = byId<HTMLInputElement>("register-name")?.value.trim() || ""
  const email = byId<HTMLInputElement>("register-email")?.value.trim() || ""
  const pass = byId<HTMLInputElement>("register-pass")?.value || ""
  const passConfirm = byId<HTMLInputElement>("register-pass-confirm")?.value || ""

  if (!name || !email || !pass || !passConfirm) {
    alert("Preencha nome, e-mail e senha.")
    return
  }

  if (pass !== passConfirm) {
    alert("As senhas nao conferem.")
    return
  }

  const users = getLocalUsers()
  if (users[email]) {
    alert("Esse e-mail ja esta cadastrado neste navegador.")
    return
  }

  users[email] = { name, pass }
  localStorage.setItem("local_users_2026", JSON.stringify(users))
  localStorage.setItem("u_email", email)
  localStorage.setItem("u_name", name)

  const loginEmail = byId<HTMLInputElement>("log-email")
  const loginPass = byId<HTMLInputElement>("log-pass")
  if (loginEmail) loginEmail.value = email
  if (loginPass) loginPass.value = pass

  alert("Cadastro criado com sucesso neste navegador.")
  handleLogin()
}

function handleLogin() {
  const email = byId<HTMLInputElement>("log-email")?.value.trim() || ""
  const pass = byId<HTMLInputElement>("log-pass")?.value || ""

  if (!email || !pass) {
    alert("Preencha e-mail e senha.")
    return
  }

  const users = getLocalUsers()
  const user = users[email]

  if (user && user.pass !== pass) {
    alert("Senha incorreta.")
    return
  }

  if (!user && !localStorage.getItem("u_pass")) {
    alert("Esse cadastro ainda nao existe neste navegador. Use a aba Cadastrar.")
    return
  }

  localStorage.setItem("u_email", email)
  localStorage.setItem("u_pass", pass)

  const authSection = byId<HTMLElement>("auth-section")
  const userLogged = byId<HTMLElement>("user-logged")
  const emailDisplay = byId<HTMLElement>("user-email-display")

  if (authSection) authSection.style.display = "none"
  if (userLogged) userLogged.style.display = "block"
  if (emailDisplay) emailDisplay.innerText = email

  toggleAffiliateEditor(true)
}

async function logout() {
  if (API_MODE) {
    await fetch("./api/logout", { method: "POST" })
    location.href = "./login.html"
    return
  }

  localStorage.removeItem("u_email")
  localStorage.removeItem("u_pass")

  const authSection = byId<HTMLElement>("auth-section")
  const userLogged = byId<HTMLElement>("user-logged")

  if (authSection) authSection.style.display = "block"
  if (userLogged) userLogged.style.display = "none"

  toggleAffiliateEditor(false)
}

function resetCollection() {
  if (!confirm("Apagar todas as figurinhas marcadas?")) return
  collection = {}
  saveCollectionLocally()
  renderGrid()
}

function getAffiliateLinks() {
  return JSON.parse(localStorage.getItem("affiliate_links_2026") || "{}") as AffiliateLinks
}

function saveAffiliateLinks() {
  const links: AffiliateLinks = {
    shop1: byId<HTMLInputElement>("shop1-input")?.value.trim() || "",
    shop2: byId<HTMLInputElement>("shop2-input")?.value.trim() || "",
    shop3: byId<HTMLInputElement>("shop3-input")?.value.trim() || ""
  }

  localStorage.setItem("affiliate_links_2026", JSON.stringify(links))
  applyAffiliateLinks()
  alert("Links salvos!")
}

function clearAffiliateLinks() {
  if (!confirm("Limpar todos os links das lojas?")) return
  localStorage.removeItem("affiliate_links_2026")
  applyAffiliateLinks()
  alert("Links removidos!")
}

function applyAffiliateLinks() {
  const links = getAffiliateLinks()
  const input1 = byId<HTMLInputElement>("shop1-input")
  const input2 = byId<HTMLInputElement>("shop2-input")
  const input3 = byId<HTMLInputElement>("shop3-input")
  const bar1 = byId<HTMLAnchorElement>("affiliate-bar-1")
  const bar2 = byId<HTMLAnchorElement>("affiliate-bar-2")
  const bar3 = byId<HTMLAnchorElement>("affiliate-bar-3")

  if (input1) input1.value = links.shop1 || ""
  if (input2) input2.value = links.shop2 || ""
  if (input3) input3.value = links.shop3 || ""
  if (bar1) bar1.href = links.shop1 || "#"
  if (bar2) bar2.href = links.shop2 || "#"
  if (bar3) bar3.href = links.shop3 || "#"
}

async function loadAffiliateLinksFromBackend() {
  if (!API_MODE) return

  const response = await fetch("./api/affiliate-links")
  const data = await response.json()
  if (!data.ok) return

  const links: AffiliateLinks = {
    shop1: data.links.shop1_url || "",
    shop2: data.links.shop2_url || "",
    shop3: data.links.shop3_url || ""
  }

  localStorage.setItem("affiliate_links_2026", JSON.stringify(links))
  applyAffiliateLinks()
}

async function persistCollection() {
  if (!API_MODE) return

  await fetch("./api/collection", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ collection })
  })
}

async function loadCollectionFromBackend() {
  if (!API_MODE) return

  const response = await fetch("./api/collection")
  const data = await response.json()
  if (!data.ok) {
    if (response.status === 401) location.href = "./login.html"
    return
  }

  collection = data.collection || {}
  saveCollectionLocally()
  renderGrid()
}

async function loadSessionFromBackend() {
  if (!API_MODE) return

  const response = await fetch("./api/session")
  const data = await response.json()
  if (!data.user) {
    location.href = "./login.html"
    return
  }

  const emailDisplay = byId<HTMLElement>("user-email-display")
  if (emailDisplay) emailDisplay.innerText = data.user.email || ""
}

async function loadSharedCollection() {
  if (!SHARED_MODE) return

  const url = new URL(window.location.href)
  const slug = url.searchParams.get("slug")
  if (!slug) return

  const response = await fetch(`./api/public-collection?slug=${encodeURIComponent(slug)}`)
  const data = await response.json()
  if (!data.ok) return

  collection = data.collection || {}
  localStorage.setItem("col_2026_shared_preview", JSON.stringify(collection))
  renderGrid()

  const title = byId<HTMLElement>("shared-title")
  if (title) {
    title.textContent = `Colecao de ${data.owner.display_name}`
  }
}

async function loadLeaderboard() {
  const box = byId<HTMLElement>("leaderboard")
  if (!box) return

  const response = await fetch("./api/leaderboard")
  const data = await response.json()
  if (!data.ok) {
    box.textContent = "Nao foi possivel carregar o ranking."
    return
  }

  box.innerHTML = data.leaders.map((item: { display_name: string; percent: number; owned_core: number; duplicates: number; public_slug: string }, index: number) =>
    `<div style="padding:8px 0;border-bottom:1px solid #29476e;">
      <b>#${index + 1} ${item.display_name}</b><br>
      ${item.percent}% completo • ${item.owned_core} figurinhas • ${item.duplicates} repetidas<br>
      <a href="./shared.html?slug=${encodeURIComponent(item.public_slug)}" style="color:#ffd600">Ver colecao</a>
    </div>`
  ).join("") || "Ainda sem colecionadores no ranking."
}

function toggleAffiliateEditor(show: boolean) {
  byId<HTMLElement>("affiliate-editor")?.classList.toggle("hidden", !show)
  byId<HTMLElement>("affiliate-editor-locked")?.classList.toggle("hidden", show)
}

async function init() {
  changeTheme(localStorage.getItem("u_theme") || "darkblue")
  renderFilters()
  renderGrid()
  applyAffiliateLinks()
  updateFilterNavState()

  const exportType = byId<HTMLSelectElement>("exp-type")
  const exportRange = byId<HTMLSelectElement>("exp-range")
  if (exportType) exportType.onchange = generateExport
  if (exportRange) exportRange.onchange = generateExport

  if (SHARED_MODE) {
    await loadAffiliateLinksFromBackend()
    await loadSharedCollection()
    await loadLeaderboard()
    return
  }

  const authSection = byId<HTMLElement>("auth-section")
  const userLogged = byId<HTMLElement>("user-logged")
  const savedEmail = localStorage.getItem("u_email")

  if (authSection && userLogged && savedEmail) {
    authSection.style.display = "none"
    userLogged.style.display = "block"
    const emailDisplay = byId<HTMLElement>("user-email-display")
    if (emailDisplay) emailDisplay.innerText = savedEmail
  }

  showAuthMode("login")

  if (API_MODE) {
    await loadSessionFromBackend()
    await loadAffiliateLinksFromBackend()
    await loadCollectionFromBackend()
  }
}

appWindow.toggleMenu = toggleMenu
appWindow.changeTheme = changeTheme
appWindow.scrollFilters = scrollFilters
appWindow.setFilter = setFilter
appWindow.openExport = openExport
appWindow.closeExport = closeExport
appWindow.copyExport = copyExport
appWindow.showAuthMode = showAuthMode
appWindow.handleRegister = handleRegister
appWindow.handleLogin = handleLogin
appWindow.logout = logout
appWindow.resetCollection = resetCollection
appWindow.saveAffiliateLinks = saveAffiliateLinks
appWindow.clearAffiliateLinks = clearAffiliateLinks
appWindow.toggleAffiliateEditor = toggleAffiliateEditor

void init()
