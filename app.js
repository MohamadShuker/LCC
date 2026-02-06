const form = document.getElementById("lccForm");
const results = document.getElementById("results");
const errorBox = document.getElementById("errorBox");
const resetBtn = document.getElementById("resetBtn");

const backdrop = document.getElementById("modalBackdrop");
const modalBody = document.getElementById("modalBody");
const closeModalBtn = document.getElementById("closeModal");

function showError(msg){
  errorBox.textContent = msg;
  errorBox.classList.remove("hidden");
}
function clearError(){
  errorBox.textContent = "";
  errorBox.classList.add("hidden");
}

function openModal(text){
  modalBody.textContent = text;
  backdrop.classList.remove("hidden");
}
function closeModal(){
  backdrop.classList.add("hidden");
}

document.querySelectorAll(".info").forEach(btn => {
  btn.addEventListener("click", () => openModal(btn.dataset.help || "No info."));
});

closeModalBtn.addEventListener("click", closeModal);
backdrop.addEventListener("click", (e) => {
  if (e.target === backdrop) closeModal();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !backdrop.classList.contains("hidden")) closeModal();
});

function toNumber(v){
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  clearError();

  const fd = new FormData(form);
  const payload = Object.fromEntries(fd.entries());

  // Convert to numbers
  for (const k of Object.keys(payload)) {
    payload[k] = toNumber(payload[k]);
  }

  // Basic validation
  const required = [
    "initial_cost","area","lifespan_n","discount_rate_r",
    "energy_use","co2_emission","energy_price",
    "operation_cost","maintenance_repair","co2_factor","decommissioning_rate"
  ];
  for (const k of required) {
    if (payload[k] == null) return showError(`Please fill in: ${k}`);
  }
  if (payload.discount_rate_r < 0) return showError("Discount rate must be ≥ 0.");
  if (payload.decommissioning_rate < 0) return showError("Decommissioning rate must be ≥ 0.");
  if (payload.lifespan_n < 1) return showError("Lifespan must be at least 1 year.");

  results.textContent = "Calculating…";

  try{
    const res = await fetch("/api/lcc", {
      method: "POST",
      headers: {"Content-Type":"application/json"},
      body: JSON.stringify(payload)
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data?.error || "Server error");

    const fmt = (x) => (Number.isFinite(x) ? x.toFixed(2) : String(x));

    results.textContent =
      `PVF: ${fmt(data.pvf)}\n` +
      `Annual costs (sum): ${fmt(data.annual_costs)} SEK/year\n\n` +
      `Energy cost/year: ${fmt(data.energy_cost_year)} SEK\n` +
      `Operation cost/year: ${fmt(data.operation_cost_year)} SEK\n` +
      `Maintenance cost/year: ${fmt(data.maintenance_cost_year)} SEK\n` +
      `Environmental cost/year: ${fmt(data.environmental_cost_year)} SEK\n\n` +
      `Decommissioning cost (nominal): ${fmt(data.decommissioning_cost)} SEK\n` +
      `Decommissioning PV: ${fmt(data.pv_decommissioning)} SEK\n\n` +
      `TOTAL LCC (PV): ${fmt(data.lcc)} SEK`;
  }catch(err){
    results.textContent = "No results yet.";
    showError(err.message);
  }
});

resetBtn.addEventListener("click", () => {
  form.reset();
  clearError();
  results.textContent = "No results yet.";
  closeModal();
});

