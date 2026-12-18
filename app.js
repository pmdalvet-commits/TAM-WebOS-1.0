### 2. Salve na mesma pasta como `app.js`

```javascript
let topZ = 10;

const titles = {
  'win-ai': '✦ TAM AI',
  'win-notes': '📝 Anotações',
  'win-calc': '🧮 Calculadora'
};

function startBoot() {
  const screen = document.getElementById('boot-screen');
  const post = document.getElementById('boot-post');
  const splash = document.getElementById('boot-splash');
  const bar = document.getElementById('boot-bar');
  const status = document.getElementById('boot-status');

  screen.classList.remove('hidden');
  splash.classList.remove('show');
  post.textContent = '';
  bar.style.width = '0%';

  const logs = [
    'TAMWebOS FIRMWARE v1.0 — THE AI-MADE WEBOS... [OK]',
    'ALLOCATING VIRTUAL WORKSPACE MEMORY... [OK]',
    'LOADING WINDOW COMPOSITOR... [OK]'
  ];

  logs.forEach((line, idx) => {
    setTimeout(() => {
      post.textContent += line + '\n';
    }, idx * 350);
  });

  setTimeout(() => {
    post.textContent = '';
    splash.classList.add('show');
    bar.style.width = '35%';
    status.textContent = 'Carregando módulos de interface...';
  }, 1250);

  setTimeout(() => {
    bar.style.width = '75%';
    status.textContent = 'Sincronizando TAM AI...';
  }, 1900);

  setTimeout(() => {
    bar.style.width = '100%';
    status.textContent = 'Pronto.';
  }, 2500);

  setTimeout(() => {
    screen.classList.add('hidden');
    openWin('win-ai');
  }, 3000);
}

window.onload = () => {
  startBoot();
  const saved = localStorage.getItem('tamwebos_notes');
  if (saved) document.getElementById('notes-text').value = saved;
  document.getElementById('notes-text').addEventListener('input', e => {
    localStorage.setItem('tamwebos_notes', e.target.value);
  });
};

setInterval(() => {
  document.getElementById('clock').textContent = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}, 1000);

function focusWin(id) {
  topZ++;
  document.getElementById(id).style.zIndex = topZ;
  updateTaskbar(id);
}

function openWin(id) {
  const win = document.getElementById(id);
  win.style.display = 'flex';
  focusWin(id);
}

function minWin(id) {
  document.getElementById(id).style.display = 'none';
  updateTaskbar();
}

function maxWin(id) {
  document.getElementById(id).classList.toggle('maximized');
  focusWin(id);
}

function closeWin(id) {
  const win = document.getElementById(id);
  win.style.display = 'none';
  win.classList.remove('maximized');
  updateTaskbar();
}

function updateTaskbar(activeId) {
  const container = document.getElementById('task-items');
  container.innerHTML = '';
  Object.keys(titles).forEach(id => {
    const win = document.getElementById(id);
    if (win.style.display === 'flex') {
      const btn = document.createElement('button');
      btn.className = 'task-tab' + (id === activeId ? ' active' : '');
      btn.textContent = titles[id];
      btn.onclick = () => focusWin(id);
      container.appendChild(btn);
    }
  });
}

function dragWin(e, id) {
  if (e.target.tagName === 'BUTTON') return;
  const win = document.getElementById(id);
  if (win.classList.contains('maximized')) return;
  focusWin(id);
  let ox = e.clientX - win.offsetLeft;
  let oy = e.clientY - win.offsetTop;
  document.onmousemove = ev => {
    win.style.left = Math.max(0, ev.clientX - ox) + 'px';
    win.style.top = Math.max(0, ev.clientY - oy) + 'px';
  };
  document.onmouseup = () => { document.onmousemove = null; };
}

function runCalc() {
  const expr = document.getElementById('calc-in').value;
  try {
    const val = Function('"use strict";return (' + expr + ')')();
    document.getElementById('calc-res').textContent = val;
  } catch {
    document.getElementById('calc-res').textContent = 'Erro';
  }
}

function askAI(e) {
  e.preventDefault();
  const input = document.getElementById('ai-input');
  const chat = document.getElementById('chat-box');
  const raw = input.value.trim();
  const cmd = raw.toLowerCase();
  if (!cmd) return;

  const userDiv = document.createElement('div');
  userDiv.className = 'msg user';
  userDiv.textContent = raw;
  chat.appendChild(userDiv);

  let reply = '';

  if (cmd.includes('nota') || cmd.includes('anota')) {
    openWin('win-notes');
    reply = 'Abri o bloco de Anotações para você.';
  } else if (cmd.includes('calc')) {
    openWin('win-calc');
    reply = 'Calculadora aberta na área de trabalho.';
  } else if (cmd.includes('fundo') || cmd.includes('cor') || cmd.includes('tema')) {
    const cores = [
      'radial-gradient(circle at 20% 20%, #064e3b, #022c22 70%)',
      'radial-gradient(circle at 20% 20%, #4c1d95, #090d16 70%)',
      'radial-gradient(circle at 20% 20%, #7c2d12, #090d16 70%)',
      'radial-gradient(circle at 20% 20%, #1e1b4b, #090d16 70%)'
    ];
    document.body.style.background = cores[Math.floor(Math.random() * cores.length)];
    reply = 'Papel de parede do TAMWebOS atualizado!';
  } else if (cmd.includes('reiniciar') || cmd.includes('boot')) {
    reply = 'Reiniciando o TAMWebOS...';
    setTimeout(startBoot, 600);
  } else if (cmd.includes('fechar')) {
    ['win-notes', 'win-calc'].forEach(closeWin);
    reply = 'Fechei as janelas auxiliares.';
  } else {
    reply = `Entendi: "${raw}". Diga qual novo app ou função devo programar para o TAMWebOS!`;
  }

  const aiDiv = document.createElement('div');
  aiDiv.className = 'msg ai';
  aiDiv.textContent = reply;
  chat.appendChild(aiDiv);

  chat.scrollTop = chat.scrollHeight;
  input.value = '';
}
