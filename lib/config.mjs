// City Club Maintenance — business settings.
// Edit this file to add a building, a category or a team member.

export const BUILDINGS = [
  "Albert",
  "Wex",
  "City Club",
  "City Club Signature",
  "City Club Reserve",
  "Port View",
  "Hotel Bruxelles",
  "Plein",
  "Braemar",
  "Milner",
  "York",
  "Tall Tree",
  "Laundry",
  "Argyle",
  "Harbour View",
  "Riverlands",
];

// Working hours for the maintenance team (24h clock). Each person works 6 days;
// their day off is set by a manager in the app (Planner → Days off).
export const WORK = { start: 9, end: 17 };

// Dates for recurring jobs are worked out in this time zone.
export const TIME_ZONE = "Africa/Johannesburg";

// Approximate rooms per building, used only to set the first monthly baiting
// time (5 minutes a room). Managers can change each time in the app.
export const ROOMS = {
  "Albert": 65, "Wex": 50, "City Club": 30, "City Club Signature": 17, "City Club Reserve": 28,
  "Port View": 28, "Hotel Bruxelles": 21, "Plein": 10, "Braemar": 11, "Milner": 6, "York": 13, "Tall Tree": 50,
  "Argyle": 10, "Harbour View": 1, "Riverlands": 7,
};

// buildings: where this person normally works (new jobs there go to them first)
// can: the kinds of job this person can be given when the planner suggests a move
export const TEAM = [
  { id: "paul", name: "Paul", skills: "Senior maintenance · general, minor plumbing & electrical", buildings: ["Albert", "Wex"],
    can: ["lock", "window", "toilet", "bed", "light", "appliance", "pest", "other"] },
  { id: "kabos", name: "Kabos", skills: "Driver · most jobs incl. electrical", buildings: ["Hotel Bruxelles", "Port View", "Braemar", "Laundry"],
    can: ["lock", "window", "toilet", "water", "geyser", "bed", "power", "light", "appliance", "pest", "other"] },
  { id: "dadou", name: "Dadou", skills: "Plumbing & general handyman", buildings: ["City Club", "Milner", "York", "Plein"],
    can: ["lock", "window", "toilet", "water", "geyser", "bed", "light", "appliance", "pest", "other"] },
  { id: "pathy", name: "Pathy", skills: "Painting, silicone sealing, skimming, general", buildings: [],
    can: ["paint", "lock", "window", "bed", "pest", "other"] },
  { id: "contractor", name: "Outside contractor", skills: "Outsourced job", buildings: [], external: true, can: [] },
];

// blocking: true means "this usually stops the room being sold" (pre-ticked on the form)
// minutes: rough time the job takes (a manager can change it on each job)
export const CATEGORIES = [
  { id: "lock", label: "Door, lock or key", blocking: true, minutes: 30 },
  { id: "window", label: "Window", blocking: true, minutes: 60 },
  { id: "toilet", label: "Toilet, shower or basin", blocking: true, minutes: 60 },
  { id: "water", label: "Leak, burst pipe or no hot water", blocking: true, minutes: 120, prefer: ["dadou"] },
  { id: "bed", label: "Bed or furniture", blocking: true, minutes: 60 },
  { id: "power", label: "No power / electrical fault", blocking: true, minutes: 90 },
  { id: "light", label: "Light or plug point", blocking: false, minutes: 30 },
  { id: "appliance", label: "Appliance (TV, fridge, aircon, kettle)", blocking: false, minutes: 45 },
  { id: "paint", label: "Paint, silicone or walls", blocking: false, minutes: 240 },
  { id: "geyser", label: "Geyser / hot water service", blocking: false, minutes: 60, prefer: ["dadou"] },
  { id: "pest", label: "Pest control (cockroach baiting)", blocking: false, minutes: 30 },
  { id: "other", label: "Something else", blocking: false, minutes: 60 },
  // not a repair: goes to a supervisor to replace, never to the maintenance team
  { id: "missing", label: "Missing item (kettle, iron, hairdryer…)", blocking: false, minutes: 0, missing: true },
];

// Who a new job goes to. Every repair gets a default person; the manager can always change it.
//  1. the person who normally works in that building — if they can do this kind of job and it isn't their day off
//  2. otherwise whoever can do this kind of job, isn't off today and has the fewest open jobs
//     (if everyone who can do it is off, the least busy of them); on a tie, the category's "prefer" list, then team order
// ctx: { off: [team ids off today], open: { teamId: number of open jobs } }
export function suggestAssignee(building, categoryId, ctx = {}) {
  if (categoryId === "missing") return null; // a supervisor replaces missing items
  const off = new Set(ctx.off || []), open = ctx.open || {};
  const able = TEAM.filter((t) => !t.external && t.can.includes(categoryId));
  if (!able.length) return null;
  const local = able.find((t) => t.buildings.includes(building) && !off.has(t.id));
  if (local) return local.id;
  const pool = able.filter((t) => !off.has(t.id)).length ? able.filter((t) => !off.has(t.id)) : able;
  const pref = (CATEGORIES.find((c) => c.id === categoryId) || {}).prefer || [];
  const rank = (t) => (pref.includes(t.id) ? pref.indexOf(t.id) : 99);
  return pool.slice().sort((x, y) => (open[x.id] || 0) - (open[y.id] || 0) || rank(x) - rank(y) || TEAM.indexOf(x) - TEAM.indexOf(y))[0].id;
}
