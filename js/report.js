/* =========================================================
   FixMyArea — Report Issue page logic (Supabase-backed)
   ========================================================= */
document.addEventListener('DOMContentLoaded', async () => {
  const form = document.getElementById('report-form');
  const gateNotice = document.getElementById('gate-notice');

  // ---- Auth gate: must be signed in to report ----
  const user = await DB.getCurrentUser();
  if(!user){
    form.style.display = 'none';
    gateNotice.style.display = 'block';
    return;
  }
  form.style.display = '';
  gateNotice.style.display = 'none';

  const titleInput = document.getElementById('title');
  const areaInput = document.getElementById('area');
  const descInput = document.getElementById('description');
  const charCount = document.getElementById('char-count');
  const dateInput = document.getElementById('date');
  const uploadZone = document.getElementById('upload-zone');
  const photoInput = document.getElementById('photo');
  const uploadPreview = document.getElementById('upload-preview');
  const dupWarning = document.getElementById('duplicate-warning');
  const dupLink = document.getElementById('dup-link');
  const successModal = document.getElementById('success-modal');
  const submitBtn = form.querySelector('button[type="submit"]');

  dateInput.value = new Date().toISOString().slice(0,10);
  dateInput.max = new Date().toISOString().slice(0,10);

  descInput.addEventListener('input', () => {
    charCount.textContent = descInput.value.length;
  });

  document.querySelectorAll('#severity-picker input').forEach(radio => {
    radio.addEventListener('change', () => {
      document.querySelectorAll('.severity-opt').forEach(opt => opt.classList.remove('checked'));
      radio.closest('.severity-opt').classList.add('checked');
    });
  });

  let selectedFile = null;
  uploadZone.addEventListener('click', () => photoInput.click());
  photoInput.addEventListener('change', () => {
    uploadPreview.innerHTML = '';
    const file = photoInput.files[0];
    if(!file) return;
    selectedFile = file;
    const reader = new FileReader();
    reader.onload = e => {
      const img = document.createElement('img');
      img.src = e.target.result;
      uploadPreview.appendChild(img);
    };
    reader.readAsDataURL(file);
  });

  async function checkDuplicate(){
    const dup = await DB.findPossibleDuplicate(titleInput.value, areaInput.value);
    if(dup && titleInput.value.trim().length > 3){
      dupWarning.classList.add('show');
      dupLink.href = `issue-details.html?id=${dup.id}`;
    } else {
      dupWarning.classList.remove('show');
    }
  }
  titleInput.addEventListener('blur', checkDuplicate);
  areaInput.addEventListener('blur', checkDuplicate);

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if(!form.checkValidity()){
      form.reportValidity();
      return;
    }
    const severity = form.querySelector('input[name="severity"]:checked');
    if(!severity){
      showToast('Please choose a severity level.');
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Submitting…';

    try{
      await DB.addIssue({
        title: titleInput.value.trim(),
        category: document.getElementById('category').value,
        description: descInput.value.trim(),
        area: areaInput.value.trim(),
        severity: severity.value,
        date: dateInput.value,
        contactName: document.getElementById('contact').value.trim()
      }, selectedFile);

      successModal.classList.add('show');
      form.reset();
      uploadPreview.innerHTML = '';
      selectedFile = null;
      document.querySelectorAll('.severity-opt').forEach(opt => opt.classList.remove('checked'));
      if(typeof Notifs !== 'undefined') Notifs.updateDot();
    } catch(err){
      showToast(err.message || 'Something went wrong submitting your report.');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Submit Report';
    }
  });

  successModal.addEventListener('click', (e) => {
    if(e.target === successModal) successModal.classList.remove('show');
  });
});
