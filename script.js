const defaultConfig = {
  quiz_title: "🌟 Kuis Toleransi Pancasila 🌟",
  theme_subtitle: "Tema: Menghargai Perbedaan",
  background_color: "#1e3a5f",
  surface_color: "#ffffff",
  text_color: "#1e3a5f",
  primary_action: "#f59e0b",
  secondary_action: "#3b82f6"
};

let config = { ...defaultConfig };
let isFullscreen = false;

const quizData = [
  {
    id: 1,
    situation: "Temanmu yang beragama lain sedang merayakan hari besar agamanya",
    answer: "Mengucapkan selamat dan menghormati perayaannya",
    answerId: "a1"
  },
  {
    id: 2,
    situation: "Ada teman baru di kelas yang berasal dari daerah berbeda",
    answer: "Menyambut dengan ramah dan mengajaknya berkenalan",
    answerId: "a2"
  },
  {
    id: 3,
    situation: "Temanmu memiliki pendapat yang berbeda denganmu saat diskusi kelompok",
    answer: "Mendengarkan pendapatnya dengan baik dan berdiskusi dengan sopan",
    answerId: "a3"
  },
  {
    id: 4,
    situation: "Ada teman yang kesulitan karena memiliki keterbatasan fisik",
    answer: "Membantu dengan tulus tanpa membeda-bedakan",
    answerId: "a4"
  },
  {
    id: 5,
    situation: "Temanmu memakai pakaian adat yang berbeda saat acara sekolah",
    answer: "Memuji keindahan budayanya dan ingin belajar tentang adat tersebut",
    answerId: "a5"
  }
];

function shuffleArray(array) {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

let gameState = {
  screen: 'start',
  player1: { name: '', score: 0, selected: null, connections: [], usedSituations: [], usedAnswers: [], completed: false },
  player2: { name: '', score: 0, selected: null, connections: [], usedSituations: [], usedAnswers: [], completed: false },
  shuffledSituations1: [],
  shuffledAnswers1: [],
  shuffledSituations2: [],
  shuffledAnswers2: [],
  timeRemaining: 600,
  timerInterval: null,
  endReason: ''
};

function playSound(soundId) {
  const audio = document.getElementById(soundId);
  if (audio) {
    audio.currentTime = 0;
    audio.play().catch(error => {
      console.log('Audio tidak bisa diputar:', error);
    });
  }
}

function initializeGame() {
  gameState.player1.score = 0;
  gameState.player2.score = 0;
  gameState.player1.selected = null;
  gameState.player2.selected = null;
  gameState.player1.connections = [];
  gameState.player2.connections = [];
  gameState.player1.usedSituations = [];
  gameState.player2.usedSituations = [];
  gameState.player1.usedAnswers = [];
  gameState.player2.usedAnswers = [];
  gameState.player1.completed = false;
  gameState.player2.completed = false;
  gameState.shuffledSituations1 = shuffleArray(quizData);
  gameState.shuffledAnswers1 = shuffleArray(quizData.map(q => ({ answerId: q.answerId, answer: q.answer, correctId: q.id })));
  gameState.shuffledSituations2 = shuffleArray(quizData);
  gameState.shuffledAnswers2 = shuffleArray(quizData.map(q => ({ answerId: q.answerId, answer: q.answer, correctId: q.id })));
  gameState.timeRemaining = 600;
  gameState.endReason = '';

  if (gameState.timerInterval) {
    clearInterval(gameState.timerInterval);
  }

  startTimer();
}

function startTimer() {
  gameState.timerInterval = setInterval(() => {
    gameState.timeRemaining--;
    updateTimerDisplay();

    if (gameState.timeRemaining <= 0) {
      clearInterval(gameState.timerInterval);
      gameState.endReason = 'time_up';
      gameState.screen = 'end';
      render();
    }
  }, 1000);
}

function updateTimerDisplay() {
  const timerElement = document.getElementById('timer');
  if (timerElement) {
    const minutes = String(Math.floor(gameState.timeRemaining / 60)).padStart(2, '0');
    const seconds = String(gameState.timeRemaining % 60).padStart(2, '0');
    timerElement.textContent = `${minutes}:${seconds}`;

    const timerDisplay = timerElement.closest('.timer-display');
    if (timerDisplay) {
      if (gameState.timeRemaining < 60) {
        timerDisplay.classList.add('warning');
      } else {
        timerDisplay.classList.remove('warning');
      }
    }
  }
}

function checkGameEnd() {
  if (gameState.player1.connections.length === 5 && !gameState.player1.completed) {
    gameState.player1.completed = true;
  }
  if (gameState.player2.connections.length === 5 && !gameState.player2.completed) {
    gameState.player2.completed = true;
  }

  if (gameState.player1.connections.length === 5 && gameState.player2.connections.length === 5) {
    clearInterval(gameState.timerInterval);
    gameState.endReason = 'both_completed';
    gameState.screen = 'end';
    return true;
  }

  if (gameState.player1.completed && gameState.player1.score < gameState.player2.score) {
    clearInterval(gameState.timerInterval);
    gameState.endReason = 'score_check';
    gameState.screen = 'end';
    return true;
  }

  if (gameState.player2.completed && gameState.player2.score < gameState.player1.score) {
    clearInterval(gameState.timerInterval);
    gameState.endReason = 'score_check';
    gameState.screen = 'end';
    return true;
  }

  return false;
}

function render() {
  const app = document.getElementById('app');

  if (gameState.screen === 'start') {
    renderStartScreen(app);
  } else if (gameState.screen === 'game') {
    renderGameScreen(app);
  } else if (gameState.screen === 'end') {
    renderEndScreen(app);
  }
}

function renderStartScreen(app) {
  app.innerHTML = `
    <div class="w-full h-full min-h-full flex flex-col items-center justify-center p-8" style="background: linear-gradient(135deg, ${config.background_color} 0%, #2d4a6f 50%, ${config.background_color} 100%);">
      <div class="text-center mb-8">
        <h1 id="main-title" class="text-4xl md:text-5xl font-black text-white mb-4 drop-shadow-lg">${config.quiz_title}</h1>
        <p id="subtitle" class="text-xl md:text-2xl font-semibold" style="color: ${config.primary_action};">${config.theme_subtitle}</p>
        <p class="text-white text-lg mt-2 opacity-80">Pertandingan 2 Pemain 🎮</p>
      </div>

      <div class="flex flex-col md:flex-row gap-8 mb-8">
        <div class="bg-white rounded-3xl p-8 shadow-2xl transform hover:scale-105 transition-all" style="min-width: 280px;">
          <div class="text-center mb-4">
            <span class="text-6xl">👤</span>
            <h2 class="text-2xl font-bold mt-2" style="color: ${config.secondary_action};">Pemain 1</h2>
          </div>
          <input 
            type="text" 
            id="player1-name" 
            placeholder="Ketik namamu di sini..."
            class="w-full px-4 py-3 text-lg border-3 rounded-xl focus:outline-none focus:ring-4 text-center font-semibold"
            style="border-color: ${config.secondary_action}; color: ${config.text_color};"
            maxlength="15"
          >
        </div>

        <div class="flex items-center justify-center">
          <div class="w-20 h-20 rounded-full flex items-center justify-center text-3xl font-black text-white shadow-xl" style="background: linear-gradient(135deg, ${config.primary_action}, #d97706);">
            VS
          </div>
        </div>

        <div class="bg-white rounded-3xl p-8 shadow-2xl transform hover:scale-105 transition-all" style="min-width: 280px;">
          <div class="text-center mb-4">
            <span class="text-6xl">👤</span>
            <h2 class="text-2xl font-bold mt-2" style="color: ${config.primary_action};">Pemain 2</h2>
          </div>
          <input 
            type="text" 
            id="player2-name" 
            placeholder="Ketik namamu di sini..."
            class="w-full px-4 py-3 text-lg border-3 rounded-xl focus:outline-none focus:ring-4 text-center font-semibold"
            style="border-color: ${config.primary_action}; color: ${config.text_color};"
            maxlength="15"
          >
        </div>
      </div>

      <button 
        id="start-btn"
        onclick="startGame()"
        class="px-12 py-4 text-2xl font-black text-white rounded-full shadow-2xl transform hover:scale-110 transition-all"
        style="background: linear-gradient(135deg, ${config.primary_action}, #d97706);"
      >
        🚀 MULAI BERMAIN! 🚀
      </button>

      <p id="error-msg" class="text-red-300 mt-4 text-lg font-semibold hidden">⚠️ Kedua pemain harus mengisi nama dulu ya!</p>

      <div class="mt-8 text-white text-center opacity-80">
        <p class="text-lg">📌 Cara Bermain:</p>
        <p>Cocokkan situasi di kiri dengan sikap yang tepat di kanan!</p>
        <p>Klik kotak situasi, lalu klik kotak jawaban yang sesuai.</p>
        <p class="mt-2 font-semibold">⏱️ Waktu pengerjaan: 10 menit</p>
      </div>
    </div>
  `;
}

function renderGameScreen(app) {
  app.innerHTML = `
    <div class="w-full h-full min-h-full flex flex-col" style="background: linear-gradient(135deg, ${config.background_color} 0%, #2d4a6f 100%);">
      <div class="w-full py-2 px-4 flex items-center justify-between" style="background: linear-gradient(135deg, #1a2f4a, #2d4a6f);">
        <h1 id="game-title" class="text-lg md:text-xl font-bold text-white flex-1 text-center">${config.quiz_title}</h1>
        <div class="flex gap-2">
          <button 
            onclick="toggleFullscreen()"
            class="fullscreen-btn px-4 py-2 text-sm font-bold text-white rounded-lg shadow-lg"
            style="background: linear-gradient(135deg, ${config.secondary_action}, #2563eb);"
            title="Fullscreen"
          >
            ${isFullscreen ? '🔲' : '🔳'}
          </button>
          <button 
            onclick="stopTimerAndReset()"
            class="px-4 py-2 text-sm font-bold text-white rounded-lg shadow-lg transform hover:scale-105 transition-all"
            style="background: linear-gradient(135deg, #8b5cf6, #7c3aed);"
          >
            🔄 Main Lagi
          </button>
        </div>
      </div>

      <div class="flex justify-center items-center gap-2 py-2 px-4 flex-wrap">
        <div class="score-card flex items-center gap-3 px-6 py-2 rounded-full shadow-lg" style="background: linear-gradient(135deg, ${config.secondary_action}, #2563eb);">
          <span class="text-white font-bold text-sm md:text-lg">${gameState.player1.name}</span>
          <span class="text-2xl md:text-3xl font-black text-yellow-300" id="score1">${gameState.player1.score}</span>
        </div>

        <div class="timer-display flex items-center gap-2 px-6 py-2 rounded-full shadow-lg" style="background: linear-gradient(135deg, #ef4444, #dc2626);">
          <span class="text-white text-lg md:text-2xl font-black">⏱️</span>
          <span class="text-white text-2xl md:text-3xl font-black" id="timer">${String(Math.floor(gameState.timeRemaining / 60)).padStart(2, '0')}:${String(gameState.timeRemaining % 60).padStart(2, '0')}</span>
        </div>

        <div class="w-10 h-10 md:w-12 md:h-12 rounded-full flex items-center justify-center text-sm md:text-lg font-black text-white" style="background: linear-gradient(135deg, ${config.primary_action}, #d97706);">
          VS
        </div>
        <div class="score-card flex items-center gap-3 px-6 py-2 rounded-full shadow-lg" style="background: linear-gradient(135deg, ${config.primary_action}, #d97706);">
          <span class="text-2xl md:text-3xl font-black text-yellow-300" id="score2">${gameState.player2.score}</span>
          <span class="text-white font-bold text-sm md:text-lg">${gameState.player2.name}</span>
        </div>
      </div>

      <div class="flex-1 flex relative overflow-hidden">
        <div class="w-1/2 p-2 md:p-3 player-area" style="background: rgba(59, 130, 246, 0.1);">
          <div class="text-center mb-2">
            <span class="inline-block px-2 md:px-4 py-1 rounded-full text-white font-bold text-xs md:text-sm" style="background: ${config.secondary_action};">
              🎮 ${gameState.player1.name}
            </span>
          </div>
          <div class="flex gap-4 md:gap-8 h-full relative">
            <div class="flex-1 flex flex-col gap-3 md:gap-6" id="situations1">
              ${gameState.shuffledSituations1.map((q, idx) => `
                <div 
                  class="quiz-box p-2 md:p-4 rounded-2xl flex items-center justify-center text-center font-semibold leading-tight ${gameState.player1.usedSituations.includes(q.id) ? 'disabled' : ''} ${gameState.player1.selected?.type === 'situation' && gameState.player1.selected?.id === q.id ? 'selected' : ''}"
                  style="background: ${config.surface_color}; color: ${config.text_color}; border: 3px solid transparent; height: 100px; min-height: 100px;"
                  data-player="1"
                  data-type="situation"
                  data-id="${q.id}"
                  data-idx="${idx}"
                  onclick="selectBox(this)"
                >
                  <span style="font-size: clamp(9px, 1.5vw, 12px);">${q.situation}</span>
                </div>
              `).join('')}
            </div>
            <div class="flex-1 flex flex-col gap-3 md:gap-6" id="answers1">
              ${gameState.shuffledAnswers1.map((a, idx) => `
                <div 
                  class="quiz-box p-2 md:p-4 rounded-2xl flex items-center justify-center text-center font-semibold leading-tight ${gameState.player1.usedAnswers.includes(a.answerId) ? 'disabled' : ''} ${gameState.player1.selected?.type === 'answer' && gameState.player1.selected?.answerId === a.answerId ? 'selected' : ''}"
                  style="background: ${config.surface_color}; color: ${config.text_color}; border: 3px solid transparent; height: 100px; min-height: 100px;"
                  data-player="1"
                  data-type="answer"
                  data-answer-id="${a.answerId}"
                  data-correct-id="${a.correctId}"
                  data-idx="${idx}"
                  onclick="selectBox(this)"
                >
                  <span style="font-size: clamp(9px, 1.5vw, 12px);">${a.answer}</span>
                </div>
              `).join('')}
            </div>
            <svg class="absolute inset-0 pointer-events-none" id="lines1" style="z-index: 10;"></svg>
          </div>
        </div>

        <div class="w-2 divider-line"></div>

        <div class="w-1/2 p-2 md:p-3 player-area" style="background: rgba(245, 158, 11, 0.1);">
          <div class="text-center mb-2">
            <span class="inline-block px-2 md:px-4 py-1 rounded-full text-white font-bold text-xs md:text-sm" style="background: ${config.primary_action};">
              🎮 ${gameState.player2.name}
            </span>
          </div>
          <div class="flex gap-4 md:gap-8 h-full relative">
            <div class="flex-1 flex flex-col gap-3 md:gap-6" id="situations2">
              ${gameState.shuffledSituations2.map((q, idx) => `
                <div 
                  class="quiz-box p-2 md:p-4 rounded-2xl flex items-center justify-center text-center font-semibold leading-tight ${gameState.player2.usedSituations.includes(q.id) ? 'disabled' : ''} ${gameState.player2.selected?.type === 'situation' && gameState.player2.selected?.id === q.id ? 'selected' : ''}"
                  style="background: ${config.surface_color}; color: ${config.text_color}; border: 3px solid transparent; height: 100px; min-height: 100px;"
                  data-player="2"
                  data-type="situation"
                  data-id="${q.id}"
                  data-idx="${idx}"
                  onclick="selectBox(this)"
                >
                  <span style="font-size: clamp(9px, 1.5vw, 12px);">${q.situation}</span>
                </div>
              `).join('')}
            </div>
            <div class="flex-1 flex flex-col gap-3 md:gap-6" id="answers2">
              ${gameState.shuffledAnswers2.map((a, idx) => `
                <div 
                  class="quiz-box p-2 md:p-4 rounded-2xl flex items-center justify-center text-center font-semibold leading-tight ${gameState.player2.usedAnswers.includes(a.answerId) ? 'disabled' : ''} ${gameState.player2.selected?.type === 'answer' && gameState.player2.selected?.answerId === a.answerId ? 'selected' : ''}"
                  style="background: ${config.surface_color}; color: ${config.text_color}; border: 3px solid transparent; height: 100px; min-height: 100px;"
                  data-player="2"
                  data-type="answer"
                  data-answer-id="${a.answerId}"
                  data-correct-id="${a.correctId}"
                  data-idx="${idx}"
                  onclick="selectBox(this)"
                >
                  <span style="font-size: clamp(9px, 1.5vw, 12px);">${a.answer}</span>
                </div>
              `).join('')}
            </div>
            <svg class="absolute inset-0 pointer-events-none" id="lines2" style="z-index: 10;"></svg>
          </div>
        </div>
      </div>
    </div>
  `;

  setTimeout(() => {
    redrawConnections(1);
    redrawConnections(2);
  }, 100);
}

function renderEndScreen(app) {
  const winner = gameState.player1.score > gameState.player2.score ? gameState.player1.name :
                 gameState.player2.score > gameState.player1.score ? gameState.player2.name : 'Seri!';
  const isDraw = gameState.player1.score === gameState.player2.score;
  let endMessage = '🎉 PERMAINAN SELESAI! 🎉';

  if (gameState.endReason === 'time_up') {
    endMessage = '⏰ WAKTU HABIS! ⏰';
  } else if (gameState.endReason === 'score_check') {
    endMessage = '🏁 PERMAINAN BERAKHIR! 🏁';
  }

  // Mainkan audio saat layar akhir muncul
  setTimeout(() => {
    if (isDraw) {
      playSound('audio-seri');
    } else {
      playSound('audio-juara');
    }
  }, 500);

  app.innerHTML = `
    <div class="w-full h-full min-h-full flex flex-col items-center justify-center p-4 md:p-8" style="background: linear-gradient(135deg, ${config.background_color} 0%, #2d4a6f 50%, ${config.background_color} 100%);">
      <div class="absolute top-4 right-4 flex gap-2">
        <button 
          onclick="toggleFullscreen()"
          class="fullscreen-btn px-3 md:px-4 py-2 text-xs md:text-sm font-bold text-white rounded-lg shadow-lg"
          style="background: linear-gradient(135deg, ${config.secondary_action}, #2563eb);"
          title="Fullscreen"
        >
          ${isFullscreen ? '🔲' : '🔳'}
        </button>
        <button 
          onclick="backToStart()"
          class="px-3 md:px-4 py-2 text-xs md:text-sm font-bold text-white rounded-lg shadow-lg transform hover:scale-105 transition-all"
          style="background: linear-gradient(135deg, #8b5cf6, #7c3aed);"
        >
          🔄 Main Lagi
        </button>
      </div>

      <div class="text-center mb-4 md:mb-8">
        <h1 class="text-3xl md:text-5xl font-black text-white mb-2 md:mb-4">${endMessage}</h1>
        <div class="winner-announce inline-block px-4 md:px-8 py-2 md:py-4 rounded-2xl text-2xl md:text-4xl font-black text-white mb-4 md:mb-6" style="background: linear-gradient(135deg, ${config.primary_action}, #d97706);">
          ${isDraw ? '🤝 SERI! 🤝' : `<span class="trophy-icon">🏆</span> ${winner} MENANG! <span class="trophy-icon">🏆</span>`}
        </div>
      </div>

      <div class="flex flex-col md:flex-row gap-4 md:gap-8">
        <div class="end-screen-card bg-white rounded-3xl p-6 md:p-8 shadow-2xl text-center" style="min-width: 220px;">
          <span class="text-5xl md:text-6xl">🥇</span>
          <h2 class="text-xl md:text-2xl font-bold mt-2" style="color: ${config.secondary_action};">${gameState.player1.name}</h2>
          <p class="text-4xl md:text-5xl font-black mt-4" style="color: ${config.text_color};">${gameState.player1.score}</p>
          <p class="text-gray-500 font-semibold">Poin</p>
        </div>

        <div class="end-screen-card bg-white rounded-3xl p-6 md:p-8 shadow-2xl text-center" style="min-width: 220px;">
          <span class="text-5xl md:text-6xl">🥇</span>
          <h2 class="text-xl md:text-2xl font-bold mt-2" style="color: ${config.primary_action};">${gameState.player2.name}</h2>
          <p class="text-4xl md:text-5xl font-black mt-4" style="color: ${config.text_color};">${gameState.player2.score}</p>
          <p class="text-gray-500 font-semibold">Poin</p>
        </div>
      </div>

      <div class="mt-6 md:mt-8 text-white text-center">
        <p class="text-lg md:text-xl">🌟 Hebat! Kalian sudah belajar tentang toleransi! 🌟</p>
        <p class="text-base md:text-lg opacity-80 mt-2">Ingat, menghargai perbedaan membuat kita semakin kuat bersama!</p>
      </div>
    </div>
  `;
}

function startGame() {
  const name1 = document.getElementById('player1-name').value.trim();
  const name2 = document.getElementById('player2-name').value.trim();
  const errorMsg = document.getElementById('error-msg');

  if (!name1 || !name2) {
    errorMsg.classList.remove('hidden');
    return;
  }

  gameState.player1.name = name1;
  gameState.player2.name = name2;
  initializeGame();
  gameState.screen = 'game';
  render();
}

function selectBox(element) {
  const player = parseInt(element.dataset.player);
  const type = element.dataset.type;
  const playerState = player === 1 ? gameState.player1 : gameState.player2;

  if (element.classList.contains('disabled')) return;

  if (type === 'situation') {
    const id = parseInt(element.dataset.id);
    if (playerState.selected?.type === 'situation') {
      playerState.selected = null;
    } else if (playerState.selected?.type === 'answer') {
      makeConnection(player, { type: 'situation', id, element }, playerState.selected);
    } else {
      playerState.selected = { type: 'situation', id, element };
    }
  } else {
    const answerId = element.dataset.answerId;
    const correctId = parseInt(element.dataset.correctId);
    if (playerState.selected?.type === 'answer') {
      playerState.selected = null;
    } else if (playerState.selected?.type === 'situation') {
      makeConnection(player, playerState.selected, { type: 'answer', answerId, correctId, element });
    } else {
      playerState.selected = { type: 'answer', answerId, correctId, element };
    }
  }

  render();
}

function makeConnection(player, situation, answer) {
  const playerState = player === 1 ? gameState.player1 : gameState.player2;
  const isCorrect = situation.id === answer.correctId;

  playerState.usedSituations.push(situation.id);
  playerState.usedAnswers.push(answer.answerId);

  playerState.connections.push({
    situationId: situation.id,
    answerId: answer.answerId,
    isCorrect
  });

  if (isCorrect) {
    playerState.score += 10;
    // Mainkan audio jawaban benar
    playSound('audio-benar');
  } else {
    // Mainkan audio jawaban salah
    playSound('audio-salah');
  }

  playerState.selected = null;

  if (checkGameEnd()) {
    setTimeout(() => {
      render();
    }, 500);
  }
}

function redrawConnections(player) {
  const playerState = player === 1 ? gameState.player1 : gameState.player2;
  const svg = document.getElementById(`lines${player}`);
  if (!svg) return;

  const container = svg.parentElement;
  const containerRect = container.getBoundingClientRect();

  svg.innerHTML = '';
  svg.setAttribute('width', containerRect.width);
  svg.setAttribute('height', containerRect.height);
  svg.setAttribute('viewBox', `0 0 ${containerRect.width} ${containerRect.height}`);

  playerState.connections.forEach(conn => {
    const sitElement = document.querySelector(`[data-player="${player}"][data-type="situation"][data-id="${conn.situationId}"]`);
    const ansElement = document.querySelector(`[data-player="${player}"][data-type="answer"][data-answer-id="${conn.answerId}"]`);

    if (sitElement && ansElement) {
      const sitRect = sitElement.getBoundingClientRect();
      const ansRect = ansElement.getBoundingClientRect();

      const x1 = sitRect.right - containerRect.left;
      const y1 = sitRect.top + sitRect.height / 2 - containerRect.top;
      const x2 = ansRect.left - containerRect.left;
      const y2 = ansRect.top + ansRect.height / 2 - containerRect.top;

      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.setAttribute('x1', x1);
      line.setAttribute('y1', y1);
      line.setAttribute('x2', x2);
      line.setAttribute('y2', y2);
      line.setAttribute('class', 'connection-line');
      line.setAttribute('stroke', conn.isCorrect ? '#10b981' : '#ef4444');
      svg.appendChild(line);

      if (conn.isCorrect) {
        sitElement.classList.add('correct');
        ansElement.classList.add('correct');
      } else {
        sitElement.classList.add('wrong');
        ansElement.classList.add('wrong');
      }
    }
  });
}

function toggleFullscreen() {
  isFullscreen = !isFullscreen;
  const app = document.getElementById('app');

  if (isFullscreen) {
    app.style.position = 'fixed';
    app.style.top = '0';
    app.style.left = '0';
    app.style.width = '100vw';
    app.style.height = '100vh';
    app.style.zIndex = '9999';
  } else {
    app.style.position = 'static';
    app.style.width = '100%';
    app.style.height = 'auto';
  }

  render();
}

function stopTimerAndReset() {
  clearInterval(gameState.timerInterval);
  resetGame();
}

function resetGame() {
  isFullscreen = false;
  initializeGame();
  gameState.screen = 'game';
  render();
}

function backToStart() {
  clearInterval(gameState.timerInterval);
  isFullscreen = false;
  gameState.screen = 'start';
  render();
}

// Initialize the app
window.addEventListener('DOMContentLoaded', () => {
  render();
});