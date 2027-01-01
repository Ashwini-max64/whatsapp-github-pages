(() => {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  // Toast helper
  let toastTimer;
  function showToast(msg) {
    const toast = $("#toast");
    if (!toast) return;
    toast.textContent = msg;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 2400);
  }

  // Safe HTML escape
  function escapeHtml(str) {
    return str.replace(/[&<>"']/g, (ch) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    })[ch]);
  }

  // WhatsApp-style inline formatter
  function formatWhatsAppText(raw) {
    let html = escapeHtml(raw);
    html = html.replace(/`([^`]+)`/g, "<code>$1</code>");
    html = html.replace(/\*([^*]+)\*/g, "<strong>$1</strong>");
    html = html.replace(/_([^_]+)_/g, "<em>$1</em>");
    html = html.replace(/~([^~]+)~/g, "<s>$1</s>");
    html = html.replace(/(@Meta AI|@[A-Za-z0-9_]+)/g, '<span class="mention">$1</span>');
    if (html.startsWith("&gt; ")) {
      return `<span class="reply-quote">${html.slice(5)}</span>`;
    }
    if (html.startsWith("- ")) {
      return `<ul class="mini-list"><li>${html.slice(2)}</li></ul>`;
    }
    if (/^\d+\.\s/.test(html)) {
      return `<ol class="mini-list"><li>${html.replace(/^\d+\.\s/, "")}</li></ol>`;
    }
    return html;
  }

  // Scroll progress bar + active nav/chapter highlighting
  const progressBar = $("#scrollProgressBar");
  const navLinks = $$(".nav-links a");
  const chapterLinks = $$("#chapterNav a");
  const trackedSections = $$("main section[id]").filter((s) =>
    chapterLinks.some((a) => a.dataset.section === s.id)
  );

  function updateScrollState() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
    if (progressBar) progressBar.style.width = `${pct}%`;

    let currentId = trackedSections[0]?.id;
    for (const sec of trackedSections) {
      if (scrollTop >= sec.offsetTop - 160) currentId = sec.id;
    }
    chapterLinks.forEach((a) => a.classList.toggle("is-active", a.dataset.section === currentId));
    navLinks.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === `#${currentId}`));
  }

  window.addEventListener("scroll", updateScrollState, { passive: true });
  updateScrollState();

  // Reveal on scroll
  const revealEls = $$(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  // Mobile Menu
  const mobileMenuBtn = $("#mobileMenuBtn");
  const mobileNav = $("#mobileNav");
  if (mobileMenuBtn && mobileNav) {
    mobileMenuBtn.addEventListener("click", () => {
      const open = mobileNav.hidden;
      mobileNav.hidden = !open;
      mobileMenuBtn.setAttribute("aria-expanded", String(open));
    });
    $$("#mobileNav a").forEach((a) =>
      a.addEventListener("click", () => {
        mobileNav.hidden = true;
        mobileMenuBtn.setAttribute("aria-expanded", "false");
      })
    );
  }

  // Reader Mode Toggle
  const readerModeBtn = $("#readerModeBtn");
  if (readerModeBtn) {
    readerModeBtn.addEventListener("click", () => {
      const isReader = document.body.classList.toggle("reader-mode");
      readerModeBtn.setAttribute("aria-pressed", String(isReader));
      showToast(isReader ? "Reader View enabled — compact summary layout" : "Interactive Showcase View restored");
    });
  }

  // Hero mini voice note toggle
  const heroPlayBtn = $("#heroPlayBtn");
  const heroWave = $("#heroWave");
  const heroSpeedLabel = $("#heroSpeedLabel");
  if (heroPlayBtn && heroWave) {
    const speeds = ["1x", "1.5x", "2x"];
    let spIdx = 1;
    heroPlayBtn.addEventListener("click", () => {
      const playing = heroWave.classList.toggle("is-playing");
      heroPlayBtn.textContent = playing ? "❚❚" : "▶";
    });
    heroSpeedLabel?.addEventListener("click", () => {
      spIdx = (spIdx + 1) % speeds.length;
      heroSpeedLabel.textContent = speeds[spIdx];
    });
  }

  // =============================================
  // Section 1: Core Messaging Lab
  // =============================================
  const chatInput = $("#chatInput");
  const chatComposer = $("#chatComposer");
  const chatLabMessages = $("#chatLabMessages");
  const sampleReaction = $("#sampleReaction");
  const editableSampleText = $("#editableSampleText");
  const editedLabel = $("#editedLabel");
  const editSampleBtn = $("#editSampleBtn");
  const editTimerChip = $("#editTimerChip");

  // Countdown for 15-min edit window demo
  let editSecs = 14 * 60 + 58;
  setInterval(() => {
    if (editSecs > 0) editSecs -= 1;
    const m = Math.floor(editSecs / 60);
    const s = String(editSecs % 60).padStart(2, "0");
    if (editTimerChip) editTimerChip.textContent = `Edit window: ${m}:${s}`;
  }, 1000);

  // Emoji reactions on sample outgoing bubble
  $$(".emoji-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!sampleReaction) return;
      const emoji = btn.dataset.react;
      sampleReaction.textContent = `${emoji} 1`;
      sampleReaction.hidden = false;
      showToast(`Reacted with ${emoji}`);
    });
  });

  // Edit sample message (15-min edit feature)
  let editMode = false;
  editSampleBtn?.addEventListener("click", () => {
    if (!chatInput || !editableSampleText || !editedLabel) return;
    editMode = true;
    chatInput.value = "Updated inside the 15-min window: *ship_v2* is live!";
    chatInput.focus();
    showToast("Editing message — press Send to update");
  });

  // Formatting toolbar buttons
  $$(".format-toolbar button").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!chatInput) return;
      const wrap = btn.dataset.wrap;
      const prefix = btn.dataset.prefix;
      const start = chatInput.selectionStart ?? chatInput.value.length;
      const end = chatInput.selectionEnd ?? chatInput.value.length;
      const selected = chatInput.value.slice(start, end) || "text";
      if (wrap) {
        const replacement = `${wrap}${selected}${wrap}`;
        chatInput.setRangeText(replacement, start, end, "end");
      } else if (prefix) {
        chatInput.value = `${prefix}${chatInput.value || "Item"}`;
      }
      chatInput.focus();
    });
  });

  chatComposer?.addEventListener("submit", (e) => {
    e.preventDefault();
    const raw = chatInput.value.trim();
    if (!raw) return;
    const formatted = formatWhatsAppText(raw);

    if (editMode && editableSampleText && editedLabel) {
      editableSampleText.innerHTML = formatted;
      editedLabel.hidden = false;
      editMode = false;
      chatInput.value = "";
      showToast("Message edited within the 15-minute window");
      return;
    }

    const row = document.createElement("div");
    row.className = "msg-row msg-row-out";
    const now = new Date();
    const time = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    row.innerHTML = `
      <div class="bubble bubble-out">
        <span class="msg-text">${formatted}</span>
        <span class="bubble-meta">${time} <span class="ticks ticks-read">✓✓</span></span>
      </div>
    `;
    chatLabMessages.appendChild(row);
    chatLabMessages.scrollTop = chatLabMessages.scrollHeight;
    chatInput.value = "";
  });

  // Voice Note Player (1x, 1.5x, 2x)
  const voiceBarsContainer = $("#voiceLabBars");
  const voicePlayBtn = $("#voiceLabPlayBtn");
  const voiceSpeedBtn = $("#voiceSpeedBtn");
  const voiceElapsed = $("#voiceElapsed");

  if (voiceBarsContainer) {
    const heights = [38, 64, 92, 52, 78, 100, 46, 68, 86, 40, 74, 95, 58, 44, 82, 62, 90, 48, 70, 54, 84, 42, 66, 36];
    heights.forEach((h) => {
      const sp = document.createElement("span");
      sp.style.height = `${h}%`;
      voiceBarsContainer.appendChild(sp);
    });
  }

  const voiceBars = $$("#voiceLabBars span");
  const playbackSpeeds = [1, 1.5, 2];
  let speedIndex = 0;
  let voicePlaying = false;
  let voiceProgress = 0; // 0..24 seconds
  let voiceTimer = null;

  function renderVoiceUI() {
    const idx = Math.floor((voiceProgress / 24) * voiceBars.length);
    voiceBars.forEach((b, i) => b.classList.toggle("is-played", i < idx));
    if (voiceElapsed) voiceElapsed.textContent = `0:${String(Math.floor(voiceProgress)).padStart(2, "0")}`;
  }

  function stopVoice() {
    voicePlaying = false;
    clearInterval(voiceTimer);
    if (voicePlayBtn) {
      voicePlayBtn.innerHTML = `<svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true"><path d="M3 2l9 5-9 5V2z"/></svg>`;
    }
  }

  voicePlayBtn?.addEventListener("click", () => {
    if (voicePlaying) {
      stopVoice();
      return;
    }
    if (voiceProgress >= 24) voiceProgress = 0;
    voicePlaying = true;
    voicePlayBtn.innerHTML = `<svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true"><rect x="2.5" y="2" width="3.2" height="10" rx="1"/><rect x="8.3" y="2" width="3.2" height="10" rx="1"/></svg>`;
    voiceTimer = setInterval(() => {
      voiceProgress += 0.2 * playbackSpeeds[speedIndex];
      if (voiceProgress >= 24) {
        voiceProgress = 24;
        renderVoiceUI();
        stopVoice();
        return;
      }
      renderVoiceUI();
    }, 200);
  });

  voiceSpeedBtn?.addEventListener("click", () => {
    speedIndex = (speedIndex + 1) % playbackSpeeds.length;
    const sp = playbackSpeeds[speedIndex];
    voiceSpeedBtn.textContent = `${sp}x`;
    showToast(`Voice note speed set to ${sp}x`);
  });

  // Circular 60-second video message preview
  const videoCircleBtn = $("#videoCircleBtn");
  const videoRingFg = $("#videoRingFg");
  const videoCircleLabel = $("#videoCircleLabel");
  let videoRunning = false;
  let videoSec = 60;
  let videoTimer = null;
  const circumference = 276.46;

  videoCircleBtn?.addEventListener("click", () => {
    if (videoRunning) {
      clearInterval(videoTimer);
      videoRunning = false;
      return;
    }
    videoRunning = true;
    videoSec = 0;
    videoTimer = setInterval(() => {
      videoSec += 2;
      if (videoSec >= 60) {
        videoSec = 60;
        clearInterval(videoTimer);
        videoRunning = false;
      }
      const offset = circumference - (videoSec / 60) * circumference;
      if (videoRingFg) videoRingFg.style.strokeDashoffset = String(offset);
      if (videoCircleLabel) videoCircleLabel.textContent = `0:${String(videoSec).padStart(2, "0")}`;
    }, 120);
  });

  // =============================================
  // Section 2: Voice & Video Calling
  // =============================================
  const callStage = $("#callStage");
  const toggleSpotlightBtn = $("#toggleSpotlightBtn");
  const toggleScreenShareBtn = $("#toggleScreenShareBtn");
  const togglePipBtn = $("#togglePipBtn");
  const screenShareOverlay = $("#screenShareOverlay");
  const pipFloat = $("#pipFloat");
  const expandPipBtn = $("#expandPipBtn");
  const copyCallLinkBtn = $("#copyCallLinkBtn");
  const copyCallLinkLabel = $("#copyCallLinkLabel");

  toggleSpotlightBtn?.addEventListener("click", () => {
    const on = callStage.classList.toggle("spotlight-on");
    toggleSpotlightBtn.classList.toggle("is-active", on);
    toggleSpotlightBtn.setAttribute("aria-pressed", String(on));
  });

  toggleScreenShareBtn?.addEventListener("click", () => {
    const showing = screenShareOverlay.hidden;
    screenShareOverlay.hidden = !showing;
    toggleScreenShareBtn.classList.toggle("is-active", showing);
    toggleScreenShareBtn.setAttribute("aria-pressed", String(showing));
  });

  function setPip(open) {
    pipFloat.hidden = !open;
    togglePipBtn.classList.toggle("is-active", open);
    togglePipBtn.setAttribute("aria-pressed", String(open));
  }

  togglePipBtn?.addEventListener("click", () => setPip(pipFloat.hidden));
  expandPipBtn?.addEventListener("click", () => setPip(false));

  copyCallLinkBtn?.addEventListener("click", async () => {
    const sampleUrl = "https://call.whatsapp.example/weekly-product-sync";
    try {
      await navigator.clipboard.writeText(sampleUrl);
    } catch {
      // Clipboard may be blocked in non-HTTPS contexts
    }
    if (copyCallLinkLabel) copyCallLinkLabel.textContent = "Link Copied!";
    showToast("Sample call link copied to clipboard");
    setTimeout(() => {
      if (copyCallLinkLabel) copyCallLinkLabel.textContent = "Copy Call Link";
    }, 2000);
  });

  // Start call stage in spotlight mode
  callStage?.classList.add("spotlight-on");

  // =============================================
  // Section 3: Media, HD Slider, Docs & Location
  // =============================================
  const compareRange = $("#compareRange");
  const compareCompressedWrap = $("#compareCompressedWrap");
  const compareDivider = $("#compareDivider");

  compareRange?.addEventListener("input", () => {
    const val = Number(compareRange.value);
    if (compareCompressedWrap) compareCompressedWrap.style.clipPath = `inset(0 0 0 ${val}%)`;
    if (compareDivider) compareDivider.style.left = `${val}%`;
  });

  // Built-in editor overlay toggles
  const overlayMap = {
    crop: "#ovCrop",
    draw: "#ovDraw",
    sticker: "#ovSticker",
    text: "#ovText",
  };
  $$(".editor-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      const target = $(overlayMap[chip.dataset.overlay]);
      if (!target) return;
      const active = chip.classList.toggle("is-active");
      target.hidden = !active;
    });
  });

  // Document capacity selector
  const capacityText = $("#capacityText");
  const capacityNote = $("#capacityNote");
  const capacityFill = $("#capacityFill");
  $$("#fileList .file-item").forEach((item) => {
    item.addEventListener("click", () => {
      $$("#fileList .file-item").forEach((el) => el.classList.remove("is-selected"));
      item.classList.add("is-selected");
      if (capacityText) capacityText.textContent = `${item.dataset.size} of 2 GB limit`;
      if (capacityNote) capacityNote.textContent = item.dataset.note;
      if (capacityFill) capacityFill.style.width = `${item.dataset.pct}%`;
    });
  });

  // Location duration selector
  const locStatusPill = $("#locStatusPill");
  const livePulseOuter = $("#livePulseOuter");
  const livePulseInner = $("#livePulseInner");
  $$(".loc-pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      $$(".loc-pill").forEach((p) => p.classList.remove("is-active"));
      pill.classList.add("is-active");
      const mode = pill.dataset.loc;
      const isStatic = mode === "static";
      if (locStatusPill) locStatusPill.textContent = isStatic ? "Static Pin" : `Live · ${mode}`;
      if (livePulseOuter) livePulseOuter.style.display = isStatic ? "none" : "block";
      if (livePulseInner) livePulseInner.style.display = isStatic ? "none" : "block";
    });
  });

  $("#saveVcardBtn")?.addEventListener("click", () => {
    showToast("Opened chat preview with Nisha Rao (vCard)");
  });

  // =============================================
  // Section 4: Status & Channels
  // =============================================
  $$(".social-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      const target = tab.dataset.socialTab;
      $$(".social-tab").forEach((t) => {
        const active = t === tab;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", String(active));
      });
      $("#panel-status").hidden = target !== "status";
      $("#panel-channels").hidden = target !== "channels";
    });
  });

  const stories = [
    {
      author: "Ananya · 2h ago",
      expires: "Expires in 22h",
      tag: "Text Status",
      quote: "“Coffee taste test at the new studio before sunset ☕✨”",
      bg: "linear-gradient(145deg, #0c3b2e, #125845)",
    },
    {
      author: "Kabir · 6h ago",
      expires: "Expires in 18h",
      tag: "Photo / Video Status",
      quote: "“Ridge trail fog clearing right at the lookout point 🏔️”",
      bg: "linear-gradient(145deg, #1b365d, #235789)",
    },
    {
      author: "Elena · 11h ago",
      expires: "Expires in 13h",
      tag: "GIF Status",
      quote: "“Friday prototype shipped! Weekend officially starts now 🎉”",
      bg: "linear-gradient(145deg, #5a2a3f, #8f3b58)",
    },
  ];
  let storyIdx = 0;

  function renderStory(index) {
    storyIdx = (index + stories.length) % stories.length;
    const s = stories[storyIdx];
    $("#storyAuthor").textContent = s.author;
    $("#storyExpires").textContent = s.expires;
    $("#storyTag").textContent = s.tag;
    $("#storyQuote").textContent = s.quote;
    $("#storyViewer").style.background = s.bg;
    $$(".story-ring").forEach((r, i) => r.classList.toggle("is-active", i === storyIdx));
    [0, 1, 2].forEach((i) => {
      const fill = $(`#spFill${i}`);
      if (fill) fill.style.width = i <= storyIdx ? "100%" : "0%";
    });
  }

  $$(".story-ring").forEach((r) =>
    r.addEventListener("click", () => renderStory(Number(r.dataset.story)))
  );
  $("#prevStoryBtn")?.addEventListener("click", () => renderStory(storyIdx - 1));
  $("#nextStoryBtn")?.addEventListener("click", () => renderStory(storyIdx + 1));
  renderStory(0);

  // Status privacy selector
  $$("[data-status-priv]").forEach((btn) => {
    btn.addEventListener("click", () => {
      $$("[data-status-priv]").forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      $("#statusPrivReadout").textContent = `Visible to: ${btn.dataset.statusPriv} · auto-deletes after 24 hours`;
    });
  });

  // Channel follow toggle + Poll voting + Reactions
  const followBtn = $("#followChannelBtn");
  followBtn?.addEventListener("click", () => {
    const isOff = followBtn.classList.toggle("not-following");
    followBtn.textContent = isOff ? "+ Follow" : "Following";
  });

  const pollVotes = [58, 27, 15];
  let userVote = null;
  $$("#channelPoll .poll-option").forEach((opt) => {
    opt.addEventListener("click", () => {
      const idx = Number(opt.dataset.option);
      if (userVote !== null) pollVotes[userVote] -= 4;
      userVote = idx;
      pollVotes[idx] += 4;
      const total = pollVotes.reduce((a, b) => a + b, 0);
      $$("#channelPoll .poll-option").forEach((el, i) => {
        const pct = Math.round((pollVotes[i] / total) * 100);
        el.classList.toggle("is-voted", i === idx);
        el.querySelector(".poll-fill").style.width = `${pct}%`;
        el.querySelector(".poll-pct").textContent = `${pct}%`;
      });
    });
  });

  $$(".channel-reactions .react-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      const reacted = chip.classList.toggle("is-reacted");
      const base = Number(chip.dataset.count);
      chip.querySelector("span").textContent = (reacted ? base + 1 : base).toLocaleString();
    });
  });

  // =============================================
  // Section 5: Communities Explorer
  // =============================================
  const communities = {
    school: {
      icon: "🏫",
      title: "Oakridge School Community",
      members: "480 members · 4 groups",
      groups: [
        {
          name: "Announcements",
          type: "Central Broadcast",
          count: "480 members",
          desc: "One central channel where school admins broadcast schedules, reminders, and campus alerts to every parent and student at once.",
          messages: [
            "Admin: Science fair setup begins Friday at 3:30 PM in the main hall.",
            "Admin: Bus route #4 returns 20 minutes early next Tuesday.",
          ],
        },
        {
          name: "Grade 10 Parents",
          type: "Grade-Level Group",
          count: "142 members",
          desc: "Coordinate homework schedules, field trip forms, and teacher conference slots for Grade 10 families.",
          messages: [
            "Priya: Did anyone grab a copy of the chemistry lab checklist?",
            "Sam: Uploaded the PDF right above — see you at parent night!",
          ],
        },
        {
          name: "Grade 11 Students",
          type: "Grade-Level Group",
          count: "128 members",
          desc: "Study notes, exam prep reminders, and project group coordination for Grade 11.",
          messages: [
            "Jordan: History revision call link drops at 7 PM tonight.",
          ],
        },
        {
          name: "Robotics & Debate Club",
          type: "Extracurricular Group",
          count: "64 members",
          desc: "Club updates, workshop photos, and regional competition travel details.",
          messages: [
            "Coach Lin: Bring soldering kits for Wednesday’s build sprint.",
          ],
        },
      ],
    },
    neighborhood: {
      icon: "🏘️",
      title: "Maple St. Neighbors",
      members: "210 members · 3 groups",
      groups: [
        {
          name: "Announcements",
          type: "Central Broadcast",
          count: "210 members",
          desc: "Block-wide notices for water maintenance, street cleaning, and seasonal community events.",
          messages: ["Admin: Saturday farmers market opens at 8 AM on Pine Plaza."],
        },
        {
          name: "Garden & Tool Share",
          type: "Interest Group",
          count: "58 members",
          desc: "Borrow ladders, swap herb cuttings, and organize spring courtyard planting.",
          messages: ["Marco: Two spare pruning shears available this weekend!"],
        },
        {
          name: "Local Recommendations",
          type: "General Group",
          count: "165 members",
          desc: "Trusted electricians, cafes, pediatricians, and weekend family outings.",
          messages: ["Hana: The new bakery on 4th sells warm sourdough at 7 AM."],
        },
      ],
    },
    work: {
      icon: "🏢",
      title: "Harbor Studio Hub",
      members: "96 members · 3 groups",
      groups: [
        {
          name: "Announcements",
          type: "Central Broadcast",
          count: "96 members",
          desc: "Leadership updates, town hall call links, and milestone celebrations reaching all teams.",
          messages: ["Admin: Q3 product launch retrospective scheduled Thursday 10 AM."],
        },
        {
          name: "Design & Research",
          type: "Team Group",
          count: "28 members",
          desc: "Quick prototype feedback, usability clips, and design token notes.",
          messages: ["Tara: Pinned the updated typography spec for mobile."],
        },
        {
          name: "Engineering Ops",
          type: "Team Group",
          count: "42 members",
          desc: "Release windows, incident alerts, and cross-platform QA sign-offs.",
          messages: ["Dev: Staging APK uploaded — ready for smoke testing."],
        },
      ],
    },
  };

  let activeComm = "school";
  let activeGroupIdx = 0;

  function renderCommunity() {
    const c = communities[activeComm];
    $(".umbrella-icon").textContent = c.icon;
    $("#commTitle").textContent = c.title;
    $("#commMembers").textContent = c.members;

    const branches = $("#commBranches");
    branches.innerHTML = "";
    c.groups.forEach((g, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `branch-btn${idx === activeGroupIdx ? " is-active" : ""}`;
      btn.innerHTML = `
        <div><strong>${g.name}</strong><span>${g.count}</span></div>
        ${idx === 0 ? '<span class="branch-badge">All</span>' : ""}
      `;
      btn.addEventListener("click", () => {
        activeGroupIdx = idx;
        renderCommunity();
      });
      branches.appendChild(btn);
    });

    const g = c.groups[activeGroupIdx];
    $("#commGroupType").textContent = g.type;
    $("#commGroupName").textContent = g.name;
    $("#commGroupCount").textContent = g.count;
    $("#commGroupDesc").textContent = g.desc;

    const msgBox = $("#commMessages");
    msgBox.innerHTML = "";
    g.messages.forEach((m) => {
      const b = document.createElement("div");
      b.className = "bubble bubble-in";
      b.textContent = m;
      msgBox.appendChild(b);
    });
  }

  $$(".preset-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      $$(".preset-tab").forEach((t) => t.classList.remove("is-active"));
      tab.classList.add("is-active");
      activeComm = tab.dataset.community;
      activeGroupIdx = 0;
      $("#broadcastFeedback").textContent = "";
      renderCommunity();
    });
  });

  $("#sendBroadcastBtn")?.addEventListener("click", () => {
    const c = communities[activeComm];
    const update = "Admin broadcast: Reminder — check pinned details inside the Announcements channel!";
    c.groups[0].messages.push(update);
    activeGroupIdx = 0;
    renderCommunity();
    $("#broadcastFeedback").textContent = `Delivered across all ${c.groups.length} groups`;
    showToast(`Announcement broadcast to ${c.title}`);
  });

  renderCommunity();

  // =============================================
  // Section 6: Privacy & Security Controls
  // =============================================
  const toggleReadReceipts = $("#toggleReadReceipts");
  const toggleSilenceCalls = $("#toggleSilenceCalls");
  const toggleHidePresence = $("#toggleHidePresence");
  const previewTicks = $("#previewTicks");
  const silencedCallBanner = $("#silencedCallBanner");
  const previewPresence = $("#previewPresence");
  const previewTimerBadge = $("#previewTimerBadge");

  toggleReadReceipts?.addEventListener("change", () => {
    const on = toggleReadReceipts.checked;
    previewTicks.className = on ? "ticks ticks-read" : "ticks ticks-sent";
    showToast(on ? "Read receipts enabled (blue ticks)" : "Read receipts hidden (grey ticks)");
  });

  toggleSilenceCalls?.addEventListener("change", () => {
    silencedCallBanner.hidden = !toggleSilenceCalls.checked;
  });

  toggleHidePresence?.addEventListener("change", () => {
    previewPresence.textContent = toggleHidePresence.checked
      ? "Last Seen & Online hidden · Contacts only"
      : "Online · Last seen today at 14:22";
  });

  $$("[data-timer]").forEach((btn) => {
    btn.addEventListener("click", () => {
      $$("[data-timer]").forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      const val = btn.dataset.timer;
      previewTimerBadge.textContent = val === "Off" ? "Timer off" : `⏱ ${val}`;
    });
  });

  // View Once demo
  const openViewOnceBtn = $("#openViewOnceBtn");
  const resetViewOnceBtn = $("#resetViewOnceBtn");
  const voTitle = $("#voTitle");
  const voSub = $("#voSub");
  let voOpened = false;

  openViewOnceBtn?.addEventListener("click", () => {
    if (voOpened) return;
    voOpened = true;
    voTitle.textContent = "Opened · Media deleted";
    voSub.textContent = "Disappeared after viewing · Screenshots blocked";
    openViewOnceBtn.querySelector(".vo-icon").textContent = "◯";
    resetViewOnceBtn.hidden = false;
    showToast("View Once photo viewed and removed");
  });

  resetViewOnceBtn?.addEventListener("click", () => {
    voOpened = false;
    voTitle.textContent = "View Once Photo";
    voSub.textContent = "Tap to open · Screenshots blocked";
    openViewOnceBtn.querySelector(".vo-icon").textContent = "①";
    resetViewOnceBtn.hidden = true;
  });

  // Chat Lock folder demo
  const secretCodeInput = $("#secretCodeInput");
  const unlockCodeBtn = $("#unlockCodeBtn");
  const unlockBioBtn = $("#unlockBioBtn");
  const relockBtn = $("#relockBtn");
  const lockStateLocked = $("#lockStateLocked");
  const lockStateOpen = $("#lockStateOpen");
  const lockIconGlyph = $("#lockIconGlyph");
  const lockError = $("#lockError");

  function setUnlocked(open) {
    lockStateLocked.hidden = open;
    lockStateOpen.hidden = !open;
    lockIconGlyph.textContent = open ? "🔓" : "🔒";
    lockError.textContent = "";
    if (!open && secretCodeInput) secretCodeInput.value = "";
  }

  unlockCodeBtn?.addEventListener("click", () => {
    if (secretCodeInput.value.trim() === "2027") {
      setUnlocked(true);
      showToast("Locked Chats folder unlocked");
    } else {
      lockError.textContent = "Demo secret code is 2027 — try again or click Face ID.";
    }
  });

  unlockBioBtn?.addEventListener("click", () => {
    setUnlocked(true);
    showToast("Biometric unlock simulated");
  });

  relockBtn?.addEventListener("click", () => setUnlocked(false));

  // =============================================
  // Section 7: Meta AI Interactive Preview
  // =============================================
  const aiThread = $("#aiThread");
  const aiSamples = {
    image: {
      prompt: "@Meta AI generate a dreamy twilight rooftop greenhouse garden with warm lanterns.",
      html: `
        <span class="ai-badge">✨ Meta AI</span>
        <p>Here is a concept for your rooftop greenhouse garden at twilight:</p>
        <img src="assets/meta-ai-garden.jpg" alt="Illustration of a serene rooftop greenhouse garden at twilight with warm amber paper lanterns" class="ai-generated-img" />
      `,
    },
    summary: {
      prompt: "@Meta AI summarize the last 42 messages in our trip group.",
      html: `
        <span class="ai-badge">✨ Meta AI</span>
        <p>Quick recap of the unread thread:</p>
        <ul>
          <li><strong>Train timing:</strong> Majority voted for the 8:15 AM express departure.</li>
          <li><strong>Stay:</strong> Harbor guesthouse confirmed for 6 guests.</li>
          <li><strong>Packing:</strong> Maya is bringing camera gear; Kabir handles snacks.</li>
        </ul>
      `,
    },
    debate: {
      prompt: "@Meta AI settle this debate: is coffee or tea better for afternoon focus?",
      html: `
        <span class="ai-badge">✨ Meta AI</span>
        <p>Depends on the kind of focus you want:</p>
        <ul>
          <li><strong>Coffee:</strong> Faster alertness spike — best before 2 PM so sleep stays intact.</li>
          <li><strong>Green/Black Tea:</strong> Combines caffeine with L-theanine for steadier, calmer concentration.</li>
        </ul>
      `,
    },
    brainstorm: {
      prompt: "@Meta AI brainstorm 3 creative themes for our neighborhood block party.",
      html: `
        <span class="ai-badge">✨ Meta AI</span>
        <p>Three low-budget ideas everyone can join:</p>
        <ul>
          <li><strong>Lantern Potluck &amp; Swap:</strong> Bring one dish + one gently used book or plant.</li>
          <li><strong>Retro Board Game Alley:</strong> Folding tables under string lights with mini tournaments.</li>
          <li><strong>Sunset Acoustic Jam:</strong> Open mic corner for local musicians and kids.</li>
        </ul>
      `,
    },
  };

  function renderAiPair(promptText, replyHtml) {
    aiThread.innerHTML = `
      <div class="ai-user-msg">${formatWhatsAppText(promptText)}</div>
      <div class="ai-bot-msg">${replyHtml}</div>
    `;
  }

  $$(".ai-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      $$(".ai-chip").forEach((c) => c.classList.remove("is-active"));
      chip.classList.add("is-active");
      const entry = aiSamples[chip.dataset.aiPrompt];
      if (entry) renderAiPair(entry.prompt, entry.html);
    });
  });

  $("#aiCustomForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const input = $("#aiCustomInput");
    const q = input.value.trim();
    if (!q) return;
    renderAiPair(
      `@Meta AI ${q}`,
      `<span class="ai-badge">✨ Meta AI · Preview</span><p>In WhatsApp, typing <code>@Meta AI</code> sends <strong>“${escapeHtml(q)}”</strong> right inside your chat or search bar to generate answers, summaries, or custom artwork without switching apps.</p>`
    );
    input.value = "";
  });

  // =============================================
  // Section 8: Multi-Device & Backups
  // =============================================
  const simulateOfflineBtn = $("#simulateOfflineBtn");
  const primaryDeviceNode = $("#primaryDeviceNode");
  const primaryDevState = $("#primaryDevState");
  const primaryDot = $("#primaryDot");
  const syncHeadline = $("#syncHeadline");
  const linkedPills = $$(".linked-node .dev-pill");

  simulateOfflineBtn?.addEventListener("click", () => {
    const offline = primaryDeviceNode.classList.toggle("is-offline");
    simulateOfflineBtn.setAttribute("aria-pressed", String(offline));
    simulateOfflineBtn.textContent = offline ? "Bring primary phone back online" : "Simulate primary phone offline";
    primaryDevState.textContent = offline ? "Offline · No signal" : "Online";
    primaryDot.classList.toggle("is-offline", offline);
    syncHeadline.textContent = offline
      ? "Primary phone offline · All 4 companion devices stay connected independently"
      : "Primary phone online · All 4 linked devices synced";
    linkedPills.forEach((p) => {
      p.textContent = offline ? "Connected independently" : "Active";
    });
  });

  const backupDesc = $("#backupDesc");
  const toggleE2eeBackup = $("#toggleE2eeBackup");
  const e2eeBackupLabel = $("#e2eeBackupLabel");
  let activePlatform = "android";

  function updateBackupCopy() {
    const provider = activePlatform === "android" ? "Google Drive" : "iCloud";
    const osName = activePlatform === "android" ? "Android" : "iOS";
    const enc = toggleE2eeBackup.checked
      ? "protected with <strong>end-to-end encryption</strong>."
      : "standard cloud storage (optional E2EE encryption turned off).";
    backupDesc.innerHTML = `${osName} chats and media back up automatically to <strong>${provider}</strong> — ${enc}`;
    e2eeBackupLabel.textContent = toggleE2eeBackup.checked ? "Enabled" : "Off";
  }

  $$("[data-platform]").forEach((btn) => {
    btn.addEventListener("click", () => {
      $$("[data-platform]").forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      activePlatform = btn.dataset.platform;
      updateBackupCopy();
    });
  });
  toggleE2eeBackup?.addEventListener("change", updateBackupCopy);

  // =============================================
  // Section 9: Business & Payments
  // =============================================
  $$(".cat-add-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = btn.dataset.item;
      $("#catalogToast").innerHTML = `Inquiry draft created for <strong>${escapeHtml(item)}</strong> inside chat with Verde Roast Coffee.`;
      showToast(`Added "${item}" inquiry preview`);
    });
  });

  const autoCopy = {
    greeting: {
      label: "Automated Greeting Message",
      text: "Welcome to Verde Roast! 👋 Ask about today’s single-origin beans, store hours, or local delivery.",
    },
    away: {
      label: "Automated Away Message",
      text: "Thanks for reaching out! We’re closed until 7:00 AM tomorrow and will reply first thing in the morning.",
    },
    quick: {
      label: "Quick Reply Shortcut · /hours",
      text: "We’re open Mon–Sun from 7:00 AM to 8:00 PM at 42 Market Lane. Walk-ins and pickups welcome!",
    },
  };

  $$("[data-auto]").forEach((btn) => {
    btn.addEventListener("click", () => {
      $$("[data-auto]").forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      const entry = autoCopy[btn.dataset.auto];
      $("#autoPreview").innerHTML = `
        <span class="auto-label">${entry.label}</span>
        <div class="bubble bubble-in">${entry.text}</div>
      `;
    });
  });

  const payConfig = {
    in: {
      note: "Supported region · India via UPI",
      amount: "₹650.00",
      sub: "Bank account linked via UPI · In-chat transfer",
    },
    br: {
      note: "Supported region · Brazil via debit card",
      amount: "R$ 89,90",
      sub: "Debit card linked securely · In-chat transfer",
    },
  };

  let payRegion = "in";
  const payDemoBtn = $("#payDemoBtn");

  $$("[data-pay]").forEach((btn) => {
    btn.addEventListener("click", () => {
      $$("[data-pay]").forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      payRegion = btn.dataset.pay;
      const cfg = payConfig[payRegion];
      $("#payRegionNote").textContent = cfg.note;
      $("#payAmount").textContent = cfg.amount;
      $("#paySub").textContent = cfg.sub;
      payDemoBtn.textContent = "Simulate Send";
    });
  });

  payDemoBtn?.addEventListener("click", () => {
    const amt = payConfig[payRegion].amount;
    payDemoBtn.textContent = "✓ Sent (Demo)";
    showToast(`Simulated in-chat transfer of ${amt}`);
  });

  // Print / Save PDF
  $("#printGuideBtn")?.addEventListener("click", () => window.print());
})();
