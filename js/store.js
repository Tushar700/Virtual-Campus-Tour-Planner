// Tiny data layer. Everything lives in localStorage under "tourPlans".
// To move to Supabase later, only this file needs to change.
const Store = {
  KEY: "tourPlans",
  all() {
    try { return JSON.parse(localStorage.getItem(this.KEY) || "[]"); }
    catch (e) { return []; }
  },
  write(plans) {
    try { localStorage.setItem(this.KEY, JSON.stringify(plans)); return true; }
    catch (e) { return false; }
  },
  add(plan) { const p = this.all(); p.push(plan); return this.write(p); },
  remove(id) { return this.write(this.all().filter(p => p.id !== id)); },
  get(id) { return this.all().find(p => String(p.id) === String(id)); },
  stop(id) { return STOPS.find(s => s.id === id); },
  when(plan) { return new Date(plan.date + "T" + plan.time); },
  sorted() { return this.all().sort((a, b) => this.when(a) - this.when(b)); },
  next() { const now = new Date(); return this.sorted().find(p => this.when(p) >= now); }
};
function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
function fmtDate(plan) {
  return Store.when(plan).toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" });
}
function fmtTime(plan) {
  return Store.when(plan).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
}
