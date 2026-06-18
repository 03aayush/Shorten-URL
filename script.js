const form = document.getElementById('shortener-form');
const input = document.getElementById('url-input');
const submitButton = document.getElementById('submit-button');
const loadingIndicator = document.getElementById('loading-indicator');
const messageEl = document.getElementById('message');
const resultCard = document.getElementById('result-card');
const resultLink = document.getElementById('short-url');
const copyButton = document.getElementById('copy-button');
const recentList = document.getElementById('recent-list');

const apiBase = 'http://localhost:8001';
const recentUrls = [];


function normalizeUrl(value) {
  const trimmed = value.trim();
  if (!/^\w+:\/\//i.test(trimmed)) {
    return `https://${trimmed}`;
  }
  return trimmed;
}

function isValidUrl(value) {
  try {
    const normalized = normalizeUrl(value);
    const url = new URL(normalized);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch (error) {
    return false;
  }
}

function updateMessage(text, type = 'error') {
  messageEl.textContent = text;
  messageEl.classList.toggle('success', type === 'success');
  messageEl.classList.toggle('error', type === 'error');
}

function setLoading(isLoading) {
  loadingIndicator.classList.toggle('hidden', !isLoading);
  submitButton.disabled = isLoading;
  input.disabled = isLoading;
}

function renderResult(shortUrl) {
  resultLink.textContent = shortUrl;
  resultLink.href = shortUrl;
  resultCard.classList.remove('hidden');
}

function renderRecent() {
  recentList.innerHTML = '';

  if (recentUrls.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'empty-state';
    empty.textContent = 'No URLs generated yet. Create one to see it here.';
    recentList.appendChild(empty);
    return;
  }

  recentUrls.slice().reverse().forEach((item) => {
    const card = document.createElement('article');
    card.className = 'recent-card';

    const row = document.createElement('div');
    row.className = 'recent-row';

    const original = document.createElement('p');
    original.textContent = item.original;
    original.style.margin = '0';
    original.style.wordBreak = 'break-word';

    const shortLink = document.createElement('a');
    shortLink.href = item.short;
    shortLink.target = '_blank';
    shortLink.rel = 'noopener';
    shortLink.textContent = item.short;

    row.appendChild(original);
    row.appendChild(shortLink);

    const meta = document.createElement('p');
    meta.className = 'recent-meta';
    meta.textContent = `Generated: ${item.createdAt}`;

    card.appendChild(row);
    card.appendChild(meta);
    recentList.appendChild(card);
  });
}

function formatTimestamp() {
  return new Intl.DateTimeFormat(undefined, {
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
    month: 'short',
    day: 'numeric',
  }).format(new Date());
}

async function shortenUrl(event) {
  event.preventDefault();
  const value = input.value.trim();

  if (!value) {
    updateMessage('Please enter a URL to shorten.', 'error');
    resultCard.classList.add('hidden');
    return;
  }

  if (!isValidUrl(value)) {
    updateMessage('Please enter a valid URL, including a domain.', 'error');
    resultCard.classList.add('hidden');
    return;
  }

  const normalized = normalizeUrl(value);
  setLoading(true);
  updateMessage('', 'success');

  try {
    const response = await fetch(`${apiBase}/url`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: normalized }),
    });

    const data = await response.json();

    if (!response.ok) {
      const errorMessage = data?.message || 'Unable to shorten URL at this time.';
      throw new Error(errorMessage);
    }

    if (!data?.id) {
      throw new Error('Server did not return a short URL id.');
    }

    const shortUrl = `${apiBase}/${data.id}`;
    renderResult(shortUrl);
    updateMessage('URL shortened successfully.', 'success');

    recentUrls.push({
      original: normalized,
      short: shortUrl,
      createdAt: formatTimestamp(),
    });
    renderRecent();
  } catch (error) {
    updateMessage(error.message || 'An unexpected error occurred.', 'error');
    resultCard.classList.add('hidden');
  } finally {
    setLoading(false);
  }
}

async function copyShortUrl() {
  const shortUrl = resultLink.textContent;
  if (!shortUrl) return;

  try {
    await navigator.clipboard.writeText(shortUrl);
    copyButton.textContent = 'Copied!';
    setTimeout(() => {
      copyButton.textContent = 'Copy';
    }, 1600);
  } catch (error) {
    copyButton.textContent = 'Failed';
    setTimeout(() => {
      copyButton.textContent = 'Copy';
    }, 1600);
  }
}

form.addEventListener('submit', shortenUrl);
copyButton.addEventListener('click', copyShortUrl);
renderRecent();
