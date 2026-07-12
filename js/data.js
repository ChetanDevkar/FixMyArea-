/* =========================================================
   FixMyArea — data layer (Express + MongoDB backed)
   Same DB.* interface as before, so explore.js, report.js,
   dashboard.js, and the inline page scripts don't need to change.
   ========================================================= */

const CATEGORIES = [
  { id:'roads',       label:'Roads & Potholes', icon:'🛣️' },
  { id:'garbage',     label:'Garbage & Waste',  icon:'🗑️' },
  { id:'electricity', label:'Electricity',      icon:'💡' },
  { id:'water',       label:'Water Leakage',    icon:'🚰' },
  { id:'safety',      label:'Public Safety',    icon:'🚧' },
];

const DB = {

  /* ---------- Auth ---------- */
  async getCurrentUser(){
    if(!ApiClient.getToken()) return null;
    try{
      const { user } = await ApiClient.request('/auth/me');
      return user; // { id, email, full_name, role }
    } catch(e){
      ApiClient.clearToken();
      return null;
    }
  },

  async getProfile(userId){
    const user = await this.getCurrentUser();
    return (user && user.id === userId) ? user : null;
  },

  async signUp(email, password, fullName){
    const data = await ApiClient.request('/auth/signup', {
      method: 'POST',
      body: { email, password, full_name: fullName }
    });
    ApiClient.setToken(data.token);
    registerSocket(data.user.id);
    return { session: data.token, user: data.user };
  },

  async signIn(email, password){
    const data = await ApiClient.request('/auth/login', {
      method: 'POST',
      body: { email, password }
    });
    ApiClient.setToken(data.token);
    registerSocket(data.user.id);
    return { session: data.token, user: data.user };
  },

  async signOut(){
    ApiClient.clearToken();
  },

  /* ---------- Issues ---------- */
  async getIssues({ category, status, search } = {}){
    const params = new URLSearchParams();
    if(category) params.set('category', category);
    if(status) params.set('status', status);
    if(search) params.set('search', search);
    const qs = params.toString();
    const { issues } = await ApiClient.request(`/issues${qs ? '?' + qs : ''}`);
    return issues;
  },

  async getIssue(id){
    try{
      const { issue } = await ApiClient.request(`/issues/${id}`);
      return issue;
    } catch(e){
      // Only treat a genuine "not found" as null — anything else
      // (backend unreachable, CORS, server error) should surface
      // to the caller instead of being disguised as a missing issue.
      if(/not found/i.test(e.message)) return null;
      throw e;
    }
  },

  async addIssue(fields, photoFile){
    const form = new FormData();
    form.append('title', fields.title);
    form.append('category', fields.category);
    form.append('description', fields.description);
    form.append('area', fields.area);
    form.append('severity', fields.severity);
    form.append('date_spotted', fields.date);
    if(fields.contactName) form.append('contactName', fields.contactName);
    if(photoFile) form.append('photo', photoFile);

    const { issue } = await ApiClient.request('/issues', { method:'POST', body: form, isForm:true });
    return issue;
  },

  async updateIssue(id, patch){
    const { issue } = await ApiClient.request(`/issues/${id}`, { method:'PATCH', body: patch });
    return issue;
  },

  async deleteIssue(id){
    await ApiClient.request(`/issues/${id}`, { method:'DELETE' });
  },

  async myIssues(){
    const { issues } = await ApiClient.request('/issues/mine');
    return issues;
  },

  async findPossibleDuplicate(title, area){
    if(!title || title.trim().length < 4 || !area || !area.trim()) return null;
    const params = new URLSearchParams({ title: title.trim(), area: area.trim() });
    const { issue } = await ApiClient.request(`/issues/duplicate?${params}`);
    return issue;
  },

  /* ---------- Upvotes ---------- */
  async hasVoted(issueId){
    try{
      const { voted } = await ApiClient.request(`/issues/${issueId}/voted`);
      return voted;
    } catch(e){ return false; }
  },

  async toggleVote(issueId){
    const { voted, upvotes } = await ApiClient.request(`/issues/${issueId}/upvote`, { method:'POST' });
    return { voted, upvotes };
  },

  /* ---------- Comments ---------- */
  async getComments(issueId){
    const { comments } = await ApiClient.request(`/issues/${issueId}/comments`);
    return comments;
  },

  async addComment(issueId, text){
    await ApiClient.request(`/issues/${issueId}/comments`, { method:'POST', body:{ text } });
  },

  /* ---------- Notifications ---------- */
  async getNotifications(){
    try{
      const { notifications } = await ApiClient.request('/notifications');
      return notifications;
    } catch(e){ return []; }
  },

  async unreadCount(){
    try{
      const { count } = await ApiClient.request('/notifications/unread-count');
      return count;
    } catch(e){ return 0; }
  },

  async markAllRead(){
    try{ await ApiClient.request('/notifications/read-all', { method:'PATCH' }); } catch(e){ /* not logged in, fine */ }
  },

  /* ---------- Helpers ---------- */
  categoryLabel(id){
    const c = CATEGORIES.find(c => c.id === id);
    return c ? c.label : id;
  },
  categoryIcon(id){
    const c = CATEGORIES.find(c => c.id === id);
    return c ? c.icon : '📍';
  }
};
