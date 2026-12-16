/**
 * ChatMessages / Pal Assistant — Vanilla JS UI Component (/components/ui/chat-messages.js)
 * Portfolio-themed preset-guided chatbot with custom Pal Assistant logo,
 * animated messages, typing indicator, replay control, and direct Resume / Profile PDF downloads.
 */
(function () {
  "use strict";

  /* Distinctive custom Pal Assistant visor + "P" monogram geometric logo */
  var SVG_PAL_LOGO =
    '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<rect x="3.5" y="5.5" width="17" height="13" rx="5.5" />' +
    '<path d="M9 14.5V9.2h2.9a2.1 2.1 0 0 1 0 4.2H9" />' +
    '<circle cx="15.7" cy="11.8" r="1.15" fill="currentColor" stroke="none" />' +
    '<path d="M12 5.5V3" />' +
    '<circle cx="12" cy="2.6" r="0.9" fill="currentColor" stroke="none" />' +
    "</svg>";

  var SVG_REPLAY =
    '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>' +
    "</svg>";

  var SVG_LOCK =
    '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>' +
    "</svg>";

  var SVG_FILE =
    '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/>' +
    "</svg>";

  var SVG_DOWNLOAD =
    '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>' +
    "</svg>";

  var SVG_CLOSE =
    '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>' +
    "</svg>";

  function getKnowledge() {
    return (
      window.PAL_ASSISTANT_DATA || {
        assistant: { name: "Pal Assistant", subtitle: "Always here to help" },
        profile: {
          name: "Dhyey Khanpara",
          headline: "Full Stack Developer | DevSecOps Engineer | Cloud",
          location: "Ahmedabad, Gujarat",
          email: "dhyey2112004@gmail.com",
          phone: "+91 97377 94277",
          website: "https://dhyeyportfolio.vercel.app",
          summary: "Full Stack Developer building responsive, scalable web applications.",
          socials: [],
        },
        attachments: [],
        skills: {},
        experience: [],
        education: [],
        featuredProjects: [],
        certifications: { highlights: [], claudeBadges: [] },
        quickPrompts: [],
        introMessages: [],
      }
    );
  }

  function findAttachment(id) {
    var list = getKnowledge().attachments || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
    }
    return null;
  }

  function getAllProjects() {
    var kb = getKnowledge();
    var merged = [];
    var seen = {};
    var i;

    var fp = kb.featuredProjects || [];
    for (i = 0; i < fp.length; i++) {
      merged.push(fp[i]);
      seen[fp[i].name.toLowerCase()] = true;
    }

    if (Array.isArray(window.PROJECTS)) {
      for (i = 0; i < window.PROJECTS.length; i++) {
        var p = window.PROJECTS[i];
        var key = String(p.title || "").toLowerCase();
        if (!seen[key]) {
          merged.push({
            name: p.title,
            stack: p.tech || [],
            summary: p.description,
            url: p.link || "/projects",
          });
          seen[key] = true;
        }
      }
    } else {
      var extraNames = [
        { name: "Suchi Tracker", stack: ["HTML", "CSS", "JS", "MySQL"], summary: "Aadhaar-linked real-time student verification & educational equity platform.", url: "/projects" },
        { name: "Cyber Security Dashboard", stack: ["Python", "Flask", "JS"], summary: "Interactive visualization dashboard monitoring cyber alerts & security status.", url: "/projects" },
        { name: "FraudGuard", stack: ["Python", "Machine Learning", "Flask", "PostgreSQL"], summary: "UPI fraud detection & prevention web app powered by ML anomaly models.", url: "/projects" },
        { name: "Configrator", stack: ["Next.js", "Node.js", "MongoDB"], summary: "Dynamic pricing calculator & architectural workspace configuration tool.", url: "/projects" },
        { name: "FlipBook Make", stack: ["JavaScript", "HTML5", "Tailwind CSS"], summary: "Interactive 3D page-turning PDF viewer & flipbook publishing web app.", url: "/projects" },
        { name: "LuphSync", stack: ["React", "WebSockets", "Node.js"], summary: "Collaborative shared whiteboard for real-time team brainstorming.", url: "/projects" },
        { name: "VoteSphere", stack: ["Solidity", "Next.js", "Polygon", "IPFS"], summary: "Decentralized voting dApp with smart contracts & transparent governance.", url: "/projects" },
      ];
      for (i = 0; i < extraNames.length; i++) {
        if (!seen[extraNames[i].name.toLowerCase()]) {
          merged.push(extraNames[i]);
        }
      }
    }
    return merged;
  }

  function resolvePromptReply(promptObjOrQuery) {
    var kb = getKnowledge();
    var p = kb.profile;
    var id = typeof promptObjOrQuery === "object" && promptObjOrQuery ? promptObjOrQuery.id : "";
    var q =
      typeof promptObjOrQuery === "object" && promptObjOrQuery
        ? String(promptObjOrQuery.query || promptObjOrQuery.label || "").toLowerCase()
        : String(promptObjOrQuery || "").trim().toLowerCase();

    if (id === "resume" || /\b(resume|cv)\b/.test(q)) {
      return {
        content:
          "Here is Dhyey Khanpara's latest Resume PDF ready to open or download directly:\n\n• " +
          p.name +
          " — " +
          p.headline +
          "\n• Current Role: DevSecOps Engineer @ Aphelioncyber (Mar 2025 – Current)\n• Education: B.E. Computer Engineering, LDRP ITR (2025)",
        attachments: ["resume-pdf"],
        links: [{ label: "View Experience", href: "/experience" }],
      };
    }

    if (id === "profile" || /\b(profile deck|presentation|deck|portfolio pdf)\b/.test(q)) {
      return {
        content:
          "Here is Dhyey's visual Portfolio Presentation Deck PDF ready to open or download:\n\nIncludes highlights on NixKart, Reshape, Trecly Tag, Full-Stack & DevSecOps architecture, skills, and achievements.",
        attachments: ["profile-deck-pdf", "resume-pdf"],
        links: [{ label: "Explore Projects", href: "/projects" }],
      };
    }

    if (id === "skills" || /\b(skill|stack|tech|language|framework|database|cloud)\b/.test(q)) {
      var sk = kb.skills;
      return {
        content:
          "Dhyey's Technical Stack:\n" +
          "• Languages: " + (sk.languages || []).join(", ") + "\n" +
          "• Frameworks: " + (sk.frameworks || []).join(", ") + "\n" +
          "• Databases: " + (sk.databases || []).join(", ") + "\n" +
          "• Cloud & DevSecOps: " + (sk.cloudDevSecOps || []).join(", ") + "\n" +
          "• Tools & Design: " + (sk.toolsDesign || []).join(", ") + "\n" +
          "• AI Tools: " + (sk.aiTools || []).join(", "),
        links: [{ label: "Skills & Orbit View", href: "/skills" }],
      };
    }

    if (id === "experience" || /\b(exp|experience|work|intern|aphelion|webcodegenie|codage)\b/.test(q)) {
      var lines = kb.experience.map(function (item) {
        return "• " + item.role + " @ " + item.company + " (" + item.period + ")\n  " + item.summary;
      });
      return {
        content: "Professional Experience:\n" + lines.join("\n\n"),
        attachments: ["resume-pdf"],
        links: [{ label: "Experience Timeline", href: "/experience" }],
      };
    }

    if (id === "projects" || /\b(project|projects|reshape|nixkart|trecly|fraudguard|suchi)\b/.test(q)) {
      var allProjects = getAllProjects();
      var names = allProjects.map(function (item) {
        return "• " + item.name + " (" + (item.stack || []).slice(0, 4).join(", ") + ")";
      });
      return {
        content:
          "Featured & Portfolio Projects (" +
          allProjects.length +
          " main systems + 4 security/AI side projects like Jarvis & Web App Threat Scanner):\n" +
          names.join("\n") +
          "\n\nHighlight — Reshape: Fitness platform with dedicated Admin, Trainer, and User dashboards built using TypeScript & MongoDB.",
        attachments: ["profile-deck-pdf"],
        links: [{ label: "Explore Projects", href: "/projects" }],
      };
    }

    if (id === "certs" || /\b(cert|certificate|certifications|credly|claude|badge|nptel|ssip)\b/.test(q)) {
      var cCount = Array.isArray(window.CREDLY_BADGES) ? window.CREDLY_BADGES.length : 48;
      return {
        content:
          "Certifications & Achievements:\n• " +
          kb.certifications.highlights.join("\n• ") +
          "\n(" +
          cCount +
          " synced Credly badges + 4 Anthropic Claude Academy folders on the Certificates page.)",
        links: [{ label: "View Certificates", href: "/certificates" }],
      };
    }

    if (id === "education" || /\b(edu|education|college|school|ldrp|degree)\b/.test(q)) {
      var eduLines = kb.education.map(function (ed) {
        return "• " + ed.degree + " — " + ed.institution + " (" + ed.period + (ed.score && ed.score.indexOf("%") !== -1 ? ", " + ed.score : "") + ")";
      });
      return {
        content: "Education:\n" + eduLines.join("\n"),
        links: [{ label: "About Journey", href: "/about" }],
      };
    }

    if (id === "contact" || /\b(contact|email|phone|reach|hire|linkedin|github|location)\b/.test(q)) {
      return {
        content:
          "Contact " +
          p.name +
          ":\n" +
          "• Email: " + p.email + "\n" +
          "• Phone: " + p.phone + "\n" +
          "• Location: " + p.location + "\n" +
          "• Portfolio: " + p.website + "\n" +
          "• GitHub: github.com/dhyeykhanpara21\n" +
          "• LinkedIn: linkedin.com/in/dhyeykhanpara2112004\n" +
          "• X: x.com/khanpara_dhyey",
        attachments: ["resume-pdf"],
        links: [{ label: "Contact Page", href: "/contact" }],
      };
    }

    return {
      content:
        "Select any option below to explore Dhyey's work or download his attached Resume and Profile Deck PDFs.",
      attachments: ["resume-pdf", "profile-deck-pdf"],
    };
  }

  function createElement(tag, className, text) {
    var el = document.createElement(tag);
    if (className) el.className = className;
    if (typeof text === "string") el.textContent = text;
    return el;
  }

  function buildAttachmentCard(att) {
    var card = createElement("div", "cm-attach-card");

    var viewLink = document.createElement("a");
    viewLink.className = "cm-attach-link";
    viewLink.href = att.url;
    viewLink.target = "_blank";
    viewLink.rel = "noopener noreferrer";
    viewLink.innerHTML = SVG_FILE;

    var textBox = createElement("div");
    textBox.style.minWidth = "0";
    textBox.appendChild(createElement("span", "cm-attach-title", att.title));
    textBox.appendChild(createElement("span", "cm-attach-sub", att.meta || "PDF Document"));
    viewLink.appendChild(textBox);

    var actions = createElement("div", "cm-attach-actions");
    var dlBtn = document.createElement("a");
    dlBtn.className = "cm-attach-dl";
    dlBtn.href = att.url;
    dlBtn.setAttribute("download", att.downloadName || att.title);
    dlBtn.setAttribute("aria-label", "Download " + att.title);
    dlBtn.innerHTML = SVG_DOWNLOAD + "<span>Save</span>";
    actions.appendChild(dlBtn);

    card.appendChild(viewLink);
    card.appendChild(actions);
    return card;
  }

  function buildMessageRow(msg) {
    var isUser = msg.sender === "user";
    var row = createElement("div", "cm-row " + (isUser ? "is-user" : "is-assistant"));
    var pair = createElement("div", "cm-pair");

    if (!isUser) {
      var av = createElement("div", "cm-msg-avatar");
      av.innerHTML = SVG_PAL_LOGO;
      pair.appendChild(av);
    }

    var bubble = createElement("div", "cm-bubble");
    bubble.appendChild(createElement("div", "cm-bubble-text", msg.content || ""));

    if (!isUser && Array.isArray(msg.attachments) && msg.attachments.length) {
      var cards = createElement("div", "cm-inline-cards");
      msg.attachments.forEach(function (attId) {
        var att = typeof attId === "string" ? findAttachment(attId) : attId;
        if (att) cards.appendChild(buildAttachmentCard(att));
      });
      if (cards.children.length) bubble.appendChild(cards);
    }

    if (!isUser && Array.isArray(msg.links) && msg.links.length) {
      var linkRow = createElement("div", "cm-link-row");
      msg.links.forEach(function (lnk) {
        var chip = document.createElement("a");
        chip.className = "cm-nav-chip";
        chip.href = lnk.href;
        chip.textContent = lnk.label + " →";
        linkRow.appendChild(chip);
      });
      bubble.appendChild(linkRow);
    }

    pair.appendChild(bubble);
    row.appendChild(pair);
    return row;
  }

  function create(container, options) {
    var kb = getKnowledge();
    var opts = Object.assign(
      {
        assistantName: kb.assistant.name || "Pal Assistant",
        subtitle: kb.assistant.subtitle || "Always here to help",
        messages: kb.introMessages && kb.introMessages.length ? kb.introMessages.slice() : [],
        autoPlay: true,
        autoPlayDelay: 1050,
        typingDuration: 620,
        showReplay: true,
        interactive: false,
        floating: true,
        onClose: null,
      },
      options || {}
    );

    var shell = createElement("section", "cm-shell");
    shell.setAttribute("aria-label", opts.assistantName);

    // Header
    var header = createElement("div", "cm-header");
    var brand = createElement("div", "cm-brand");
    var avatar = createElement("div", "cm-avatar");
    avatar.innerHTML = SVG_PAL_LOGO;
    var brandText = createElement("div", "cm-brand-text");
    brandText.appendChild(createElement("h3", "", opts.assistantName));
    brandText.appendChild(createElement("p", "", opts.subtitle));
    brand.appendChild(avatar);
    brand.appendChild(brandText);

    var actions = createElement("div", "cm-header-actions");
    var replayBtn = null;
    if (opts.showReplay) {
      replayBtn = createElement("button", "cm-btn-ghost");
      replayBtn.type = "button";
      replayBtn.setAttribute("aria-label", "Replay conversation");
      replayBtn.innerHTML = SVG_REPLAY + "<span>Replay</span>";
      actions.appendChild(replayBtn);
    }

    var closeBtn = null;
    if (opts.floating) {
      closeBtn = createElement("button", "cm-btn-ghost cm-btn-icon");
      closeBtn.type = "button";
      closeBtn.setAttribute("aria-label", "Close Pal Assistant");
      closeBtn.innerHTML = SVG_CLOSE;
      actions.appendChild(closeBtn);
    }

    header.appendChild(brand);
    header.appendChild(actions);
    shell.appendChild(header);

    // Quick downloadable attached files strip
    var attachments = kb.attachments || [];
    if (attachments.length) {
      var filesStrip = createElement("div", "cm-files-strip");
      filesStrip.setAttribute("aria-label", "Download portfolio files");
      attachments.forEach(function (att) {
        var a = document.createElement("a");
        a.className = "cm-file-chip";
        a.href = att.url;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        a.setAttribute("download", att.downloadName || att.title);
        a.innerHTML = SVG_FILE + "<span>" + (att.shortLabel || att.title) + "</span>" + SVG_DOWNLOAD;
        filesStrip.appendChild(a);
      });
      shell.appendChild(filesStrip);
    }

    // Chat log viewport
    var log = createElement("div", "cm-messages");
    log.setAttribute("role", "log");
    log.setAttribute("aria-label", "Chat messages");
    log.setAttribute("aria-live", "polite");
    shell.appendChild(log);

    // Guided Preset Selection Dock (users choose from given inputs only; free typing disabled)
    var dock = createElement("div", "cm-selector-dock");
    var dockHead = createElement("div", "cm-selector-header");
    dockHead.appendChild(createElement("span", "", "Select an input option:"));
    var badge = createElement("span", "cm-selector-badge");
    badge.innerHTML = SVG_LOCK + "<span>Preset mode</span>";
    dockHead.appendChild(badge);
    dock.appendChild(dockHead);

    var grid = createElement("div", "cm-prompts-grid");
    (kb.quickPrompts || []).forEach(function (item) {
      var promptObj =
        typeof item === "string" ? { id: "", label: item, query: item, highlight: false } : item;
      var chip = createElement(
        "button",
        "cm-prompt-btn" + (promptObj.highlight ? " is-highlight" : ""),
        promptObj.label
      );
      chip.type = "button";
      if (promptObj.id) chip.setAttribute("data-prompt-id", promptObj.id);
      chip.addEventListener("click", function () {
        selectPresetPrompt(promptObj);
      });
      grid.appendChild(chip);
    });
    dock.appendChild(grid);

    var lockedBar = createElement("div", "cm-locked-bar");
    var lockedInput = document.createElement("input");
    lockedInput.type = "text";
    lockedInput.className = "cm-input";
    lockedInput.value = "Select any option above — free typing is disabled";
    lockedInput.disabled = true;
    lockedInput.readOnly = true;
    lockedInput.setAttribute("aria-label", "Guided selection mode input");
    lockedBar.appendChild(lockedInput);
    dock.appendChild(lockedBar);

    shell.appendChild(dock);

    var typingEl = null;
    var playSession = 0;

    function scrollBottom() {
      requestAnimationFrame(function () {
        log.scrollTo({ top: log.scrollHeight, behavior: "smooth" });
      });
    }

    function showTyping() {
      hideTyping();
      var wrap = createElement("div", "cm-typing-wrap");
      var av = createElement("div", "cm-msg-avatar");
      av.innerHTML = SVG_PAL_LOGO;
      var bubble = createElement("div", "cm-typing");
      bubble.innerHTML =
        '<span class="cm-typing-dot"></span><span class="cm-typing-dot"></span><span class="cm-typing-dot"></span>';
      wrap.appendChild(av);
      wrap.appendChild(bubble);
      typingEl = wrap;
      log.appendChild(wrap);
      scrollBottom();
    }

    function hideTyping() {
      if (typingEl && typingEl.parentNode) {
        typingEl.parentNode.removeChild(typingEl);
      }
      typingEl = null;
    }

    function appendMessage(msg) {
      hideTyping();
      log.appendChild(buildMessageRow(msg));
      scrollBottom();
    }

    function playIntro(fromReplay) {
      var sessionId = ++playSession;
      log.innerHTML = "";
      hideTyping();

      var seed = opts.messages;
      if (!opts.autoPlay && !fromReplay) {
        seed.forEach(appendMessage);
        return;
      }

      var idx = 0;
      function next() {
        if (sessionId !== playSession || idx >= seed.length) return;
        var current = seed[idx++];
        if (current.sender === "assistant") {
          showTyping();
          setTimeout(function () {
            if (sessionId !== playSession) return;
            appendMessage(current);
            setTimeout(next, Math.max(250, opts.autoPlayDelay - opts.typingDuration));
          }, opts.typingDuration);
        } else {
          appendMessage(current);
          setTimeout(next, Math.max(320, opts.autoPlayDelay * 0.65));
        }
      }
      setTimeout(next, 160);
    }

    function selectPresetPrompt(promptObj) {
      var normalized =
        typeof promptObj === "string"
          ? { id: "", label: promptObj, query: promptObj }
          : promptObj;

      ++playSession;
      hideTyping();

      appendMessage({
        id: "user-" + Date.now(),
        sender: "user",
        content: normalized.query || normalized.label,
      });

      var reply = resolvePromptReply(normalized);
      var replySession = ++playSession;
      showTyping();
      setTimeout(function () {
        if (replySession !== playSession) return;
        appendMessage(
          Object.assign(
            {
              id: "pal-" + Date.now(),
              sender: "assistant",
            },
            reply
          )
        );
      }, Math.min(opts.typingDuration, 560));
    }

    if (replayBtn) {
      replayBtn.addEventListener("click", function () {
        playIntro(true);
      });
    }

    if (closeBtn && typeof opts.onClose === "function") {
      closeBtn.addEventListener("click", opts.onClose);
    }

    container.appendChild(shell);

    return {
      el: shell,
      startIntro: function () {
        playIntro(false);
      },
      replay: function () {
        playIntro(true);
      },
      select: selectPresetPrompt,
    };
  }

  function mountFloating(options) {
    if (document.getElementById("palAssistantRoot")) return null;

    var kb = getKnowledge();
    var root = createElement("div", "pal-root");
    root.id = "palAssistantRoot";

    var isOpen = false;
    var hasStarted = false;
    var instance = null;
    var robotCtrl = null;
    var launcher = null;

    function setOpen(nextOpen) {
      isOpen = !!nextOpen;
      if (launcher) launcher.setAttribute("aria-expanded", String(isOpen));
      if (robotCtrl) robotCtrl.setOpen(isOpen);
      if (instance && instance.el) {
        instance.el.classList.toggle("is-open", isOpen);
        instance.el.classList.toggle("is-closed", !isOpen);
      }
      if (isOpen && !hasStarted && instance) {
        hasStarted = true;
        instance.startIntro();
      }
    }

    instance = create(
      root,
      Object.assign({}, options || {}, {
        floating: true,
        onClose: function () {
          setOpen(false);
        },
      })
    );
    instance.el.classList.add("is-closed");

    if (window.CompanionRobot && typeof window.CompanionRobot.mount === "function") {
      var wrap = createElement("div", "pal-robot-wrap");
      wrap.id = "palAssistantLauncher";
      robotCtrl = window.CompanionRobot.mount(wrap, {
        shellColor: "#e8eef7",
        metalColor: "#1f2430",
        rubberColor: "#0d0f14",
        glassColor: "#040609",
        ledColor: "#7dd3fc",
        screenColor: "#05070c",
        screenTitle: "PAL",
        screenTagline: "ASSISTANT",
        tagLabel: "Pal Assistant",
        label: "Open " + kb.assistant.name,
        onToggle: function (robotOpen) {
          setOpen(robotOpen);
        },
      });
      launcher = robotCtrl.el;
      launcher.setAttribute("aria-expanded", "false");
      root.appendChild(wrap);
    } else {
      launcher = createElement("button", "pal-launcher");
      launcher.id = "palAssistantLauncher";
      launcher.type = "button";
      launcher.setAttribute("aria-expanded", "false");
      launcher.setAttribute("aria-label", "Open " + kb.assistant.name);
      launcher.innerHTML =
        '<span class="pal-launcher-badge">' +
        SVG_PAL_LOGO +
        "</span>" +
        "<span>" +
        kb.assistant.name +
        "</span>" +
        '<span class="pal-launcher-status" aria-hidden="true"></span>';
      root.appendChild(launcher);
      launcher.addEventListener("click", function () {
        setOpen(!isOpen);
      });
    }

    document.body.appendChild(root);

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && isOpen) {
        setOpen(false);
      }
    });

    return {
      open: function () {
        setOpen(true);
      },
      close: function () {
        setOpen(false);
      },
      toggle: function () {
        setOpen(!isOpen);
      },
      instance: instance,
    };
  }

  window.ChatMessages = {
    create: create,
    mountFloating: mountFloating,
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      mountFloating();
    });
  } else {
    mountFloating();
  }
})();
