const DEPARTMENTS = [
  {
    name: 'General Medicine',
    icon: '🩺',
    desc: 'Comprehensive primary care, fever clinic, diabetes & hypertension management.',
    doctors: ['Dr. Suresh Babu', 'Dr. Deepa Krishnan']
  },
  {
    name: 'Cardiology',
    icon: '❤️',
    desc: 'ECG, echocardiography, preventive heart care, and cardiac consultations.',
    doctors: ['Dr. Ramesh Kulkarni', 'Dr. Sneha Rao']
  },
  {
    name: 'Orthopedics',
    icon: '🦴',
    desc: 'Fracture care, joint pain, sports injuries, and spine consultations.',
    doctors: ['Dr. Priya Nair', 'Dr. Manoj Shetty']
  },
  {
    name: 'Obstetrics & Gynecology',
    icon: '🤱',
    desc: 'Maternity care, prenatal checkups, and women’s wellness.',
    doctors: ['Dr. Kavitha Shetty', 'Dr. Lakshmi Devi']
  },
  {
    name: 'Pediatrics',
    icon: '👶',
    desc: 'Child health, newborn care, growth monitoring, and vaccinations.',
    doctors: ['Dr. Arjun Menon', 'Dr.Divya Prakash']
  },
  {
    name: 'Emergency & Trauma',
    icon: '🚑',
    desc: '24/7 acute trauma, stabilization, and critical care support.',
    doctors: ['Dr. Harish Verma (24×7 Duty)', 'Dr. Nitin Joshi']
  },
  {
    name: 'ENT & Dental',
    icon: '🦷',
    desc: 'Ear, nose, throat care and complete family dental procedures.',
    doctors: ['Dr. Anitha Raj', 'Dr. Vivek Kumar']
  },
  {
    name: 'Diagnostics & Lab',
    icon: '🔬',
    desc: 'Digital X-ray, ultrasound, blood panels, and preventive health packages.',
    doctors: ['Dr. Sunita Patil', 'Lab & Radiology Team']
  }
];

const TIME_SLOTS = [
  '09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM',
  '11:00 AM', '11:30 AM', '12:00 PM', '02:00 PM',
  '02:30 PM', '03:00 PM', '04:00 PM', '04:30 PM',
  '05:30 PM', '06:30 PM'
];

const FALLBACK_SVGS = {
  exterior: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500"><defs><linearGradient id="g1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0f6d73"/><stop offset="100%" stop-color="#19949b"/></linearGradient></defs><rect width="800" height="500" fill="#e6f2f4"/><rect x="110" y="95" width="580" height="330" rx="18" fill="#ffffff" stroke="#c5dfe3" stroke-width="4"/><rect x="110" y="95" width="580" height="72" rx="18" fill="url(#g1)"/><text x="400" y="140" font-family="Arial,sans-serif" font-size="26" font-weight="bold" fill="#ffffff" text-anchor="middle">RAMAIAH LEENA HOSPITAL</text><rect x="360" y="295" width="80" height="130" rx="6" fill="#0f6d73"/><rect x="160" y="205" width="90" height="65" rx="8" fill="#d7eff1"/><rect x="280" y="205" width="90" height="65" rx="8" fill="#d7eff1"/><rect x="430" y="205" width="90" height="65" rx="8" fill="#d7eff1"/><rect x="550" y="205" width="90" height="65" rx="8" fill="#d7eff1"/><rect x="385" y="195" width="30" height="70" rx="4" fill="#e05a47"/><rect x="365" y="215" width="70" height="30" rx="4" fill="#e05a47"/><text x="400" y="465" font-family="Arial,sans-serif" font-size="18" fill="#0a4f54" text-anchor="middle">Devanahalli, Bengaluru • 24×7 Multi-Specialty Care</text></svg>`,
  lobby: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500"><rect width="800" height="500" fill="#eef5f7"/><rect x="80" y="260" width="640" height="150" rx="16" fill="#ffffff" stroke="#c5dfe3" stroke-width="3"/><rect x="220" y="220" width="360" height="70" rx="12" fill="#0f6d73"/><text x="400" y="262" font-family="Arial,sans-serif" font-size="22" font-weight="bold" fill="#ffffff" text-anchor="middle">RECEPTION &amp; HELP DESK</text><circle cx="150" cy="180" r="36" fill="#d7eff1"/><circle cx="650" cy="180" r="36" fill="#d7eff1"/><text x="400" y="455" font-family="Arial,sans-serif" font-size="18" fill="#0a4f54" text-anchor="middle">Patient Registration &amp; Waiting Lounge</text></svg>`,
  care: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500"><rect width="800" height="500" fill="#f0f7f8"/><rect x="140" y="120" width="520" height="270" rx="18" fill="#ffffff" stroke="#c5dfe3" stroke-width="3"/><circle cx="400" cy="230" r="56" fill="#e0f2f3"/><text x="400" y="242" font-family="Arial,sans-serif" font-size="42" fill="#0f6d73" text-anchor="middle">🩺</text><text x="400" y="340" font-family="Arial,sans-serif" font-size="22" font-weight="bold" fill="#102a30" text-anchor="middle">Diagnostics &amp; Specialist Suites</text></svg>`,
  emergency: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500"><rect width="800" height="500" fill="#102a30"/><rect x="130" y="120" width="540" height="260" rx="18" fill="#173a42" stroke="#2c5d68" stroke-width="3"/><rect x="260" y="160" width="280" height="60" rx="10" fill="#e05a47"/><text x="400" y="198" font-family="Arial,sans-serif" font-size="24" font-weight="bold" fill="#ffffff" text-anchor="middle">EMERGENCY 24×7</text><text x="400" y="300" font-family="Arial,sans-serif" font-size="20" fill="#cde3e5" text-anchor="middle">Trauma Bay • Ambulance • ICU Care</text></svg>`
};

function attachImageFallbacks() {
  document.querySelectorAll('img[data-fallback]').forEach(img => {
    img.addEventListener('error', () => {
      const key = img.getAttribute('data-fallback') || 'exterior';
      const svg = FALLBACK_SVGS[key] || FALLBACK_SVGS.exterior;
      img.src = 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
    }, { once: true });
  });
}

function renderDepartments() {
  const grid = document.getElementById('deptGrid');
  const deptSelect = document.getElementById('department');

  grid.innerHTML = '';
  deptSelect.innerHTML = '';

  DEPARTMENTS.forEach((dept, index) => {
    const opt = document.createElement('option');
    opt.value = dept.name;
    opt.textContent = dept.name;
    deptSelect.appendChild(opt);

    const card = document.createElement('div');
    card.className = 'dept-card';
    card.innerHTML = `
      <div class="dept-icon">${dept.icon}</div>
      <h4>${dept.name}</h4>
      <p>${dept.desc}</p>
      <div class="dept-doc">Lead: ${dept.doctors[0]}</div>
    `;
    card.addEventListener('click', () => {
      deptSelect.value = dept.name;
      populateDoctors(dept.name);
      document.getElementById('book').scrollIntoView({ behavior: 'smooth' });
    });
    grid.appendChild(card);

    if (index === 0) {
      populateDoctors(dept.name);
    }
  });

  deptSelect.addEventListener('change', (e) => {
    populateDoctors(e.target.value);
  });
}

function populateDoctors(deptName) {
  const doctorSelect = document.getElementById('doctor');
  const dept = DEPARTMENTS.find(d => d.name === deptName) || DEPARTMENTS[0];
  doctorSelect.innerHTML = '';
  dept.doctors.forEach(doc => {
    const opt = document.createElement('option');
    opt.value = doc;
    opt.textContent = doc;
    doctorSelect.appendChild(opt);
  });
}

function renderTimeSlots() {
  const grid = document.getElementById('slotsGrid');
  const hiddenInput = document.getElementById('timeSlot');
  grid.innerHTML = '';

  TIME_SLOTS.forEach((slot, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'slot-btn' + (idx === 2 ? ' active' : '');
    btn.textContent = slot;
    if (idx === 2) hiddenInput.value = slot;

    btn.addEventListener('click', () => {
      grid.querySelectorAll('.slot-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      hiddenInput.value = slot;
    });
    grid.appendChild(btn);
  });
}

function setDefaultDate() {
  const dateInput = document.getElementById('date');
  const today = new Date().toISOString().split('T')[0];
  dateInput.min = today;
  dateInput.value = today;
}

function initBookingForm() {
  const form = document.getElementById('bookingForm');
  const successBox = document.getElementById('bookingSuccess');
  const errorBox = document.getElementById('bookingError');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    successBox.classList.add('hidden');
    errorBox.classList.add('hidden');

    const payload = {
      patientName: form.patientName.value.trim(),
      phone: form.phone.value.trim(),
      email: form.email.value.trim(),
      age: form.age.value ? Number(form.age.value) : null,
      gender: form.gender.value,
      department: form.department.value,
      doctor: form.doctor.value,
      date: form.date.value,
      timeSlot: form.timeSlot.value,
      visitType: form.visitType.value,
      notes: form.notes.value.trim()
    };

    try {
      const res = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || 'Could not submit booking.');
      }

      const appt = data.appointment;
      successBox.innerHTML = `
        <strong>✅ Appointment Request Submitted!</strong><br />
        Reference ID: <strong>${appt.id}</strong> • <strong>${appt.department}</strong> with <strong>${appt.doctor}</strong><br />
        Scheduled for <strong>${appt.date}</strong> at <strong>${appt.timeSlot}</strong>. Status: <strong>${appt.status}</strong>.
      `;
      successBox.classList.remove('hidden');
      form.patientName.value = '';
      form.phone.value = '';
      form.email.value = '';
      form.age.value = '';
      form.notes.value = '';
    } catch (err) {
      errorBox.textContent = err.message;
      errorBox.classList.remove('hidden');
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  attachImageFallbacks();
  renderDepartments();
  renderTimeSlots();
  setDefaultDate();
  initBookingForm();
});
