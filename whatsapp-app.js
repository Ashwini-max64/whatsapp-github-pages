(() => {
  const STORAGE_KEY = "wa_demo_state_v2";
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
    const lines = html.split("\n");
    return lines.map((line) => {
      if (line.startsWith("&gt; ")) return `<div class="msg-quote">${line.slice(5)}</div>`;
      if (line.startsWith("- ")) return `<ul class="msg-list"><li>${line.slice(2)}</li></ul>`;
      if (/^\d+\.\s/.test(line)) return `<ol class="msg-list"><li>${line.replace(/^\d+\.\s/, "")}</li></ol>`;
      return line;
    }).join("<br>");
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

  function defaultState() {
    const now = Date.now();
    return {
      theme: "light",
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
        profilePhoto: "Everyone",
        about: "Contacts",
        defaultDisappear: "Off",
        statusPrivacy: "All contacts",
      },
      business: {
        greetingEnabled: true,
        greetingText: "Welcome to Verde Roast Coffee! Ask about fresh beans, store hours (/hours), or catalog items.",
        awayEnabled: false,
        awayText: "Thanks for messaging! We're closed until 7:00 AM tomorrow.",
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
          verified: false,
          locked: false,
          unread: 0,
          disappear: "Off",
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
              id: "m1", dir: "in", sender: "Arjun · Admin", time: "10:02", ts: now - 600000,
              text: "Welcome @team! Quick checklist:\n- Review *v2 screens*\n- ~Old banner~ replaced with HD shot\n- Drop PDF deck before 5 PM",
              reactions: { "👍": 3 },
            },
            {
              id: "m2", dir: "in", sender: "Maya", time: "10:05", ts: now - 540000,
              kind: "photo", hd: true, src: "assets/hd-coastal.jpg",
              caption: "Uploaded in *HD quality* — tap photo to open built-in editor & HD slider.",
              reactions: { "❤️": 2 },
            },
            {
              id: "m3", dir: "in", sender: "Sofia", time: "10:09", ts: now - 420000,
              kind: "voice", duration: 24, speed: 1,
            },
            {
              id: "m4", dir: "out", sender: "You", time: "10:11", ts: now - 180000,
              text: "Looks crisp! Sending the build notes in `ship_v2` and a quick circular clip.",
              replyTo: { sender: "Maya", text: "Uploaded in HD quality..." },
              edited: false,
              reactions: { "🔥": 2 },
            },
            {
              id: "m5", dir: "in", sender: "Maya", time: "10:12", ts: now - 120000,
              kind: "videonote", duration: 60,
            },
            {
              id: "m6", dir: "in", sender: "Arjun", time: "10:14", ts: now - 60000,
              kind: "doc", ext: "PDF", name: "Annual_Report_2027.pdf", size: "14.8 MB", note: "Up to 2 GB supported",
            },
            {
              id: "m7", dir: "in", sender: "Sofia", time: "10:15", ts: now - 40000,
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
          locked: false,
          unread: 2,
          disappear: "24 hours",
          statusText: "Online",
          messages: [
            {
              id: "my1", dir: "in", sender: "Maya", time: "09:42", ts: now - 300000,
              kind: "location", live: true, duration: "1 hour", label: "Studio Plaza · Live Location",
            },
            {
              id: "my2", dir: "in", sender: "Maya", time: "09:44", ts: now - 240000,
              kind: "viewonce", opened: false, src: "assets/hd-coastal.jpg",
            },
            {
              id: "my3", dir: "in", sender: "Maya", time: "09:45", ts: now - 200000,
              text: "Sent you a *View Once* preview — disappears immediately after opening & blocks screenshots.",
            },
          ],
        },
        {
          id: "verde-roast",
          name: "Verde Roast Coffee",
          initials: "VR",
          avClass: "av-dark",
          type: "business",
          verified: true,
          locked: false,
          unread: 0,
          disappear: "Off",
          statusText: "Business Account · Open until 8 PM",
          messages: [
            {
              id: "vr1", dir: "in", sender: "Verde Roast Coffee", time: "08:15", ts: now - 900000,
              text: "Welcome to Verde Roast Coffee! Ask about fresh beans, store hours (`/hours`), `/menu`, or `/shipping`.",
            },
            {
              id: "vr2", dir: "out", sender: "You", time: "08:18", ts: now - 820000,
              kind: "pay", amount: "₹650.00", sub: "India · UPI Demo Transfer",
            },
          ],
        },
        {
          id: "meta-ai",
          name: "Meta AI",
          initials: "AI",
          avClass: "av-ai",
          type: "ai",
          verified: true,
          locked: false,
          unread: 0,
          disappear: "Off",
          statusText: "with Meta AI · Built into search & chats",
          messages: [
            {
              id: "ai1", dir: "in", sender: "Meta AI", time: "Yesterday", ts: now - 1200000,
              text: "Hi! Ask me anything, summarize long threads, generate custom images, or tag `@Meta AI` inside any group chat.",
            },
            {
              id: "ai2", dir: "out", sender: "You", time: "09:05", ts: now - 700000,
              text: "Generate a dreamy twilight rooftop greenhouse garden with warm lanterns.",
            },
            {
              id: "ai3", dir: "in", sender: "Meta AI", time: "09:05", ts: now - 690000,
              kind: "photo", hd: true, src: "assets/meta-ai-garden.jpg",
              caption: "✨ Generated rooftop greenhouse garden at twilight.",
            },
          ],
        },
        {
          id: "rohan",
          name: "Rohan Sen",
          initials: "RS",
          avClass: "av-amber",
          type: "dm",
          locked: false,
          unread: 1,
          disappear: "7 days",
          statusText: "Last seen today at 13:55",
          messages: [
            {
              id: "rh1", dir: "in", sender: "Rohan", time: "13:55", ts: now - 500000,
              kind: "vcard", name: "Nisha Rao", role: "Design Director", phone: "+1 (555) 012-4488",
            },
            {
              id: "rh2", dir: "in", sender: "Rohan", time: "13:56", ts: now - 490000,
              text: "Also uploaded the Android test package (`Release_Candidate_4.apk`, 1.4 GB).",
            },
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
          statusText: "Locked chat · Secret code protected",
          messages: [
            {
              id: "tl1", dir: "in", sender: "Tax & Legal Advisor", time: "Mon", ts: now - 86400000,
              text: "Your encrypted annual summary is stored safely inside this locked conversation.",
            },
          ],
        },
      ],
      calls: [
        { id: "cl1", name: "Design Squad (12 joined)", dir: "Group Video · HD", time: "Today, 10:00 AM", av: "DS", cls: "av-teal", unknown: false },
        { id: "cl2", name: "Maya Krishnan", dir: "Outgoing Voice · 18m", time: "Yesterday, 6:40 PM", av: "MK", cls: "av-purple", unknown: false },
        { id: "cl3", name: "+1 (555) 019-7821", dir: "Silenced unknown caller", time: "Yesterday, 2:12 PM", av: "?", cls: "av-dark", unknown: true },
        { id: "cl4", name: "Rohan Sen", dir: "Incoming Video · 6m", time: "Mon, 4:05 PM", av: "RS", cls: "av-amber", unknown: false },
      ],
      statuses: [
        { id: "s1", author: "Ananya", av: "AL", cls: "av-teal", time: "2h ago", expires: "22h left", tag: "Text Status", text: "Coffee taste test at the new studio before sunset ☕✨", bg: "linear-gradient(145deg, #005c4b, #00a884)" },
        { id: "s2", author: "Kabir", av: "KR", cls: "av-blue", time: "5h ago", expires: "19h left", tag: "Photo / Video", text: "Ridge trail fog clearing right at the lookout point 🏔️", bg: "linear-gradient(145deg, #1b365d, #2563eb)" },
        { id: "s3", author: "Elena", av: "EH", cls: "av-rose", time: "9h ago", expires: "15h left", tag: "GIF Status", text: "Prototype shipped! Weekend officially starts now 🎉", bg: "linear-gradient(145deg, #6d214f, #e11d48)" },
      ],
      channels: [
        {
          id: "nature", name: "Global Nature Dispatch", av: "GN", cls: "av-teal", followers: "2.4M followers", following: true,
          posts: [
            {
              text: "Which topic should headline Sunday’s photo essay? Vote below — followers stay private with zero direct replies.",
              poll: [
                { label: "Coastal Lighthouses", votes: 58 },
                { label: "Alpine Railways", votes: 27 },
                { label: "Night Markets", votes: 15 },
              ],
              myVote: null,
              reactions: { "❤️": 1240, "🌍": 482, "👏": 215 },
              myReacts: [],
            },
          ],
        },
        {
          id: "tech", name: "Tech Pulse Daily", av: "TP", cls: "av-dark", followers: "5.1M followers", following: false,
          posts: [
            {
              text: "New update spotlight: HD photos, 2 GB document transfers, and 4 independent linked devices.",
              reactions: { "🔥": 910, "👍": 640 },
              myReacts: [],
            },
          ],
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

  let state = loadState();
  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (saved && Array.isArray(saved.chats)) return saved;
    } catch { /* ignore */ }
    return defaultState();
  }
  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* ignore */ }
  }

  // Composer ephemeral state
  let composeMode = null; // null | { kind: 'reply', msgId, sender, text } | { kind: 'edit', msgId, originalText }
  let recTimer = null;
  let recSeconds = 0;
  let playingVoiceId = null;
  let voiceInterval = null;
  let voicePos = 0;
  let pipOpen = false;
  let activeInfoOpen = false;

  // Live Multi-User Room state (WebRTC via PeerJS — works on GitHub Pages with zero backend!)
  const liveRoom = {
    active: false,
    role: null, // 'host' | 'guest'
    code: null,
    myName: "",
    peer: null,
    hostConn: null,
    guestConns: new Map(), // peerId -> DataConnection
    members: [], // [{ id, name, role }]
    chatId: null,
    typingTimer: null,
    typingUser: "",
  };

  function genRoomCode() {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let out = "";
    for (let i = 0; i < 6; i++) out += chars[Math.floor(Math.random() * chars.length)];
    return out;
  }

  function roomInviteUrl(code) {
    const url = new URL(window.location.href);
    url.search = `?room=${encodeURIComponent(code)}`;
    url.hash = "";
    return url.toString();
  }

  function updateLiveRoomUI() {
    const title = $("#liveRoomBtnTitle");
    const sub = $("#liveRoomBtnSub");
    const pill = $("#liveRoomPill");
    const inviteBtn = $("#copyRoomInviteBtn");
    if (liveRoom.active) {
      title.textContent = `Live Room · ${liveRoom.code}`;
      sub.textContent = `${liveRoom.members.length} online · ${liveRoom.role === "host" ? "Hosting" : "Connected"}`;
      pill.textContent = `${liveRoom.members.length} ON`;
      pill.classList.add("is-connected");
      if (inviteBtn) inviteBtn.hidden = getActiveChat()?.id !== liveRoom.chatId;
    } else {
      title.textContent = "Host or Join Live Room";
      sub.textContent = "Share a link so anybody can join live";
      pill.textContent = "Live";
      pill.classList.remove("is-connected");
      if (inviteBtn) inviteBtn.hidden = true;
    }
  }

  function ensureRoomChat(code, roomName) {
    const chatId = `live-${code}`;
    let chat = state.chats.find((c) => c.id === chatId);
    if (!chat) {
      chat = {
        id: chatId,
        name: roomName || `Live Room ${code}`,
        initials: "LR",
        avClass: "av-teal",
        type: "group",
        isLiveRoom: true,
        verified: false,
        locked: false,
        unread: 0,
        disappear: "Off",
        memberCount: 1,
        description: `Live multi-user WebRTC room (${code}). Anybody with the invite link can join and chat in real time.`,
        members: [],
        messages: [
          {
            id: `sys-lr-${Date.now()}`,
            dir: "sys",
            text: `🌐 Live Room ${code} created. Share the Invite link so anyone can join from their phone or laptop!`,
          },
        ],
      };
      state.chats.unshift(chat);
    }
    liveRoom.chatId = chatId;
    state.activeChatId = chatId;
    syncRoomMembersToChat();
    return chat;
  }

  function syncRoomMembersToChat() {
    const chat = state.chats.find((c) => c.id === liveRoom.chatId);
    if (!chat) return;
    chat.memberCount = Math.max(1, liveRoom.members.length);
    chat.members = liveRoom.members.map((m) => ({
      name: m.name,
      role: m.role === "host" ? "Host" : "Joined",
      desc: m.id === liveRoom.peer?.id ? "You" : "Connected live",
    }));
    if (state.activeChatId === chat.id && !liveRoom.typingUser) {
      const sub = $("#activeChatSub");
      if (sub) sub.textContent = `Live Room ${liveRoom.code} · ${liveRoom.members.length} online`;
    }
  }

  function broadcastFromHost(payload, excludePeerId = null) {
    if (liveRoom.role !== "host") return;
    liveRoom.guestConns.forEach((conn, pid) => {
      if (pid !== excludePeerId && conn.open) {
        try { conn.send(payload); } catch { /* ignore */ }
      }
    });
  }

  function emitRoomEvent(payload) {
    if (!liveRoom.active || state.activeChatId !== liveRoom.chatId) return;
    if (liveRoom.role === "host") {
      broadcastFromHost(payload);
    } else if (liveRoom.hostConn?.open) {
      try { liveRoom.hostConn.send(payload); } catch { /* ignore */ }
    }
  }

  function handleIncomingRoomPayload(data, fromPeerId) {
    const chat = state.chats.find((c) => c.id === liveRoom.chatId);
    if (!chat || !data || !data.type) return;

    if (data.type === "hello" && liveRoom.role === "host") {
      const member = { id: fromPeerId, name: String(data.name || "Guest").slice(0, 28), role: "guest" };
      liveRoom.members = [...liveRoom.members.filter((m) => m.id !== fromPeerId), member];
      syncRoomMembersToChat();
      chat.messages.push({ id: `sys-${Date.now()}`, dir: "sys", text: `${member.name} joined the room` });
      const conn = liveRoom.guestConns.get(fromPeerId);
      if (conn?.open) {
        conn.send({
          type: "sync",
          roomName: chat.name,
          code: liveRoom.code,
          members: liveRoom.members,
          messages: chat.messages.slice(-80),
        });
      }
      broadcastFromHost({ type: "roster", members: liveRoom.members }, fromPeerId);
      broadcastFromHost({ type: "sys", text: `${member.name} joined the room` }, fromPeerId);
      updateLiveRoomUI(); saveState(); renderChatList();
      if (state.activeChatId === chat.id) renderActiveChat();
      return;
    }

    if (data.type === "sync" && liveRoom.role === "guest") {
      chat.name = data.roomName || chat.name;
      liveRoom.members = Array.isArray(data.members) ? data.members : liveRoom.members;
      chat.messages = (Array.isArray(data.messages) ? data.messages : []).map((m) => ({
        ...m,
        dir: m.dir === "sys" ? "sys" : (m.senderPeerId === liveRoom.peer?.id ? "out" : "in"),
      }));
      syncRoomMembersToChat();
      updateLiveRoomUI(); saveState(); renderChatList(); renderActiveChat();
      return;
    }

    if (data.type === "roster") {
      liveRoom.members = Array.isArray(data.members) ? data.members : liveRoom.members;
      syncRoomMembersToChat();
      updateLiveRoomUI();
      return;
    }

    if (data.type === "sys") {
      chat.messages.push({ id: `sys-${Date.now()}`, dir: "sys", text: String(data.text || "") });
      saveState(); renderChatList();
      if (state.activeChatId === chat.id) renderActiveChat();
      return;
    }

    if (data.type === "msg" && data.msg) {
      if (chat.messages.some((m) => m.id === data.msg.id)) return;
      const incoming = {
        ...data.msg,
        dir: data.msg.senderPeerId === liveRoom.peer?.id ? "out" : "in",
      };
      chat.messages.push(incoming);
      if (liveRoom.role === "host") broadcastFromHost(data, fromPeerId);
      if (state.activeChatId !== chat.id) chat.unread = (chat.unread || 0) + 1;
      saveState(); renderChatList();
      if (state.activeChatId === chat.id) renderActiveChat();
      return;
    }

    if (data.type === "edit") {
      const m = chat.messages.find((x) => x.id === data.msgId);
      if (m) { m.text = data.text; m.edited = true; }
      if (liveRoom.role === "host") broadcastFromHost(data, fromPeerId);
      saveState();
      if (state.activeChatId === chat.id) renderActiveChat();
      return;
    }

    if (data.type === "delete") {
      chat.messages = chat.messages.filter((x) => x.id !== data.msgId);
      if (liveRoom.role === "host") broadcastFromHost(data, fromPeerId);
      saveState(); renderChatList();
      if (state.activeChatId === chat.id) renderActiveChat();
      return;
    }

    if (data.type === "react") {
      const m = chat.messages.find((x) => x.id === data.msgId);
      if (m) {
        m.reactions = m.reactions || {};
        m.reactions[data.emoji] = (m.reactions[data.emoji] || 0) + 1;
      }
      if (liveRoom.role === "host") broadcastFromHost(data, fromPeerId);
      saveState();
      if (state.activeChatId === chat.id) renderActiveChat();
      return;
    }

    if (data.type === "vote") {
      const m = chat.messages.find((x) => x.id === data.msgId);
      if (m && m.options?.[data.optIdx]) {
        if (typeof data.prevIdx === "number" && m.options[data.prevIdx]) {
          m.options[data.prevIdx].votes = Math.max(0, m.options[data.prevIdx].votes - 1);
        }
        m.options[data.optIdx].votes += 1;
      }
      if (liveRoom.role === "host") broadcastFromHost(data, fromPeerId);
      saveState();
      if (state.activeChatId === chat.id) renderActiveChat();
      return;
    }

    if (data.type === "typing") {
      if (liveRoom.role === "host") broadcastFromHost(data, fromPeerId);
      if (state.activeChatId === chat.id) {
        liveRoom.typingUser = data.name || "Someone";
        const sub = $("#activeChatSub");
        if (sub) sub.textContent = `${liveRoom.typingUser} is typing...`;
        clearTimeout(liveRoom.typingTimer);
        liveRoom.typingTimer = setTimeout(() => {
          liveRoom.typingUser = "";
          syncRoomMembersToChat();
        }, 1800);
      }
    }
  }

  function disconnectLiveRoom() {
    try { liveRoom.peer?.destroy(); } catch { /* ignore */ }
    liveRoom.active = false;
    liveRoom.role = null;
    liveRoom.code = null;
    liveRoom.peer = null;
    liveRoom.hostConn = null;
    liveRoom.guestConns.clear();
    liveRoom.members = [];
    liveRoom.typingUser = "";
    updateLiveRoomUI();
  }

  function startHostRoom(myName, roomName, statusEl, onReady) {
    if (typeof Peer === "undefined") {
      statusEl.textContent = "PeerJS library didn't load — check internet connection and reload.";
      return;
    }
    disconnectLiveRoom();
    const code = genRoomCode();
    statusEl.textContent = `Creating room ${code}…`;
    const peer = new Peer(`wa-live-${code.toLowerCase()}`);
    liveRoom.peer = peer;

    peer.on("open", (id) => {
      liveRoom.active = true;
      liveRoom.role = "host";
      liveRoom.code = code;
      liveRoom.myName = myName;
      liveRoom.members = [{ id, name: myName, role: "host" }];
      ensureRoomChat(code, roomName || `Live Room ${code}`);
      updateLiveRoomUI();
      saveState();
      switchView("chats");
      openChatMobile();
      toast(`Live Room ${code} is open — copy Invite link to share!`);
      if (onReady) onReady(code);
    });

    peer.on("connection", (conn) => {
      liveRoom.guestConns.set(conn.peer, conn);
      conn.on("data", (d) => handleIncomingRoomPayload(d, conn.peer));
      conn.on("close", () => {
        const left = liveRoom.members.find((m) => m.id === conn.peer);
        liveRoom.guestConns.delete(conn.peer);
        liveRoom.members = liveRoom.members.filter((m) => m.id !== conn.peer);
        syncRoomMembersToChat();
        if (left) {
          const chat = state.chats.find((c) => c.id === liveRoom.chatId);
          chat?.messages.push({ id: `sys-${Date.now()}`, dir: "sys", text: `${left.name} left the room` });
          broadcastFromHost({ type: "sys", text: `${left.name} left the room` });
          broadcastFromHost({ type: "roster", members: liveRoom.members });
          saveState(); renderChatList();
          if (state.activeChatId === liveRoom.chatId) renderActiveChat();
        }
        updateLiveRoomUI();
      });
    });

    peer.on("error", (err) => {
      statusEl.textContent = `Could not start room (${err?.type || "network"}). Please try again.`;
    });
  }

  function joinGuestRoom(myName, rawCode, statusEl, onReady) {
    if (typeof Peer === "undefined") {
      statusEl.textContent = "PeerJS library didn't load — check internet connection and reload.";
      return;
    }
    const code = rawCode.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (!code) { statusEl.textContent = "Enter a valid room code."; return; }
    disconnectLiveRoom();
    statusEl.textContent = `Connecting to room ${code}…`;
    const peer = new Peer();
    liveRoom.peer = peer;

    peer.on("open", (id) => {
      const conn = peer.connect(`wa-live-${code.toLowerCase()}`, { reliable: true });
      liveRoom.hostConn = conn;
      conn.on("open", () => {
        liveRoom.active = true;
        liveRoom.role = "guest";
        liveRoom.code = code;
        liveRoom.myName = myName;
        liveRoom.members = [{ id, name: myName, role: "guest" }];
        ensureRoomChat(code, `Live Room ${code}`);
        conn.send({ type: "hello", name: myName });
        updateLiveRoomUI();
        saveState();
        switchView("chats");
        openChatMobile();
        toast(`Joined Live Room ${code}!`);
        if (onReady) onReady(code);
      });
      conn.on("data", (d) => handleIncomingRoomPayload(d, "host"));
      conn.on("close", () => {
        toast("Host closed the live room.");
        disconnectLiveRoom();
      });
      conn.on("error", () => {
        statusEl.textContent = `Could not reach room ${code}. Make sure the host tab is open.`;
      });
    });

    peer.on("error", (err) => {
      statusEl.textContent = err?.type === "peer-unavailable"
        ? `Room ${code} was not found or the host closed their tab.`
        : `Connection error (${err?.type || "network"}).`;
    });
  }

  function openLiveRoomModal(prefillCode = "") {
    if (liveRoom.active) {
      const url = roomInviteUrl(liveRoom.code);
      openModal(`Live Room · ${liveRoom.code}`, `
        <div class="room-code-box">
          <div>
            <small style="display:block;color:var(--ink-muted);">Share this room code</small>
            <strong>${esc(liveRoom.code)}</strong>
          </div>
          <button class="wa-btn wa-btn-primary" id="copyCodeModalBtn">Copy Link</button>
        </div>
        <div>
          <small style="display:block;color:var(--ink-muted);margin-bottom:4px;">Invite link (anyone opening this joins immediately):</small>
          <input class="field-input" value="${esc(url)}" readonly id="inviteUrlField" />
        </div>
        <div>
          <small style="display:block;color:var(--ink-muted);margin-bottom:6px;">Online now (${liveRoom.members.length}):</small>
          <div class="room-members-chips">
            ${liveRoom.members.map((m) => `<span class="room-member-chip">${esc(m.name)}${m.role === "host" ? " (Host)" : ""}</span>`).join("")}
          </div>
        </div>
        <button class="wa-btn wa-btn-danger full-w" id="leaveRoomBtn">${liveRoom.role === "host" ? "Close Room" : "Leave Room"}</button>
      `, (root) => {
        $("#copyCodeModalBtn", root).addEventListener("click", async () => {
          try { await navigator.clipboard.writeText(url); } catch { /* ignore */ }
          $("#inviteUrlField", root).select();
          toast("Invite link copied — send it to anyone!");
        });
        $("#leaveRoomBtn", root).addEventListener("click", () => {
          disconnectLiveRoom(); closeModal();
          toast("Disconnected from live room");
        });
      });
      return;
    }

    openModal("Host or Join Live Room", `
      <p style="margin:0;color:var(--ink-muted);font-size:.86rem;">
        Powered by WebRTC (no login or backend needed). Host a room to get a shareable link, or join someone else’s code so you can chat, react, vote in polls, and share media live!
      </p>
      <label style="font-size:.82rem;font-weight:600;">Your display name</label>
      <input class="field-input" id="lrName" placeholder="e.g., Rahul / Maya" value="${esc(liveRoom.myName || "")}" />
      <label style="font-size:.82rem;font-weight:600;">Room name (for hosting)</label>
      <input class="field-input" id="lrRoomName" placeholder="e.g., Friends Hangout" value="Open Chat Room" />
      <button class="wa-btn wa-btn-primary full-w" id="lrHostBtn">Create Live Room &amp; Get Invite Link</button>
      <div style="text-align:center;font-size:.76rem;color:var(--ink-muted);">— OR JOIN AN EXISTING ROOM —</div>
      <div style="display:flex;gap:8px;">
        <input class="field-input" id="lrCode" placeholder="Enter 6-char code" value="${esc(prefillCode)}" style="text-transform:uppercase;font-family:var(--mono);" />
        <button class="wa-btn wa-btn-dark" id="lrJoinBtn">Join</button>
      </div>
      <div id="lrStatus" style="font-size:.8rem;color:var(--wa-green-dark);min-height:1.1em;"></div>
    `, (root) => {
      const status = $("#lrStatus", root);
      const getName = () => ($("#lrName", root).value.trim() || `Guest-${Math.floor(Math.random() * 90 + 10)}`);
      $("#lrHostBtn", root).addEventListener("click", () => {
        startHostRoom(getName(), $("#lrRoomName", root).value.trim(), status, () => openLiveRoomModal());
      });
      $("#lrJoinBtn", root).addEventListener("click", () => {
        joinGuestRoom(getName(), $("#lrCode", root).value, status, () => closeModal());
      });
    });
  }

  $("#liveRoomBtn")?.addEventListener("click", () => openLiveRoomModal());
  $("#copyRoomInviteBtn")?.addEventListener("click", async () => {
    if (!liveRoom.active) return;
    const url = roomInviteUrl(liveRoom.code);
    try { await navigator.clipboard.writeText(url); } catch { /* ignore */ }
    toast(`Invite link copied for room ${liveRoom.code}!`);
  });

  const getActiveChat = () =>
    state.chats.find((c) => c.id === state.activeChatId) || state.chats[0];

  // Theme
  function applyTheme() {
    document.body.classList.toggle("dark", state.theme === "dark");
    const icon = $("#themeIconSvg");
    if (icon) {
      icon.innerHTML = state.theme === "dark"
        ? '<circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>'
        : '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>';
    }
  }

  // Modal helpers
  function openModal(title, html, onMount) {
    $("#modalTitle").textContent = title;
    $("#modalBody").innerHTML = html;
    $("#modalBackdrop").hidden = false;
    if (onMount) onMount($("#modalBody"));
  }
  function closeModal() {
    $("#modalBackdrop").hidden = true;
    $("#modalBody").innerHTML = "";
  }
  $("#modalCloseBtn")?.addEventListener("click", closeModal);
  $("#modalBackdrop")?.addEventListener("click", (e) => {
    if (e.target === $("#modalBackdrop")) closeModal();
  });

  // View Switching
  function switchView(view) {
    if (view === "ai") {
      state.view = "chats";
      state.activeChatId = "meta-ai";
      openChatMobile();
    } else {
      state.view = view;
    }
    saveState();

    $$(".rail-btn[data-view]").forEach((b) =>
      b.classList.toggle("is-active", b.dataset.view === view || (view === "ai" && b.dataset.view === "ai"))
    );
    if (view !== "ai") {
      $$(".rail-btn[data-view]").forEach((b) => b.classList.toggle("is-active", b.dataset.view === state.view));
    }

    const sideTarget = view === "ai" ? "ai" : state.view;
    $$(".side-view").forEach((el) => { el.hidden = el.id !== `side-${sideTarget}`; });
    $$(".stage-view").forEach((el) => { el.hidden = el.id !== `stage-${state.view}`; });

    if (view !== "chats" && view !== "ai") $("#infoDrawer").hidden = true;
    if (view === "calls") renderCalls();
    if (view === "updates") renderUpdates();
    if (view === "communities") renderCommunities();
    if (view === "business") renderBusiness();
    if (view === "devices") renderDevices();
    if (view === "settings") renderSettings();
    renderChatList();
    renderActiveChat();
  }

  function openChatMobile() {
    $("#waShell").classList.add("mobile-chat-open");
  }

  $$(".rail-btn[data-view]").forEach((btn) =>
    btn.addEventListener("click", () => switchView(btn.dataset.view))
  );
  $("#mobileBackBtn")?.addEventListener("click", () => {
    $("#waShell").classList.remove("mobile-chat-open");
  });

  $("#themeToggleRail")?.addEventListener("click", () => {
    state.theme = state.theme === "dark" ? "light" : "dark";
    applyTheme();
    saveState();
    toast(`${state.theme === "dark" ? "Dark" : "Light"} theme enabled`);
  });

  $("#profileRailBtn")?.addEventListener("click", () => {
    openModal("Your Profile (Demo)", `
      <div style="text-align:center;">
        <div class="avatar av-teal" style="width:72px;height:72px;font-size:1.4rem;margin:0 auto 10px;">YU</div>
        <strong>You</strong>
        <p style="margin:4px 0 0;font-size:.84rem;color:var(--ink-muted);">All chats, media edits, polls &amp; settings stay locally in your browser.</p>
      </div>
      <div class="drawer-card">
        <div class="member-row"><span>Last Seen &amp; Online</span><strong>${esc(state.privacy.lastSeen)}</strong></div>
        <div class="member-row"><span>Profile Photo</span><strong>${esc(state.privacy.profilePhoto)}</strong></div>
        <div class="member-row"><span>Read Receipts</span><strong>${state.privacy.readReceipts ? "Enabled" : "Off"}</strong></div>
      </div>
      <a class="wa-btn wa-btn-ghost full-w" href="guide.html">Open Editorial Feature Overview</a>
    `);
  });

  // =============================================
  // Chats List & Search
  // =============================================
  function lastMsgPreview(chat) {
    const m = chat.messages[chat.messages.length - 1];
    if (!m) return "No messages yet";
    if (m.kind === "photo") return m.hd ? "🖼️ HD Photo" : "🖼️ Photo";
    if (m.kind === "voice") return `🎤 Voice message (0:${String(m.duration).padStart(2, "0")})`;
    if (m.kind === "videonote") return "🎥 Instant video message (60s)";
    if (m.kind === "doc") return `📄 ${m.name}`;
    if (m.kind === "location") return m.live ? `📍 Live Location (${m.duration})` : "📍 Location pin";
    if (m.kind === "vcard") return `👤 Contact: ${m.name}`;
    if (m.kind === "viewonce") return m.opened ? "Opened" : "① View once photo";
    if (m.kind === "pay") return `💸 Payment ${m.amount}`;
    if (m.kind === "poll") return `📊 Poll: ${m.question}`;
    return m.text.replace(/[*_~`]/g, "").replace(/\n/g, " ");
  }

  function renderChatList() {
    const list = $("#chatList");
    const q = ($("#chatSearchInput")?.value || "").trim().toLowerCase();
    const askBtn = $("#searchAskAiBtn");
    if (askBtn) askBtn.hidden = q.length === 0;

    const lockedCount = state.chats.filter((c) => c.locked).length;
    $("#lockedCountBadge").textContent = String(lockedCount);
    $("#lockedFolderSub").textContent = state.lockedUnlocked
      ? "Unlocked · Click to lock again"
      : "Protected · Code 2027 or Face ID";

    const totalUnread = state.chats.filter((c) => !c.locked).reduce((s, c) => s + (c.unread || 0), 0);
    const badge = $("#chatsUnreadBadge");
    badge.textContent = String(totalUnread);
    badge.hidden = totalUnread === 0;

    const visible = state.chats.filter((c) => {
      if (c.locked && !state.lockedUnlocked) return false;
      if (state.filter === "unread" && !(c.unread > 0)) return false;
      if (state.filter === "groups" && c.type !== "group") return false;
      if (state.filter === "business" && c.type !== "business") return false;
      if (q && !c.name.toLowerCase().includes(q) && !lastMsgPreview(c).toLowerCase().includes(q)) return false;
      return true;
    });

    list.innerHTML = visible.length
      ? visible.map((c) => {
          const last = c.messages[c.messages.length - 1];
          return `
            <button class="chat-row${c.id === state.activeChatId ? " is-active" : ""}" data-chat-id="${c.id}">
              <div class="avatar ${c.avClass}">${esc(c.initials)}</div>
              <div class="chat-row-body">
                <div class="chat-row-top">
                  <strong>${c.locked ? "🔒 " : ""}${esc(c.name)}${c.verified ? ' <span class="verified-badge" style="width:14px;height:14px;font-size:.6rem;">✓</span>' : ""}</strong>
                  <span class="chat-time">${esc(last?.time || "")}</span>
                </div>
                <div class="chat-row-bottom">
                  <span class="chat-preview">${esc(lastMsgPreview(c))}</span>
                  ${c.unread > 0 ? `<span class="unread-pill">${c.unread}</span>` : ""}
                </div>
              </div>
            </button>
          `;
        }).join("")
      : `<div style="padding:28px 18px;text-align:center;color:var(--ink-muted);font-size:.86rem;">No matching chats. Click <strong>Ask</strong> to query Meta AI!</div>`;

    $$(".chat-row", list).forEach((row) =>
      row.addEventListener("click", () => {
        state.activeChatId = row.dataset.chatId;
        const chat = getActiveChat();
        if (chat) chat.unread = 0;
        composeMode = null;
        $("#composeContext").hidden = true;
        saveState();
        renderChatList();
        renderActiveChat();
        openChatMobile();
      })
    );
  }

  $("#chatSearchInput")?.addEventListener("input", renderChatList);
  $("#searchAskAiBtn")?.addEventListener("click", () => {
    const q = $("#chatSearchInput").value.trim();
    if (!q) return;
    $("#chatSearchInput").value = "";
    state.activeChatId = "meta-ai";
    state.view = "chats";
    switchView("chats");
    sendUserMessage(q);
  });

  $$(".filter-chips .chip").forEach((chip) =>
    chip.addEventListener("click", () => {
      $$(".filter-chips .chip").forEach((c) => c.classList.remove("is-active"));
      chip.classList.add("is-active");
      state.filter = chip.dataset.filter;
      renderChatList();
    })
  );

  // Locked Chats Folder
  $("#lockedFolderRow")?.addEventListener("click", () => {
    if (state.lockedUnlocked) {
      state.lockedUnlocked = false;
      if (getActiveChat()?.locked) state.activeChatId = "design-squad";
      saveState();
      renderChatList();
      renderActiveChat();
      toast("Locked chats hidden again");
      return;
    }
    openModal("Unlock Locked Chats", `
      <p style="margin:0;color:var(--ink-muted);font-size:.9rem;">Enter your demo secret code <code>2027</code> or simulate biometric unlock (Face ID / Fingerprint).</p>
      <input class="field-input" type="password" id="lockedCodeField" maxlength="4" placeholder="Secret code (2027)" />
      <div style="display:flex;gap:8px;">
        <button class="wa-btn wa-btn-primary" id="unlockCodeSubmit" style="flex:1;">Unlock with Code</button>
        <button class="wa-btn wa-btn-ghost" id="unlockBioSubmit" style="flex:1;">Face ID / Fingerprint</button>
      </div>
      <div id="lockedErr" style="color:var(--danger);font-size:.82rem;"></div>
    `, (root) => {
      const doUnlock = () => {
        state.lockedUnlocked = true;
        saveState();
        closeModal();
        renderChatList();
        toast("Locked chats unlocked");
      };
      $("#unlockBioSubmit", root).addEventListener("click", doUnlock);
      $("#unlockCodeSubmit", root).addEventListener("click", () => {
        if ($("#lockedCodeField", root).value.trim() === "2027") doUnlock();
        else $("#lockedErr", root).textContent = "Try secret code 2027 or click Face ID.";
      });
    });
  });

  // App Lock
  $("#lockAppBtn")?.addEventListener("click", () => {
    $("#appLockScreen").hidden = false;
  });
  $("#unlockAppBtn")?.addEventListener("click", () => {
    $("#appLockScreen").hidden = true;
    toast("Unlocked via biometric authentication");
  });

  // New Group Modal (up to 1,024 members)
  $("#newGroupBtn")?.addEventListener("click", () => {
    openModal("Create New Group", `
      <label style="font-size:.82rem;font-weight:600;">Group name</label>
      <input class="field-input" id="ngName" placeholder="e.g., Weekend Trekkers" />
      <label style="font-size:.82rem;font-weight:600;">Description</label>
      <input class="field-input" id="ngDesc" placeholder="Planning trails, carpools, and gear" />
      <label style="font-size:.82rem;font-weight:600;">Participants (max 1,024)</label>
      <input class="field-input" id="ngCount" type="number" min="2" max="1024" value="24" />
      <button class="wa-btn wa-btn-primary" id="ngCreateBtn">Create Group</button>
    `, (root) => {
      $("#ngCreateBtn", root).addEventListener("click", () => {
        const name = $("#ngName", root).value.trim();
        if (!name) return;
        const count = Math.min(1024, Math.max(2, Number($("#ngCount", root).value) || 10));
        const desc = $("#ngDesc", root).value.trim() || "Group created with admin controls & @mentions.";
        const id = `grp-${Date.now()}`;
        state.chats.unshift({
          id, name, initials: name.slice(0, 2).toUpperCase(), avClass: "av-teal",
          type: "group", locked: false, unread: 0, disappear: state.privacy.defaultDisappear,
          memberCount: count, description: desc,
          members: [{ name: "You", role: "Admin", desc: "Group Creator" }, { name: "Maya Krishnan", role: "Member", desc: "Co-organizer" }],
          messages: [{ id: `sys-${Date.now()}`, dir: "sys", text: `You created "${name}" (${count} / 1,024 participants max).` }],
        });
        state.activeChatId = id;
        saveState();
        closeModal();
        renderChatList();
        renderActiveChat();
        toast(`Group "${name}" created`);
      });
    });
  });

  // =============================================
  // Render Active Chat Thread
  // =============================================
  function renderActiveChat() {
    const chat = getActiveChat();
    if (!chat) return;

    const av = $("#activeChatAvatar");
    av.className = `avatar ${chat.avClass}`;
    av.textContent = chat.initials;
    $("#activeChatName").textContent = chat.name;
    $("#activeChatVerified").hidden = !chat.verified;
    $("#bizCatalogHeaderBtn").hidden = chat.type !== "business";

    const dBadge = $("#activeDisappearBadge");
    dBadge.hidden = !chat.disappear || chat.disappear === "Off";
    dBadge.textContent = `⏱ ${chat.disappear}`;
    const invBtn = $("#copyRoomInviteBtn");
    if (invBtn) invBtn.hidden = !(liveRoom.active && chat.id === liveRoom.chatId);

    if (chat.isLiveRoom && liveRoom.active) {
      $("#activeChatSub").textContent = liveRoom.typingUser
        ? `${liveRoom.typingUser} is typing...`
        : `Live Room ${liveRoom.code} · ${liveRoom.members.length} online`;
    } else if (chat.type === "group") {
      $("#activeChatSub").textContent = `${chat.memberCount} of 1,024 members · Admin controls & @mentions`;
    } else if (state.privacy.lastSeen === "Nobody" && chat.type === "dm") {
      $("#activeChatSub").textContent = "Last seen & Online hidden by Privacy";
    } else {
      $("#activeChatSub").textContent = chat.statusText || "Online";
    }

    const container = $("#messagesContainer");
    const tickClass = state.privacy.readReceipts ? "read" : "sent";

    container.innerHTML = chat.messages.map((m) => {
      if (m.dir === "sys") {
        return `<div class="msg-wrap sys"><div class="msg-bubble">${esc(m.text)}</div></div>`;
      }
      const canEdit = m.dir === "out" && !m.kind && (Date.now() - (m.ts || 0) < 15 * 60 * 1000);
      const replyHtml = m.replyTo
        ? `<div class="msg-reply-box"><strong>${esc(m.replyTo.sender)}</strong><span>${esc(m.replyTo.text)}</span></div>`
        : "";
      const senderHtml = chat.type === "group" && m.dir === "in"
        ? `<span class="msg-sender">${esc(m.sender)}</span>` : "";

      let bodyHtml = "";
      if (m.kind === "photo") {
        bodyHtml = `
          <div class="media-card-img" data-open-photo="${m.id}">
            <img src="${esc(m.src)}" alt="Shared chat photo" />
            ${m.hd ? '<span class="media-hd-badge">HD</span>' : '<span class="media-hd-badge">STD</span>'}
          </div>
          ${m.caption ? `<div>${fmtText(m.caption)}</div>` : ""}
        `;
      } else if (m.kind === "voice") {
        const playedCount = playingVoiceId === m.id ? Math.floor((voicePos / m.duration) * 18) : 0;
        const bars = Array.from({ length: 18 }, (_, i) => {
          const h = 34 + ((i * 29) % 62);
          return `<span style="height:${h}%" class="${i < playedCount ? "played" : ""}"></span>`;
        }).join("");
        bodyHtml = `
          <div class="voice-bubble">
            <button class="voice-btn" data-voice-play="${m.id}" aria-label="Play voice note">${playingVoiceId === m.id ? "❚❚" : "▶"}</button>
            <div class="voice-wave">${bars}</div>
            <span style="font-family:var(--mono);font-size:.7rem;">0:${String(playingVoiceId === m.id ? Math.floor(voicePos) : m.duration).padStart(2, "0")}</span>
            <button class="voice-spd" data-voice-spd="${m.id}">${m.speed || 1}x</button>
          </div>
        `;
      } else if (m.kind === "videonote") {
        bodyHtml = `
          <button class="videonote-bubble" data-vn-id="${m.id}">
            <span class="vn-ring">
              <span style="font-family:var(--mono);font-size:.78rem;font-weight:700;">0:${String(m.duration || 60).padStart(2, "0")}</span>
            </span>
            <div>
              <strong style="display:block;font-size:.82rem;">Video Note</strong>
              <span style="font-size:.72rem;color:var(--ink-muted);">Circular 60s clip</span>
            </div>
          </button>
        `;
      } else if (m.kind === "doc") {
        const cls = { PDF: "doc-pdf", APK: "doc-apk", DOCX: "doc-doc", XLSX: "doc-xls" }[m.ext] || "doc-pdf";
        bodyHtml = `
          <div class="doc-bubble">
            <span class="doc-ext ${cls}">${esc(m.ext)}</span>
            <div>
              <strong style="display:block;font-size:.84rem;">${esc(m.name)}</strong>
              <span style="font-size:.74rem;color:var(--ink-muted);">${esc(m.size)} · ${esc(m.note || "Document")}</span>
            </div>
          </div>
        `;
      } else if (m.kind === "location") {
        bodyHtml = `
          <div class="loc-bubble">
            <div class="loc-map-mini"><span class="loc-pin${m.live ? " live" : ""}"></span></div>
            <div class="loc-meta"><strong>${esc(m.label)}</strong><br><span style="color:var(--ink-muted);">${m.live ? `Updating live for ${esc(m.duration)}` : "Static map pin"}</span></div>
          </div>
        `;
      } else if (m.kind === "vcard") {
        bodyHtml = `
          <div class="vcard-bubble">
            <div class="avatar av-teal" style="width:36px;height:36px;font-size:.74rem;">${esc(m.name.slice(0, 2).toUpperCase())}</div>
            <div>
              <strong style="display:block;font-size:.84rem;">${esc(m.name)} · vCard</strong>
              <span style="font-size:.72rem;color:var(--ink-muted);">${esc(m.role)} · ${esc(m.phone)}</span>
            </div>
          </div>
        `;
      } else if (m.kind === "viewonce") {
        bodyHtml = `
          <button class="vo-bubble${m.opened ? " opened" : ""}" data-vo-id="${m.id}">
            <span class="vo-circle">${m.opened ? "✓" : "1"}</span>
            <div>
              <strong style="display:block;font-size:.84rem;">${m.opened ? "Opened" : "Photo · View Once"}</strong>
              <span style="font-size:.72rem;color:var(--ink-muted);">${m.opened ? "Disappeared after viewing" : "Tap to view · Screenshots blocked"}</span>
            </div>
          </button>
        `;
      } else if (m.kind === "pay") {
        bodyHtml = `
          <div class="pay-bubble-msg">
            <span style="font-size:.72rem;font-weight:700;color:var(--wa-green-dark);">💸 WHATSAPP PAY (DEMO)</span>
            <strong>${esc(m.amount)}</strong>
            <small>${esc(m.sub)} · Completed</small>
          </div>
        `;
      } else if (m.kind === "poll") {
        const total = m.options.reduce((a, o) => a + o.votes, 0) || 1;
        bodyHtml = `
          <div class="poll-bubble">
            <strong style="font-size:.88rem;">📊 ${esc(m.question)}</strong>
            ${m.options.map((o, i) => {
              const pct = Math.round((o.votes / total) * 100);
              return `<button class="poll-bubble-opt" data-poll-msg="${m.id}" data-poll-opt="${i}">
                <span class="poll-bubble-fill" style="width:${pct}%"></span>
                <span>${m.myVote === i ? "✓ " : ""}${esc(o.label)}</span>
                <span>${pct}% (${o.votes})</span>
              </button>`;
            }).join("")}
          </div>
        `;
      } else {
        bodyHtml = `<div>${fmtText(m.text)}</div>`;
      }

      const reactList = m.reactions
        ? Object.entries(m.reactions).map(([em, ct]) => `<span class="msg-react-pill">${em} ${ct > 1 ? ct : ""}</span>`).join("")
        : "";

      return `
        <div class="msg-wrap ${m.dir}" data-msg-id="${m.id}">
          <div class="msg-hover-bar">
            <button data-react="❤️" title="Heart">❤️</button>
            <button data-react="👍" title="Thumbs up">👍</button>
            <button data-react="😂" title="Laugh">😂</button>
            <button data-reply="${m.id}" title="Reply">↩</button>
            ${canEdit ? `<button data-edit="${m.id}" title="Edit (15-min window)">Edit</button>` : ""}
            <button data-del="${m.id}" title="Delete">🗑</button>
          </div>
          <div class="msg-bubble">
            ${senderHtml}
            ${replyHtml}
            ${bodyHtml}
            <div class="msg-footer">
              ${m.edited ? "<span>Edited ·</span>" : ""}
              <span>${esc(m.time)}</span>
              ${m.dir === "out" ? `<span class="ticks ${tickClass}">✓✓</span>` : ""}
            </div>
          </div>
          ${reactList ? `<div class="msg-reactions">${reactList}</div>` : ""}
        </div>
      `;
    }).join("");

    // Bind message interactions
    $$("[data-react]", container).forEach((btn) =>
      btn.addEventListener("click", () => {
        const msgId = btn.closest(".msg-wrap").dataset.msgId;
        const msg = chat.messages.find((x) => x.id === msgId);
        if (!msg) return;
        msg.reactions = msg.reactions || {};
        const em = btn.dataset.react;
        msg.reactions[em] = (msg.reactions[em] || 0) + 1;
        if (chat.id === liveRoom.chatId) emitRoomEvent({ type: "react", msgId, emoji: em });
        saveState();
        renderActiveChat();
      })
    );

    $$("[data-reply]", container).forEach((btn) =>
      btn.addEventListener("click", () => {
        const msg = chat.messages.find((x) => x.id === btn.dataset.reply);
        if (!msg) return;
        composeMode = { kind: "reply", msgId: msg.id, sender: msg.sender || "You", text: msg.text || `[${msg.kind}]` };
        $("#ctxTitle").textContent = `Replying to ${composeMode.sender}`;
        $("#ctxPreview").textContent = composeMode.text;
        $("#composeContext").hidden = false;
        $("#messageInput").focus();
      })
    );

    $$("[data-edit]", container).forEach((btn) =>
      btn.addEventListener("click", () => {
        const msg = chat.messages.find((x) => x.id === btn.dataset.edit);
        if (!msg) return;
        composeMode = { kind: "edit", msgId: msg.id };
        $("#ctxTitle").textContent = "Editing message (within 15-min window)";
        $("#ctxPreview").textContent = msg.text;
        $("#composeContext").hidden = false;
        $("#messageInput").value = msg.text;
        syncSendMicIcon();
        $("#messageInput").focus();
      })
    );

    $$("[data-del]", container).forEach((btn) =>
      btn.addEventListener("click", () => {
        chat.messages = chat.messages.filter((x) => x.id !== btn.dataset.del);
        if (chat.id === liveRoom.chatId) emitRoomEvent({ type: "delete", msgId: btn.dataset.del });
        saveState();
        renderActiveChat();
        renderChatList();
      })
    );

    $$("[data-voice-spd]", container).forEach((btn) =>
      btn.addEventListener("click", () => {
        const msg = chat.messages.find((x) => x.id === btn.dataset.voiceSpd);
        if (!msg) return;
        const speeds = [1, 1.5, 2];
        msg.speed = speeds[(speeds.indexOf(msg.speed || 1) + 1) % speeds.length];
        saveState();
        renderActiveChat();
        toast(`Playback speed: ${msg.speed}x`);
      })
    );

    $$("[data-voice-play]", container).forEach((btn) =>
      btn.addEventListener("click", () => {
        const id = btn.dataset.voicePlay;
        const msg = chat.messages.find((x) => x.id === id);
        if (!msg) return;
        clearInterval(voiceInterval);
        if (playingVoiceId === id) {
          playingVoiceId = null;
          renderActiveChat();
          return;
        }
        playingVoiceId = id;
        voicePos = 0;
        renderActiveChat();
        voiceInterval = setInterval(() => {
          voicePos += 0.25 * (msg.speed || 1);
          if (voicePos >= msg.duration) {
            clearInterval(voiceInterval);
            playingVoiceId = null;
            voicePos = 0;
          }
          renderActiveChat();
        }, 250);
      })
    );

    $$("[data-vn-id]", container).forEach((btn) =>
      btn.addEventListener("click", () => {
        const ring = $(".vn-ring", btn);
        ring.classList.toggle("playing");
        toast("Playing circular 60-second video message preview");
      })
    );

    $$("[data-open-photo]", container).forEach((el) =>
      el.addEventListener("click", () => {
        const msg = chat.messages.find((x) => x.id === el.dataset.openPhoto);
        if (!msg) return;
        openPhotoEditor(msg.src, msg.hd, false);
      })
    );

    $$("[data-vo-id]", container).forEach((el) =>
      el.addEventListener("click", () => {
        const msg = chat.messages.find((x) => x.id === el.dataset.voId);
        if (!msg || msg.opened) return;
        openModal("View Once Photo — Protected", `
          <div style="position:relative;border-radius:12px;overflow:hidden;">
            <img src="${esc(msg.src)}" alt="View Once photo" style="width:100%;display:block;" />
            <div style="position:absolute;bottom:10px;left:10px;right:10px;background:rgba(11,20,26,.8);color:#fff;padding:6px 12px;border-radius:8px;font-size:.76rem;text-align:center;">
              🔒 Screenshots blocked · Will disappear as soon as you close this
            </div>
          </div>
          <button class="wa-btn wa-btn-primary" id="closeVoBtn">Close &amp; Delete</button>
        `, (root) => {
          $("#closeVoBtn", root).addEventListener("click", () => {
            msg.opened = true;
            saveState();
            closeModal();
            renderActiveChat();
            renderChatList();
            toast("View Once media opened and deleted");
          });
        });
      })
    );

    $$("[data-poll-msg]", container).forEach((btn) =>
      btn.addEventListener("click", () => {
        const msg = chat.messages.find((x) => x.id === btn.dataset.pollMsg);
        const optIdx = Number(btn.dataset.pollOpt);
        if (!msg) return;
        const prevIdx = msg.myVote;
        if (msg.myVote !== null) msg.options[msg.myVote].votes -= 1;
        msg.myVote = optIdx;
        msg.options[optIdx].votes += 1;
        if (chat.id === liveRoom.chatId) emitRoomEvent({ type: "vote", msgId: msg.id, optIdx, prevIdx });
        saveState();
        renderActiveChat();
      })
    );

    if (activeInfoOpen) renderInfoDrawer();
    const cb = $("#chatBody");
    cb.scrollTop = cb.scrollHeight;
  }

  // Send / Edit Message
  function syncSendMicIcon() {
    const hasText = ($("#messageInput")?.value || "").trim().length > 0;
    $("#micIcon").hidden = hasText;
    $("#sendIcon").hidden = !hasText;
    $("#sendMicBtn").setAttribute("aria-label", hasText ? "Send message" : "Record voice note");
  }

  function pushAiReply(chat, userQuery) {
    const q = userQuery.toLowerCase();
    let reply = { id: `ai-${Date.now()}`, dir: "in", sender: "Meta AI", time: nowTime(), ts: Date.now(), text: "" };
    if (q.includes("garden") || q.includes("image") || q.includes("draw") || q.includes("generate")) {
      reply.kind = "photo";
      reply.hd = true;
      reply.src = "assets/meta-ai-garden.jpg";
      reply.caption = "✨ Generated concept based on your prompt inside chat.";
    } else if (q.includes("summar")) {
      reply.text = "✨ *Thread Summary:*\n- HD coastal photo uploaded & approved\n- PDF report shared (14.8 MB)\n- Group call poll favors *Today at 4:00 PM*";
    } else if (q.includes("debate") || q.includes("coffee") || q.includes("tea")) {
      reply.text = "✨ *Friendly Verdict:*\n- *Coffee* gives a faster alertness boost before 2 PM.\n- *Tea* adds L-theanine for calmer, steadier focus.";
    } else if (q.includes("brainstorm") || q.includes("idea")) {
      reply.text = "✨ *3 Ideas:*\n1. Lantern potluck & book swap\n2. Outdoor retro board-game night\n3. Sunset acoustic jam session";
    } else {
      reply.text = `✨ Here’s a quick note on _"${userQuery.replace(/@Meta AI/i, "").trim()}"_: Meta AI works inline inside search and group chats whenever you mention \`@Meta AI\`.`;
    }
    setTimeout(() => {
      chat.messages.push(reply);
      saveState();
      renderChatList();
      if (state.activeChatId === chat.id) renderActiveChat();
    }, 550);
  }

  function sendUserMessage(overrideText) {
    const input = $("#messageInput");
    const raw = (overrideText ?? input.value).trim();
    if (!raw) return;
    const chat = getActiveChat();

    if (composeMode?.kind === "edit") {
      const m = chat.messages.find((x) => x.id === composeMode.msgId);
      if (m) {
        m.text = raw;
        m.edited = true;
        if (chat.id === liveRoom.chatId) emitRoomEvent({ type: "edit", msgId: m.id, text: raw });
      }
      composeMode = null;
      $("#composeContext").hidden = true;
      input.value = "";
      syncSendMicIcon();
      saveState();
      renderActiveChat();
      toast("Message edited within 15-min window");
      return;
    }

    const msg = {
      id: `u-${Date.now()}-${Math.floor(Math.random() * 999)}`,
      dir: "out",
      sender: liveRoom.active && chat.id === liveRoom.chatId ? liveRoom.myName : "You",
      senderPeerId: liveRoom.peer?.id || "local",
      time: nowTime(),
      ts: Date.now(),
      text: raw,
    };
    if (composeMode?.kind === "reply") {
      msg.replyTo = { sender: composeMode.sender, text: composeMode.text };
      composeMode = null;
      $("#composeContext").hidden = true;
    }
    chat.messages.push(msg);
    if (chat.id === liveRoom.chatId) emitRoomEvent({ type: "msg", msg });
    if (!overrideText) input.value = "";
    syncSendMicIcon();
    saveState();
    renderChatList();
    renderActiveChat();

    // Auto Meta AI response if in Meta AI chat or @Meta AI mentioned
    if (chat.type === "ai" || /@meta\s+ai/i.test(raw)) {
      pushAiReply(chat, raw);
    }
    // Business quick replies & away/greeting automation
    if (chat.type === "business") {
      const qr = state.business.quickReplies[raw.toLowerCase()];
      if (qr) {
        setTimeout(() => {
          chat.messages.push({ id: `biz-${Date.now()}`, dir: "in", sender: chat.name, time: nowTime(), ts: Date.now(), text: `⚡ *Quick Reply (${raw}):* ${qr}` });
          saveState(); renderChatList(); renderActiveChat();
        }, 400);
      } else if (state.business.awayEnabled) {
        setTimeout(() => {
          chat.messages.push({ id: `biz-${Date.now()}`, dir: "in", sender: chat.name, time: nowTime(), ts: Date.now(), text: `🌙 *Away Message:* ${state.business.awayText}` });
          saveState(); renderChatList(); renderActiveChat();
        }, 450);
      }
    }
  }

  $("#messageInput")?.addEventListener("input", () => {
    syncSendMicIcon();
    if (liveRoom.active && state.activeChatId === liveRoom.chatId) {
      emitRoomEvent({ type: "typing", name: liveRoom.myName });
    }
    const val = $("#messageInput").value;
    const mp = $("#mentionPopup");
    if (val.endsWith("@")) {
      mp.innerHTML = `<button data-pick="@Meta AI ">✨ <strong>@Meta AI</strong> — Ask assistant</button>
        <button data-pick="@Maya ">👤 @Maya</button>
        <button data-pick="@Arjun ">👤 @Arjun</button>`;
      mp.hidden = false;
      $$("button", mp).forEach((b) =>
        b.addEventListener("click", () => {
          $("#messageInput").value = val.slice(0, -1) + b.dataset.pick;
          mp.hidden = true;
          syncSendMicIcon();
          $("#messageInput").focus();
        })
      );
    } else {
      mp.hidden = true;
    }
  });

  $("#messageInput")?.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendUserMessage();
    }
  });

  $("#cancelContextBtn")?.addEventListener("click", () => {
    composeMode = null;
    $("#composeContext").hidden = true;
  });

  // Smart Mic / Send button
  $("#sendMicBtn")?.addEventListener("click", () => {
    if ($("#messageInput").value.trim().length > 0) {
      sendUserMessage();
      return;
    }
    // Start simulated voice note recording
    $("#composerBar").hidden = true;
    $("#recordingBar").hidden = false;
    recSeconds = 0;
    $("#recTimer").textContent = "0:00";
    recTimer = setInterval(() => {
      recSeconds += 1;
      $("#recTimer").textContent = `0:${String(recSeconds).padStart(2, "0")}`;
    }, 1000);
  });

  $("#cancelRecBtn")?.addEventListener("click", () => {
    clearInterval(recTimer);
    $("#recordingBar").hidden = true;
    $("#composerBar").hidden = false;
  });

  $("#sendRecBtn")?.addEventListener("click", () => {
    clearInterval(recTimer);
    $("#recordingBar").hidden = true;
    $("#composerBar").hidden = false;
    const chat = getActiveChat();
      const msg = {
      id: `v-${Date.now()}`, dir: "out", sender: liveRoom.active && chat.id === liveRoom.chatId ? liveRoom.myName : "You", senderPeerId: liveRoom.peer?.id || "local", time: nowTime(), ts: Date.now(),
      kind: "voice", duration: Math.max(2, recSeconds), speed: 1,
    };
    chat.messages.push(msg);
    if (chat.id === liveRoom.chatId) emitRoomEvent({ type: "msg", msg });
    saveState();
    renderChatList();
    renderActiveChat();
    toast("Voice note sent — click 1x to switch speed");
  });

  // Format Tray & Emoji Quick Bar
  $("#formatBtn")?.addEventListener("click", () => {
    $("#formatTray").hidden = !$("#formatTray").hidden;
    $("#attachMenu").hidden = true;
  });

  $$("[data-fmt-wrap]").forEach((btn) =>
    btn.addEventListener("click", () => {
      const inp = $("#messageInput");
      const w = btn.dataset.fmtWrap;
      const s = inp.selectionStart ?? inp.value.length;
      const e = inp.selectionEnd ?? inp.value.length;
      inp.setRangeText(`${w}${inp.value.slice(s, e) || "text"}${w}`, s, e, "end");
      syncSendMicIcon();
      inp.focus();
    })
  );

  $$("[data-fmt-prefix]").forEach((btn) =>
    btn.addEventListener("click", () => {
      const inp = $("#messageInput");
      inp.value = `${btn.dataset.fmtPrefix}${inp.value || "Item"}`;
      syncSendMicIcon();
      inp.focus();
    })
  );

  $("#insertMetaAiBtn")?.addEventListener("click", () => {
    const inp = $("#messageInput");
    inp.value = `@Meta AI ${inp.value}`;
    syncSendMicIcon();
    inp.focus();
  });

  $$("[data-emoji]").forEach((btn) =>
    btn.addEventListener("click", () => {
      const inp = $("#messageInput");
      inp.value += btn.dataset.emoji;
      syncSendMicIcon();
      inp.focus();
    })
  );

  // Attachment Menu & Rich Senders
  $("#attachBtn")?.addEventListener("click", () => {
    $("#attachMenu").hidden = !$("#attachMenu").hidden;
    $("#formatTray").hidden = true;
  });

  function openPhotoEditor(initialSrc, initialHd = true, canSend = true) {
    openModal(canSend ? "Send Photo (HD Editor)" : "Photo Preview & HD Compare", `
      <div class="hd-editor-stage${initialHd ? "" : " is-std"}" id="hdStage">
        <img src="${esc(initialSrc)}" id="hdPreviewImg" alt="Photo preview" />
        <div id="hdStickerLayer" style="position:absolute;top:14px;right:14px;background:#fff;color:#111;font-weight:700;padding:6px 12px;border-radius:10px;transform:rotate(5deg);" hidden>✨ HD Moment</div>
        <div id="hdCropLayer" style="position:absolute;inset:12%;border:2px dashed #fff;pointer-events:none;" hidden></div>
      </div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;">
        <button class="chip is-active" id="hdToggleBtn">HD Quality: ${initialHd ? "ON" : "Standard"}</button>
        <button class="chip" id="hdCropBtn">Crop Guide</button>
        <button class="chip" id="hdStickerBtn">Sticker</button>
        ${canSend ? '<label class="chip" style="cursor:pointer;">Pick File<input type="file" accept="image/*" id="hdFileInput" hidden></label>' : ""}
      </div>
      ${canSend ? '<input class="field-input" id="hdCaption" placeholder="Add a caption..." /><button class="wa-btn wa-btn-primary" id="hdSendBtn">Send Photo</button>' : ""}
    `, (root) => {
      let hdOn = initialHd;
      $("#hdToggleBtn", root).addEventListener("click", (e) => {
        hdOn = !hdOn;
        $("#hdStage", root).classList.toggle("is-std", !hdOn);
        e.target.textContent = `HD Quality: ${hdOn ? "ON" : "Standard"}`;
      });
      $("#hdCropBtn", root).addEventListener("click", (e) => {
        e.target.classList.toggle("is-active");
        $("#hdCropLayer", root).hidden = !$("#hdCropLayer", root).hidden;
      });
      $("#hdStickerBtn", root).addEventListener("click", (e) => {
        e.target.classList.toggle("is-active");
        $("#hdStickerLayer", root).hidden = !$("#hdStickerLayer", root).hidden;
      });
      if (canSend) {
        let src = initialSrc;
        $("#hdFileInput", root).addEventListener("change", (ev) => {
          const f = ev.target.files?.[0];
          if (!f) return;
          const reader = new FileReader();
          reader.onload = () => { src = reader.result; $("#hdPreviewImg", root).src = src; };
          reader.readAsDataURL(f);
        });
        $("#hdSendBtn", root).addEventListener("click", () => {
          const msg = {
            id: `p-${Date.now()}`, dir: "out", sender: liveRoom.active && getActiveChat().id === liveRoom.chatId ? liveRoom.myName : "You", senderPeerId: liveRoom.peer?.id || "local", time: nowTime(), ts: Date.now(),
            kind: "photo", hd: hdOn, src, caption: $("#hdCaption", root).value.trim(),
          };
          getActiveChat().messages.push(msg);
          if (getActiveChat().id === liveRoom.chatId) emitRoomEvent({ type: "msg", msg });
          saveState(); closeModal(); renderChatList(); renderActiveChat();
        });
      }
    });
  }

  $$("#attachMenu button").forEach((btn) =>
    btn.addEventListener("click", () => {
      $("#attachMenu").hidden = true;
      const type = btn.dataset.attach;
      const chat = getActiveChat();

      if (type === "photo") openPhotoEditor("assets/hd-coastal.jpg", true, true);
      if (type === "doc") {
        openModal("Send Document (up to 2 GB)", `
          <p style="margin:0;color:var(--ink-muted);font-size:.86rem;">Pick a local file or send a sample PDF, DOCX, XLSX, or APK (max 2 GB).</p>
          <input class="field-input" type="file" id="docFileInput" />
          <div style="display:grid;gap:8px;">
            <button class="wa-btn wa-btn-ghost" data-sdoc="PDF|Project_Deck.pdf|18.4 MB">📄 Project_Deck.pdf (18.4 MB)</button>
            <button class="wa-btn wa-btn-ghost" data-sdoc="APK|Release_Build_v4.apk|1.4 GB">📦 Release_Build_v4.apk (1.4 GB)</button>
            <button class="wa-btn wa-btn-ghost" data-sdoc="XLSX|Q3_Budget.xlsx|9.2 MB">📊 Q3_Budget.xlsx (9.2 MB)</button>
          </div>
        `, (root) => {
          $("#docFileInput", root).addEventListener("change", (ev) => {
            const f = ev.target.files?.[0];
            if (!f) return;
            const ext = (f.name.split(".").pop() || "FILE").toUpperCase().slice(0, 4);
            const mb = (f.size / (1024 * 1024)).toFixed(1) + " MB";
            chat.messages.push({ id: `d-${Date.now()}`, dir: "out", sender: "You", time: nowTime(), ts: Date.now(), kind: "doc", ext, name: f.name, size: mb, note: "Under 2 GB limit" });
            saveState(); closeModal(); renderChatList(); renderActiveChat();
          });
          $$("[data-sdoc]", root).forEach((b) =>
            b.addEventListener("click", () => {
              const [ext, name, size] = b.dataset.sdoc.split("|");
              chat.messages.push({ id: `d-${Date.now()}`, dir: "out", sender: "You", time: nowTime(), ts: Date.now(), kind: "doc", ext, name, size, note: "Under 2 GB limit" });
              saveState(); closeModal(); renderChatList(); renderActiveChat();
            })
          );
        });
      }
      if (type === "location") {
        openModal("Share Location", `
          <p style="margin:0;color:var(--ink-muted);font-size:.86rem;">Send a static pin or share real-time Live Location.</p>
          <div style="display:grid;gap:8px;">
            <button class="wa-btn wa-btn-ghost" data-loc="static|Central Market Pin">📍 Static Location Pin</button>
            <button class="wa-btn wa-btn-primary" data-loc="15 min|Live Location">🟢 Live Location · 15 minutes</button>
            <button class="wa-btn wa-btn-primary" data-loc="1 hour|Live Location">🟢 Live Location · 1 hour</button>
            <button class="wa-btn wa-btn-primary" data-loc="8 hours|Live Location">🟢 Live Location · 8 hours</button>
          </div>
        `, (root) => {
          $$("[data-loc]", root).forEach((b) =>
            b.addEventListener("click", () => {
              const [dur, label] = b.dataset.loc.split("|");
              chat.messages.push({ id: `l-${Date.now()}`, dir: "out", sender: "You", time: nowTime(), ts: Date.now(), kind: "location", live: dur !== "static", duration: dur, label });
              saveState(); closeModal(); renderChatList(); renderActiveChat();
            })
          );
        });
      }
      if (type === "contact") {
        const msg = { id: `vc-${Date.now()}`, dir: "out", sender: liveRoom.active && chat.id === liveRoom.chatId ? liveRoom.myName : "You", senderPeerId: liveRoom.peer?.id || "local", time: nowTime(), ts: Date.now(), kind: "vcard", name: "Nisha Rao", role: "Design Director", phone: "+1 (555) 012-4488" };
        chat.messages.push(msg);
        if (chat.id === liveRoom.chatId) emitRoomEvent({ type: "msg", msg });
        saveState(); renderChatList(); renderActiveChat();
        toast("Contact card (vCard) shared");
      }
      if (type === "poll") {
        openModal("Create Poll", `
          <input class="field-input" id="pollQ" placeholder="Ask a question..." />
          <input class="field-input" id="pollA" placeholder="Option 1" value="Yes, count me in" />
          <input class="field-input" id="pollB" placeholder="Option 2" value="Let’s reschedule" />
          <button class="wa-btn wa-btn-primary" id="pollSendBtn">Send Poll</button>
        `, (root) => {
          $("#pollSendBtn", root).addEventListener("click", () => {
            const q = $("#pollQ", root).value.trim() || "Quick team vote?";
            const a = $("#pollA", root).value.trim() || "Option 1";
            const b = $("#pollB", root).value.trim() || "Option 2";
            const msg = { id: `pl-${Date.now()}`, dir: "out", sender: liveRoom.active && chat.id === liveRoom.chatId ? liveRoom.myName : "You", senderPeerId: liveRoom.peer?.id || "local", time: nowTime(), ts: Date.now(), kind: "poll", question: q, options: [{ label: a, votes: 1 }, { label: b, votes: 0 }], myVote: 0 };
            chat.messages.push(msg);
            if (chat.id === liveRoom.chatId) emitRoomEvent({ type: "msg", msg });
            saveState(); closeModal(); renderChatList(); renderActiveChat();
          });
        });
      }
      if (type === "videonote") {
        const msg = { id: `vn-${Date.now()}`, dir: "out", sender: liveRoom.active && chat.id === liveRoom.chatId ? liveRoom.myName : "You", senderPeerId: liveRoom.peer?.id || "local", time: nowTime(), ts: Date.now(), kind: "videonote", duration: 60 };
        chat.messages.push(msg);
        if (chat.id === liveRoom.chatId) emitRoomEvent({ type: "msg", msg });
        saveState(); renderChatList(); renderActiveChat();
        toast("Sent 60-second circular video note");
      }
      if (type === "viewonce") {
        const msg = { id: `vo-${Date.now()}`, dir: "out", sender: liveRoom.active && chat.id === liveRoom.chatId ? liveRoom.myName : "You", senderPeerId: liveRoom.peer?.id || "local", time: nowTime(), ts: Date.now(), kind: "viewonce", opened: false, src: "assets/hd-coastal.jpg" };
        chat.messages.push(msg);
        if (chat.id === liveRoom.chatId) emitRoomEvent({ type: "msg", msg });
        saveState(); renderChatList(); renderActiveChat();
        toast("View Once photo sent");
      }
      if (type === "pay") {
        openModal("WhatsApp Pay (Simulated Demo)", `
          <p style="margin:0;color:var(--ink-muted);font-size:.86rem;">Send money directly inside chat in supported regions (India UPI / Brazil debit cards). No real funds move.</p>
          <div style="display:flex;gap:8px;">
            <button class="wa-btn wa-btn-primary" style="flex:1;" id="payInBtn">Send ₹650.00 (India · UPI)</button>
            <button class="wa-btn wa-btn-ghost" style="flex:1;" id="payBrBtn">Send R$ 89,90 (Brazil · Card)</button>
          </div>
        `, (root) => {
          $("#payInBtn", root).addEventListener("click", () => {
            chat.messages.push({ id: `py-${Date.now()}`, dir: "out", sender: "You", time: nowTime(), ts: Date.now(), kind: "pay", amount: "₹650.00", sub: "India · UPI Demo Transfer" });
            saveState(); closeModal(); renderChatList(); renderActiveChat();
          });
          $("#payBrBtn", root).addEventListener("click", () => {
            chat.messages.push({ id: `py-${Date.now()}`, dir: "out", sender: "You", time: nowTime(), ts: Date.now(), kind: "pay", amount: "R$ 89,90", sub: "Brazil · Debit Card Demo Transfer" });
            saveState(); closeModal(); renderChatList(); renderActiveChat();
          });
        });
      }
    })
  );

  // Info Drawer
  function renderInfoDrawer() {
    const chat = getActiveChat();
    if (!chat) return;
    $("#infoDrawerBody").innerHTML = `
      <div class="drawer-hero">
        <div class="avatar ${chat.avClass}">${esc(chat.initials)}</div>
        <h3 style="margin:0;">${esc(chat.name)}</h3>
        <span style="font-size:.8rem;color:var(--ink-muted);">${chat.type === "group" ? `${chat.memberCount} of 1,024 participants` : esc(chat.statusText || "WhatsApp Contact")}</span>
      </div>
      <div class="drawer-card">
        <h4>Encryption</h4>
        <p style="margin:0;font-size:.82rem;color:var(--ink-soft);">🔒 Messages, calls, photos, and files are end-to-end encrypted by default.</p>
      </div>
      <div class="drawer-card">
        <h4>Disappearing Messages</h4>
        <select class="field-select" id="drawerDisappearSel">
          ${["Off", "24 hours", "7 days", "90 days"].map((v) => `<option${chat.disappear === v ? " selected" : ""}>${v}</option>`).join("")}
        </select>
      </div>
      <div class="drawer-card">
        <div class="setting-row" style="padding:0;border:0;">
          <div><strong>Chat Lock</strong><small>Hide in Locked Chats folder</small></div>
          <label class="wa-switch"><input type="checkbox" id="drawerLockToggle"${chat.locked ? " checked" : ""} /><span></span></label>
        </div>
      </div>
      ${chat.members ? `
        <div class="drawer-card">
          <h4>Members (${chat.memberCount} / 1,024)</h4>
          ${chat.members.map((m) => `<div class="member-row"><div><strong>${esc(m.name)}</strong><br><small style="color:var(--ink-muted);">${esc(m.desc)}</small></div><span class="member-role">${esc(m.role)}</span></div>`).join("")}
        </div>
      ` : ""}
    `;
    $("#drawerDisappearSel")?.addEventListener("change", (e) => {
      chat.disappear = e.target.value;
      saveState(); renderActiveChat();
      toast(`Disappearing messages: ${chat.disappear}`);
    });
    $("#drawerLockToggle")?.addEventListener("change", (e) => {
      chat.locked = e.target.checked;
      saveState(); renderChatList(); renderActiveChat();
      toast(chat.locked ? "Moved to Locked Chats (code 2027)" : "Removed from Locked Chats");
    });
  }

  function toggleInfoDrawer(force) {
    activeInfoOpen = force !== undefined ? force : !activeInfoOpen;
    $("#infoDrawer").hidden = !activeInfoOpen;
    if (activeInfoOpen) renderInfoDrawer();
  }
  $("#infoToggleBtn")?.addEventListener("click", () => toggleInfoDrawer());
  $("#openInfoBtn")?.addEventListener("click", () => toggleInfoDrawer());
  $("#closeInfoBtn")?.addEventListener("click", () => toggleInfoDrawer(false));
  $("#bizCatalogHeaderBtn")?.addEventListener("click", () => { state.bizTab = "catalog"; switchView("business"); });

  // =============================================
  // Calls View + Floating PiP
  // =============================================
  function renderCalls() {
    $("#callHistoryList").innerHTML = state.calls.map((c) => {
      const silencedTag = c.unknown && state.privacy.silenceUnknown ? " · Silenced" : "";
      return `
        <div class="chat-row">
          <div class="avatar ${c.cls}">${esc(c.av)}</div>
          <div class="chat-row-body">
            <strong>${esc(c.name)}</strong>
            <div class="chat-preview" style="${c.unknown ? "color:var(--danger)" : ""}">${esc(c.dir)}${silencedTag}</div>
            <div class="chat-time">${esc(c.time)}</div>
          </div>
        </div>
      `;
    }).join("");
  }

  function startCallFromChat(mode) {
    const chat = getActiveChat();
    $("#callSubtitle").textContent = `Calling ${chat.name} · HD ${mode} (up to 32 participants)`;
    switchView("calls");
  }
  $("#startVideoCallBtn")?.addEventListener("click", () => startCallFromChat("Video"));
  $("#startVoiceCallBtn")?.addEventListener("click", () => startCallFromChat("Voice"));

  $("#callSpotlightBtn")?.addEventListener("click", (e) => {
    const on = $("#callMosaic").classList.toggle("spotlight-on");
    e.currentTarget.classList.toggle("is-on", on);
  });
  $("#callShareBtn")?.addEventListener("click", (e) => {
    const pane = $("#callScreenSharePane");
    pane.hidden = !pane.hidden;
    e.currentTarget.classList.toggle("is-on", !pane.hidden);
  });
  $("#callMuteBtn")?.addEventListener("click", (e) => {
    const muted = e.currentTarget.classList.toggle("is-on");
    e.currentTarget.textContent = muted ? "🔇 Muted" : "🎙️";
  });
  $("#callCamBtn")?.addEventListener("click", (e) => {
    const off = e.currentTarget.classList.toggle("is-on");
    e.currentTarget.textContent = off ? "🚫 Cam Off" : "📹";
  });
  $("#callPipBtn")?.addEventListener("click", () => {
    pipOpen = true;
    $("#pipWindow").hidden = false;
    switchView("chats");
    toast("Call minimized to Picture-in-Picture");
  });
  $("#pipExpandBtn")?.addEventListener("click", () => {
    pipOpen = false;
    $("#pipWindow").hidden = true;
    switchView("calls");
  });
  $("#callEndBtn")?.addEventListener("click", () => {
    $("#pipWindow").hidden = true;
    switchView("chats");
    toast("Left call");
  });

  const copyCallLink = async () => {
    try { await navigator.clipboard.writeText("https://call.whatsapp.example/sync-room"); } catch { /* ignore */ }
    toast("Call link copied (shareable like Zoom/Meet)");
  };
  $("#copyCallLinkStageBtn")?.addEventListener("click", copyCallLink);
  $("#createCallLinkBtn")?.addEventListener("click", copyCallLink);
  $("#createCallLinkSideBtn")?.addEventListener("click", copyCallLink);

  // =============================================
  // Updates (Status 24h & Channels)
  // =============================================
  function renderUpdates() {
    $("#statusPrivacyLabel").textContent = `Visible to: ${state.privacy.statusPrivacy}`;
    $("#statusList").innerHTML = state.statuses.map((s, i) => `
      <button class="chat-row${state.activeUpdatesTab === "status" && state.activeStatusIdx === i ? " is-active" : ""}" data-status-i="${i}">
        <span class="status-ring-av"><span class="avatar ${s.cls}">${esc(s.av)}</span></span>
        <div class="chat-row-body">
          <strong>${esc(s.author)}</strong>
          <div class="chat-preview">${esc(s.time)} · ${esc(s.expires)}</div>
        </div>
      </button>
    `).join("");

    $("#channelsList").innerHTML = state.channels.map((ch) => `
      <button class="chat-row${state.activeUpdatesTab === "channel" && state.activeChannelId === ch.id ? " is-active" : ""}" data-ch-id="${ch.id}">
        <div class="avatar ${ch.cls}">${esc(ch.av)}</div>
        <div class="chat-row-body">
          <strong>${esc(ch.name)} <span class="verified-badge" style="width:14px;height:14px;font-size:.6rem;">✓</span></strong>
          <div class="chat-preview">${esc(ch.followers)} · ${ch.following ? "Following" : "Not following"}</div>
        </div>
      </button>
    `).join("");

    $$("[data-status-i]").forEach((b) =>
      b.addEventListener("click", () => {
        state.activeUpdatesTab = "status";
        state.activeStatusIdx = Number(b.dataset.statusI);
        renderUpdates();
      })
    );
    $$("[data-ch-id]").forEach((b) =>
      b.addEventListener("click", () => {
        state.activeUpdatesTab = "channel";
        state.activeChannelId = b.dataset.chId;
        renderUpdates();
      })
    );

    const stage = $("#updatesStageInner");
    if (state.activeUpdatesTab === "status") {
      const s = state.statuses[state.activeStatusIdx] || state.statuses[0];
      stage.innerHTML = `
        <div class="story-canvas" style="background:${s.bg};">
          <div>
            <div class="story-bars">${state.statuses.map((_, i) => `<span><i style="width:${i <= state.activeStatusIdx ? 100 : 0}%"></i></span>`).join("")}</div>
            <div style="display:flex;justify-content:space-between;margin-top:12px;font-size:.86rem;">
              <strong>${esc(s.author)} · ${esc(s.time)}</strong>
              <span>Disappears in ${esc(s.expires)}</span>
            </div>
          </div>
          <div class="story-center">
            <span style="background:rgba(255,255,255,.2);padding:4px 12px;border-radius:999px;font-size:.76rem;">${esc(s.tag)}</span>
            <h2>“${esc(s.text)}”</h2>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <button class="wa-btn wa-btn-dark" id="prevSt">← Prev</button>
            <span style="font-size:.78rem;opacity:.85;">Privacy: ${esc(state.privacy.statusPrivacy)}</span>
            <button class="wa-btn wa-btn-dark" id="nextSt">Next →</button>
          </div>
        </div>
      `;
      $("#prevSt")?.addEventListener("click", () => {
        state.activeStatusIdx = (state.activeStatusIdx - 1 + state.statuses.length) % state.statuses.length;
        renderUpdates();
      });
      $("#nextSt")?.addEventListener("click", () => {
        state.activeStatusIdx = (state.activeStatusIdx + 1) % state.statuses.length;
        renderUpdates();
      });
    } else {
      const ch = state.channels.find((x) => x.id === state.activeChannelId) || state.channels[0];
      const post = ch.posts[0];
      const total = post.poll ? post.poll.reduce((a, o) => a + o.votes, 0) : 0;
      stage.innerHTML = `
        <div class="panel-card">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:14px;">
            <div style="display:flex;align-items:center;gap:12px;">
              <div class="avatar ${ch.cls}">${esc(ch.av)}</div>
              <div><h2 style="margin:0;font-size:1.15rem;">${esc(ch.name)} ✓</h2><small style="color:var(--ink-muted);">One-way broadcast · ${esc(ch.followers)} (unlimited)</small></div>
            </div>
            <button class="wa-btn ${ch.following ? "wa-btn-ghost" : "wa-btn-primary"}" id="toggleFollowCh">${ch.following ? "Following" : "+ Follow"}</button>
          </div>
          <p style="font-size:.94rem;color:var(--ink);">${esc(post.text)}</p>
          ${post.poll ? post.poll.map((o, i) => {
            const pct = Math.round((o.votes / total) * 100);
            return `<button class="poll-bubble-opt" data-ch-poll="${i}"><span class="poll-bubble-fill" style="width:${pct}%"></span><span>${post.myVote === i ? "✓ " : ""}${esc(o.label)}</span><span>${pct}%</span></button>`;
          }).join("") : ""}
          <div style="display:flex;gap:8px;margin-top:14px;flex-wrap:wrap;">
            ${Object.entries(post.reactions).map(([em, ct]) => `
              <button class="chip${post.myReacts.includes(em) ? " is-active" : ""}" data-ch-react="${em}">${em} ${ct.toLocaleString()}</button>
            `).join("")}
          </div>
          <div style="margin-top:16px;padding:10px 12px;background:var(--bg-input);border-radius:10px;font-size:.78rem;color:var(--ink-muted);text-align:center;">
            🔒 Direct replies disabled for follower privacy · React with emojis only
          </div>
        </div>
      `;
      $("#toggleFollowCh")?.addEventListener("click", () => { ch.following = !ch.following; saveState(); renderUpdates(); });
      $$("[data-ch-poll]").forEach((b) => b.addEventListener("click", () => {
        const i = Number(b.dataset.chPoll);
        if (post.myVote !== null) post.poll[post.myVote].votes -= 4;
        post.myVote = i;
        post.poll[i].votes += 4;
        saveState(); renderUpdates();
      }));
      $$("[data-ch-react]").forEach((b) => b.addEventListener("click", () => {
        const em = b.dataset.chReact;
        const idx = post.myReacts.indexOf(em);
        if (idx >= 0) { post.myReacts.splice(idx, 1); post.reactions[em] -= 1; }
        else { post.myReacts.push(em); post.reactions[em] += 1; }
        saveState(); renderUpdates();
      }));
    }
  }

  $("#newStatusBtn")?.addEventListener("click", () => {
    openModal("Post 24-Hour Status", `
      <textarea class="field-textarea" id="stText" rows="3" placeholder="Share a status update (disappears after 24 hours)..."></textarea>
      <button class="wa-btn wa-btn-primary" id="stPostBtn">Publish Status</button>
    `, (root) => {
      $("#stPostBtn", root).addEventListener("click", () => {
        const txt = $("#stText", root).value.trim();
        if (!txt) return;
        state.statuses.unshift({ id: `s-${Date.now()}`, author: "My Status", av: "YU", cls: "av-teal", time: "Just now", expires: "24h left", tag: "Text Status", text: txt, bg: "linear-gradient(145deg, #0b201a, #008069)" });
        state.activeUpdatesTab = "status";
        state.activeStatusIdx = 0;
        saveState(); closeModal(); renderUpdates();
        toast("Status posted · disappears in 24 hours");
      });
    });
  });

  $("#statusPrivacyBtn")?.addEventListener("click", () => {
    openModal("Status Privacy", `
      <div style="display:grid;gap:8px;">
        ${["All contacts", "Only share with specific contacts", "All contacts except excluded"].map((opt) =>
          `<button class="wa-btn ${state.privacy.statusPrivacy === opt ? "wa-btn-primary" : "wa-btn-ghost"}" data-sp="${esc(opt)}">${esc(opt)}</button>`
        ).join("")}
      </div>
    `, (root) => {
      $$("[data-sp]", root).forEach((b) => b.addEventListener("click", () => {
        state.privacy.statusPrivacy = b.dataset.sp;
        saveState(); closeModal(); renderUpdates();
        toast(`Status privacy: ${state.privacy.statusPrivacy}`);
      }));
    });
  });

  // =============================================
  // Communities
  // =============================================
  function renderCommunities() {
    $("#communitiesSidebar").innerHTML = Object.entries(state.communities).map(([key, c]) => `
      <div style="border-bottom:1px solid var(--border);padding-bottom:6px;">
        <div class="side-section-label">${c.icon} ${esc(c.name)} · ${esc(c.members)}</div>
        ${c.groups.map((g, gi) => `
          <button class="chat-row${state.activeCommunity === key && state.activeCommGroupIdx === gi ? " is-active" : ""}" data-ck="${key}" data-gi="${gi}">
            <div class="avatar ${gi === 0 ? "av-teal" : "av-dark"}" style="width:36px;height:36px;font-size:.74rem;">${gi === 0 ? "📢" : esc(g.name.slice(0, 2).toUpperCase())}</div>
            <div class="chat-row-body">
              <strong>${esc(g.name)}</strong>
              <div class="chat-preview">${esc(g.type)} · ${esc(g.count)}</div>
            </div>
          </button>
        `).join("")}
      </div>
    `).join("");

    $$("[data-ck]").forEach((b) => b.addEventListener("click", () => {
      state.activeCommunity = b.dataset.ck;
      state.activeCommGroupIdx = Number(b.dataset.gi);
      renderCommunities();
    }));

    const c = state.communities[state.activeCommunity];
    const g = c.groups[state.activeCommGroupIdx];
    $("#communityStageInner").innerHTML = `
      <div class="panel-card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;">
          <div>
            <small style="color:var(--wa-green-dark);font-weight:700;">${c.icon} ${esc(c.name)} · ${esc(g.type)}</small>
            <h2 style="margin:2px 0;">${esc(g.name)}</h2>
            <small style="color:var(--ink-muted);">${esc(g.count)} connected under one umbrella</small>
          </div>
        </div>
        <div style="margin:16px 0;background:var(--bg-chat);padding:16px;border-radius:14px;display:flex;flex-direction:column;gap:8px;">
          ${g.msgs.map((m) => `<div class="msg-wrap in"><div class="msg-bubble">${esc(m)}</div></div>`).join("")}
        </div>
        <div style="display:flex;gap:8px;">
          <input class="field-input" id="commBroadcastInp" placeholder="Broadcast announcement to all ${esc(c.name)} groups..." />
          <button class="wa-btn wa-btn-primary" id="commBroadcastBtn">Broadcast</button>
        </div>
      </div>
    `;
    $("#commBroadcastBtn")?.addEventListener("click", () => {
      const txt = $("#commBroadcastInp").value.trim();
      if (!txt) return;
      c.groups[0].msgs.push(`Admin Broadcast: ${txt}`);
      state.activeCommGroupIdx = 0;
      saveState(); renderCommunities();
      toast(`Announcement broadcast to all ${c.groups.length} groups`);
    });
  }

  // =============================================
  // Business Tools
  // =============================================
  $$("[data-biz-tab]").forEach((b) =>
    b.addEventListener("click", () => {
      $$("[data-biz-tab]").forEach((x) => x.classList.remove("is-active"));
      b.classList.add("is-active");
      state.bizTab = b.dataset.bizTab;
      renderBusiness();
    })
  );

  function renderBusiness() {
    const root = $("#businessStageInner");
    if (state.bizTab === "catalog") {
      root.innerHTML = `
        <div class="panel-card">
          <div style="display:flex;align-items:center;gap:12px;margin-bottom:12px;">
            <div class="avatar av-dark">VR</div>
            <div><h2 style="margin:0;">Verde Roast Coffee ✓</h2><small style="color:var(--ink-muted);">42 Market Lane · Mon–Sun 7 AM–8 PM · verderoast.example</small></div>
          </div>
          <p>Tap any item below to send a storefront product inquiry directly inside the Verde Roast Coffee chat thread.</p>
          <div class="catalog-grid">
            ${state.business.catalog.map((p) => `
              <div class="catalog-card">
                <div class="cat-emoji">${p.emoji}</div>
                <strong>${esc(p.name)}</strong>
                <small style="color:var(--ink-muted);">${esc(p.desc)}</small>
                <strong style="color:var(--wa-green-dark);">${esc(p.price)}</strong>
                <button class="wa-btn wa-btn-primary" data-inquire="${esc(p.name)}|${esc(p.price)}">Inquire in Chat</button>
              </div>
            `).join("")}
          </div>
        </div>
      `;
      $$("[data-inquire]", root).forEach((b) => b.addEventListener("click", () => {
        const [name, price] = b.dataset.inquire.split("|");
        const chat = state.chats.find((c) => c.id === "verde-roast");
        chat.messages.push({ id: `inq-${Date.now()}`, dir: "out", sender: "You", time: nowTime(), ts: Date.now(), text: `Hi! I'd like to inquire about *${name}* (${price}) from your catalog.` });
        state.activeChatId = "verde-roast";
        saveState(); switchView("chats");
        toast(`Sent inquiry for ${name}`);
      }));
    } else if (state.bizTab === "automation") {
      root.innerHTML = `
        <div class="panel-card">
          <h2>Automation Tools</h2>
          <p>Configure automated messages and Quick Replies. Message <strong>Verde Roast Coffee</strong> with <code>/hours</code>, <code>/menu</code>, or <code>/shipping</code> to test live!</p>
          <div class="setting-row">
            <div><strong>Greeting Message</strong><small>Sent automatically when new customers message</small></div>
            <label class="wa-switch"><input type="checkbox" id="bizGreetChk"${state.business.greetingEnabled ? " checked" : ""} /><span></span></label>
          </div>
          <textarea class="field-textarea" id="bizGreetTxt" rows="2">${esc(state.business.greetingText)}</textarea>
          <div class="setting-row" style="margin-top:10px;">
            <div><strong>Away Message</strong><small>Auto-replies when you’re closed or busy</small></div>
            <label class="wa-switch"><input type="checkbox" id="bizAwayChk"${state.business.awayEnabled ? " checked" : ""} /><span></span></label>
          </div>
          <textarea class="field-textarea" id="bizAwayTxt" rows="2">${esc(state.business.awayText)}</textarea>
          <button class="wa-btn wa-btn-primary" id="saveBizAutoBtn" style="margin-top:12px;">Save Automation Settings</button>
        </div>
      `;
      $("#saveBizAutoBtn", root).addEventListener("click", () => {
        state.business.greetingEnabled = $("#bizGreetChk", root).checked;
        state.business.awayEnabled = $("#bizAwayChk", root).checked;
        state.business.greetingText = $("#bizGreetTxt", root).value;
        state.business.awayText = $("#bizAwayTxt", root).value;
        saveState();
        toast("Automation rules saved");
      });
    } else {
      const isIn = state.business.payRegion === "in";
      root.innerHTML = `
        <div class="panel-card">
          <h2>WhatsApp Pay (Simulated Demo)</h2>
          <p>In supported regions like India (UPI) and Brazil (debit cards), send and receive money directly inside any chat window.</p>
          <div style="display:flex;gap:8px;margin-bottom:14px;">
            <button class="chip${isIn ? " is-active" : ""}" id="payRegIn">India · UPI</button>
            <button class="chip${!isIn ? " is-active" : ""}" id="payRegBr">Brazil · Debit Card</button>
          </div>
          <div class="drawer-card" style="display:flex;justify-content:space-between;align-items:center;gap:12px;">
            <div>
              <strong style="font-size:1.5rem;">${isIn ? "₹650.00" : "R$ 89,90"}</strong>
              <small style="display:block;color:var(--ink-muted);">${isIn ? "Bank linked via UPI" : "Debit card linked"} · Demo only</small>
            </div>
            <button class="wa-btn wa-btn-primary" id="sendPayBizBtn">Send Demo Payment to Chat</button>
          </div>
        </div>
      `;
      $("#payRegIn", root).addEventListener("click", () => { state.business.payRegion = "in"; renderBusiness(); });
      $("#payRegBr", root).addEventListener("click", () => { state.business.payRegion = "br"; renderBusiness(); });
      $("#sendPayBizBtn", root).addEventListener("click", () => {
        const chat = state.chats.find((c) => c.id === "verde-roast");
        chat.messages.push({ id: `py-${Date.now()}`, dir: "out", sender: "You", time: nowTime(), ts: Date.now(), kind: "pay", amount: isIn ? "₹650.00" : "R$ 89,90", sub: isIn ? "India · UPI Demo" : "Brazil · Debit Card Demo" });
        state.activeChatId = "verde-roast";
        saveState(); switchView("chats");
      });
    }
  }

  // =============================================
  // Linked Devices & Backups
  // =============================================
  const DEVICES = [
    { ico: "💻", name: "Desktop App", sub: "Windows / Mac" },
    { ico: "🌐", name: "WhatsApp Web", sub: "Browser session" },
    { ico: "📲", name: "Tablet", sub: "Synced history" },
    { ico: "📱", name: "Secondary Phone", sub: "Independent session" },
  ];

  function renderDevices() {
    const off = state.phoneOffline;
    $("#simulateOfflineToggle").textContent = off ? "Reconnect primary phone" : "Simulate phone offline";
    $("#linkedDevicesMiniList").innerHTML = DEVICES.map((d) => `
      <div class="chat-row">
        <div class="menu-ico">${d.ico}</div>
        <div class="chat-row-body"><strong>${d.name}</strong><div class="chat-preview">${off ? "Connected independently" : "Active"}</div></div>
      </div>
    `).join("");

    renderDevicesInto($("#devicesStageInner"), true);
  }

  function renderDevicesInto(container, includeGrid) {
    const off = state.phoneOffline;
    container.innerHTML = `${includeGrid ? `
      <div class="panel-card">
        <h2>Multi-Device Sync (Primary + 4 Companion Devices)</h2>
        <p>${off ? "Primary phone is <strong>offline</strong> — all 4 companion devices continue sending and receiving independently!" : "Link up to 4 devices alongside your primary phone."}</p>
        <div class="devices-grid">
          <div class="dev-card${off ? " offline" : ""}">
            <div style="font-size:1.8rem;">📱</div>
            <strong>Primary Phone</strong>
            <div style="font-size:.76rem;color:var(--ink-muted);">Your main device</div>
            <span class="dev-pill">${off ? "Offline" : "Online"}</span>
          </div>
          ${DEVICES.map((d, i) => `
            <div class="dev-card">
              <div style="font-size:1.8rem;">${d.ico}</div>
              <strong>${d.name}</strong>
              <div style="font-size:.76rem;color:var(--ink-muted);">${d.sub} (${i + 1}/4)</div>
              <span class="dev-pill">${off ? "Independent" : "Active"}</span>
            </div>
          `).join("")}
        </div>
      </div>` : ""}
      <div class="panel-card">
        <h3>Cloud Chat Backups</h3>
        <p>Automatically back up chats &amp; media to Google Drive (Android) or iCloud (iOS) with optional end-to-end encryption.</p>
        <div style="display:flex;gap:8px;margin-bottom:12px;flex-wrap:wrap;">
          <button class="chip${state.backupPlatform === "android" ? " is-active" : ""}" data-bp="android">Android · Google Drive</button>
          <button class="chip${state.backupPlatform === "ios" ? " is-active" : ""}" data-bp="ios">iOS · iCloud</button>
        </div>
        <div class="setting-row">
          <div><strong>End-to-End Encrypted Backup</strong><small>Protect cloud copy with your encryption key</small></div>
          <label class="wa-switch"><input type="checkbox" data-bp-e2ee${state.backupE2ee ? " checked" : ""} /><span></span></label>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:12px;flex-wrap:wrap;gap:10px;">
          <small style="color:var(--ink-muted);">Last backup (${state.backupPlatform === "android" ? "Google Drive" : "iCloud"}): <strong>${esc(state.lastBackup)}</strong></small>
          <button class="wa-btn wa-btn-primary" data-bp-run>Back Up Now</button>
        </div>
      </div>
    `;
    $$("[data-bp]", container).forEach((btn) => btn.addEventListener("click", () => {
      state.backupPlatform = btn.dataset.bp;
      saveState();
      renderDevicesInto(container, includeGrid);
    }));
    $("[data-bp-e2ee]", container)?.addEventListener("change", (e) => {
      state.backupE2ee = e.target.checked;
      saveState();
      toast(e.target.checked ? "E2EE backup enabled" : "E2EE backup off");
    });
    $("[data-bp-run]", container)?.addEventListener("click", () => {
      state.lastBackup = `Just now (${nowTime()}) · 186 MB · ${state.backupE2ee ? "E2EE" : "Standard"}`;
      saveState();
      renderDevicesInto(container, includeGrid);
      toast("Backup completed");
    });
  }

  $("#simulateOfflineToggle")?.addEventListener("click", () => {
    state.phoneOffline = !state.phoneOffline;
    saveState(); renderDevices();
    toast(state.phoneOffline ? "Primary phone offline — companion devices stay active" : "Primary phone reconnected");
  });

  // =============================================
  // Settings & Privacy
  // =============================================
  $$("[data-settings-tab]").forEach((b) =>
    b.addEventListener("click", () => {
      $$("[data-settings-tab]").forEach((x) => x.classList.remove("is-active"));
      b.classList.add("is-active");
      state.settingsTab = b.dataset.settingsTab;
      renderSettings();
    })
  );

  function renderSettings() {
    const root = $("#settingsStageInner");
    if (state.settingsTab === "backups") {
      renderDevicesInto(root, false);
      return;
    }
    if (state.settingsTab === "appearance") {
      root.innerHTML = `
        <div class="panel-card">
          <h2>Theme &amp; Accessibility</h2>
          <div class="setting-row">
            <div><strong>Dark Mode</strong><small>Switch between classic light and WhatsApp Web dark theme</small></div>
            <label class="wa-switch"><input type="checkbox" id="setDarkChk"${state.theme === "dark" ? " checked" : ""} /><span></span></label>
          </div>
          <div class="setting-row">
            <div><strong>Reset Demo Workspace</strong><small>Restore default chats, statuses, polls, and privacy settings</small></div>
            <button class="wa-btn wa-btn-danger" id="resetDemoBtn">Reset Demo Data</button>
          </div>
          <div class="setting-row">
            <div><strong>Editorial Overview Page</strong><small>View the formatted 9-section presentation &amp; printable matrix</small></div>
            <a class="wa-btn wa-btn-ghost" href="guide.html">Open Guide</a>
          </div>
        </div>
      `;
      $("#setDarkChk", root).addEventListener("change", (e) => {
        state.theme = e.target.checked ? "dark" : "light";
        applyTheme(); saveState();
      });
      $("#resetDemoBtn", root).addEventListener("click", () => {
        localStorage.removeItem(STORAGE_KEY);
        state = defaultState();
        applyTheme(); switchView("chats");
        toast("Demo workspace reset");
      });
      return;
    }

    root.innerHTML = `
      <div class="panel-card">
        <h2>Privacy &amp; Security</h2>
        <p>Personal messages, calls, photos, and files are <strong>end-to-end encrypted by default</strong> — not even WhatsApp or Meta can access them.</p>
        <div class="setting-row">
          <div><strong>Read Receipts (blue ticks)</strong><small>When off, blue ticks turn grey across all chats</small></div>
          <label class="wa-switch"><input type="checkbox" id="setReadChk"${state.privacy.readReceipts ? " checked" : ""} /><span></span></label>
        </div>
        <div class="setting-row">
          <div><strong>Silence Unknown Callers</strong><small>Prevent spam ringtones; calls still appear in Calls log</small></div>
          <label class="wa-switch"><input type="checkbox" id="setSilenceChk"${state.privacy.silenceUnknown ? " checked" : ""} /><span></span></label>
        </div>
        <div class="setting-row">
          <div><strong>Last Seen &amp; Online</strong><small>Control who sees when you’re online</small></div>
          <select class="field-select" id="setLastSeen" style="width:150px;">
            ${["Everyone", "Contacts", "Nobody"].map((v) => `<option${state.privacy.lastSeen === v ? " selected" : ""}>${v}</option>`).join("")}
          </select>
        </div>
        <div class="setting-row">
          <div><strong>Default Disappearing Timer</strong><small>Auto-delete new messages in newly created chats</small></div>
          <select class="field-select" id="setDisappear" style="width:150px;">
            ${["Off", "24 hours", "7 days", "90 days"].map((v) => `<option${state.privacy.defaultDisappear === v ? " selected" : ""}>${v}</option>`).join("")}
          </select>
        </div>
        <div class="setting-row">
          <div><strong>App Lock</strong><small>Lock the entire app with Face ID / Fingerprint</small></div>
          <button class="wa-btn wa-btn-primary" id="triggerAppLockBtn">Lock App Now</button>
        </div>
      </div>
    `;
    $("#setReadChk", root).addEventListener("change", (e) => { state.privacy.readReceipts = e.target.checked; saveState(); renderActiveChat(); toast(e.target.checked ? "Blue ticks ON" : "Blue ticks hidden"); });
    $("#setSilenceChk", root).addEventListener("change", (e) => { state.privacy.silenceUnknown = e.target.checked; saveState(); renderCalls(); toast(e.target.checked ? "Unknown callers silenced" : "Unknown callers allowed"); });
    $("#setLastSeen", root).addEventListener("change", (e) => { state.privacy.lastSeen = e.target.value; saveState(); renderActiveChat(); });
    $("#setDisappear", root).addEventListener("change", (e) => { state.privacy.defaultDisappear = e.target.value; saveState(); });
    $("#triggerAppLockBtn", root).addEventListener("click", () => { $("#appLockScreen").hidden = false; });
  }

  // Quick prompts inside Meta AI sidebar
  $$("[data-ai-prompt]").forEach((btn) =>
    btn.addEventListener("click", () => {
      const map = {
        image: "Generate a dreamy twilight rooftop greenhouse garden with warm lanterns.",
        summary: "Summarize the latest messages in our thread.",
        debate: "Settle this debate: coffee vs tea for afternoon focus?",
        brainstorm: "Brainstorm 3 creative ideas for a block party.",
      };
      state.activeChatId = "meta-ai";
      switchView("chats");
      sendUserMessage(map[btn.dataset.aiPrompt]);
    })
  );

  // Close menus on outside click
  document.addEventListener("click", (e) => {
    if (!e.target.closest("#attachBtn") && !e.target.closest("#attachMenu")) $("#attachMenu").hidden = true;
    if (!e.target.closest("#formatBtn") && !e.target.closest("#formatTray")) $("#formatTray").hidden = true;
  });

  // Initial boot
  applyTheme();
  updateLiveRoomUI();
  renderChatList();
  renderActiveChat();
  syncSendMicIcon();

  // Auto-open Join modal if user arrived via ?room=CODE invite link
  const invitedCode = new URLSearchParams(window.location.search).get("room");
  if (invitedCode) {
    setTimeout(() => openLiveRoomModal(invitedCode), 250);
  }
})();
