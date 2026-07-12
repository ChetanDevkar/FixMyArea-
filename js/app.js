/* =========================================================
   FixMyArea — shared app behaviour (runs on every page)
   Handles: mobile nav, theme, auth-aware nav, notifications
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {
  const navToggle = document.querySelector('.nav-toggle');
  const navLinks = document.querySelector('.nav-links');
  if(navToggle && navLinks){
    navToggle.addEventListener('click', () => {
      navLinks.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', navLinks.classList.contains('open'));
    });
  }

  const path = location.pathname.split('/').pop() || 'home.html';
  document.querySelectorAll('.nav-links a').forEach(a => {
    if(a.getAttribute('href') === path) a.classList.add('active');
  });

  document.querySelectorAll('[data-year]').forEach(el => {
    el.textContent = new Date().getFullYear();
  });
});

// ---- Theme (light / dark) ----
const Theme = {
  key: 'fma_theme',
  init(){
    const saved = localStorage.getItem(this.key);
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    this.apply(saved || (prefersDark ? 'dark' : 'light'));
  },
  apply(mode){
    document.documentElement.classList.toggle('dark', mode === 'dark');
    localStorage.setItem(this.key, mode);
    document.querySelectorAll('.theme-toggle').forEach(btn => {
      btn.textContent = mode === 'dark' ? '☀️' : '🌙';
      btn.setAttribute('aria-label', mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
    });
  },
  toggle(){
    this.apply(document.documentElement.classList.contains('dark') ? 'light' : 'dark');
  }
};
Theme.init();

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.theme-toggle').forEach(btn => btn.addEventListener('click', () => Theme.toggle()));
});

// ---- Toast helper ----
function showToast(message){
  let toast = document.querySelector('.toast');
  if(!toast){
    toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<span class="dot"></span><span class="toast-msg"></span>`;
    document.body.appendChild(toast);
  }
  toast.querySelector('.toast-msg').textContent = message;
  toast.classList.add('show');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove('show'), 3200);
}

// ---- Formatting helpers ----
function formatDate(isoDate){
  const d = new Date(isoDate + 'T00:00:00');
  return d.toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' });
}
function timeAgo(iso){
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if(mins < 1) return 'Just now';
  if(mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if(hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}
function statusBadgeClass(status){
  if(status === 'Resolved') return 'badge-resolved';
  if(status === 'In Progress') return 'badge-progress';
  return 'badge-reported';
}
function severityClass(sev){
  if(sev === 'High') return 'sev-high';
  if(sev === 'Medium') return 'sev-medium';
  return 'sev-low';
}

// ---- Auth-aware nav ----
const AuthUI = {
  async render(){
    const user = await DB.getCurrentUser();
    document.querySelectorAll('.auth-wrap').forEach(wrap => {
      if(user){
        wrap.innerHTML = `
          <div class="auth-menu">
            <button class="auth-chip" id="auth-chip">👤 ${(user.email || 'Account').split('@')[0]}</button>
            <div class="auth-dropdown" id="auth-dropdown">
              <a href="my-reports.html">My Reports</a>
              <button id="auth-logout">Log out</button>
            </div>
          </div>`;
      } else {
        wrap.innerHTML = `
          <a href="login.html" class="btn btn-ghost btn-sm">Log in</a>
          <a href="signup.html" class="btn btn-primary btn-sm">Sign up</a>`;
      }
    });

    document.querySelectorAll('#auth-chip').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        btn.nextElementSibling.classList.toggle('open');
      });
    });
    document.addEventListener('click', () => {
      document.querySelectorAll('.auth-dropdown.open').forEach(d => d.classList.remove('open'));
    });
    document.querySelectorAll('#auth-logout').forEach(btn => {
      btn.addEventListener('click', async () => {
        await DB.signOut();
        showToast('Logged out');
        setTimeout(() => location.href = 'home.html', 400);
      });
    });
  }
};

// ---- Notifications (Supabase-backed + realtime) ----
const Notifs = {
  socketBound: false,

  async init(){
    document.querySelectorAll('.notif-toggle').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        e.stopPropagation();
        const panel = btn.closest('.notif-wrap').querySelector('.notif-panel');
        const willOpen = !panel.classList.contains('open');
        document.querySelectorAll('.notif-panel.open').forEach(p => p.classList.remove('open'));
        if(willOpen){
          panel.classList.add('open');
          await this.render();
        }
      });
    });

    document.addEventListener('click', (e) => {
      document.querySelectorAll('.notif-panel.open').forEach(p => {
        if(!p.contains(e.target) && !e.target.closest('.notif-toggle')) p.classList.remove('open');
      });
    });

    document.querySelectorAll('.notif-clear').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        e.stopPropagation();
        await DB.markAllRead();
        await this.render();
        await this.updateDot();
      });
    });

    await this.updateDot();
    await this.subscribeRealtime();
  },

  async subscribeRealtime(){
    if(this.socketBound) return; // already listening this page load
    const user = await DB.getCurrentUser();
    if(!user) return;

    registerSocket(user.id);
    const socket = getSocket();
    if(!socket) return;

    socket.on('notification', (n) => {
      showToast(`${n.title} — ${n.message}`);
      this.updateDot();
    });
    this.socketBound = true;
  },

  async updateDot(){
    const count = await DB.unreadCount();
    document.querySelectorAll('.notif-dot').forEach(d => {
      d.style.display = count > 0 ? 'block' : 'none';
    });
  },

  async render(){
    const list = await DB.getNotifications();
    document.querySelectorAll('.notif-list').forEach(el => {
      if(!list.length){
        el.innerHTML = `<div class="notif-empty">🔔 No notifications yet.<br>Sign in, report an issue, and you'll see updates here as it moves toward resolved.</div>`;
        return;
      }
      el.innerHTML = list.map(n => `
        <a href="${n.issue_id ? `issue-details.html?id=${n.issue_id}` : '#'}" class="notif-item ${n.read ? '' : 'unread'}">
          <span class="notif-icon">${n.type === 'resolved' ? '✅' : n.type === 'submitted' ? '📝' : '🔄'}</span>
          <div>
            <div class="notif-title">${n.title}</div>
            <p class="notif-msg">${n.message}</p>
            <div class="notif-time">${timeAgo(n.created_at)}</div>
          </div>
        </a>
      `).join('');
    });
    if(list.length){
      await DB.markAllRead();
      await this.updateDot();
    }
  }
};

document.addEventListener('DOMContentLoaded', async () => {
  if(typeof DB === 'undefined' || typeof ApiClient === 'undefined') return;
  await AuthUI.render();
  await Notifs.init();
});
