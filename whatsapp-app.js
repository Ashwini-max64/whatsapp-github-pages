(() => {
  const STORAGE_KEY = "wa_realistic_v3";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  const nowTime = () => {
    const d = new Date();
    return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  };

  function esc(str) {
    return String(str ?? "").replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    })[c]);
  }

  function fmtText(raw) {
    let html = esc(raw);
    html = html.replace(/`([^`]+)`/g, "<code>$1</code>");
    html = html.replace(/\*([^*]+)\*/g, "<strong>$1</strong>");
    html = html.replace(/_([^_]+)_/g, "<em>$1</em>");
    html = html.replace(/~([^~]+)~/g, "<s>$1</s>");
    html = html.replace(/(@Meta AI|@[A-Za-z0-9_]+)/g, '<span class="mention">$1</span>');
    return html.split("\n").map((line) => {
      if (line.startsWith("&gt; ")) return `<div class="msg-quote">${line.slice(5)}</div>`;
      if (line.startsWith("- ")) return `<ul class="msg-list"><li>${line.slice(2)}</li></ul>`;
      if (/^\d+\.\s/.test(line)) return `<ol class="msg-list"><li>${line.replace(/^\d+\.\s/, "")}</li></ol>`;
      return line;
    }).join("<br>");
  }

  // Subtle synthesized WhatsApp-like pop chime (Web Audio, zero external files)
  let audioCtx = null;
  function playChime(type = "send") {
    if (!state.soundOn) return;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      const o = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(type === "send" ? 540 : 680, audioCtx.currentTime);
      o.frequency.exponentialRampToValueAtTime(type === "send" ? 780 : 880, audioCtx.currentTime + 0.06);
      g.gain.setValueAtTime(0.035, audioCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.11);
      o.connect(g); g.connect(audioCtx.destination);
      o.start(); o.stop(audioCtx.currentTime + 0.12);
    } catch { /* ignore autoplay restrictions */ }
  }

  let toastTimer;
  function toast(msg) {
    const el = $("#waToast");
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, 2400);
  }

  const VERIFIED_SVG = `<span class="verified-badge" title="Verified"><svg viewBox="0 0 16 16" fill="currentColor"><path d="M8 .5l1.9 1.6 2.5-.3.8 2.4 2.2 1.2-.8 2.4.8 2.4-2.2 1.2-.8 2.4-2.5-.3L8 15.5l-1.9-1.6-2.5.3-.8-2.4L.6 10.6l.8-2.4-.8-2.4 2.2-1.2.8-2.4 2.5.3L8 .5zm3.3 5.7L7.1 10.4 4.8 8.1l-1 1 3.3 3.3 5.2-5.2-1-1z"/></svg></span>`;
  const SENDER_COLORS = ["c-teal", "c-purple", "c-amber", "c-blue"];
  const senderColor = (name) => SENDER_COLORS[[...(name || "")].reduce((a, c) => a + c.charCodeAt(0), 0) % SENDER_COLORS.length];

  function defaultState() {
    const now = Date.now();
    const yest = now - 86400000;
    return {
      theme: "light",
      soundOn: true,
      view: "chats",
      filter: "all",
      activeChatId: "design-squad",
      lockedUnlocked: false,
      bizTab: "catalog",
      settingsTab: "privacy",
      activeCommunity: "school",
      activeCommGroupIdx: 0,
      activeStatusIdx: 0,
      activeUpdatesTab: "status",
      activeChannelId: "nature",
      phoneOffline: false,
      backupPlatform: "android",
      backupE2ee: true,
      lastBackup: "Today, 02:14 AM · 184 MB",
      privacy: {
        readReceipts: true,
        silenceUnknown: false,
        lastSeen: "Everyone",
        defaultDisappear: "Off",
        statusPrivacy: "All contacts",
      },
      business: {
        greetingEnabled: true,
        greetingText: "Welcome to Verde Roast Coffee! Ask about fresh beans, store hours (/hours), or catalog items.",
        awayEnabled: false,
        awayText: "Thanks for messaging! We’re closed until 7:00 AM tomorrow.",
        quickReplies: {
          "/hours": "Open Mon–Sun, 7:00 AM – 8:00 PM at 42 Market Lane.",
          "/menu": "Single-Origin Blend ($14), Pour-Over Kit ($38), Tasting Flight ($24).",
          "/shipping": "Same-day local delivery inside 10 km; free over $30.",
        },
        catalog: [
          { id: "c1", emoji: "☕", name: "Single-Origin Blend", price: "$14.00", desc: "250g washed highland arabica beans" },
          { id: "c2", emoji: "🫖", name: "Pour-Over Kit", price: "$38.00", desc: "Ceramic dripper, carafe & 40 filters" },
          { id: "c3", emoji: "🎁", name: "Tasting Flight", price: "$24.00", desc: "Three seasonal 100g roast pouches" },
        ],
        payRegion: "in",
      },
      chats: [
        {
          id: "design-squad",
          name: "Design Squad",
          initials: "DS",
          avClass: "av-teal",
          type: "group",
          pinned: true,
          online: true,
          verified: false,
          locked: false,
          unread: 0,
          disappear: "Off",
          pinnedMsgId: "m1",
          memberCount: 14,
          description: "Product design reviews, prototypes, and weekly launches (max 1,024 members).",
          members: [
            { name: "You", role: "Admin", desc: "Product Lead" },
            { name: "Maya Krishnan", role: "Admin", desc: "UX Research" },
            { name: "Arjun Patel", role: "Member", desc: "Design Systems" },
            { name: "Sofia Reyes", role: "Member", desc: "Illustration & Motion" },
          ],
          messages: [
            {
              id: "m0", dir: "in", sender: "Arjun Patel", day: "Yesterday", time: "18:40", ts: yest,
              text: "Morning squad! Shared the updated sprint checklist for tomorrow’s review.",
            },
            {
              id: "m1", dir: "in", sender: "Arjun Patel", day: "Today", time: "10:02", ts: now - 600000,
              starred: true,
              text: "Checklist for *v2 launch*:\n- ~Old hero~ replaced with HD coastal photo\n- Upload final PDF deck before 5 PM",
              reactions: { "👍": 3 },
            },
            {
              id: "m2", dir: "in", sender: "Maya Krishnan", day: "Today", time: "10:05", ts: now - 540000,
              kind: "photo", hd: true, src: "assets/hd-coastal.jpg",
              caption: "Uploaded in *HD* — tap to open editor & HD vs Standard slider.",
              reactions: { "❤️": 2 },
            },
            {
              id: "m3", dir: "in", sender: "Sofia Reyes", av: "SR", cls: "av-amber", day: "Today", time: "10:09", ts: now - 420000,
              kind: "voice", duration: 24, speed: 1,
            },
            {
              id: "m4", dir: "out", sender: "You", day: "Today", time: "10:11", ts: now - 180000,
              text: "Looks razor sharp! Tagging `ship_v2` right now.",
              replyTo: { sender: "Maya Krishnan", text: "Uploaded in HD — tap to open editor..." },
            },
            {
              id: "m5", dir: "out", sender: "You", day: "Today", time: "10:11", ts: now - 175000,
              text: "Also check the circular video clip Maya dropped below.",
              reactions: { "🔥": 2 },
            },
            {
              id: "m6", dir: "in", sender: "Maya Krishnan", day: "Today", time: "10:12", ts: now - 120000,
              kind: "videonote", duration: 60,
            },
            {
              id: "m7", dir: "in", sender: "Arjun Patel", day: "Today", time: "10:14", ts: now - 60000,
              kind: "doc", ext: "PDF", name: "Annual_Report_2027.pdf", size: "14.8 MB", note: "48 pages · max 2 GB",
            },
            {
              id: "m8", dir: "in", sender: "Sofia Reyes", day: "Today", time: "10:15", ts: now - 40000,
              kind: "poll",
              question: "When should we hold the live screen share?",
              options: [
                { label: "Today · 4:00 PM", votes: 5 },
                { label: "Tomorrow · 11:00 AM", votes: 3 },
                { label: "Thursday · 2:30 PM", votes: 1 },
              ],
              myVote: null,
            },
          ],
        },
        {
          id: "maya",
          name: "Maya Krishnan",
          initials: "MK",
          avClass: "av-purple",
          type: "dm",
          online: true,
          locked: false,
          unread: 2,
          disappear: "24 hours",
          statusText: "online",
          messages: [
            { id: "my1", dir: "in", sender: "Maya Krishnan", day: "Today", time: "09:42", ts: now - 300000, kind: "location", live: true, duration: "1 hour", label: "Studio Plaza · Live Location" },
            { id: "my2", dir: "in", sender: "Maya Krishnan", day: "Today", time: "09:44", ts: now - 240000, kind: "viewonce", opened: false, src: "assets/hd-coastal.jpg" },
            { id: "my3", dir: "in", sender: "Maya Krishnan", day: "Today", time: "09:45", ts: now - 200000, text: "Sent you a *View Once* preview — disappears immediately after opening & blocks screenshots." },
          ],
        },
        {
          id: "verde-roast",
          name: "Verde Roast Coffee",
          initials: "VR",
          avClass: "av-dark",
          type: "business",
          verified: true,
          online: true,
          locked: false,
          unread: 0,
          disappear: "Off",
          statusText: "Business account · Open until 8:00 PM",
          messages: [
            { id: "vr1", dir: "in", sender: "Verde Roast Coffee", day: "Today", time: "08:15", ts: now - 900000, text: "Welcome to Verde Roast Coffee! Ask about beans, store hours (`/hours`), `/menu`, or `/shipping`." },
            { id: "vr2", dir: "out", sender: "You", day: "Today", time: "08:18", ts: now - 820000, kind: "pay", amount: "₹650.00", sub: "India · UPI Demo Transfer" },
          ],
        },
        {
          id: "meta-ai",
          name: "Meta AI",
          initials: "AI",
          avClass: "av-ai",
          type: "ai",
          verified: true,
          online: true,
          pinned: true,
          locked: false,
          unread: 0,
          disappear: "Off",
          statusText: "with Meta AI",
          messages: [
            { id: "ai1", dir: "in", sender: "Meta AI", day: "Yesterday", time: "19:10", ts: yest, text: "Hi! Ask me anything, summarize long threads, generate custom images, or mention `@Meta AI` inside any group chat." },
            { id: "ai2", dir: "out", sender: "You", day: "Today", time: "09:05", ts: now - 700000, text: "Generate a dreamy twilight rooftop greenhouse garden with warm lanterns." },
            { id: "ai3", dir: "in", sender: "Meta AI", day: "Today", time: "09:05", ts: now - 690000, kind: "photo", hd: true, src: "assets/meta-ai-garden.jpg", caption: "Generated twilight rooftop greenhouse garden." },
          ],
        },
        {
          id: "rohan",
          name: "Rohan Sen",
          initials: "RS",
          avClass: "av-amber",
          type: "dm",
          online: false,
          locked: false,
          unread: 1,
          disappear: "7 days",
          statusText: "last seen today at 13:55",
          messages: [
            { id: "rh1", dir: "in", sender: "Rohan Sen", day: "Today", time: "13:55", ts: now - 500000, kind: "vcard", name: "Nisha Rao", role: "Design Director", phone: "+1 (555) 012-4488" },
            { id: "rh2", dir: "in", sender: "Rohan Sen", day: "Today", time: "13:56", ts: now - 490000, text: "Also uploaded `Release_Candidate_4.apk` (1.4 GB, well inside 2 GB limit)." },
          ],
        },
        {
          id: "tax-legal",
          name: "Tax & Legal Advisor",
          initials: "TL",
          avClass: "av-rose",
          type: "dm",
          locked: true,
          unread: 0,
          disappear: "90 days",
          statusText: "last seen Mon at 11:12",
          messages: [
            { id: "tl1", dir: "in", sender: "Tax & Legal Advisor", day: "Yesterday", time: "11:12", ts: yest, text: "Your encrypted annual summary is stored safely inside Locked Chats." },
          ],
        },
      ],
      calls: [
        { id: "cl1", name: "Design Squad (12 joined)", dir: "Group video · HD", time: "Today, 10:00 AM", av: "DS", cls: "av-teal", unknown: false },
        { id: "cl2", name: "Maya Krishnan", dir: "Outgoing voice · 18m", time: "Yesterday, 6:40 PM", av: "MK", cls: "av-purple", unknown: false },
        { id: "cl3", name: "+1 (555) 019-7821", dir: "Silenced unknown caller", time: "Yesterday, 2:12 PM", av: "?", cls: "av-dark", unknown: true },
      ],
      statuses: [
        { id: "s1", author: "Ananya", av: "AL", cls: "av-teal", time: "2h ago", expires: "22h left", tag: "Text Status", text: "Coffee taste test at the new studio before sunset", bg: "linear-gradient(145deg, #005c4b, #00a884)" },
        { id: "s2", author: "Kabir", av: "KR", cls: "av-blue", time: "5h ago", expires: "19h left", tag: "Photo / Video", text: "Ridge trail fog clearing right at the lookout point", bg: "linear-gradient(145deg, #1b365d, #2563eb)" },
        { id: "s3", author: "Elena", av: "EH", cls: "av-rose", time: "9h ago", expires: "15h left", tag: "GIF Status", text: "Prototype shipped — weekend starts now!", bg: "linear-gradient(145deg, #6d214f, #e11d48)" },
      ],
      channels: [
        {
          id: "nature", name: "Global Nature Dispatch", av: "GN", cls: "av-teal", followers: "2.4M followers", following: true,
          posts: [{
            text: "Which topic should headline Sunday’s photo essay? Vote below — followers stay private with zero direct replies.",
            poll: [{ label: "Coastal Lighthouses", votes: 58 }, { label: "Alpine Railways", votes: 27 }, { label: "Night Markets", votes: 15 }],
            myVote: null,
            reactions: { "❤️": 1240, "🌍": 482, "👏": 215 },
            myReacts: [],
          }],
        },
        {
          id: "tech", name: "Tech Pulse Daily", av: "TP", cls: "av-dark", followers: "5.1M followers", following: false,
          posts: [{
            text: "New update spotlight: HD photos, 2 GB document transfers, and 4 independent linked devices.",
            reactions: { "🔥": 910, "👍": 640 },
            myReacts: [],
          }],
        },
      ],
      communities: {
        school: {
          icon: "🏫", name: "Oakridge School", members: "480 members",
          groups: [
            { name: "Announcements", type: "Central Broadcast", count: "480 members", msgs: ["Admin: Science fair setup begins Friday at 3:30 PM in the main hall.", "Admin: Bus route #4 returns 20 minutes early next Tuesday."] },
            { name: "Grade 10 Parents", type: "Grade-Level Group", count: "142 members", msgs: ["Priya: Chemistry lab checklist uploaded above."] },
            { name: "Robotics Club", type: "Extracurricular", count: "64 members", msgs: ["Coach Lin: Bring soldering kits Wednesday!"] },
          ],
        },
        neighbors: {
          icon: "🏘️", name: "Maple St. Neighbors", members: "210 members",
          groups: [
            { name: "Announcements", type: "Central Broadcast", count: "210 members", msgs: ["Admin: Farmers market opens Saturday at 8 AM on Pine Plaza."] },
            { name: "Tool & Garden Share", type: "Neighborhood Group", count: "58 members", msgs: ["Marco: Two spare pruning shears available this weekend."] },
          ],
        },
        work: {
          icon: "🏢", name: "Harbor Studio Hub", members: "96 members",
          groups: [
            { name: "Announcements", type: "Central Broadcast", count: "96 members", msgs: ["Admin: Q3 product launch retrospective Thursday 10 AM."] },
            { name: "Engineering Ops", type: "Team Group", count: "42 members", msgs: ["Dev: Staging APK uploaded — ready for smoke tests."] },
          ],
        },
      },
    };
  }

  let state = (() => {
    try {
      const s = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (s && Array.isArray(s.chats)) return s;
    } catch { /* ignore */ }
    return defaultState();
  })();
  const saveState = () => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* ignore */ } };

  // Ephemeral UI state
  let composeMode = null;
  let recTimer = null, recSeconds = 0;
  let playingVoiceId = null, voiceInterval = null, voicePos = 0;
  let activeInfoOpen = false;
  let botTypingChatId = null;
  let inChatQuery = "";
  let callSeconds = 0, callTimer = null;
  let openMenuMsgId = null;

  const getActiveChat = () => state.chats.find((c) => c.id === state.activeChatId) || state.chats[0];

  // =============================================
  // Live Rooms (PeerJS WebRTC + same-browser BroadcastChannel)
  // =============================================
  const liveRoom = {
    active: false, role: null, code: null, myName: "", myTabId: `tab-${Math.random().toString(36).slice(2)}`,
    peer: null, hostConn: null, guestConns: new Map(), bc: null, members: [], chatId: null,
    typingTimer: null, typingUser: "",
  };

  const genRoomCode = () => Array.from({ length: 6 }, () => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[Math.floor(Math.random() * 32)]).join("");
  const roomInviteUrl = (code) => { const u = new URL(location.href); u.search = `?room=${encodeURIComponent(code)}`; u.hash = ""; return u.toString(); };

  function updateLiveRoomUI() {
    $("#liveRoomBtnTitle").textContent = liveRoom.active ? `Live Room · ${liveRoom.code}` : "Live Rooms";
    $("#liveRoomBtnSub").textContent = liveRoom.active ? `${liveRoom.members.length} online · ${liveRoom.role === "host" ? "Hosting" : "Connected"}` : "Host or join with an invite link";
    const pill = $("#liveRoomPill");
    pill.textContent = liveRoom.active ? `${liveRoom.members.length} ON` : "Live";
    pill.classList.toggle("is-connected", liveRoom.active);
    $("#copyRoomInviteBtn").hidden = !(liveRoom.active && state.activeChatId === liveRoom.chatId);
  }

  function ensureRoomChat(code, roomName) {
    const id = `live-${code}`;
    let chat = state.chats.find((c) => c.id === id);
    if (!chat) {
      chat = {
        id, name: roomName || `Live Room ${code}`, initials: "LR", avClass: "av-teal",
        type: "group", isLiveRoom: true, pinned: true, online: true, locked: false, unread: 0, disappear: "Off",
        memberCount: 1,
        description: `Live multi-user WebRTC room (${code}). Anyone with the invite link can join.`,
        members: [],
        messages: [{ id: `sys-lr-${Date.now()}`, dir: "sys", day: "Today", text: `Live Room ${code} created. Click Invite Link to let anyone join from their phone or laptop.` }],
      };
      state.chats.unshift(chat);
    }
    liveRoom.chatId = id;
    state.activeChatId = id;
    syncRoomMembers();
    return chat;
  }

  function syncRoomMembers() {
    const chat = state.chats.find((c) => c.id === liveRoom.chatId);
    if (!chat) return;
    chat.memberCount = Math.max(1, liveRoom.members.length);
    chat.members = liveRoom.members.map((m) => ({ name: m.name, role: m.role === "host" ? "Host" : "Joined", desc: "Online now" }));
  }

  function broadcastFromHost(payload, excludeId = null) {
    if (liveRoom.role === "host") {
      liveRoom.guestConns.forEach((conn, pid) => { if (pid !== excludeId && conn.open) try { conn.send(payload); } catch {} });
    }
    try { liveRoom.bc?.postMessage({ ...payload, _from: liveRoom.myTabId }); } catch {}
  }

  function emitRoomEvent(payload) {
    if (!liveRoom.active || state.activeChatId !== liveRoom.chatId) return;
    if (liveRoom.role === "host") broadcastFromHost(payload);
    else if (liveRoom.hostConn?.open) try { liveRoom.hostConn.send(payload); } catch {}
    try { liveRoom.bc?.postMessage({ ...payload, _from: liveRoom.myTabId }); } catch {}
  }

  function attachBC(code) {
    if (!("BroadcastChannel" in window)) return;
    liveRoom.bc = new BroadcastChannel(`wa-room-${code}`);
    liveRoom.bc.onmessage = (ev) => handleRoomPayload(ev.data, ev.data?._from);
  }

  function handleRoomPayload(data, fromId) {
    if (!data?.type || data._from === liveRoom.myTabId) return;
    const chat = state.chats.find((c) => c.id === liveRoom.chatId);
    if (!chat) return;
    const myId = liveRoom.peer?.id || liveRoom.myTabId;

    if (data.type === "hello" && liveRoom.role === "host") {
      const m = { id: fromId, name: String(data.name || "Guest").slice(0, 28), role: "guest" };
      liveRoom.members = [...liveRoom.members.filter((x) => x.id !== fromId), m];
      syncRoomMembers();
      chat.messages.push({ id: `sys-${Date.now()}`, dir: "sys", day: "Today", text: `${m.name} joined the room` });
      liveRoom.guestConns.get(fromId)?.send({ type: "sync", roomName: chat.name, members: liveRoom.members, messages: chat.messages.slice(-80) });
      broadcastFromHost({ type: "roster", members: liveRoom.members }, fromId);
      broadcastFromHost({ type: "sys", text: `${m.name} joined the room` }, fromId);
    } else if (data.type === "sync" && liveRoom.role === "guest") {
      chat.name = data.roomName || chat.name;
      liveRoom.members = data.members || [];
      syncRoomMembers();
      chat.messages = (data.messages || []).map((m) => ({ ...m, dir: m.dir === "sys" ? "sys" : (m.senderPeerId === myId ? "out" : "in") }));
    } else if (data.type === "roster") {
      liveRoom.members = data.members || liveRoom.members; syncRoomMembers();
    } else if (data.type === "sys") {
      chat.messages.push({ id: `sys-${Date.now()}`, dir: "sys", day: "Today", text: data.text });
    } else if (data.type === "msg" && data.msg && !chat.messages.some((x) => x.id === data.msg.id)) {
      chat.messages.push({ ...data.msg, dir: data.msg.senderPeerId === myId ? "out" : "in" });
      playChime("recv");
      if (liveRoom.role === "host") broadcastFromHost(data, fromId);
      if (state.activeChatId !== chat.id) chat.unread = (chat.unread || 0) + 1;
    } else if (data.type === "react") {
      const m = chat.messages.find((x) => x.id === data.msgId);
      if (m) { m.reactions = m.reactions || {}; m.reactions[data.emoji] = (m.reactions[data.emoji] || 0) + 1; }
      if (liveRoom.role === "host") broadcastFromHost(data, fromId);
    } else if (data.type === "edit") {
      const m = chat.messages.find((x) => x.id === data.msgId);
      if (m) { m.text = data.text; m.edited = true; }
      if (liveRoom.role === "host") broadcastFromHost(data, fromId);
    } else if (data.type === "delete") {
      chat.messages = chat.messages.filter((x) => x.id !== data.msgId);
      if (liveRoom.role === "host") broadcastFromHost(data, fromId);
    } else if (data.type === "vote") {
      const m = chat.messages.find((x) => x.id === data.msgId);
      if (m?.options?.[data.optIdx]) {
        if (typeof data.prevIdx === "number") m.options[data.prevIdx].votes = Math.max(0, m.options[data.prevIdx].votes - 1);
        m.options[data.optIdx].votes += 1;
      }
      if (liveRoom.role === "host") broadcastFromHost(data, fromId);
    } else if (data.type === "typing") {
      liveRoom.typingUser = data.name || "Someone";
      clearTimeout(liveRoom.typingTimer);
      liveRoom.typingTimer = setTimeout(() => { liveRoom.typingUser = ""; renderChatList(); renderActiveChat(); }, 1800);
      renderChatList();
      if (state.activeChatId === chat.id) {
        const sub = $("#activeChatSub");
        if (sub) { sub.textContent = `${liveRoom.typingUser} is typing…`; sub.classList.add("is-typing"); }
      }
      if (liveRoom.role === "host") broadcastFromHost(data, fromId);
      return;
    }
    updateLiveRoomUI(); saveState(); renderChatList();
    if (state.activeChatId === chat.id) renderActiveChat();
  }

  function disconnectLiveRoom() {
    try { liveRoom.peer?.destroy(); } catch {}
    try { liveRoom.bc?.close(); } catch {}
    liveRoom.active = false; liveRoom.role = null; liveRoom.code = null; liveRoom.peer = null;
    liveRoom.hostConn = null; liveRoom.bc = null; liveRoom.guestConns.clear(); liveRoom.members = []; liveRoom.typingUser = "";
    updateLiveRoomUI();
  }

  function openLiveRoomModal(prefill = "") {
    if (liveRoom.active) {
      const url = roomInviteUrl(liveRoom.code);
      return openModal(`Live Room · ${liveRoom.code}`, `
        <div class="room-code-box">
          <div><small style="display:block;color:var(--ink-muted)">Room code</small><strong>${esc(liveRoom.code)}</strong></div>
          <button class="wa-btn wa-btn-primary" id="copyCodeModalBtn">Copy Link</button>
        </div>
        <input class="field-input" value="${esc(url)}" readonly id="inviteUrlField" />
        <div>
          <small style="display:block;color:var(--ink-muted);margin-bottom:6px">Online (${liveRoom.members.length}):</small>
          <div class="room-members-chips">${liveRoom.members.map((m) => `<span class="room-member-chip">${esc(m.name)}${m.role === "host" ? " (Host)" : ""}</span>`).join("")}</div>
        </div>
        <button class="wa-btn wa-btn-danger full-w" id="leaveRoomBtn">${liveRoom.role === "host" ? "Close Room" : "Leave Room"}</button>
      `, (r) => {
        $("#copyCodeModalBtn", r).onclick = async () => { try { await navigator.clipboard.writeText(url); } catch {} $("#inviteUrlField", r).select(); toast("Invite link copied!"); };
        $("#leaveRoomBtn", r).onclick = () => { disconnectLiveRoom(); closeModal(); toast("Disconnected"); };
      });
    }

    openModal("Host or Join Live Room", `
      <p style="margin:0;color:var(--ink-muted);font-size:.86rem">Share a <code>?room=CODE</code> link so anyone joins over WebRTC (PeerJS). Same-browser tabs also sync instantaneously via BroadcastChannel.</p>
      <input class="field-input" id="lrName" placeholder="Your display name" value="${esc(liveRoom.myName)}" />
      <input class="field-input" id="lrRoomName" placeholder="Room name (when hosting)" value="Open Chat Room" />
      <button class="wa-btn wa-btn-primary full-w" id="lrHostBtn">Create Live Room &amp; Get Link</button>
      <div style="text-align:center;font-size:.74rem;color:var(--ink-muted)">— OR JOIN WITH CODE —</div>
      <div style="display:flex;gap:8px;">
        <input class="field-input" id="lrCode" placeholder="6-char code" value="${esc(prefill)}" style="text-transform:uppercase;font-family:var(--mono)" />
        <button class="wa-btn wa-btn-dark" id="lrJoinBtn">Join</button>
      </div>
      <div id="lrStatus" style="font-size:.8rem;color:var(--wa-green-dark);min-height:1.1em"></div>
    `, (r) => {
      const status = $("#lrStatus", r);
      const getName = () => $("#lrName", r).value.trim() || `Guest-${Math.floor(Math.random() * 90 + 10)}`;
      $("#lrHostBtn", r).onclick = () => {
        disconnectLiveRoom();
        const code = genRoomCode(), name = getName(), roomName = $("#lrRoomName", r).value.trim();
        liveRoom.active = true; liveRoom.role = "host"; liveRoom.code = code; liveRoom.myName = name;
        liveRoom.members = [{ id: liveRoom.myTabId, name, role: "host" }];
        attachBC(code); ensureRoomChat(code, roomName);
        if (typeof Peer !== "undefined") {
          status.textContent = `Creating room ${code}…`;
          const peer = new Peer(`wa-live-${code.toLowerCase()}`);
          liveRoom.peer = peer;
          peer.on("open", (id) => {
            liveRoom.members = [{ id, name, role: "host" }]; syncRoomMembers();
            updateLiveRoomUI(); saveState(); switchView("chats"); openLiveRoomModal();
          });
          peer.on("connection", (conn) => {
            liveRoom.guestConns.set(conn.peer, conn);
            conn.on("data", (d) => handleRoomPayload(d, conn.peer));
            conn.on("close", () => {
              liveRoom.guestConns.delete(conn.peer);
              liveRoom.members = liveRoom.members.filter((m) => m.id !== conn.peer);
              syncRoomMembers(); broadcastFromHost({ type: "roster", members: liveRoom.members });
              updateLiveRoomUI();
            });
          });
          peer.on("error", () => toast("Signaling unavailable — same-browser tab sync active"));
        } else {
          updateLiveRoomUI(); saveState(); switchView("chats"); openLiveRoomModal();
        }
      };
      $("#lrJoinBtn", r).onclick = () => {
        const code = $("#lrCode", r).value.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
        if (!code) { status.textContent = "Enter a valid room code."; return; }
        if (typeof Peer === "undefined") { status.textContent = "PeerJS didn’t load — check internet."; return; }
        disconnectLiveRoom();
        const name = getName();
        status.textContent = `Connecting to room ${code}…`;
        const peer = new Peer();
        liveRoom.peer = peer;
        peer.on("open", (id) => {
          const conn = peer.connect(`wa-live-${code.toLowerCase()}`, { reliable: true });
          liveRoom.hostConn = conn;
          conn.on("open", () => {
            liveRoom.active = true; liveRoom.role = "guest"; liveRoom.code = code; liveRoom.myName = name;
            liveRoom.members = [{ id, name, role: "guest" }];
            attachBC(code); ensureRoomChat(code);
            conn.send({ type: "hello", name });
            updateLiveRoomUI(); saveState(); switchView("chats"); closeModal(); toast(`Joined Live Room ${code}!`);
          });
          conn.on("data", (d) => handleRoomPayload(d, "host"));
          conn.on("close", () => { toast("Host closed the room."); disconnectLiveRoom(); });
        });
        peer.on("error", (err) => { status.textContent = err?.type === "peer-unavailable" ? `Room ${code} not found.` : `Error: ${err?.type}`; });
      };
    });
  }

  $("#liveRoomBtn").onclick = () => openLiveRoomModal();
  $("#copyRoomInviteBtn").onclick = async () => { try { await navigator.clipboard.writeText(roomInviteUrl(liveRoom.code)); } catch {} toast(`Invite link copied for ${liveRoom.code}`); };

  // =============================================
  // Theme, Modals, View Routing
  // =============================================
  function applyTheme() {
    document.body.classList.toggle("dark", state.theme === "dark");
    const meta = $("#themeColorMeta");
    if (meta) meta.setAttribute("content", state.theme === "dark" ? "#161717" : "#008069");
    $("#themeIconSvg").innerHTML = state.theme === "dark"
      ? '<circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>'
      : '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>';
  }

  function openModal(title, html, onMount) {
    $("#modalTitle").textContent = title;
    $("#modalBody").innerHTML = html;
    $("#modalBackdrop").hidden = false;
    onMount?.($("#modalBody"));
  }
  const closeModal = () => { $("#modalBackdrop").hidden = true; $("#modalBody").innerHTML = ""; };
  $("#modalCloseBtn").onclick = closeModal;
  $("#modalBackdrop").onclick = (e) => { if (e.target === $("#modalBackdrop")) closeModal(); };

  function startCallTimer() {
    clearInterval(callTimer); callSeconds = 0;
    const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
    $("#callElapsedTimer").textContent = "00:00";
    $("#pipTimer").textContent = "HD · 00:00";
    callTimer = setInterval(() => {
      callSeconds += 1;
      $("#callElapsedTimer").textContent = fmt(callSeconds);
      $("#pipTimer").textContent = `HD · ${fmt(callSeconds)}`;
    }, 1000);
  }
  function stopCallTimer() { clearInterval(callTimer); callSeconds = 0; }

  function switchView(view) {
    if (view === "ai") { state.activeChatId = "meta-ai"; view = "chats"; $("#waShell").classList.add("mobile-chat-open"); }
    state.view = view; saveState();
    $("#waShell").dataset.activeView = view;
    $$(".rail-btn[data-view]").forEach((b) => b.classList.toggle("is-active", b.dataset.view === view));
    $$(".side-view").forEach((el) => { el.hidden = el.id !== `side-${view}`; });
    $$(".stage-view").forEach((el) => { el.hidden = el.id !== `stage-${view}`; });
    if (view !== "chats") $("#infoDrawer").hidden = true;
    if (view === "calls") { renderCalls(); if (!callTimer) startCallTimer(); }
    if (view === "updates") renderUpdates();
    if (view === "communities") renderCommunities();
    if (view === "business") renderBusiness();
    if (view === "devices") renderDevices();
    if (view === "settings") renderSettings();
    renderChatList(); renderActiveChat();
  }

  $$(".rail-btn[data-view]").forEach((b) => { b.onclick = () => switchView(b.dataset.view); });
  $("#mobileBackBtn").onclick = () => $("#waShell").classList.remove("mobile-chat-open");
  $("#themeToggleRail").onclick = () => { state.theme = state.theme === "dark" ? "light" : "dark"; applyTheme(); saveState(); };

  // Side More Menu
  $("#sideMenuBtn").onclick = (e) => { e.stopPropagation(); $("#sideDropdown").hidden = !$("#sideDropdown").hidden; };
  $$("[data-side-act]").forEach((b) => {
    b.onclick = () => {
      $("#sideDropdown").hidden = true;
      const a = b.dataset.sideAct;
      if (a === "newgroup") $("#newGroupBtn").click();
      if (a === "liveroom") openLiveRoomModal();
      if (a === "starred") { state.filter = "starred"; $$(".filter-chips .chip").forEach((c) => c.classList.toggle("is-active", c.dataset.filter === "starred")); renderChatList(); }
      if (a === "devices") switchView("devices");
      if (a === "settings") switchView("settings");
    };
  });

  $("#profileRailBtn").onclick = () => openModal("Your Profile", `
    <div style="text-align:center;">
      <div class="avatar av-teal" style="width:80px;height:80px;font-size:1.5rem;margin:0 auto 10px;">YU</div>
      <strong>You</strong>
      <p style="margin:4px 0 0;font-size:.84rem;color:var(--ink-muted)">Hey there! I am using WhatsApp.</p>
    </div>
    <div class="drawer-card">
      <div class="member-row"><span>Last seen &amp; online</span><strong>${esc(state.privacy.lastSeen)}</strong></div>
      <div class="member-row"><span>Read receipts</span><strong>${state.privacy.readReceipts ? "On" : "Off"}</strong></div>
      <div class="member-row"><span>Sound chimes</span><strong>${state.soundOn ? "On" : "Muted"}</strong></div>
    </div>
  `);

  // =============================================
  // Chat List Rendering
  // =============================================
  function lastMsgPreview(chat) {
    const m = chat.messages[chat.messages.length - 1];
    if (!m) return { txt: "No messages yet", out: false };
    const out = m.dir === "out";
    let txt = "";
    if (m.kind === "photo") txt = m.hd ? "HD Photo" : "Photo";
    else if (m.kind === "voice") txt = `Voice message (0:${String(m.duration).padStart(2, "0")})`;
    else if (m.kind === "videonote") txt = "Video message (60s)";
    else if (m.kind === "doc") txt = m.name;
    else if (m.kind === "location") txt = m.live ? `Live location (${m.duration})` : "Location";
    else if (m.kind === "vcard") txt = `Contact: ${m.name}`;
    else if (m.kind === "viewonce") txt = m.opened ? "Opened" : "Photo";
    else if (m.kind === "pay") txt = `Payment ${m.amount}`;
    else if (m.kind === "poll") txt = `Poll: ${m.question}`;
    else txt = (m.text || "").replace(/[*_~`]/g, "").replace(/\n/g, " ");
    return { txt, out };
  }

  function renderChatList() {
    const q = ($("#chatSearchInput").value || "").trim().toLowerCase();
    $("#searchAskAiBtn").hidden = !q;
    $("#lockedCountBadge").textContent = String(state.chats.filter((c) => c.locked).length);
    $("#lockedFolderSub").textContent = state.lockedUnlocked ? "Unlocked · Tap to lock" : "Code 2027 or Face ID";

    const totalUnread = state.chats.filter((c) => !c.locked).reduce((s, c) => s + (c.unread || 0), 0);
    const badge = $("#chatsUnreadBadge");
    badge.textContent = String(totalUnread); badge.hidden = totalUnread === 0;

    const tickCls = state.privacy.readReceipts ? "read" : "sent";
    const visible = state.chats
      .filter((c) => {
        if (c.locked && !state.lockedUnlocked) return false;
        if (state.filter === "unread" && !(c.unread > 0)) return false;
        if (state.filter === "starred" && !c.messages.some((m) => m.starred)) return false;
        if (state.filter === "groups" && c.type !== "group") return false;
        if (state.filter === "business" && c.type !== "business") return false;
        if (q && !c.name.toLowerCase().includes(q) && !lastMsgPreview(c).txt.toLowerCase().includes(q)) return false;
        return true;
      })
      .sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0));

    $("#chatList").innerHTML = visible.length
      ? visible.map((c) => {
          const last = c.messages[c.messages.length - 1];
          const p = lastMsgPreview(c);
          const isTyping = (c.id === botTypingChatId) || (c.id === liveRoom.chatId && liveRoom.typingUser);
          return `
            <button class="chat-row${c.id === state.activeChatId ? " is-active" : ""}" data-chat-id="${c.id}">
              <div class="avatar-wrap">
                <div class="avatar ${c.avClass}">${esc(c.initials)}</div>
                ${c.online && state.privacy.lastSeen !== "Nobody" ? '<span class="presence-dot"></span>' : ""}
              </div>
              <div class="chat-row-body">
                <div class="chat-row-top">
                  <strong>${c.locked ? "🔒 " : ""}${esc(c.name)}${c.verified ? VERIFIED_SVG : ""}</strong>
                  <span class="chat-time${c.unread > 0 ? " is-unread" : ""}">${esc(last?.time || "")}</span>
                </div>
                <div class="chat-row-bottom">
                  <span class="chat-preview${isTyping ? " is-typing" : ""}">
                    ${isTyping ? "typing…" : `${p.out ? `<span class="ticks ${tickCls}">✓✓</span>` : ""}${esc(p.txt)}`}
                  </span>
                  <span class="row-meta-right">
                    ${c.pinned ? '<span class="pin-mini" title="Pinned">📌</span>' : ""}
                    ${c.unread > 0 ? `<span class="unread-pill">${c.unread}</span>` : ""}
                  </span>
                </div>
              </div>
            </button>
          `;
        }).join("")
      : `<div style="padding:28px 18px;text-align:center;color:var(--ink-muted);font-size:.86rem">No matching chats.</div>`;

    $$(".chat-row[data-chat-id]").forEach((row) => {
      row.onclick = () => {
        state.activeChatId = row.dataset.chatId;
        getActiveChat().unread = 0;
        composeMode = null; $("#composeContext").hidden = true;
        inChatQuery = ""; $("#inChatSearchBar").hidden = true; $("#inChatSearchInput").value = "";
        saveState(); renderChatList(); renderActiveChat();
        $("#waShell").classList.add("mobile-chat-open");
      };
    });
  }

  $("#chatSearchInput").oninput = renderChatList;
  $("#searchAskAiBtn").onclick = () => { const q = $("#chatSearchInput").value.trim(); $("#chatSearchInput").value = ""; state.activeChatId = "meta-ai"; switchView("chats"); sendUserMessage(q); };
  $$(".filter-chips .chip").forEach((chip) => { chip.onclick = () => { $$(".filter-chips .chip").forEach((c) => c.classList.remove("is-active")); chip.classList.add("is-active"); state.filter = chip.dataset.filter; renderChatList(); }; });

  // Locked Chats & App Lock
  $("#lockedFolderRow").onclick = () => {
    if (state.lockedUnlocked) {
      state.lockedUnlocked = false;
      if (getActiveChat().locked) state.activeChatId = "design-squad";
      saveState(); renderChatList(); renderActiveChat(); toast("Locked chats hidden"); return;
    }
    openModal("Locked chats", `
      <p style="margin:0;color:var(--ink-muted);font-size:.88rem">Enter secret code <code>2027</code> or unlock with Face ID / Fingerprint.</p>
      <input class="field-input" type="password" id="lockedCodeField" maxlength="4" placeholder="Code (2027)" />
      <div style="display:flex;gap:8px;"><button class="wa-btn wa-btn-primary" id="unlockCodeSubmit" style="flex:1">Unlock</button><button class="wa-btn wa-btn-ghost" id="unlockBioSubmit" style="flex:1">Biometrics</button></div>
    `, (r) => {
      const ok = () => { state.lockedUnlocked = true; saveState(); closeModal(); renderChatList(); toast("Locked chats unlocked"); };
      $("#unlockBioSubmit", r).onclick = ok;
      $("#unlockCodeSubmit", r).onclick = () => { if ($("#lockedCodeField", r).value === "2027") ok(); else toast("Demo secret code is 2027"); };
    });
  };
  $("#lockAppBtn").onclick = () => { $("#appLockScreen").hidden = false; };
  $("#unlockAppBtn").onclick = () => { $("#appLockScreen").hidden = true; toast("Unlocked"); };

  $("#newGroupBtn").onclick = () => openModal("New group (up to 1,024)", `
    <input class="field-input" id="ngName" placeholder="Group subject" />
    <input class="field-input" id="ngDesc" placeholder="Group description" />
    <input class="field-input" id="ngCount" type="number" min="2" max="1024" value="24" />
    <button class="wa-btn wa-btn-primary" id="ngCreateBtn">Create group</button>
  `, (r) => {
    $("#ngCreateBtn", r).onclick = () => {
      const name = $("#ngName", r).value.trim(); if (!name) return;
      const memberCount = Math.min(1024, Math.max(2, +$("#ngCount", r).value || 10));
      const id = `grp-${Date.now()}`;
      state.chats.unshift({
        id, name, initials: name.slice(0, 2).toUpperCase(), avClass: "av-teal", type: "group",
        online: true, locked: false, unread: 0, disappear: state.privacy.defaultDisappear, memberCount,
        description: $("#ngDesc", r).value.trim() || "Group created with admin controls & @mentions.",
        members: [{ name: "You", role: "Admin", desc: "Creator" }],
        messages: [{ id: `sys-${Date.now()}`, dir: "sys", day: "Today", text: `You created group "${name}" (${memberCount} / 1,024 max).` }],
      });
      state.activeChatId = id; saveState(); closeModal(); renderChatList(); renderActiveChat();
    };
  });

  // =============================================
  // Render Active Conversation (Tails, Dates, Inline Time, Pinned, Search, Typing)
  // =============================================
  function renderActiveChat() {
    const chat = getActiveChat();
    if (!chat) return;
    $("#activeChatAvatar").className = `avatar ${chat.avClass}`;
    $("#activeChatAvatar").textContent = chat.initials;
    $("#activePresenceDot").hidden = !(chat.online && state.privacy.lastSeen !== "Nobody" && chat.type === "dm");
    $("#activeChatName").textContent = chat.name;
    $("#activeChatVerified").hidden = !chat.verified;
    $("#bizCatalogHeaderBtn").hidden = chat.type !== "business";
    $("#copyRoomInviteBtn").hidden = !(liveRoom.active && chat.id === liveRoom.chatId);

    const dBadge = $("#activeDisappearBadge");
    dBadge.hidden = !chat.disappear || chat.disappear === "Off";
    dBadge.textContent = `⏱ ${chat.disappear}`;

    const sub = $("#activeChatSub");
    const typingHere = chat.id === botTypingChatId || (chat.id === liveRoom.chatId && liveRoom.typingUser);
    sub.classList.toggle("is-typing", Boolean(typingHere));
    if (typingHere) {
      sub.textContent = chat.id === liveRoom.chatId && liveRoom.typingUser ? `${liveRoom.typingUser} is typing…` : "typing…";
    } else if (chat.isLiveRoom && liveRoom.active) {
      sub.textContent = `Live Room ${liveRoom.code} · ${liveRoom.members.length} online`;
    } else if (chat.type === "group") {
      sub.textContent = `${chat.memberCount} of 1,024 members`;
    } else if (state.privacy.lastSeen === "Nobody" && chat.type === "dm") {
      sub.textContent = "last seen hidden";
    } else {
      sub.textContent = chat.statusText || "online";
    }

    // Pinned bar
    const pinnedMsg = chat.pinnedMsgId ? chat.messages.find((m) => m.id === chat.pinnedMsgId) : null;
    $("#pinnedBar").hidden = !pinnedMsg;
    if (pinnedMsg) {
      $("#pinnedText").textContent = (pinnedMsg.text || pinnedMsg.caption || `[${pinnedMsg.kind}]`).replace(/[*_~`]/g, "").replace(/\n/g, " ");
    }

    // Render stream with Date dividers + Grouped Tails
    const tickClass = state.privacy.readReceipts ? "read" : "sent";
    const container = $("#messagesContainer");
    let lastDay = null, lastSenderKey = null, hits = 0;

    let html = chat.messages.map((m) => {
      let prefix = "";
      const day = m.day || "Today";
      if (day !== lastDay) {
        prefix += `<div class="date-divider"><span>${esc(day)}</span></div>`;
        lastDay = day;
        lastSenderKey = null;
      }
      if (m.dir === "sys") {
        lastSenderKey = null;
        return `${prefix}<div class="msg-wrap sys"><div class="msg-bubble">${esc(m.text)}</div></div>`;
      }
      const senderKey = `${m.dir}|${m.sender}`;
      const isFirstInRun = senderKey !== lastSenderKey;
      lastSenderKey = senderKey;

      const queryMatch = inChatQuery && ((m.text || m.caption || m.name || "").toLowerCase().includes(inChatQuery));
      if (queryMatch) hits += 1;

      const metaContent = `${m.starred ? "★ " : ""}${m.edited ? "Edited " : ""}${esc(m.time)}${m.dir === "out" ? ` <span class="ticks ${tickClass}">✓✓</span>` : ""}`;
      const replyHtml = m.replyTo ? `<div class="msg-reply-box"><strong>${esc(m.replyTo.sender)}</strong><span>${esc(m.replyTo.text)}</span></div>` : "";
      const senderHtml = (chat.type === "group" && m.dir === "in" && isFirstInRun)
        ? `<span class="msg-sender ${senderColor(m.sender)}">${esc(m.sender)}</span>` : "";

      let bodyHtml = "";
      let inlineMeta = false;

      if (m.kind === "photo") {
        bodyHtml = `<div class="media-card-img" data-open-photo="${m.id}"><img src="${esc(m.src)}" alt="Photo"/><span class="media-hd-badge">${m.hd ? "HD" : "STD"}</span></div>${m.caption ? `<div>${fmtText(m.caption)}</div>` : ""}`;
      } else if (m.kind === "voice") {
        const played = playingVoiceId === m.id ? Math.floor((voicePos / m.duration) * 20) : 0;
        const bars = Array.from({ length: 20 }, (_, i) => `<span style="height:${34 + ((i * 29) % 62)}%" class="${i < played ? "played" : ""}"></span>`).join("");
        bodyHtml = `<div class="voice-bubble">
          <div class="voice-av-wrap"><div class="avatar ${m.cls || "av-amber"}">${esc(m.av || (m.sender || "V").slice(0, 2).toUpperCase())}</div><span class="voice-mic-dot">🎤</span></div>
          <button class="voice-btn" data-voice-play="${m.id}">${playingVoiceId === m.id ? "❚❚" : "▶"}</button>
          <div class="voice-mid"><div class="voice-wave">${bars}</div><div style="display:flex;justify-content:space-between;font-family:var(--mono);font-size:.66rem;color:var(--ink-muted);margin-top:2px"><span>0:${String(playingVoiceId === m.id ? Math.floor(voicePos) : m.duration).padStart(2, "0")}</span><button class="voice-spd" data-voice-spd="${m.id}">${m.speed || 1}x</button></div></div>
        </div>`;
      } else if (m.kind === "videonote") {
        bodyHtml = `<button class="videonote-bubble" data-vn-id="${m.id}"><span class="vn-ring"><span>0:${String(m.duration || 60).padStart(2, "0")}</span></span><div><strong style="display:block;font-size:.82rem">Video note</strong><span style="font-size:.72rem;color:var(--ink-muted)">60s circular clip</span></div></button>`;
      } else if (m.kind === "doc") {
        const cls = { PDF: "doc-pdf", APK: "doc-apk", DOCX: "doc-doc", XLSX: "doc-xls" }[m.ext] || "doc-pdf";
        bodyHtml = `<div class="doc-bubble"><span class="doc-ext ${cls}">${esc(m.ext)}</span><div><strong style="display:block;font-size:.84rem">${esc(m.name)}</strong><span style="font-size:.73rem;color:var(--ink-muted)">${esc(m.size)} · ${esc(m.note || "Document")}</span></div></div>`;
      } else if (m.kind === "location") {
        bodyHtml = `<div class="loc-bubble"><div class="loc-map-mini"><span class="loc-pin${m.live ? " live" : ""}"></span></div><div class="loc-meta"><strong>${esc(m.label)}</strong><br><span style="color:var(--ink-muted)">${m.live ? `Live for ${esc(m.duration)}` : "Static pin"}</span></div></div>`;
      } else if (m.kind === "vcard") {
        bodyHtml = `<div class="vcard-bubble"><div class="avatar av-teal" style="width:36px;height:36px;font-size:.74rem">${esc(m.name.slice(0, 2).toUpperCase())}</div><div><strong style="display:block;font-size:.84rem">${esc(m.name)} · vCard</strong><span style="font-size:.72rem;color:var(--ink-muted)">${esc(m.role)} · ${esc(m.phone)}</span></div></div>`;
      } else if (m.kind === "viewonce") {
        bodyHtml = `<button class="vo-bubble${m.opened ? " opened" : ""}" data-vo-id="${m.id}"><span class="vo-circle">${m.opened ? "✓" : "1"}</span><div><strong style="display:block;font-size:.84rem">${m.opened ? "Opened" : "Photo"}</strong><span style="font-size:.72rem;color:var(--ink-muted)">${m.opened ? "Disappeared after viewing" : "Tap to view once"}</span></div></button>`;
      } else if (m.kind === "pay") {
        bodyHtml = `<div class="pay-bubble-msg"><span style="font-size:.7rem;font-weight:700;color:var(--wa-green-dark)">WHATSAPP PAY · DEMO</span><strong>${esc(m.amount)}</strong><small>${esc(m.sub)}</small></div>`;
      } else if (m.kind === "poll") {
        const tot = m.options.reduce((a, o) => a + o.votes, 0) || 1;
        bodyHtml = `<div class="poll-bubble"><strong style="font-size:.88rem">${esc(m.question)}</strong>${m.options.map((o, i) => {
          const pct = Math.round((o.votes / tot) * 100);
          return `<button class="poll-bubble-opt" data-poll-msg="${m.id}" data-poll-opt="${i}"><span class="poll-bubble-fill" style="width:${pct}%"></span><span>${m.myVote === i ? "✓ " : ""}${esc(o.label)}</span><span>${pct}% (${o.votes})</span></button>`;
        }).join("")}</div>`;
      } else {
        inlineMeta = true;
        bodyHtml = `<span class="msg-text-flow">${fmtText(m.text)}</span><span class="msg-meta-inline">${metaContent}</span>`;
      }

      const reactList = m.reactions ? Object.entries(m.reactions).map(([em, ct]) => `<span class="msg-react-pill">${em} ${ct > 1 ? ct : ""}</span>`).join("") : "";
      return `${prefix}
        <div class="msg-wrap ${m.dir}${isFirstInRun ? " has-tail gap-top" : ""}${queryMatch ? " search-hit" : ""}" data-msg-id="${m.id}">
          <div class="emoji-hover-pill">
            ${["👍", "❤️", "😂", "😮", "😢", "🙏"].map((e) => `<button data-react="${e}" aria-label="React ${e}">${e}</button>`).join("")}
          </div>
          <div class="msg-bubble">
            <button class="bubble-chevron" data-chev="${m.id}" aria-label="Message options">
              <svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2" width="13" height="13"><path d="M4.5 6.5L9 11l4.5-4.5"/></svg>
            </button>
            ${senderHtml}${replyHtml}${bodyHtml}
            ${inlineMeta ? "" : `<div class="msg-footer">${metaContent}</div>`}
          </div>
          ${reactList ? `<div class="msg-reactions">${reactList}</div>` : ""}
        </div>`;
    }).join("");

    if (typingHere) {
      html += `<div class="msg-wrap in has-tail gap-top"><div class="msg-bubble typing-bubble"><i></i><i></i><i></i></div></div>`;
    }

    container.innerHTML = html;
    $("#inChatSearchCount").textContent = inChatQuery ? `${hits} match${hits === 1 ? "" : "es"}` : "";

    // Touch-friendly tap to toggle emoji bar & chevron options on mobile/tablet
    $$(".msg-wrap:not(.sys)", container).forEach((wrap) => {
      wrap.addEventListener("click", (e) => {
        if (e.target.closest("button, a, input")) return;
        const already = wrap.classList.contains("touch-active");
        $$(".msg-wrap.touch-active", container).forEach((el) => el.classList.remove("touch-active"));
        if (!already) wrap.classList.add("touch-active");
      });
    });

    // Bind quick emoji reactions
    $$("[data-react]", container).forEach((btn) => {
      btn.onclick = () => {
        const msgId = btn.closest(".msg-wrap").dataset.msgId;
        const msg = chat.messages.find((x) => x.id === msgId);
        if (!msg) return;
        msg.reactions = msg.reactions || {};
        msg.reactions[btn.dataset.react] = (msg.reactions[btn.dataset.react] || 0) + 1;
        if (chat.id === liveRoom.chatId) emitRoomEvent({ type: "react", msgId, emoji: btn.dataset.react });
        saveState(); renderActiveChat();
      };
    });

    // Bind chevron dropdown menu
    $$("[data-chev]", container).forEach((btn) => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const msgId = btn.dataset.chev;
        const msg = chat.messages.find((x) => x.id === msgId);
        if (!msg) return;
        openMenuMsgId = msgId;
        const canEdit = msg.dir === "out" && !msg.kind && (Date.now() - (msg.ts || 0) < 15 * 60 * 1000);
        const menu = $("#bubbleMenu");
        menu.innerHTML = `
          <button data-bm="reply">Reply</button>
          ${msg.text ? '<button data-bm="copy">Copy text</button>' : ""}
          <button data-bm="star">${msg.starred ? "Unstar" : "Star"} message</button>
          <button data-bm="pin">${chat.pinnedMsgId === msg.id ? "Unpin" : "Pin"} message</button>
          ${canEdit ? '<button data-bm="edit">Edit (15-min window)</button>' : ""}
          <button data-bm="del" class="danger-item">Delete message</button>
        `;
        const rect = btn.getBoundingClientRect();
        menu.style.top = `${Math.min(window.innerHeight - 230, rect.bottom + 4)}px`;
        menu.style.left = `${Math.min(window.innerWidth - 210, Math.max(12, rect.left - 140))}px`;
        menu.hidden = false;
        $$("[data-bm]", menu).forEach((mb) => {
          mb.onclick = async () => {
            menu.hidden = true;
            const act = mb.dataset.bm;
            if (act === "reply") {
              composeMode = { kind: "reply", sender: msg.sender || "You", text: msg.text || `[${msg.kind}]` };
              $("#ctxTitle").textContent = `Replying to ${composeMode.sender}`;
              $("#ctxPreview").textContent = composeMode.text;
              $("#composeContext").hidden = false; $("#messageInput").focus();
            } else if (act === "copy") {
              try { await navigator.clipboard.writeText(msg.text || ""); } catch {}
              toast("Message copied");
            } else if (act === "star") {
              msg.starred = !msg.starred; saveState(); renderActiveChat(); toast(msg.starred ? "Message starred" : "Unstarred");
            } else if (act === "pin") {
              chat.pinnedMsgId = chat.pinnedMsgId === msg.id ? null : msg.id; saveState(); renderActiveChat(); toast(chat.pinnedMsgId ? "Pinned to top of chat" : "Unpinned");
            } else if (act === "edit") {
              composeMode = { kind: "edit", msgId: msg.id };
              $("#ctxTitle").textContent = "Edit message (15-min window)";
              $("#ctxPreview").textContent = msg.text;
              $("#composeContext").hidden = false;
              $("#messageInput").value = msg.text; syncSendMicIcon(); $("#messageInput").focus();
            } else if (act === "del") {
              chat.messages = chat.messages.filter((x) => x.id !== msg.id);
              if (chat.pinnedMsgId === msg.id) chat.pinnedMsgId = null;
              if (chat.id === liveRoom.chatId) emitRoomEvent({ type: "delete", msgId: msg.id });
              saveState(); renderActiveChat(); renderChatList();
            }
          };
        });
      };
    });

    // Voice, Video Note, Photo Editor, View Once, Polls
    $$("[data-voice-spd]", container).forEach((b) => { b.onclick = () => { const m = chat.messages.find((x) => x.id === b.dataset.voiceSpd); const sp = [1, 1.5, 2]; m.speed = sp[(sp.indexOf(m.speed || 1) + 1) % 3]; saveState(); renderActiveChat(); }; });
    $$("[data-voice-play]", container).forEach((b) => {
      b.onclick = () => {
        const id = b.dataset.voicePlay, m = chat.messages.find((x) => x.id === id);
        clearInterval(voiceInterval);
        if (playingVoiceId === id) { playingVoiceId = null; renderActiveChat(); return; }
        playingVoiceId = id; voicePos = 0; renderActiveChat();
        voiceInterval = setInterval(() => {
          voicePos += 0.25 * (m.speed || 1);
          if (voicePos >= m.duration) { clearInterval(voiceInterval); playingVoiceId = null; voicePos = 0; }
          renderActiveChat();
        }, 250);
      };
    });
    $$("[data-vn-id]", container).forEach((b) => { b.onclick = () => { $(".vn-ring", b).classList.toggle("playing"); toast("Playing circular 60s video note"); }; });
    $$("[data-open-photo]", container).forEach((el) => { el.onclick = () => { const m = chat.messages.find((x) => x.id === el.dataset.openPhoto); openPhotoEditor(m.src, m.hd, false); }; });
    $$("[data-vo-id]", container).forEach((el) => {
      el.onclick = () => {
        const m = chat.messages.find((x) => x.id === el.dataset.voId); if (m.opened) return;
        openModal("View once photo", `<div style="position:relative;border-radius:12px;overflow:hidden"><img src="${esc(m.src)}" alt="View once" style="width:100%;display:block"/><div style="position:absolute;bottom:10px;left:10px;right:10px;background:rgba(11,20,26,.8);color:#fff;padding:6px 12px;border-radius:8px;font-size:.76rem;text-align:center">Screenshots blocked · Disappears on close</div></div><button class="wa-btn wa-btn-primary" id="closeVoBtn">Close &amp; Delete</button>`, (r) => {
          $("#closeVoBtn", r).onclick = () => { m.opened = true; saveState(); closeModal(); renderActiveChat(); renderChatList(); toast("View once photo removed"); };
        });
      };
    });
    $$("[data-poll-msg]", container).forEach((b) => {
      b.onclick = () => {
        const m = chat.messages.find((x) => x.id === b.dataset.pollMsg), optIdx = +b.dataset.pollOpt, prevIdx = m.myVote;
        if (prevIdx !== null) m.options[prevIdx].votes -= 1; m.myVote = optIdx; m.options[optIdx].votes += 1;
        if (chat.id === liveRoom.chatId) emitRoomEvent({ type: "vote", msgId: m.id, optIdx, prevIdx });
        saveState(); renderActiveChat();
      };
    });

    if (activeInfoOpen) renderInfoDrawer();
    if (!inChatQuery) $("#chatBody").scrollTop = $("#chatBody").scrollHeight;
  }

  // In-chat Search & Pinned Bar handlers
  $("#inChatSearchBtn").onclick = () => {
    const bar = $("#inChatSearchBar");
    bar.hidden = !bar.hidden;
    if (!bar.hidden) $("#inChatSearchInput").focus();
    else { inChatQuery = ""; $("#inChatSearchInput").value = ""; renderActiveChat(); }
  };
  $("#closeInChatSearchBtn").onclick = () => { $("#inChatSearchBar").hidden = true; inChatQuery = ""; $("#inChatSearchInput").value = ""; renderActiveChat(); };
  $("#inChatSearchInput").oninput = (e) => { inChatQuery = e.target.value.trim().toLowerCase(); renderActiveChat(); };
  $("#pinnedBar").onclick = (e) => {
    if (e.target.id === "unpinBtn") { getActiveChat().pinnedMsgId = null; saveState(); renderActiveChat(); return; }
    const target = $(`[data-msg-id="${getActiveChat().pinnedMsgId}"]`);
    target?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  // Composer Send / Edit / Typing Dots
  function syncSendMicIcon() {
    const hasText = $("#messageInput").value.trim().length > 0;
    $("#micIcon").hidden = hasText;
    $("#sendIcon").hidden = !hasText;
  }

  function triggerSimulatedReply(chat, kind, raw) {
    botTypingChatId = chat.id;
    renderChatList();
    if (state.activeChatId === chat.id) renderActiveChat();
    setTimeout(() => {
      botTypingChatId = null;
      let msg;
      if (kind === "ai") {
        const clean = raw.replace(/@meta\s+ai/gi, "").replace(/\s+/g, " ").trim();
        if (/garden|image|draw|generate/i.test(clean)) {
          msg = { id: `ai-${Date.now()}`, dir: "in", sender: "Meta AI", day: "Today", time: nowTime(), ts: Date.now(), kind: "photo", hd: true, src: "assets/meta-ai-garden.jpg", caption: "Generated twilight rooftop greenhouse garden." };
        } else if (/summar/i.test(clean)) {
          msg = { id: `ai-${Date.now()}`, dir: "in", sender: "Meta AI", day: "Today", time: nowTime(), ts: Date.now(), text: "*Thread summary:*\n- HD coastal photo uploaded & approved\n- Annual Report PDF shared (14.8 MB)\n- Poll favors *Today · 4:00 PM*" };
        } else {
          msg = { id: `ai-${Date.now()}`, dir: "in", sender: "Meta AI", day: "Today", time: nowTime(), ts: Date.now(), text: `Here’s a quick reply to _"${clean}"_. Tag \`@Meta AI\` inside any group to summarize, brainstorm, or settle debates!` };
        }
      } else {
        msg = { id: `biz-${Date.now()}`, dir: "in", sender: chat.name, day: "Today", time: nowTime(), ts: Date.now(), text: raw };
      }
      chat.messages.push(msg);
      if (chat.id === liveRoom.chatId) emitRoomEvent({ type: "msg", msg });
      playChime("recv");
      saveState(); renderChatList();
      if (state.activeChatId === chat.id) renderActiveChat();
    }, 680);
  }

  function sendUserMessage(override) {
    const inp = $("#messageInput");
    const raw = (override ?? inp.value).trim();
    if (!raw) return;
    const chat = getActiveChat();

    if (composeMode?.kind === "edit") {
      const m = chat.messages.find((x) => x.id === composeMode.msgId);
      if (m) { m.text = raw; m.edited = true; if (chat.id === liveRoom.chatId) emitRoomEvent({ type: "edit", msgId: m.id, text: raw }); }
      composeMode = null; $("#composeContext").hidden = true;
      inp.value = ""; syncSendMicIcon(); saveState(); renderActiveChat(); toast("Message edited"); return;
    }

    const msg = {
      id: `u-${Date.now()}-${Math.floor(Math.random() * 999)}`,
      dir: "out",
      sender: liveRoom.active && chat.id === liveRoom.chatId ? liveRoom.myName : "You",
      senderPeerId: liveRoom.peer?.id || liveRoom.myTabId,
      day: "Today", time: nowTime(), ts: Date.now(), text: raw,
    };
    if (composeMode?.kind === "reply") { msg.replyTo = { sender: composeMode.sender, text: composeMode.text }; composeMode = null; $("#composeContext").hidden = true; }
    chat.messages.push(msg);
    if (chat.id === liveRoom.chatId) emitRoomEvent({ type: "msg", msg });
    playChime("send");
    if (!override) inp.value = "";
    syncSendMicIcon(); saveState(); renderChatList(); renderActiveChat();

    if (chat.type === "ai" || /@meta\s+ai/i.test(raw)) triggerSimulatedReply(chat, "ai", raw);
    if (chat.type === "business") {
      const qr = state.business.quickReplies[raw.toLowerCase()];
      if (qr) triggerSimulatedReply(chat, "biz", `*Quick Reply (${raw}):* ${qr}`);
      else if (state.business.awayEnabled) triggerSimulatedReply(chat, "biz", `*Away message:* ${state.business.awayText}`);
    }
  }

  $("#messageInput").oninput = () => {
    syncSendMicIcon();
    if (liveRoom.active && state.activeChatId === liveRoom.chatId) emitRoomEvent({ type: "typing", name: liveRoom.myName });
    const val = $("#messageInput").value, mp = $("#mentionPopup");
    if (val.endsWith("@")) {
      mp.innerHTML = `<button data-pick="@Meta AI "><strong>@Meta AI</strong> — Assistant</button><button data-pick="@Maya ">@Maya</button><button data-pick="@Arjun ">@Arjun</button>`;
      mp.hidden = false;
      $$("button", mp).forEach((b) => { b.onclick = () => { $("#messageInput").value = val.slice(0, -1) + b.dataset.pick; mp.hidden = true; syncSendMicIcon(); $("#messageInput").focus(); }; });
    } else mp.hidden = true;
  };
  $("#messageInput").onkeydown = (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendUserMessage(); } };
  $("#cancelContextBtn").onclick = () => { composeMode = null; $("#composeContext").hidden = true; };

  $("#sendMicBtn").onclick = () => {
    if ($("#messageInput").value.trim()) return sendUserMessage();
    $("#composerBar").hidden = true; $("#recordingBar").hidden = false; recSeconds = 0; $("#recTimer").textContent = "0:00";
    recTimer = setInterval(() => { recSeconds += 1; $("#recTimer").textContent = `0:${String(recSeconds).padStart(2, "0")}`; }, 1000);
  };
  $("#cancelRecBtn").onclick = () => { clearInterval(recTimer); $("#recordingBar").hidden = true; $("#composerBar").hidden = false; };
  $("#sendRecBtn").onclick = () => {
    clearInterval(recTimer); $("#recordingBar").hidden = true; $("#composerBar").hidden = false;
    const chat = getActiveChat();
    const msg = { id: `v-${Date.now()}`, dir: "out", sender: liveRoom.myName || "You", av: "YU", cls: "av-teal", senderPeerId: liveRoom.peer?.id || liveRoom.myTabId, day: "Today", time: nowTime(), ts: Date.now(), kind: "voice", duration: Math.max(2, recSeconds), speed: 1 };
    chat.messages.push(msg); emitRoomEvent({ type: "msg", msg }); playChime("send"); saveState(); renderChatList(); renderActiveChat();
  };

  $("#formatBtn").onclick = (e) => { e.stopPropagation(); $("#formatTray").hidden = !$("#formatTray").hidden; $("#attachMenu").hidden = true; };
  $("#attachBtn").onclick = (e) => { e.stopPropagation(); $("#attachMenu").hidden = !$("#attachMenu").hidden; $("#formatTray").hidden = true; };
  $$("[data-fmt-wrap]").forEach((b) => { b.onclick = () => { const i = $("#messageInput"), w = b.dataset.fmtWrap; i.setRangeText(`${w}${i.value.slice(i.selectionStart, i.selectionEnd) || "text"}${w}`, i.selectionStart, i.selectionEnd, "end"); syncSendMicIcon(); i.focus(); }; });
  $$("[data-fmt-prefix]").forEach((b) => { b.onclick = () => { const i = $("#messageInput"); i.value = `${b.dataset.fmtPrefix}${i.value || "Item"}`; syncSendMicIcon(); i.focus(); }; });
  $("#insertMetaAiBtn").onclick = () => { const i = $("#messageInput"); i.value = `@Meta AI ${i.value}`; syncSendMicIcon(); i.focus(); };
  $$("[data-emoji]").forEach((b) => { b.onclick = () => { $("#messageInput").value += b.dataset.emoji; syncSendMicIcon(); $("#messageInput").focus(); }; });

  function openPhotoEditor(initialSrc, initialHd = true, canSend = true) {
    openModal(canSend ? "Send photo (HD editor)" : "Photo preview", `
      <div class="hd-editor-stage${initialHd ? "" : " is-std"}" id="hdStage">
        <img src="${esc(initialSrc)}" id="hdPreviewImg" alt="Photo preview" />
        <div id="hdStickerLayer" style="position:absolute;top:14px;right:14px;background:#fff;color:#111;font-weight:700;padding:6px 12px;border-radius:10px;transform:rotate(5deg);" hidden>HD Moment</div>
        <div id="hdCropLayer" style="position:absolute;inset:12%;border:2px dashed #fff;pointer-events:none;" hidden></div>
      </div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;">
        <button class="chip is-active" id="hdToggleBtn">HD: ${initialHd ? "ON" : "Standard"}</button>
        <button class="chip" id="hdCropBtn">Crop</button>
        <button class="chip" id="hdStickerBtn">Sticker</button>
        ${canSend ? '<label class="chip" style="cursor:pointer">Upload photo<input type="file" accept="image/*" id="hdFileInput" hidden></label>' : ""}
      </div>
      ${canSend ? '<input class="field-input" id="hdCaption" placeholder="Add a caption…" /><button class="wa-btn wa-btn-primary" id="hdSendBtn">Send photo</button>' : ""}
    `, (r) => {
      let hdOn = initialHd, src = initialSrc;
      $("#hdToggleBtn", r).onclick = (e) => { hdOn = !hdOn; $("#hdStage", r).classList.toggle("is-std", !hdOn); e.target.textContent = `HD: ${hdOn ? "ON" : "Standard"}`; };
      $("#hdCropBtn", r).onclick = (e) => { e.target.classList.toggle("is-active"); $("#hdCropLayer", r).hidden = !$("#hdCropLayer", r).hidden; };
      $("#hdStickerBtn", r).onclick = (e) => { e.target.classList.toggle("is-active"); $("#hdStickerLayer", r).hidden = !$("#hdStickerLayer", r).hidden; };
      if (canSend) {
        $("#hdFileInput", r).onchange = (ev) => { const f = ev.target.files?.[0]; if (!f) return; const fr = new FileReader(); fr.onload = () => { src = fr.result; $("#hdPreviewImg", r).src = src; }; fr.readAsDataURL(f); };
        $("#hdSendBtn", r).onclick = () => {
          const msg = { id: `p-${Date.now()}`, dir: "out", sender: liveRoom.myName || "You", senderPeerId: liveRoom.peer?.id || liveRoom.myTabId, day: "Today", time: nowTime(), ts: Date.now(), kind: "photo", hd: hdOn, src, caption: $("#hdCaption", r).value.trim() };
          getActiveChat().messages.push(msg); emitRoomEvent({ type: "msg", msg }); playChime("send"); closeModal(); saveState(); renderChatList(); renderActiveChat();
        };
      }
    });
  }

  $$("#attachMenu button").forEach((btn) => {
    btn.onclick = () => {
      $("#attachMenu").hidden = true;
      const t = btn.dataset.attach, c = getActiveChat();
      const push = (m) => { const full = { id: `${t}-${Date.now()}`, dir: "out", sender: liveRoom.myName || "You", senderPeerId: liveRoom.peer?.id || liveRoom.myTabId, day: "Today", time: nowTime(), ts: Date.now(), ...m }; c.messages.push(full); emitRoomEvent({ type: "msg", msg: full }); playChime("send"); saveState(); renderChatList(); renderActiveChat(); };
      if (t === "photo") openPhotoEditor("assets/hd-coastal.jpg", true, true);
      if (t === "doc") openModal("Send document (up to 2 GB)", `<input class="field-input" type="file" id="df"/><button class="wa-btn wa-btn-ghost" id="sd1">Project_Deck.pdf (18.4 MB)</button><button class="wa-btn wa-btn-ghost" id="sd2">Release_Build_v4.apk (1.4 GB)</button>`, (r) => {
        $("#df", r).onchange = (ev) => { const f = ev.target.files?.[0]; if (!f) return; push({ kind: "doc", ext: (f.name.split(".").pop() || "DOC").toUpperCase().slice(0, 4), name: f.name, size: `${(f.size / 1048576).toFixed(1)} MB`, note: "Under 2 GB" }); closeModal(); };
        $("#sd1", r).onclick = () => { push({ kind: "doc", ext: "PDF", name: "Project_Deck.pdf", size: "18.4 MB", note: "Under 2 GB" }); closeModal(); };
        $("#sd2", r).onclick = () => { push({ kind: "doc", ext: "APK", name: "Release_Build_v4.apk", size: "1.4 GB", note: "Under 2 GB" }); closeModal(); };
      });
      if (t === "location") openModal("Share location", `<button class="wa-btn wa-btn-ghost" id="l0">Static pin</button><button class="wa-btn wa-btn-primary" id="l1">Live · 15 min</button><button class="wa-btn wa-btn-primary" id="l2">Live · 1 hour</button><button class="wa-btn wa-btn-primary" id="l3">Live · 8 hours</button>`, (r) => {
        $("#l0", r).onclick = () => { push({ kind: "location", live: false, label: "Pinned location" }); closeModal(); };
        $("#l1", r).onclick = () => { push({ kind: "location", live: true, duration: "15 min", label: "Live location" }); closeModal(); };
        $("#l2", r).onclick = () => { push({ kind: "location", live: true, duration: "1 hour", label: "Live location" }); closeModal(); };
        $("#l3", r).onclick = () => { push({ kind: "location", live: true, duration: "8 hours", label: "Live location" }); closeModal(); };
      });
      if (t === "contact") push({ kind: "vcard", name: "Nisha Rao", role: "Design Director", phone: "+1 (555) 012-4488" });
      if (t === "poll") push({ kind: "poll", question: "Quick team vote?", options: [{ label: "Yes, count me in", votes: 1 }, { label: "Reschedule", votes: 0 }], myVote: 0 });
      if (t === "videonote") push({ kind: "videonote", duration: 60 });
      if (t === "viewonce") push({ kind: "viewonce", opened: false, src: "assets/hd-coastal.jpg" });
      if (t === "pay") push({ kind: "pay", amount: "₹650.00", sub: "India · UPI Demo Transfer" });
    };
  });

  // Info Drawer
  function renderInfoDrawer() {
    const c = getActiveChat();
    const starredCount = c.messages.filter((m) => m.starred).length;
    $("#infoDrawerBody").innerHTML = `
      <div class="drawer-hero">
        <div class="avatar ${c.avClass}">${esc(c.initials)}</div>
        <h3 style="margin:0">${esc(c.name)}</h3>
        <span style="font-size:.82rem;color:var(--ink-muted)">${c.type === "group" ? `${c.memberCount} of 1,024 members` : esc(c.statusText || "WhatsApp")}</span>
      </div>
      <div class="drawer-card"><h4>Encryption</h4><p style="margin:0;font-size:.82rem;color:var(--ink-soft)">Messages and calls are end-to-end encrypted by default.</p></div>
      <div class="drawer-card">
        <div class="member-row"><span>Starred messages</span><strong>${starredCount}</strong></div>
        <div class="member-row"><span>Disappearing timer</span>
          <select class="field-select" id="dDisSel" style="width:120px;padding:4px 8px">${["Off", "24 hours", "7 days", "90 days"].map((v) => `<option${c.disappear === v ? " selected" : ""}>${v}</option>`).join("")}</select>
        </div>
        <div class="member-row"><span>Chat lock</span><label class="wa-switch"><input type="checkbox" id="dLockChk"${c.locked ? " checked" : ""}/><span></span></label></div>
        <div class="member-row"><span>Pin chat</span><label class="wa-switch"><input type="checkbox" id="dPinChk"${c.pinned ? " checked" : ""}/><span></span></label></div>
      </div>
      ${c.members ? `<div class="drawer-card"><h4>Members (${c.memberCount} / 1,024)</h4>${c.members.map((m) => `<div class="member-row"><div><strong>${esc(m.name)}</strong><br><small style="color:var(--ink-muted)">${esc(m.desc)}</small></div><span class="member-role">${esc(m.role)}</span></div>`).join("")}</div>` : ""}
    `;
    $("#dDisSel").onchange = (e) => { c.disappear = e.target.value; saveState(); renderActiveChat(); };
    $("#dLockChk").onchange = (e) => { c.locked = e.target.checked; saveState(); renderChatList(); renderActiveChat(); };
    $("#dPinChk").onchange = (e) => { c.pinned = e.target.checked; saveState(); renderChatList(); };
  }
  const toggleInfo = (force) => { activeInfoOpen = force !== undefined ? force : !activeInfoOpen; $("#infoDrawer").hidden = !activeInfoOpen; if (activeInfoOpen) renderInfoDrawer(); };
  $("#infoToggleBtn").onclick = () => toggleInfo();
  $("#openInfoBtn").onclick = () => toggleInfo();
  $("#closeInfoBtn").onclick = () => toggleInfo(false);
  $("#bizCatalogHeaderBtn").onclick = () => { state.bizTab = "catalog"; switchView("business"); };

  // Calls
  function renderCalls() {
    $("#callRoomTitle").textContent = getActiveChat().name;
    $("#callHistoryList").innerHTML = state.calls.map((c) => `
      <div class="chat-row"><div class="avatar ${c.cls}">${esc(c.av)}</div><div class="chat-row-body"><strong>${esc(c.name)}</strong><div class="chat-preview" style="${c.unknown ? "color:var(--danger)" : ""}">${esc(c.dir)}${c.unknown && state.privacy.silenceUnknown ? " · Silenced" : ""}</div><div class="chat-time">${esc(c.time)}</div></div></div>
    `).join("");
  }
  $("#startVideoCallBtn").onclick = $("#startVoiceCallBtn").onclick = () => switchView("calls");
  $("#callSpotlightBtn").onclick = (e) => { e.currentTarget.classList.toggle("is-on", $("#callMosaic").classList.toggle("spotlight-on")); };
  $("#callShareBtn").onclick = (e) => { $("#callScreenSharePane").hidden = !$("#callScreenSharePane").hidden; e.currentTarget.classList.toggle("is-on", !$("#callScreenSharePane").hidden); };
  $("#callMuteBtn").onclick = (e) => { e.currentTarget.classList.toggle("is-on"); };
  $("#callCamBtn").onclick = (e) => { e.currentTarget.classList.toggle("is-on"); };
  $("#callPipBtn").onclick = () => { $("#pipWindow").hidden = false; switchView("chats"); toast("Call minimized to PiP"); };
  $("#pipExpandBtn").onclick = () => { $("#pipWindow").hidden = true; switchView("calls"); };
  $("#callEndBtn").onclick = () => { $("#pipWindow").hidden = true; stopCallTimer(); switchView("chats"); toast("Call ended"); };
  const copyCallLink = async () => { try { await navigator.clipboard.writeText("https://call.whatsapp.example/sync"); } catch {} toast("Call link copied"); };
  $("#copyCallLinkStageBtn").onclick = copyCallLink;
  $("#createCallLinkBtn").onclick = copyCallLink;
  $("#createCallLinkSideBtn").onclick = copyCallLink;

  // Updates (Status 24h & Channels)
  function renderUpdates() {
    $("#statusPrivacyLabel").textContent = `Visible to: ${state.privacy.statusPrivacy}`;
    $("#statusList").innerHTML = state.statuses.map((s, i) => `
      <button class="chat-row${state.activeUpdatesTab === "status" && state.activeStatusIdx === i ? " is-active" : ""}" data-status-i="${i}">
        <span class="status-ring-av"><span class="avatar ${s.cls}">${esc(s.av)}</span></span>
        <div class="chat-row-body"><strong>${esc(s.author)}</strong><div class="chat-preview">${esc(s.time)} · ${esc(s.expires)}</div></div>
      </button>`).join("");
    $("#channelsList").innerHTML = state.channels.map((ch) => `
      <button class="chat-row${state.activeUpdatesTab === "channel" && state.activeChannelId === ch.id ? " is-active" : ""}" data-ch-id="${ch.id}">
        <div class="avatar ${ch.cls}">${esc(ch.av)}</div>
        <div class="chat-row-body"><strong>${esc(ch.name)}${VERIFIED_SVG}</strong><div class="chat-preview">${esc(ch.followers)}</div></div>
      </button>`).join("");
    $$("[data-status-i]").forEach((b) => { b.onclick = () => { state.activeUpdatesTab = "status"; state.activeStatusIdx = +b.dataset.statusI; renderUpdates(); }; });
    $$("[data-ch-id]").forEach((b) => { b.onclick = () => { state.activeUpdatesTab = "channel"; state.activeChannelId = b.dataset.chId; renderUpdates(); }; });

    const stage = $("#updatesStageInner");
    if (state.activeUpdatesTab === "status") {
      const s = state.statuses[state.activeStatusIdx];
      stage.innerHTML = `<div class="story-canvas" style="background:${s.bg}"><div><div class="story-bars">${state.statuses.map((_, i) => `<span><i style="width:${i <= state.activeStatusIdx ? 100 : 0}%"></i></span>`).join("")}</div><div style="display:flex;justify-content:space-between;margin-top:12px;font-size:.86rem"><strong>${esc(s.author)} · ${esc(s.time)}</strong><span>${esc(s.expires)}</span></div></div><div class="story-center"><span style="background:rgba(255,255,255,.2);padding:4px 12px;border-radius:999px;font-size:.76rem">${esc(s.tag)}</span><h2>“${esc(s.text)}”</h2></div><div style="display:flex;justify-content:space-between;align-items:center"><button class="wa-btn wa-btn-dark" id="prevSt">← Prev</button><span style="font-size:.78rem;opacity:.85">Privacy: ${esc(state.privacy.statusPrivacy)}</span><button class="wa-btn wa-btn-dark" id="nextSt">Next →</button></div></div>`;
      $("#prevSt").onclick = () => { state.activeStatusIdx = (state.activeStatusIdx - 1 + state.statuses.length) % state.statuses.length; renderUpdates(); };
      $("#nextSt").onclick = () => { state.activeStatusIdx = (state.activeStatusIdx + 1) % state.statuses.length; renderUpdates(); };
    } else {
      const ch = state.channels.find((x) => x.id === state.activeChannelId) || state.channels[0];
      const p = ch.posts[0], tot = p.poll ? p.poll.reduce((a, o) => a + o.votes, 0) : 0;
      stage.innerHTML = `<div class="panel-card"><div style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:14px"><div style="display:flex;align-items:center;gap:12px"><div class="avatar ${ch.cls}">${esc(ch.av)}</div><div><h2 style="margin:0;font-size:1.15rem;display:flex;align-items:center;gap:6px">${esc(ch.name)}${VERIFIED_SVG}</h2><small style="color:var(--ink-muted)">One-way broadcast · ${esc(ch.followers)}</small></div></div><button class="wa-btn ${ch.following ? "wa-btn-ghost" : "wa-btn-primary"}" id="fCh">${ch.following ? "Following" : "Follow"}</button></div><p style="color:var(--ink)">${esc(p.text)}</p>${p.poll ? p.poll.map((o, i) => `<button class="poll-bubble-opt" data-chp="${i}"><span class="poll-bubble-fill" style="width:${Math.round((o.votes / tot) * 100)}%"></span><span>${p.myVote === i ? "✓ " : ""}${esc(o.label)}</span><span>${Math.round((o.votes / tot) * 100)}%</span></button>`).join("") : ""}<div style="display:flex;gap:8px;margin-top:14px">${Object.entries(p.reactions).map(([em, ct]) => `<button class="chip${p.myReacts.includes(em) ? " is-active" : ""}" data-chr="${em}">${em} ${ct.toLocaleString()}</button>`).join("")}</div><div style="margin-top:14px;padding:9px;background:var(--bg-input);border-radius:10px;font-size:.78rem;color:var(--ink-muted);text-align:center">One-way channel · Direct replies disabled for follower privacy</div></div>`;
      $("#fCh").onclick = () => { ch.following = !ch.following; saveState(); renderUpdates(); };
      $$("[data-chp]").forEach((b) => { b.onclick = () => { const i = +b.dataset.chp; if (p.myVote !== null) p.poll[p.myVote].votes -= 4; p.myVote = i; p.poll[i].votes += 4; saveState(); renderUpdates(); }; });
      $$("[data-chr]").forEach((b) => { b.onclick = () => { const em = b.dataset.chr, idx = p.myReacts.indexOf(em); if (idx >= 0) { p.myReacts.splice(idx, 1); p.reactions[em] -= 1; } else { p.myReacts.push(em); p.reactions[em] += 1; } saveState(); renderUpdates(); }; });
    }
  }
  $("#newStatusBtn").onclick = () => openModal("New 24-hour status", `<textarea class="field-textarea" id="stTxt" rows="3" placeholder="Share a status update…"></textarea><button class="wa-btn wa-btn-primary" id="stGo">Publish</button>`, (r) => { $("#stGo", r).onclick = () => { const t = $("#stTxt", r).value.trim(); if (!t) return; state.statuses.unshift({ id: `s-${Date.now()}`, author: "My status", av: "YU", cls: "av-teal", time: "Just now", expires: "24h left", tag: "Text Status", text: t, bg: "linear-gradient(145deg,#0b201a,#008069)" }); state.activeUpdatesTab = "status"; state.activeStatusIdx = 0; saveState(); closeModal(); renderUpdates(); }; });
  $("#statusPrivacyBtn").onclick = () => openModal("Status privacy", ["All contacts", "Specific contacts", "All except excluded"].map((v) => `<button class="wa-btn ${state.privacy.statusPrivacy === v ? "wa-btn-primary" : "wa-btn-ghost"}" data-sp="${v}">${v}</button>`).join(""), (r) => { $$("[data-sp]", r).forEach((b) => { b.onclick = () => { state.privacy.statusPrivacy = b.dataset.sp; saveState(); closeModal(); renderUpdates(); }; }); });

  // Communities
  function renderCommunities() {
    $("#communitiesSidebar").innerHTML = Object.entries(state.communities).map(([k, c]) => `
      <div style="border-bottom:1px solid var(--border);padding-bottom:6px">
        <div class="side-section-label">${c.icon} ${esc(c.name)} · ${esc(c.members)}</div>
        ${c.groups.map((g, gi) => `<button class="chat-row${state.activeCommunity === k && state.activeCommGroupIdx === gi ? " is-active" : ""}" data-ck="${k}" data-gi="${gi}"><div class="avatar ${gi === 0 ? "av-teal" : "av-dark"}" style="width:38px;height:38px;font-size:.76rem">${gi === 0 ? "📢" : esc(g.name.slice(0, 2).toUpperCase())}</div><div class="chat-row-body"><strong>${esc(g.name)}</strong><div class="chat-preview">${esc(g.type)} · ${esc(g.count)}</div></div></button>`).join("")}
      </div>`).join("");
    $$("[data-ck]").forEach((b) => { b.onclick = () => { state.activeCommunity = b.dataset.ck; state.activeCommGroupIdx = +b.dataset.gi; renderCommunities(); }; });
    const c = state.communities[state.activeCommunity], g = c.groups[state.activeCommGroupIdx];
    $("#communityStageInner").innerHTML = `<div class="panel-card"><small style="color:var(--wa-green-dark);font-weight:700">${c.icon} ${esc(c.name)} · ${esc(g.type)}</small><h2 style="margin:2px 0">${esc(g.name)}</h2><div style="margin:16px 0;background:var(--bg-chat);padding:16px;border-radius:14px;display:flex;flex-direction:column;gap:8px">${g.msgs.map((m) => `<div class="msg-wrap in has-tail"><div class="msg-bubble">${esc(m)}</div></div>`).join("")}</div><div style="display:flex;gap:8px"><input class="field-input" id="cmInp" placeholder="Broadcast announcement to all ${esc(c.name)} groups…"/><button class="wa-btn wa-btn-primary" id="cmBtn">Broadcast</button></div></div>`;
    $("#cmBtn").onclick = () => { const t = $("#cmInp").value.trim(); if (!t) return; c.groups[0].msgs.push(`Admin: ${t}`); state.activeCommGroupIdx = 0; saveState(); renderCommunities(); toast(`Broadcast sent to all ${c.groups.length} groups`); };
  }

  // Business
  $$("[data-biz-tab]").forEach((b) => { b.onclick = () => { $$("[data-biz-tab]").forEach((x) => x.classList.remove("is-active")); b.classList.add("is-active"); state.bizTab = b.dataset.bizTab; renderBusiness(); }; });
  function renderBusiness() {
    const r = $("#businessStageInner");
    if (state.bizTab === "catalog") {
      r.innerHTML = `<div class="panel-card"><div style="display:flex;align-items:center;gap:12px;margin-bottom:12px"><div class="avatar av-dark">VR</div><div><h2 style="margin:0;display:flex;align-items:center;gap:6px">Verde Roast Coffee ${VERIFIED_SVG}</h2><small style="color:var(--ink-muted)">42 Market Lane · Mon–Sun 7 AM–8 PM</small></div></div><div class="catalog-grid">${state.business.catalog.map((p) => `<div class="catalog-card"><div class="cat-emoji">${p.emoji}</div><strong>${esc(p.name)}</strong><small style="color:var(--ink-muted)">${esc(p.desc)}</small><strong style="color:var(--wa-green-dark)">${esc(p.price)}</strong><button class="wa-btn wa-btn-primary" data-inq="${esc(p.name)}|${esc(p.price)}">Inquire in chat</button></div>`).join("")}</div></div>`;
      $$("[data-inq]", r).forEach((b) => { b.onclick = () => { const [n, p] = b.dataset.inq.split("|"); state.chats.find((c) => c.id === "verde-roast").messages.push({ id: `iq-${Date.now()}`, dir: "out", sender: "You", day: "Today", time: nowTime(), ts: Date.now(), text: `Hi! Interested in *${n}* (${p}) from your catalog.` }); state.activeChatId = "verde-roast"; saveState(); switchView("chats"); }; });
    } else if (state.bizTab === "automation") {
      r.innerHTML = `<div class="panel-card"><h2>Automation Tools</h2><p>Send <code>/hours</code>, <code>/menu</code>, or <code>/shipping</code> to Verde Roast Coffee to test live Quick Replies.</p><div class="setting-row"><div><strong>Away message</strong><small>Auto-replies when offline</small></div><label class="wa-switch"><input type="checkbox" id="awChk"${state.business.awayEnabled ? " checked" : ""}/><span></span></label></div><textarea class="field-textarea" id="awTxt" rows="2">${esc(state.business.awayText)}</textarea><button class="wa-btn wa-btn-primary" id="svBiz" style="margin-top:10px">Save</button></div>`;
      $("#svBiz", r).onclick = () => { state.business.awayEnabled = $("#awChk", r).checked; state.business.awayText = $("#awTxt", r).value; saveState(); toast("Saved automation rules"); };
    } else {
      const isIn = state.business.payRegion === "in";
      r.innerHTML = `<div class="panel-card"><h2>WhatsApp Pay (Simulated Demo)</h2><p>Send payments inside chat in India (UPI) and Brazil (debit cards).</p><div style="display:flex;gap:8px;margin-bottom:14px"><button class="chip${isIn ? " is-active" : ""}" id="pIn">India · UPI</button><button class="chip${!isIn ? " is-active" : ""}" id="pBr">Brazil · Debit</button></div><div class="drawer-card" style="display:flex;justify-content:space-between;align-items:center"><strong style="font-size:1.5rem">${isIn ? "₹650.00" : "R$ 89,90"}</strong><button class="wa-btn wa-btn-primary" id="pSend">Send demo payment</button></div></div>`;
      $("#pIn", r).onclick = () => { state.business.payRegion = "in"; renderBusiness(); };
      $("#pBr", r).onclick = () => { state.business.payRegion = "br"; renderBusiness(); };
      $("#pSend", r).onclick = () => { state.chats.find((c) => c.id === "verde-roast").messages.push({ id: `py-${Date.now()}`, dir: "out", sender: "You", day: "Today", time: nowTime(), ts: Date.now(), kind: "pay", amount: isIn ? "₹650.00" : "R$ 89,90", sub: isIn ? "India · UPI Demo" : "Brazil · Card Demo" }); state.activeChatId = "verde-roast"; saveState(); switchView("chats"); };
    }
  }

  // Devices & Backups
  const DEVICES = [
    { ico: "💻", name: "Desktop App", sub: "Windows / Mac" },
    { ico: "🌐", name: "WhatsApp Web", sub: "Browser session" },
    { ico: "📲", name: "Tablet", sub: "Synced history" },
    { ico: "📱", name: "Secondary Phone", sub: "Independent session" },
  ];
  function renderDevicesInto(container, includeGrid) {
    const off = state.phoneOffline;
    container.innerHTML = `${includeGrid ? `<div class="panel-card"><h2>Linked devices (4 / 4)</h2><p>${off ? "Primary phone is offline — all 4 companion devices stay connected independently!" : "Link up to 4 devices alongside your primary phone."}</p><div class="devices-grid"><div class="dev-card${off ? " offline" : ""}"><div style="font-size:1.8rem">📱</div><strong>Primary phone</strong><br><span class="dev-pill">${off ? "Offline" : "Online"}</span></div>${DEVICES.map((d) => `<div class="dev-card"><div style="font-size:1.8rem">${d.ico}</div><strong>${d.name}</strong><div style="font-size:.75rem;color:var(--ink-muted)">${d.sub}</div><span class="dev-pill">${off ? "Independent" : "Active"}</span></div>`).join("")}</div></div>` : ""}
      <div class="panel-card"><h3>Chat backups</h3><p>Automatic backups to Google Drive (Android) or iCloud (iOS) with optional end-to-end encryption.</p><div style="display:flex;gap:8px;margin-bottom:12px"><button class="chip${state.backupPlatform === "android" ? " is-active" : ""}" data-bp="android">Android · Google Drive</button><button class="chip${state.backupPlatform === "ios" ? " is-active" : ""}" data-bp="ios">iOS · iCloud</button></div><div class="setting-row"><div><strong>End-to-end encrypted backup</strong></div><label class="wa-switch"><input type="checkbox" data-bpe${state.backupE2ee ? " checked" : ""}/><span></span></label></div><div style="display:flex;justify-content:space-between;align-items:center;margin-top:12px"><small style="color:var(--ink-muted)">Last: ${esc(state.lastBackup)}</small><button class="wa-btn wa-btn-primary" data-bpr>Back up now</button></div></div>`;
    $$("[data-bp]", container).forEach((b) => { b.onclick = () => { state.backupPlatform = b.dataset.bp; saveState(); renderDevicesInto(container, includeGrid); }; });
    $("[data-bpe]", container).onchange = (e) => { state.backupE2ee = e.target.checked; saveState(); };
    $("[data-bpr]", container).onclick = () => { state.lastBackup = `Just now (${nowTime()}) · 186 MB · ${state.backupE2ee ? "E2EE" : "Standard"}`; saveState(); renderDevicesInto(container, includeGrid); toast("Backup complete"); };
  }
  function renderDevices() {
    $("#simulateOfflineToggle").textContent = state.phoneOffline ? "Reconnect primary phone" : "Simulate phone offline";
    $("#linkedDevicesMiniList").innerHTML = DEVICES.map((d) => `<div class="chat-row"><div class="menu-ico">${d.ico}</div><div class="chat-row-body"><strong>${d.name}</strong><div class="chat-preview">${state.phoneOffline ? "Connected independently" : "Active"}</div></div></div>`).join("");
    renderDevicesInto($("#devicesStageInner"), true);
  }
  $("#simulateOfflineToggle").onclick = () => { state.phoneOffline = !state.phoneOffline; saveState(); renderDevices(); };

  // Settings
  $$("[data-settings-tab]").forEach((b) => { b.onclick = () => { $$("[data-settings-tab]").forEach((x) => x.classList.remove("is-active")); b.classList.add("is-active"); state.settingsTab = b.dataset.settingsTab; renderSettings(); }; });
  function renderSettings() {
    const r = $("#settingsStageInner");
    if (state.settingsTab === "backups") return renderDevicesInto(r, false);
    if (state.settingsTab === "appearance") {
      r.innerHTML = `<div class="panel-card"><h2>Theme, Sound &amp; Data</h2>
        <div class="setting-row"><div><strong>Dark mode</strong><small>Switch light / dark WhatsApp Web theme</small></div><label class="wa-switch"><input type="checkbox" id="dkChk"${state.theme === "dark" ? " checked" : ""}/><span></span></label></div>
        <div class="setting-row"><div><strong>Message sound chimes</strong><small>Soft send / receive audio pop</small></div><label class="wa-switch"><input type="checkbox" id="sndChk"${state.soundOn ? " checked" : ""}/><span></span></label></div>
        <div class="setting-row"><div><strong>Reset demo workspace</strong><small>Restore default chats and settings</small></div><button class="wa-btn wa-btn-danger" id="rstBtn">Reset</button></div>
      </div>`;
      $("#dkChk", r).onchange = (e) => { state.theme = e.target.checked ? "dark" : "light"; applyTheme(); saveState(); };
      $("#sndChk", r).onchange = (e) => { state.soundOn = e.target.checked; saveState(); };
      $("#rstBtn", r).onclick = () => { localStorage.removeItem(STORAGE_KEY); location.reload(); };
      return;
    }
    r.innerHTML = `<div class="panel-card"><h2>Privacy &amp; Security</h2><p>Personal messages, calls, photos, and files are <strong>end-to-end encrypted by default</strong>.</p>
      <div class="setting-row"><div><strong>Read receipts (blue ticks)</strong><small>When off, blue ticks turn grey across chats</small></div><label class="wa-switch"><input type="checkbox" id="srChk"${state.privacy.readReceipts ? " checked" : ""}/><span></span></label></div>
      <div class="setting-row"><div><strong>Silence unknown callers</strong><small>Marks spam calls silently in Calls log</small></div><label class="wa-switch"><input type="checkbox" id="ssChk"${state.privacy.silenceUnknown ? " checked" : ""}/><span></span></label></div>
      <div class="setting-row"><div><strong>Last seen &amp; online</strong></div><select class="field-select" id="lsSel" style="width:140px">${["Everyone", "Contacts", "Nobody"].map((v) => `<option${state.privacy.lastSeen === v ? " selected" : ""}>${v}</option>`).join("")}</select></div>
      <div class="setting-row"><div><strong>App lock</strong><small>Protect app with biometrics</small></div><button class="wa-btn wa-btn-primary" id="lkNow">Lock now</button></div>
    </div>`;
    $("#srChk", r).onchange = (e) => { state.privacy.readReceipts = e.target.checked; saveState(); renderChatList(); renderActiveChat(); };
    $("#ssChk", r).onchange = (e) => { state.privacy.silenceUnknown = e.target.checked; saveState(); renderCalls(); };
    $("#lsSel", r).onchange = (e) => { state.privacy.lastSeen = e.target.value; saveState(); renderChatList(); renderActiveChat(); };
    $("#lkNow", r).onclick = () => { $("#appLockScreen").hidden = false; };
  }

  $$("[data-ai-prompt]").forEach((b) => { b.onclick = () => { const map = { image: "Generate a dreamy twilight rooftop greenhouse garden.", summary: "Summarize the latest messages in our thread.", debate: "Settle coffee vs tea for afternoon focus.", brainstorm: "Brainstorm 3 creative event themes." }; state.activeChatId = "meta-ai"; switchView("chats"); sendUserMessage(map[b.dataset.aiPrompt]); }; });

  // Global close handlers & Escape key
  document.addEventListener("click", (e) => {
    if (!e.target.closest("#attachBtn") && !e.target.closest("#attachMenu")) $("#attachMenu").hidden = true;
    if (!e.target.closest("#formatBtn") && !e.target.closest("#formatTray")) $("#formatTray").hidden = true;
    if (!e.target.closest("#sideMenuBtn") && !e.target.closest("#sideDropdown")) $("#sideDropdown").hidden = true;
    if (!e.target.closest("[data-chev]") && !e.target.closest("#bubbleMenu")) $("#bubbleMenu").hidden = true;
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      $("#bubbleMenu").hidden = true; $("#attachMenu").hidden = true; $("#formatTray").hidden = true;
      $("#sideDropdown").hidden = true; closeModal(); toggleInfo(false);
    }
  });

  // Boot
  $("#waShell").dataset.activeView = state.view || "chats";
  applyTheme(); updateLiveRoomUI(); renderChatList(); renderActiveChat(); syncSendMicIcon();
  const inv = new URLSearchParams(location.search).get("room");
  if (inv) setTimeout(() => openLiveRoomModal(inv), 250);
})();
