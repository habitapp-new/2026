/* ==========================================
   KONFIGURASI & DATA
========================================= */
var HABITS = [
  { name: 'Olahraga Pagi', time: '07.15', icon: '\u{1F3C3}', bg: 'rgba(34,197,94,0.15)' },
  { name: 'Minum Asupan',  time: '08.10', icon: '\u{1F964}', bg: 'rgba(14,165,233,0.15)' },
  { name: 'Makan Siang',   time: '13.00', icon: '\u{1F35A}', bg: 'rgba(245,158,11,0.15)' },
  { name: 'Olahraga Sore', time: '15.15', icon: '\u{1F4AA}', bg: 'rgba(168,85,247,0.15)' },
  { name: 'Tidak PMO',     time: 'Sehari', icon: '\u{1F6E1}', bg: 'rgba(239,68,68,0.15)' }
];

var MOTIVASI = [
  'Konsistensi kecil setiap hari lebih kuat daripada usaha besar sesekali.',
  'Jangan tunggu motivasi. Mulai dulu, motivasi akan mengikuti.',
  'Setiap checklist yang kamu centang adalah bukti kamu lebih kuat dari kemarin.',
  'Disiplin bukan tentang sempurna, tapi tentang bangun setiap kali jatuh.',
  'Hari ini mungkin berat, tapi kamu sudah melewatinya dengan baik.',
  'Perubahan besar dimulai dari kebiasaan kecil yang diulang setiap hari.',
  'Kamu tidak perlu luar biasa. Cukup konsisten.'
];

var NAMA_BULAN = [
  'Januari','Februari','Maret','April','Mei','Juni',
  'Juli','Agustus','September','Oktober','November','Desember'
];

var LOGIN_ERRORS = [
  { msg: 'Password salah, coba lagi!',     cls: 'err-shake',  color: '#ef4444' },
  { msg: 'Yah, salah lagi. Fokus ya!',    cls: 'err-pulse',  color: '#f59e0b' },
  { msg: 'Salah! Masih semangat kan?',    cls: 'err-bounce', color: '#ef4444' },
  { msg: 'Hmm, bukan itu passwordnya.',   cls: 'err-shake',  color: '#f59e0b' },
  { msg: 'Coba ingat-ingat lagi deh!',    cls: 'err-pulse',  color: '#ef4444' }
];

var todayKey = new Date().toDateString();
var data = JSON.parse(localStorage.getItem('habit') || '{}');
var calYear = new Date().getFullYear();
var calMonth = new Date().getMonth();
var loginAttempt = 0;

/* ==========================================
   ELEMEN DOM (diambil sekali di awal)
========================================= */
var elLoginBox    = document.getElementById('loginBox');
var elLoginLogo   = document.getElementById('loginLogo');
var elPw          = document.getElementById('pw');
var elLoginError  = document.getElementById('loginError');
var elLoginBtn    = document.getElementById('loginBtn');
var elTogglePw    = document.getElementById('togglePwBtn');
var elApp         = document.getElementById('app');
var elLogin       = document.getElementById('login');
var elMusicBtn    = document.getElementById('musicBtn');
var elCalLabel    = document.getElementById('calLabel');
var elCalGrid     = document.getElementById('calGrid');
var elHabitList   = document.getElementById('habitList');
var elBatteryFill = document.getElementById('batteryFill');
var elBatteryPct  = document.getElementById('batteryPercent');
var elBatterySub  = document.getElementById('batterySub');
var elStreakBadge = document.getElementById('streakBadge');
var elRecapDate   = document.getElementById('recapDate');
var elRecapPct    = document.getElementById('recapPercent');
var elRecapList   = document.getElementById('recapList');
var elMotivasi    = document.getElementById('motivasiCard');
var elHistoryBox  = document.getElementById('historyBox');
var elStatsGrid   = document.getElementById('statsGrid');
var elDataDetail  = document.getElementById('dataDetail');
var elLineChart   = document.getElementById('lineChart');
var elToastCont   = document.getElementById('toastContainer');
var elConfetti    = document.getElementById('confetti');
var elBgMusic     = document.getElementById('bgMusic');

/* ==========================================
   LOGIN
========================================= */
elTogglePw.addEventListener('click', function() {
  elPw.type = elPw.type === 'password' ? 'text' : 'password';
});

elLoginBtn.addEventListener('click', doLogin);

elPw.addEventListener('keydown', function(e) {
  if (e.key === 'Enter') doLogin();
});

function doLogin() {
  if (elPw.value === '1269') {
    elLogin.style.display = 'none';
    elApp.style.display = 'block';
    elMusicBtn.style.display = 'block';
    initApp();
  } else {
    var err = LOGIN_ERRORS[loginAttempt % LOGIN_ERRORS.length];
    loginAttempt++;

    // Reset class lalu trigger reflow agar animasi bisa diulang
    elLoginBox.className = 'login-box';
    void elLoginBox.offsetWidth;
    elLoginBox.classList.add(err.cls);

    elLoginError.innerHTML = '<span style="color:' + err.color + '">' + err.msg + '</span>';
    elLoginError.classList.add('show');
    elPw.classList.add('input-err');

    setTimeout(function() {
      elLoginBox.classList.remove(err.cls);
      elPw.classList.remove('input-err');
    }, 700);

    setTimeout(function() {
      elLoginError.classList.remove('show');
    }, 2800);

    elPw.select();
  }
}

/* ==========================================
   NAVIGASI TAB
========================================= */
var navButtons = document.querySelectorAll('#mainNav button');

for (var n = 0; n < navButtons.length; n++) {
  navButtons[n].addEventListener('click', function() {
    var tabId = this.getAttribute('data-tab');
    switchTab(tabId, this);
  });
}

function switchTab(id, btnEl) {
  var sections = document.querySelectorAll('.section');
  for (var i = 0; i < sections.length; i++) {
    sections[i].classList.remove('active');
  }
  document.getElementById('sec-' + id).classList.add('active');

  for (var j = 0; j < navButtons.length; j++) {
    navButtons[j].classList.remove('active');
  }
  btnEl.classList.add('active');

  if (id === 'cal')   drawCalendar();
  if (id === 'rec')   renderRecap();
  if (id === 'his')   renderHistory();
  if (id === 'data')  renderData();
}

/* ==========================================
   INIT APP
========================================= */
function initApp() {
  drawCalendar();
  renderHabitList();
  updateProgress();
  updateStreak();
  showToast('Selamat datang kembali! Semangat hari ini', 'info');
}

/* ==========================================
   CHECKLIST
========================================= */
function renderHabitList() {
  var today = data[todayKey] || createEmptyArray(HABITS.length);
  var html = '';

  for (var i = 0; i < HABITS.length; i++) {
    var h = HABITS[i];
    var isDone = today[i];
    var doneClass = isDone ? ' done' : '';
    var checkMark = isDone ? '\u2713' : '';

    html += '<div class="habit-card' + doneClass + '" data-index="' + i + '" tabindex="0">';
    html += '<div class="habit-check">' + checkMark + '</div>';
    html += '<div class="habit-info">';
    html += '<div class="habit-time">' + h.time + '</div>';
    html += '<div class="habit-name">' + h.name + '</div>';
    html += '</div>';
    html += '<div class="habit-icon" style="background:' + h.bg + '">' + h.icon + '</div>';
    html += '</div>';
  }

  elHabitList.innerHTML = html;

  // Pasang event listener ke setiap kartu
  var cards = elHabitList.querySelectorAll('.habit-card');
  for (var c = 0; c < cards.length; c++) {
    cards[c].addEventListener('click', handleHabitClick);
    cards[c].addEventListener('keydown', function(e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleHabitClick.call(this);
      }
    });
  }
}

function handleHabitClick() {
  var index = parseInt(this.getAttribute('data-index'), 10);
  toggleHabit(index);
}

function toggleHabit(index) {
  if (!data[todayKey]) {
    data[todayKey] = createEmptyArray(HABITS.length);
  }

  // Kalau sudah dicentang, abaikan — tidak bisa dibatalkan
  if (data[todayKey][index]) return;

  data[todayKey][index] = true;
  showToast(HABITS[index].name + ' selesai!', 'success');

  localStorage.setItem('habit', JSON.stringify(data));
  renderHabitList();
  updateProgress();
  updateStreak();

  if (isAllDone(data[todayKey])) {
    setTimeout(function() {
      showToast('Luar biasa! Semua checklist selesai!', 'success');
      launchConfetti();
    }, 300);
  }
}

function updateProgress() {
  var today = data[todayKey] || createEmptyArray(HABITS.length);
  var done = countTrue(today);
  var percent = Math.round((done / HABITS.length) * 100);

  elBatteryFill.style.width = percent + '%';
  elBatteryPct.textContent = percent + '%';
  elBatterySub.textContent = done + ' dari ' + HABITS.length + ' selesai';
}

function updateStreak() {
  var streak = 0;
  var d = new Date();

  while (true) {
    var key = d.toDateString();
    var entry = data[key];
    if (!entry) break;
    if (!isAllDone(entry)) break;
    streak++;
    d.setDate(d.getDate() - 1);
  }

  elStreakBadge.innerHTML = '\u{1F525} ' + streak + ' hari';
}

/* ==========================================
   KALENDER
========================================= */
document.getElementById('calPrev').addEventListener('click', function() {
  calNav(-1);
});

document.getElementById('calNext').addEventListener('click', function() {
  calNav(1);
});

function calNav(dir) {
  calMonth += dir;
  if (calMonth < 0)  { calMonth = 11; calYear--; }
  if (calMonth > 11) { calMonth = 0;  calYear++; }
  drawCalendar();
}

function drawCalendar() {
  elCalLabel.innerHTML = NAMA_BULAN[calMonth] + ' <span class="cal-year">' + calYear + '</span>';

  var daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
  var firstDay = new Date(calYear, calMonth, 1).getDay();

  // Konversi: 0=Minggu -> 6, 1=Senin -> 0, ..., 6=Sabtu -> 5
  if (firstDay === 0) firstDay = 7;
  firstDay = firstDay - 1;

  var now = new Date();
  var html = '';
  var i, d, dateObj, key, isToday, hasData, cls;

  for (i = 0; i < firstDay; i++) {
    html += '<div class="day empty"></div>';
  }

  for (d = 1; d <= daysInMonth; d++) {
    dateObj = new Date(calYear, calMonth, d);
    key = dateObj.toDateString();
    isToday = (d === now.getDate() && calMonth === now.getMonth() && calYear === now.getFullYear());
    hasData = data[key] && hasAnyTrue(data[key]);

    cls = 'day';
    if (isToday) cls += ' today';
    if (hasData)  cls += ' has-data';

    html += '<div class="' + cls + '">' + d + '</div>';
  }

  elCalGrid.innerHTML = html;
}

/* ==========================================
   RECAP HARI INI
========================================= */
function renderRecap() {
  var today = data[todayKey] || createEmptyArray(HABITS.length);
  var done = countTrue(today);
  var percent = Math.round((done / HABITS.length) * 100);

  elRecapDate.textContent = new Date().toLocaleDateString('id-ID', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  });
  elRecapPct.textContent = percent + '%';

  var listHtml = '';
  for (var i = 0; i < HABITS.length; i++) {
    var isDone = today[i];
    var stateClass = isDone ? 'ri-done' : 'ri-pending';
    var icon = isDone ? '\u2705' : '\u2B1C';
    listHtml += '<div class="recap-item ' + stateClass + '">';
    listHtml += '<span class="ri-icon">' + icon + '</span>';
    listHtml += '<span class="ri-name">' + HABITS[i].name + '</span>';
    listHtml += '</div>';
  }
  elRecapList.innerHTML = listHtml;

  var idx = new Date().getDate() % MOTIVASI.length;
  elMotivasi.textContent = '\u201C' + MOTIVASI[idx] + '\u201D';
}

/* ==========================================
   HISTORY
========================================= */
function renderHistory() {
  var keys = Object.keys(data).sort(function(a, b) {
    return new Date(b) - new Date(a);
  });

  if (keys.length === 0) {
    elHistoryBox.innerHTML = '<div class="empty-state"><div class="es-icon">\u{1F4CB}</div><div>Belum ada riwayat.<br>Mulai checklist hari ini!</div></div>';
    return;
  }

  var html = '';
  var lastMonth = '';

  for (var k = 0; k < keys.length; k++) {
    var key = keys[k];
    var entry = data[key];
    var done = countTrue(entry);
    var percent = Math.round((done / HABITS.length) * 100);
    var dateObj = new Date(key);
    var bulanTahun = NAMA_BULAN[dateObj.getMonth()] + ' ' + dateObj.getFullYear();

    if (bulanTahun !== lastMonth) {
      lastMonth = bulanTahun;
      html += '<div class="history-month">' + bulanTahun + '</div>';
    }

    var tanggal = dateObj.toLocaleDateString('id-ID', {
      weekday: 'long', day: '2-digit', month: 'short', year: 'numeric'
    });

    var pClass = percent >= 80 ? 'p-high' : (percent >= 40 ? 'p-mid' : 'p-low');

    var itemsHtml = '';
    for (var i = 0; i < HABITS.length; i++) {
      if (entry[i]) {
        itemsHtml += '<span class="hi-done">\u2705 ' + HABITS[i].name + '</span><br>';
      } else {
        itemsHtml += '<span class="hi-miss">\u9744 ' + HABITS[i].name + '</span><br>';
      }
    }

    html += '<div class="history-item">';
    html += '<div class="hi-top">';
    html += '<span class="hi-date">' + tanggal + '</span>';
    html += '<span class="hi-percent ' + pClass + '">' + percent + '%</span>';
    html += '</div>';
    html += '<div class="hi-items">' + itemsHtml + '</div>';
    html += '</div>';
  }

  elHistoryBox.innerHTML = html;
}

/* ==========================================
   DATA & GRAFIK
========================================= */
function renderData() {
  var keys = Object.keys(data).sort(function(a, b) {
    return new Date(a) - new Date(b);
  });

  var totalHari = keys.length;
  var totalPct = 0;
  var bestPct = 0;
  var perfectDays = 0;
  var chartData = [];

  for (var i = 0; i < keys.length; i++) {
    var entry = data[keys[i]];
    var done = countTrue(entry);
    var pct = Math.round((done / HABITS.length) * 100);
    totalPct += pct;
    if (pct > bestPct) bestPct = pct;
    if (pct === 100) perfectDays++;

    var d = new Date(keys[i]);
    chartData.push({
      date: keys[i],
      pct: pct,
      label: d.getDate() + '/' + (d.getMonth() + 1)
    });
  }

  var avgPct = totalHari > 0 ? Math.round(totalPct / totalHari) : 0;
  if (totalHari === 0) bestPct = 0;

  elStatsGrid.innerHTML =
    '<div class="stat-card"><div class="stat-val green">' + totalHari + '</div><div class="stat-label">Total Hari</div></div>' +
    '<div class="stat-card"><div class="stat-val blue">' + avgPct + '%</div><div class="stat-label">Rata-rata</div></div>' +
    '<div class="stat-card"><div class="stat-val yellow">' + bestPct + '%</div><div class="stat-label">Terbaik</div></div>' +
    '<div class="stat-card"><div class="stat-val red">' + perfectDays + '</div><div class="stat-label">Sempurna</div></div>';

  drawLineChart(chartData);

  var detailHtml = '';
  if (keys.length === 0) {
    detailHtml = '<div class="empty-state"><div class="es-icon">\u{1F4C8}</div><div>Belum ada data.<br>Isi checklist untuk melihat grafik.</div></div>';
  } else {
    for (var j = chartData.length - 1; j >= 0; j--) {
      var c = chartData[j];
      var dObj = new Date(c.date);
      var tgl = dObj.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short' });
      var pCls = c.pct >= 80 ? 'high' : (c.pct >= 40 ? 'mid' : 'low');
      detailHtml += '<div class="data-row">';
      detailHtml += '<span class="dr-date">' + tgl + '</span>';
      detailHtml += '<div class="dr-bar-wrap"><div class="dr-bar" style="width:' + c.pct + '%"></div></div>';
      detailHtml += '<span class="dr-pct ' + pCls + '">' + c.pct + '%</span>';
      detailHtml += '</div>';
    }
  }
  elDataDetail.innerHTML = detailHtml;
}

function drawLineChart(chartData) {
  var ctx = elLineChart.getContext('2d');
  var dpr = window.devicePixelRatio || 1;
  var rect = elLineChart.getBoundingClientRect();

  elLineChart.width = rect.width * dpr;
  elLineChart.height = rect.height * dpr;
  ctx.scale(dpr, dpr);

  var W = rect.width;
  var H = rect.height;
  var padL = 36, padR = 12, padT = 16, padB = 28;
  var cW = W - padL - padR;
  var cH = H - padT - padB;

  ctx.clearRect(0, 0, W, H);

  if (chartData.length === 0) {
    ctx.fillStyle = '#5a6a85';
    ctx.font = '13px Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Belum ada data untuk ditampilkan', W / 2, H / 2);
    return;
  }

  // Batasi 30 titik terakhir
  if (chartData.length > 30) {
    chartData = chartData.slice(chartData.length - 30);
  }

  var n = chartData.length;

  // Grid horizontal
  ctx.strokeStyle = 'rgba(255,255,255,0.05)';
  ctx.lineWidth = 1;
  ctx.font = '10px Segoe UI, sans-serif';
  ctx.fillStyle = '#5a6a85';
  ctx.textAlign = 'right';

  for (var g = 0; g <= 4; g++) {
    var gVal = g * 25;
    var gY = padT + cH - (gVal / 100) * cH;
    ctx.beginPath();
    ctx.moveTo(padL, gY);
    ctx.lineTo(W - padR, gY);
    ctx.stroke();
    ctx.fillText(gVal + '%', padL - 6, gY + 3);
  }

  // Hitung posisi titik
  var points = [];
  for (var i = 0; i < n; i++) {
    var x = padL;
    if (n > 1) x = padL + (i / (n - 1)) * cW;
    var y = padT + cH - (chartData[i].pct / 100) * cH;
    points.push({ x: x, y: y, pct: chartData[i].pct, label: chartData[i].label });
  }

  // Area fill
  var grad = ctx.createLinearGradient(0, padT, 0, padT + cH);
  grad.addColorStop(0, 'rgba(34,197,94,0.25)');
  grad.addColorStop(1, 'rgba(34,197,94,0.0)');

  ctx.beginPath();
  ctx.moveTo(points[0].x, padT + cH);
  for (var a = 0; a < points.length; a++) {
    if (a === 0) {
      ctx.lineTo(points[a].x, points[a].y);
    } else {
      var cpx = (points[a - 1].x + points[a].x) / 2;
      ctx.bezierCurveTo(cpx, points[a - 1].y, cpx, points[a].y, points[a].x, points[a].y);
    }
  }
  ctx.lineTo(points[points.length - 1].x, padT + cH);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();

  // Garis
  var lineGrad = ctx.createLinearGradient(padL, 0, W - padR, 0);
  lineGrad.addColorStop(0, '#22c55e');
  lineGrad.addColorStop(1, '#0ea5e9');

  ctx.beginPath();
  for (var l = 0; l < points.length; l++) {
    if (l === 0) {
      ctx.moveTo(points[l].x, points[l].y);
    } else {
      var cx = (points[l - 1].x + points[l].x) / 2;
      ctx.bezierCurveTo(cx, points[l - 1].y, cx, points[l].y, points[l].x, points[l].y);
    }
  }
  ctx.strokeStyle = lineGrad;
  ctx.lineWidth = 2.5;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.stroke();

  // Titik data
  for (var p = 0; p < points.length; p++) {
    var pt = points[p];

    // Glow luar
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 6, 0, Math.PI * 2);
    ctx.fillStyle = pt.pct === 100 ? 'rgba(34,197,94,0.2)' : 'rgba(14,165,233,0.15)';
    ctx.fill();

    // Titik dalam
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 3.5, 0, Math.PI * 2);
    ctx.fillStyle = pt.pct === 100 ? '#22c55e' : '#0ea5e9';
    ctx.fill();

    // Label tanggal (selang-seling jika banyak)
    var showLabel = false;
    if (n <= 10) showLabel = true;
    else if (n <= 20) showLabel = (p % 2 === 0);
    else showLabel = (p % 4 === 0 || p === n - 1);

    if (showLabel) {
      ctx.fillStyle = '#5a6a85';
      ctx.font = '9px Segoe UI, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(pt.label, pt.x, padT + cH + 16);
    }

    // Label persen (jika sedikit)
    if (n <= 14) {
      ctx.fillStyle = '#eef2f7';
      ctx.font = 'bold 9px Segoe UI, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(pt.pct + '%', pt.x, pt.y - 10);
    }
  }
}

/* ==========================================
   TOAST
========================================= */
function showToast(message, type) {
  type = type || 'info';
  var icons = { success: '\u2705', info: '\u2139\uFE0F' };
  var toast = document.createElement('div');
  toast.className = 'toast toast-' + type;
  toast.innerHTML = '<span class="t-icon">' + (icons[type] || '\u2139\uFE0F') + '</span><span>' + message + '</span>';
  elToastCont.appendChild(toast);

  setTimeout(function() {
    toast.classList.add('out');
    setTimeout(function() { toast.remove(); }, 300);
  }, 2800);
}

/* ==========================================
   CONFETTI
========================================= */
function launchConfetti() {
  var ctx = elConfetti.getContext('2d');
  elConfetti.width = window.innerWidth;
  elConfetti.height = window.innerHeight;

  var colors = ['#22c55e','#4ade80','#0ea5e9','#38bdf8','#f59e0b','#fbbf24','#a855f7','#ef4444'];
  var particles = [];

  for (var i = 0; i < 120; i++) {
    particles.push({
      x: elConfetti.width / 2 + (Math.random() - 0.5) * 200,
      y: elConfetti.height / 2,
      vx: (Math.random() - 0.5) * 14,
      vy: Math.random() * -16 - 4,
      w: Math.random() * 8 + 4,
      h: Math.random() * 6 + 3,
      color: colors[Math.floor(Math.random() * colors.length)],
      rotation: Math.random() * 360,
      rotSpeed: (Math.random() - 0.5) * 12,
      gravity: 0.25 + Math.random() * 0.15,
      alpha: 1
    });
  }

  var frame = 0;

  function animate() {
    ctx.clearRect(0, 0, elConfetti.width, elConfetti.height);
    var alive = false;

    for (var p = 0; p < particles.length; p++) {
      var pt = particles[p];
      pt.x += pt.vx;
      pt.vy += pt.gravity;
      pt.y += pt.vy;
      pt.rotation += pt.rotSpeed;
      pt.alpha -= 0.008;

      if (pt.alpha > 0) {
        alive = true;
        ctx.save();
        ctx.translate(pt.x, pt.y);
        ctx.rotate((pt.rotation * Math.PI) / 180);
        ctx.globalAlpha = Math.max(0, pt.alpha);
        ctx.fillStyle = pt.color;
        ctx.fillRect(-pt.w / 2, -pt.h / 2, pt.w, pt.h);
        ctx.restore();
      }
    }

    frame++;
    if (alive && frame < 180) {
      requestAnimationFrame(animate);
    } else {
      ctx.clearRect(0, 0, elConfetti.width, elConfetti.height);
    }
  }

  animate();
}

/* ==========================================
   MUSIK
========================================= */
var musicIndex = 0;
var musicPlaying = false;
var musicList = ['music1.mp3','music2.mp3','music3.mp3','music4.mp3','music5.mp3'];

elMusicBtn.addEventListener('click', function() {
  if (!musicPlaying) {
    musicIndex = 0;
    elBgMusic.src = musicList[musicIndex];
    elBgMusic.play().catch(function() {});
    musicPlaying = true;
    elMusicBtn.innerHTML = '\u{1F3B6}1';
    elMusicBtn.classList.add('playing');
    return;
  }

  musicIndex++;
  if (musicIndex < musicList.length) {
    elBgMusic.src = musicList[musicIndex];
    elBgMusic.play().catch(function() {});
    elMusicBtn.innerHTML = '\u{1F3B6}' + (musicIndex + 1);
  } else {
    elBgMusic.pause();
    elBgMusic.currentTime = 0;
    musicPlaying = false;
    musicIndex = 0;
    elMusicBtn.innerHTML = '\u{1F3B5}';
    elMusicBtn.classList.remove('playing');
  }
});

/* ==========================================
   RESIZE
========================================= */
window.addEventListener('resize', function() {
  elConfetti.width = window.innerWidth;
  elConfetti.height = window.innerHeight;
  if (document.getElementById('sec-data').classList.contains('active')) {
    renderData();
  }
});

/* ==========================================
   FUNGSI UTILITAS
========================================= */
function createEmptyArray(length) {
  var arr = [];
  for (var i = 0; i < length; i++) arr.push(false);
  return arr;
}

function countTrue(arr) {
  var count = 0;
  for (var i = 0; i < arr.length; i++) {
    if (arr[i]) count++;
  }
  return count;
}

function hasAnyTrue(arr) {
  for (var i = 0; i < arr.length; i++) {
    if (arr[i]) return true;
  }
  return false;
}

function isAllDone(arr) {
  for (var i = 0; i < arr.length; i++) {
    if (!arr[i]) return false;
  }
  return true;
}