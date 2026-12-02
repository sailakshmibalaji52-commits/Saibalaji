(() => {
  const clock = document.querySelector('#clock');
  const date = document.querySelector('#date');
  const form = document.querySelector('#command-form');
  const input = document.querySelector('#command-input');
  const response = document.querySelector('#response');
  const responseTime = document.querySelector('#response-time');
  const micButton = document.querySelector('#mic-button');
  const listenLabel = document.querySelector('#listen-label');
  const status = document.querySelector('#system-status');
  const hero = document.querySelector('.hero');

  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  let recognition = null;

  function updateClock() {
    const now = new Date();
    clock.textContent = new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit', hour12: false }).format(now);
    date.textContent = new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }).format(now);
  }
  updateClock();
  window.setInterval(updateClock, 1000);

  function speak(text) {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1;
    utterance.pitch = 1;
    utterance.onstart = () => hero.classList.add('is-speaking');
    utterance.onend = () => hero.classList.remove('is-speaking');
    utterance.onerror = () => hero.classList.remove('is-speaking');
    window.speechSynthesis.speak(utterance);
  }

  function reply(text, shouldSpeak = true) {
    response.textContent = text;
    responseTime.textContent = new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit' }).format(new Date());
    if (shouldSpeak) speak(text);
  }

  function handleCommand(rawCommand) {
    const command = rawCommand.trim();
    if (!command) return;
    input.value = '';
    const normalized = command.toLowerCase();

    if (/\b(hello|hi|hey)\b/.test(normalized)) {
      reply('Hello! What can I help you with?');
    } else if (normalized.includes('time')) {
      reply(`It is ${new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' }).format(new Date())}.`);
    } else if (normalized.includes('date') || normalized.includes('day')) {
      reply(`Today is ${new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }).format(new Date())}.`);
    } else if (normalized.includes('what can you do') || normalized.includes('help')) {
      reply('I can tell you the time and date, search the web, and greet you. Try saying: search for your favorite topic.');
    } else if (/\b(search|google|look up|find)\b/.test(normalized)) {
      const query = command.replace(/^\s*(please\s+)?(search(\s+the\s+web)?(\s+for)?|google|look\s+up|find)\s*/i, '').trim();
      if (!query) {
        reply('What would you like me to search for?');
        return;
      }
      reply(`Searching the web for ${query}.`);
      window.open(`https://www.google.com/search?q=${encodeURIComponent(query)}`, '_blank', 'noopener,noreferrer');
    } else if (/\b(open|launch)\s+(youtube|google|wikipedia)\b/.test(normalized)) {
      const site = normalized.match(/\b(youtube|google|wikipedia)\b/)[1];
      const urls = { youtube: 'https://www.youtube.com', google: 'https://www.google.com', wikipedia: 'https://www.wikipedia.org' };
      reply(`Opening ${site}.`);
      window.open(urls[site], '_blank', 'noopener,noreferrer');
    } else {
      reply(`I don't know how to do that yet. I can tell you the time or date, or search the web. Try: “search for ${command}”.`);
    }
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    handleCommand(input.value);
  });

  document.querySelectorAll('.suggestion').forEach((button) => {
    button.addEventListener('click', () => handleCommand(button.dataset.command || ''));
  });

  function setListening(listening) {
    hero.classList.toggle('is-listening', listening);
    listenLabel.textContent = listening ? 'LISTENING… SPEAK NOW' : 'TAP THE MIC TO SPEAK';
    micButton.setAttribute('aria-label', listening ? 'Listening for a command' : 'Start voice recognition');
    status.textContent = listening ? 'LISTENING' : 'SYSTEM ONLINE';
  }

  if (Recognition) {
    recognition = new Recognition();
    recognition.lang = navigator.language || 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onstart = () => setListening(true);
    recognition.onend = () => setListening(false);
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      listenLabel.textContent = `HEARD: “${transcript}”`;
      handleCommand(transcript);
    };
    recognition.onerror = (event) => {
      setListening(false);
      const message = event.error === 'not-allowed'
        ? 'Microphone access was blocked. Allow microphone permission in your browser, or type a command instead.'
        : 'I could not hear that. Please try again or type a command.';
      reply(message, false);
      listenLabel.textContent = 'VOICE INPUT UNAVAILABLE';
    };
    micButton.addEventListener('click', () => {
      try { recognition.start(); } catch { reply('I am already listening. Please speak your command.', false); }
    });
  } else {
    micButton.disabled = true;
    micButton.title = 'Voice recognition is not supported in this browser';
    listenLabel.textContent = 'VOICE INPUT NOT SUPPORTED — TYPE BELOW';
    micButton.style.opacity = '.45';
    micButton.style.cursor = 'not-allowed';
    micButton.addEventListener('click', () => reply('Voice recognition is not available in this browser. You can still type a command below.', false));
  }
})();
