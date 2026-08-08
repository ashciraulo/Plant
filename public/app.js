// Frontend for the Plant Care Tracker dashboard. Plain JS, no build step —
// keep it that way so this can run directly on a home server without a
// frontend toolchain.
//
// TODO (implementation session):
//   - fetchPlants(): GET /api/plants, render into #plants-list-placeholder
//     (rename/replace that element with a real table or card grid).
//   - Wire up #add-plant-btn to open a form (see index.html TODO) that:
//       1. POSTs { query } to /api/plants/lookup to get suggested intervals
//       2. shows them pre-filled + editable
//       3. POSTs the confirmed plant to /api/plants
//   - Wire up "Watered today" / "Fertilized today" buttons per plant to
//     POST /api/plants/:id/water and /api/plants/:id/fertilize, then
//     refresh the list.
//   - Wire up edit/delete actions (PUT/DELETE /api/plants/:id).

async function fetchPlants() {
  const res = await fetch('/api/plants');
  if (!res.ok) throw new Error(`Failed to load plants: ${res.status}`);
  return res.json();
}

document.addEventListener('DOMContentLoaded', async () => {
  const placeholder = document.getElementById('plants-list-placeholder');
  try {
    const plants = await fetchPlants();
    placeholder.textContent = plants.length
      ? `${plants.length} plant(s) in the database (UI not built yet — see app.js TODOs).`
      : 'No plants yet — add one to get started.';
  } catch (err) {
    placeholder.textContent = `Error loading plants: ${err.message}`;
  }
});
