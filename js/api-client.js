/* =========================================================
   FixMyArea — API client
   The backend now serves this frontend directly, so every
   request is same-origin — no hardcoded host/port needed.
   ========================================================= */

const API_BASE_URL = '/api';

const ApiClient = {
  TOKEN_KEY: 'fma_token',

  getToken(){ return localStorage.getItem(this.TOKEN_KEY); },
  setToken(t){ localStorage.setItem(this.TOKEN_KEY, t); },
  clearToken(){ localStorage.removeItem(this.TOKEN_KEY); },

  async request(path, { method = 'GET', body, isForm = false } = {}){
    const headers = {};
    const token = this.getToken();
    if(token) headers['Authorization'] = `Bearer ${token}`;
    if(!isForm && body !== undefined) headers['Content-Type'] = 'application/json';

    let res;
    try{
      res = await fetch(`${API_BASE_URL}${path}`, {
        method,
        headers,
        body: isForm ? body : (body !== undefined ? JSON.stringify(body) : undefined)
      });
    } catch(networkErr){
      throw new Error('Could not reach the FixMyArea server. Is it running? (see backend/SETUP.md)');
    }

    let data = null;
    try{ data = await res.json(); } catch(e){ /* empty body, fine */ }

    if(!res.ok){
      throw new Error((data && data.error) || `Request failed (${res.status})`);
    }
    return data;
  }
};

// ---- Shared Socket.io connection (for real-time notifications) ----
// No URL needed — connects to whatever origin served this page.
let _socket = null;
function getSocket(){
  if(!_socket && window.io){
    _socket = window.io();
  }
  return _socket;
}
function registerSocket(userId){
  const socket = getSocket();
  if(socket && userId) socket.emit('register', { userId });
}
