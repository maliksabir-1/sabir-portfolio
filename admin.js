'use strict';

(function () {
  const SESSION_KEY = 'sabir-admin-token';
  const html = document.documentElement;

  const themeBtn = document.getElementById('theme-toggle');
  const authView = document.getElementById('auth-view');
  const inboxView = document.getElementById('inbox-view');
  const loginForm = document.getElementById('login-form');
  const passwordInput = document.getElementById('admin-password');
  const authError = document.getElementById('auth-error');
  const inboxError = document.getElementById('inbox-error');
  const logoutBtn = document.getElementById('logout-btn');
  const refreshBtn = document.getElementById('refresh-btn');
  const storageInfo = document.getElementById('storage-info');
  const messagesList = document.getElementById('messages-list');
  const toast = document.getElementById('toast');

  const statTotal = document.getElementById('stat-total');
  const statNew = document.getElementById('stat-new');
  const statRead = document.getElementById('stat-read');
  const statReplied = document.getElementById('stat-replied');

  let toastTimer = null;

  function showToast(msg) {
    toast.textContent = msg;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 2400);
  }

  function getToken() {
    try {
      return sessionStorage.getItem(SESSION_KEY) || '';
    } catch (e) {
      return '';
    }
  }

  function setToken(token) {
    try {
      if (token) sessionStorage.setItem(SESSION_KEY, token);
      else sessionStorage.removeItem(SESSION_KEY);
    } catch (e) {}
  }

  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      html.setAttribute('data-theme', next);
      try {
        localStorage.setItem('sabir-theme', next);
      } catch (e) {}
    });
  }

  function showAuth(message) {
    authView.hidden = false;
    inboxView.hidden = true;
    logoutBtn.hidden = true;
    if (message) {
      authError.textContent = message;
      authError.hidden = false;
    } else {
      authError.hidden = true;
    }
  }

  function showInbox() {
    authView.hidden = true;
    inboxView.hidden = false;
    logoutBtn.hidden = false;
    authError.hidden = true;
    inboxError.hidden = true;
  }

  function formatDate(iso) {
    try {
      return new Date(iso).toLocaleString(undefined, {
        dateStyle: 'medium',
        timeStyle: 'short'
      });
    } catch (e) {
      return iso;
    }
  }

  function updateStats(messages) {
    statTotal.textContent = String(messages.length);
    statNew.textContent = String(messages.filter((m) => m.status === 'new').length);
    statRead.textContent = String(messages.filter((m) => m.status === 'read').length);
    statReplied.textContent = String(messages.filter((m) => m.status === 'replied').length);
  }

  function renderMessages(messages) {
    updateStats(messages);
    messagesList.innerHTML = '';

    if (messages.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'card admin-empty';
      const title = document.createElement('h3');
      title.textContent = 'No messages yet';
      const desc = document.createElement('p');
      desc.textContent = 'Messages submitted from your portfolio contact form will appear here.';
      empty.append(title, desc);
      messagesList.appendChild(empty);
      return;
    }

    messages.forEach((msg) => {
      const card = document.createElement('article');
      card.className = `card msg-card msg-${msg.status}`;

      const top = document.createElement('div');
      top.className = 'msg-top';

      const meta = document.createElement('div');
      const subject = document.createElement('h3');
      subject.className = 'msg-subject';
      subject.textContent = msg.subject;

      const sender = document.createElement('p');
      sender.className = 'msg-sender';
      sender.textContent = `${msg.name} <${msg.email}> • ${formatDate(msg.createdAt)}`;
      meta.append(subject, sender);

      const badges = document.createElement('div');
      badges.className = 'msg-badges';
      const idBadge = document.createElement('span');
      idBadge.className = 'mini-pill';
      idBadge.textContent = msg.id;

      const statusBadge = document.createElement('span');
      statusBadge.className = `msg-status status-${msg.status}`;
      statusBadge.textContent = msg.status.toUpperCase();
      badges.append(idBadge, statusBadge);
      top.append(meta, badges);

      const body = document.createElement('p');
      body.className = 'msg-body';
      body.textContent = msg.message;

      const actions = document.createElement('div');
      actions.className = 'msg-actions';

      const replyLink = document.createElement('a');
      replyLink.className = 'btn btn-primary btn-sm';
      replyLink.href = `mailto:${encodeURIComponent(msg.email)}?subject=${encodeURIComponent('Re: ' + msg.subject)}`;
      replyLink.textContent = 'Reply via Email';
      actions.appendChild(replyLink);

      ['new', 'read', 'replied'].forEach((status) => {
        if (msg.status === status) return;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn btn-secondary btn-sm';
        btn.textContent = `Mark ${status.charAt(0).toUpperCase() + status.slice(1)}`;
        btn.addEventListener('click', () => changeStatus(msg.id, status));
        actions.appendChild(btn);
      });

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'btn btn-ghost btn-sm msg-delete';
      delBtn.textContent = 'Delete';
      delBtn.addEventListener('click', () => removeMessage(msg.id));
      actions.appendChild(delBtn);

      card.append(top, body, actions);
      messagesList.appendChild(card);
    });
  }

  async function fetchMessages(token) {
    const res = await fetch('/api/messages', {
      headers: { Authorization: `Bearer ${token}` }
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(data.error || `Request failed (${res.status})`);
      err.status = res.status;
      throw err;
    }
    return data;
  }

  async function loadInbox(token) {
    inboxError.hidden = true;
    const data = await fetchMessages(token);
    showInbox();
    if (data.storage && data.storage.label) {
      storageInfo.textContent = `Storage: ${data.storage.label}`;
    }
    renderMessages(data.messages || []);
  }

  async function changeStatus(id, status) {
    try {
      const res = await fetch('/api/messages', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${getToken()}`
        },
        body: JSON.stringify({ id, status })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Could not update status.');
      showToast(`Marked as ${status}`);
      await loadInbox(getToken());
    } catch (err) {
      inboxError.textContent = err.message;
      inboxError.hidden = false;
    }
  }

  async function removeMessage(id) {
    if (!window.confirm('Delete this message permanently?')) return;
    try {
      const res = await fetch(`/api/messages?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${getToken()}` }
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Could not delete message.');
      showToast('Message deleted');
      await loadInbox(getToken());
    } catch (err) {
      inboxError.textContent = err.message;
      inboxError.hidden = false;
    }
  }

  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const token = passwordInput.value.trim();
    if (!token) return;
    authError.hidden = true;
    try {
      await loadInbox(token);
      setToken(token);
      passwordInput.value = '';
    } catch (err) {
      setToken('');
      showAuth(err.message);
    }
  });

  logoutBtn.addEventListener('click', () => {
    setToken('');
    showAuth();
    showToast('Signed out');
  });

  refreshBtn.addEventListener('click', async () => {
    try {
      await loadInbox(getToken());
      showToast('Inbox refreshed');
    } catch (err) {
      if (err.status === 401 || err.status === 503) {
        setToken('');
        showAuth(err.message);
      } else {
        inboxError.textContent = err.message;
        inboxError.hidden = false;
      }
    }
  });

  const existing = getToken();
  if (existing) {
    loadInbox(existing).catch((err) => {
      setToken('');
      showAuth(err.message);
    });
  }
})();
