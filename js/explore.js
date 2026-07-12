/* =========================================================
   FixMyArea — Explore Issues page logic (Supabase-backed)
   ========================================================= */
document.addEventListener('DOMContentLoaded', async () => {
  const searchInput = document.getElementById('search-input');
  const filterCategory = document.getElementById('filter-category');
  const filterStatus = document.getElementById('filter-status');
  const sortBy = document.getElementById('sort-by');
  const viewGrid = document.getElementById('view-grid');
  const viewList = document.getElementById('view-list');
  const resultsEl = document.getElementById('issue-results');
  const resultCount = document.getElementById('result-count');

  const params = new URLSearchParams(location.search);
  if(params.get('category')) filterCategory.value = params.get('category');

  let view = 'grid';
  let allIssues = [];

  function severityRank(s){ return { High:3, Medium:2, Low:1 }[s] || 0; }

  function thumbHTML(i){
    return i.image_url
      ? `<img src="${i.image_url}" alt="" style="width:100%; height:100%; object-fit:cover;">`
      : DB.categoryIcon(i.category);
  }

  async function render(){
    let issues = [...allIssues];
    const q = searchInput.value.trim().toLowerCase();

    if(q){
      issues = issues.filter(i => i.title.toLowerCase().includes(q) || i.area.toLowerCase().includes(q));
    }
    if(filterCategory.value) issues = issues.filter(i => i.category === filterCategory.value);
    if(filterStatus.value) issues = issues.filter(i => i.status === filterStatus.value);

    switch(sortBy.value){
      case 'urgent':
        issues.sort((a,b) => severityRank(b.severity) - severityRank(a.severity));
        break;
      
      default:
        issues.sort((a,b) => new Date(b.created_at) - new Date(a.created_at));
    }

    resultCount.textContent = `${issues.length} issue${issues.length === 1 ? '' : 's'} found`;
    resultsEl.className = `issue-grid ${view === 'list' ? 'list-view' : ''}`;

    if(!issues.length){
      resultsEl.innerHTML = `<div class="empty-state" style="grid-column:1/-1;">
        <div class="glyph">🔍</div>
        <p>No issues match your filters yet.</p>
        <a href="report.html" class="btn btn-primary btn-sm">Report this issue</a>
      </div>`;
      return;
    }

    resultsEl.innerHTML = issues.map(i => `
      <div class="issue-card">
        <a href="issue-details.html?id=${i.id || i._id || ""}" style="display:contents;">
          <div class="issue-thumb">
            <span class="sev ${severityClass(i.severity)}">${i.severity}</span>
            ${thumbHTML(i)}
          </div>
        </a>
        <div class="issue-body">
          <span class="issue-cat">${DB.categoryLabel(i.category)}</span>
          <a href="issue-details.html?id=${i.id || i._id || ""}" class="issue-title" style="color:inherit;">${i.title}</a>
          <p style="margin:0; font-size:.85rem;">📍 ${i.area} · ${formatDate(i.date_spotted)}</p>
          <div class="issue-meta">
            <span class="badge ${statusBadgeClass(i.status)}">${i.status}</span>
           </div>
        </div>
      </div>
    `).join('');

   
  }

  async function loadAndRender(){
    resultsEl.innerHTML = `<div class="empty-state" style="grid-column:1/-1;"><div class="glyph">⏳</div><p>Loading issues…</p></div>`;
    allIssues = await DB.getIssues();
    render();
  }

  [searchInput, filterCategory, filterStatus, sortBy].forEach(el => {
    const evt = el.tagName === 'INPUT' ? 'input' : 'change';
    el.addEventListener(evt, render);
  });

  viewGrid.addEventListener('click', () => { view='grid'; viewGrid.classList.add('active'); viewList.classList.remove('active'); render(); });
  viewList.addEventListener('click', () => { view='list'; viewList.classList.add('active'); viewGrid.classList.remove('active'); render(); });

  await loadAndRender();
});
