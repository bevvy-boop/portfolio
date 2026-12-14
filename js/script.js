"use strict";

/* ------------------------------------------------------------------
   Portfolio script
   Flow: fetch data/portfolio.json -> check response -> parse ->
         render each section from the data -> start interactions.
   Nothing about the person is written in index.html.
------------------------------------------------------------------- */

const DATA_URL = "data/portfolio.json"; // relative path: works on GitHub Pages subpaths

const $ = (selector, root = document) => root.querySelector(selector);

/* Small helper that builds an element without using innerHTML. */
function el(tag, options = {}, children = []) {
  const node = document.createElement(tag);
  if (options.className) node.className = options.className;
  if (options.text !== undefined) node.textContent = options.text;
  if (options.attrs) {
    Object.entries(options.attrs).forEach(([name, value]) => node.setAttribute(name, value));
  }
  [].concat(children).forEach((child) => {
    if (child) node.append(child);
  });
  return node;
}

/* Every section heading is built the same way. The intro can be one string or a list. */
function sectionHeading(id, config) {
  const intro = [].concat(config.intro || []);
  return el("div", { className: "section-head" }, [
    el("h2", { text: config.title, attrs: { id: `${id}-heading` } }),
    ...intro.map((text) => el("p", { className: "section-intro", text })),
  ]);
}

function externalLink(text, url, className) {
  return el("a", {
    className,
    text,
    attrs: { href: url, target: "_blank", rel: "noopener noreferrer" },
  });
}

/* Small inline icons (no libraries). A link's "icon" value in the JSON picks one. */
const ICONS = {
  discord: {
    paths: ["M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z"], /* from Simple Icons */
  },
  github: {
    paths: ["M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"],
  },
  linkedin: {
    paths: ["M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"],
  },
  mail: {
    stroke: true,
    paths: ["M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z", "M22 6l-10 7L2 6"],
  },
  spark: {
    paths: ["M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z"],
  },
  code: {
    stroke: true,
    paths: ["M16 18l6-6-6-6", "M8 6l-6 6 6 6"],
  },
  design: {
    stroke: true,
    paths: ["M12 19l7-7 3 3-7 7-3-3z", "M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z", "M2 2l7.586 7.586", "M13 11a2 2 0 1 1-4 0 2 2 0 0 1 4 0z"],
  },
  home: {
    stroke: true,
    paths: ["M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"],
  },
  user: {
    stroke: true,
    paths: ["M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2", "M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0z"],
  },
  layers: {
    stroke: true,
    paths: ["M12 2l10 5-10 5L2 7z", "M2 17l10 5 10-5", "M2 12l10 5 10-5"],
  },
  folder: {
    stroke: true,
    paths: ["M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"],
  },
  book: {
    stroke: true,
    paths: ["M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z", "M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"],
  },
  phone: {
    stroke: true,
    paths: ["M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"],
  },
};

function iconElement(name) {
  const icon = ICONS[name];
  if (!icon) return null;
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("width", "20"); /* keeps the icon small even if the CSS is missing */
  svg.setAttribute("height", "20");
  svg.setAttribute("class", icon.stroke ? "social-icon is-stroke" : "social-icon");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  icon.paths.forEach((d) => {
    const path = document.createElementNS(ns, "path");
    path.setAttribute("d", d);
    svg.append(path);
  });
  return svg;
}

/* ------------------------------ Theme ----------------------------- */

function storedTheme() {
  try {
    return localStorage.getItem("theme");
  } catch (error) {
    return null;
  }
}

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  const button = $("#theme-toggle");
  const isDark = theme === "dark";
  button.setAttribute("aria-pressed", String(isDark));
  button.textContent = isDark ? "Light mode" : "Dark mode";
}

function initTheme() {
  applyTheme(storedTheme() || "light"); /* the soft pink theme is the default look */
  $("#theme-toggle").addEventListener("click", () => {
    const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(next);
    try {
      localStorage.setItem("theme", next);
    } catch (error) {
      /* storage can be blocked; the toggle still works for this visit */
    }
  });
}

/* ----------------------------- Renderers -------------------------- */

/* Round icon links used in the sidebar and in the contact section. */
function contactItems(info, links) {
  const items = links.map((link) => ({
    href: link.url,
    icon: link.icon,
    label: link.username ? `Copy ${link.name} username: ${link.username}` : link.label || link.name,
    copy: link.username,
    service: link.name,
    external: true,
  }));
  items.push({ href: `mailto:${info.email}`, icon: "mail", label: info.emailLabel || "Send an email", external: false });
  if (info.phone) items.push({ href: `tel:${info.phone}`, icon: "phone", label: "Call me", external: false });
  return items;
}

/* Services with a username but no profile link (Discord) copy it instead. */
async function copyUsername(item) {
  const note = $("#copy-status");
  try {
    await navigator.clipboard.writeText(item.copy);
    note.textContent = `${item.service} username copied: ${item.copy}`;
  } catch (error) {
    note.textContent = `${item.service} username: ${item.copy}`; /* copying was blocked */
  }
}

function socialCircle(item) {
  if (item.copy) {
    const button = actionButton("social-circle", iconElement(item.icon), () => copyUsername(item), item.label);
    button.title = item.label;
    return button;
  }
  const anchor = el("a", {
    className: "social-circle",
    attrs: { href: item.href, "aria-label": item.label, title: item.label },
  });
  if (item.external) {
    anchor.setAttribute("target", "_blank");
    anchor.setAttribute("rel", "noopener noreferrer");
  }
  const icon = iconElement(item.icon);
  if (icon) anchor.append(icon);
  return anchor;
}

function renderMeta(data) {
  document.title = data.siteTitle;
  $("#brand").textContent = data.personalInfo.profileName;
}

/* ------------------------------ Details --------------------------- */

let portfolio = null; /* the loaded JSON, used by the detail windows */
let detailOpener = null;

/* A plain button that looks like the item it replaces and runs an action. */
function actionButton(className, content, onClick, label) {
  const button = el("button", { className, attrs: { type: "button" } }, content);
  if (label) button.setAttribute("aria-label", label);
  if (onClick) button.addEventListener("click", onClick);
  return button;
}

function openDetail(title, content) {
  const dialog = $("#detail");
  if (!dialog.open) detailOpener = document.activeElement;
  $("#detail-body").replaceChildren(el("h2", { text: title, attrs: { id: "detail-title" } }), ...content.filter(Boolean));
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  $("#detail-close").focus();
}

function openProfile() {
  const info = portfolio.personalInfo;
  openDetail(info.profileName, [
    el("img", { className: "detail-avatar", attrs: { src: info.profileImage, alt: info.profileAlt } }),
    el("p", { className: "detail-meta", text: `${info.title} · ${info.location}` }),
    el("p", { text: info.intro }),
    el("p", {}, [
      el("a", { className: "button button-secondary", text: "Read more about me", attrs: { href: "#about" } }),
    ]),
  ]);
}

function openProject(project) {
  const tech = el("ul", { className: "pill-list" });
  project.technologies.forEach((item) => tech.append(el("li", {}, topicButton(item))));
  openDetail(project.title, [
    el("img", { className: "detail-image", attrs: { src: project.image, alt: project.imageAlt } }),
    el("p", { className: "detail-meta", text: project.status }),
    el("p", { text: project.description }),
    tech,
    el("div", { className: "project-links" }, [
      externalLink("View Project", project.link, "project-link"),
      ...(project.extraLinks || []).map((item) => externalLink(item.label, item.url, "project-link")),
    ]),
  ]);
}

/* A skill, technology or interest: lists the projects that relate to it. */
function openTopic(name) {
  const terms = [name, ...((portfolio.related || {})[name] || [])];
  const matches = portfolio.projects.filter((project) => project.technologies.some((t) => terms.includes(t)));
  const list = el("ul", { className: "detail-list" });
  matches.forEach((project) =>
    list.append(el("li", {}, actionButton("chip", project.title, () => openProject(project))))
  );
  openDetail(name, [
    el("p", { text: matches.length ? "Related projects:" : "No project in this portfolio lists this yet." }),
    matches.length ? list : null,
    el("p", {}, el("a", { className: "button button-secondary", text: "See all projects", attrs: { href: "#projects" } })),
  ]);
}

function topicButton(name, className = "pill-button") {
  return actionButton(className, name, () => openTopic(name));
}

function openEducation(record) {
  openDetail(record.institution, [
    el("p", { className: "detail-meta", text: record.period }),
    el("p", { className: "timeline-program", text: record.program }),
    el("p", { text: record.description }),
  ]);
}

function initDetail() {
  const dialog = $("#detail");
  $("#detail-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close(); /* click on the dimmed backdrop */
  });
  dialog.addEventListener("close", () => {
    if (detailOpener && detailOpener.isConnected) detailOpener.focus({ preventScroll: true });
    detailOpener = null;
  });
}

/* ----------------------------- Greeting --------------------------- */

/* The greeting follows the visitor's local time. The name is a separate
   element and is never touched here. */
function initGreeting(info) {
  const greetings = info.greetings || {};
  function update() {
    const hour = new Date().getHours();
    const period = hour >= 5 && hour < 12 ? "morning" : hour >= 12 && hour < 18 ? "afternoon" : hour >= 18 ? "evening" : "";
    $("#greeting").textContent = greetings[period] || info.greeting;
  }
  update();
  window.setInterval(update, 60000);
  document.addEventListener("visibilitychange", update);
}

function renderSidebar(data) {
  const info = data.personalInfo;
  $("#avatar").replaceChildren(
    actionButton(
      "avatar-button",
      el("img", { attrs: { src: info.profileImage, alt: info.profileAlt, width: "400", height: "500", decoding: "async" } }),
      openProfile,
      `View profile of ${info.profileName}`
    )
  );
  $("#sidebar-name").replaceChildren(actionButton("text-button", info.profileName, openProfile));
  $("#sidebar-title").textContent = info.title;
}

function renderNav(items) {
  const list = el("ul", { className: "nav-list" });
  items.forEach((item) => {
    const icon = iconElement(item.icon);
    const link = el("a", { attrs: { href: `#${item.target}`, "data-target": item.target } }, [
      icon ? el("span", { className: "nav-icon" }, icon) : null,
      el("span", { text: item.label }),
    ]);
    list.append(el("li", {}, link));
  });
  $("#site-nav").replaceChildren(list);
}

function renderHero(info) {
  const section = $("#home");

  const cards = el("div", { className: "hero-cards" }, [
    ...(info.heroCards || []).map((card) => {
      const content = [
        el("span", { className: "icon-tile" }, iconElement(card.icon)),
        el("span", {}, [
          el("span", { className: "hero-card-title", text: card.title }),
          el("span", { className: "hero-card-note", text: card.note }),
        ]),
      ];
      const project = portfolio.projects.find((item) => item.title === card.project);
      if (project) return actionButton("hero-card", content, () => openProject(project));
      return el("a", { className: "hero-card", attrs: { href: `#${card.target || "projects"}` } }, content);
    }),
    el("span", { className: "hero-ring", attrs: { "aria-hidden": "true" } }, iconElement("spark")),
  ]);

  const art = el("div", { className: "hero-art", attrs: { "aria-hidden": "false" } }, [
    el("span", { className: "sparkle sparkle-a" }, iconElement("spark")),
    el("span", { className: "sparkle sparkle-b" }, iconElement("spark")),
    el("span", { className: "sparkle sparkle-c" }, iconElement("spark")),
    cards,
  ]);

  const text = el("div", { className: "hero-text" }, [
    el("p", { className: "script-line", text: info.scriptLine }),
    /* The greeting uses greetingName only. profileName belongs under the photo. */
    el("h1", { className: "hero-name", attrs: { id: "hero-heading" } }, [
      el("span", { className: "hero-greeting", text: info.greeting, attrs: { id: "greeting" } }),
      " ",
      el("span", { className: "greeting-name", text: `${info.greetingName}!` }),
    ]),
    el("p", { className: "hero-tagline", text: info.tagline }),
    el("p", { className: "hero-intro", text: info.intro }),
    el("div", { className: "hero-actions" }, [
      el("a", { className: "button button-primary", text: `${info.cta.label} →`, attrs: { href: info.cta.href } }),
      el("a", { className: "button button-secondary", text: info.secondaryCta.label, attrs: { href: info.secondaryCta.href } }),
    ]),
  ]);

  /* Small screens hide the sidebar, so Home shows the photo and profileName itself. */
  const profile = el("div", { className: "home-profile" }, [
    actionButton(
      "avatar-button avatar",
      el("img", { attrs: { src: info.profileImage, alt: info.profileAlt, width: "400", height: "500", decoding: "async" } }),
      openProfile,
      `View profile of ${info.profileName}`
    ),
    el("p", { className: "sidebar-name", text: info.profileName }),
  ]);

  section.replaceChildren(profile, el("div", { className: "hero-grid" }, [text, art]));
}

function renderAbout(config, about, info) {
  const section = $("#about");
  const paragraphs = about.introduction.map((p) => el("p", { text: p }));

  const interests = el("ul", { className: "pill-list" });
  about.interests.forEach((item) => interests.append(el("li", {}, topicButton(item))));

  const card = el("div", { className: "about-card" }, [
    el("h3", { text: "Interests" }),
    interests,
    el("h3", { text: "Goal" }),
    el("p", { text: about.goals }),
    el("h3", { text: "Based in" }),
    el("p", {}, externalLink(info.location, `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(info.location)}`, "inline-link")),
  ]);

  section.replaceChildren(
    sectionHeading("about", config),
    ...paragraphs,
    ...(about.background ? [el("p", { text: about.background })] : []),
    card
  );
}

function renderSkills(config, skills) {
  const section = $("#skills");
  const groups = el("div", { className: "skill-groups" });

  skills.forEach((group) => {
    const list = el("ul", { className: "pill-list" });
    group.items.forEach((item) => list.append(el("li", {}, topicButton(item))));
    groups.append(el("article", { className: "skill-group" }, [el("h3", { text: group.category }), list]));
  });

  section.replaceChildren(sectionHeading("skills", config), groups);
}

function projectCard(project) {
  const tech = el("ul", { className: "tech-list", attrs: { "aria-label": "Technologies" } });
  project.technologies.forEach((item) => tech.append(el("li", {}, topicButton(item, "tech-button"))));

  return el("article", { className: "project-card", attrs: { "data-status": project.status } }, [
    el("img", {
      attrs: { src: project.image, alt: project.imageAlt, width: "800", height: "500", loading: "lazy", decoding: "async" },
    }),
    el("div", { className: "project-body" }, [
      actionButton("project-status", project.status, null, `Show only: ${project.status}`),
      el("h3", {}, actionButton("card-open", project.title, () => openProject(project))),
      el("p", { text: project.description }),
      tech,
      el("div", { className: "project-links" }, [
        externalLink("View Project", project.link, "project-link"),
        ...(project.extraLinks || []).map((item) => externalLink(item.label, item.url, "project-link")),
      ]),
    ]),
  ]);
}

function renderProjects(config, projects) {
  const section = $("#projects");
  const grid = el("div", { className: "project-grid" });
  const cards = projects.map((project) => {
    const card = projectCard(project);
    grid.append(card);
    return card;
  });

  /* Filter buttons are built from the statuses found in the data. */
  const statuses = ["All", ...new Set(projects.map((p) => p.status))];
  const filters = el("div", { className: "filters", attrs: { role: "group", "aria-label": "Filter projects by status" } });
  const count = el("p", { className: "filter-count", attrs: { role: "status", "aria-live": "polite" } });

  function applyFilter(status) {
    let visible = 0;
    cards.forEach((card) => {
      const show = status === "All" || card.dataset.status === status;
      card.hidden = !show;
      if (show) visible += 1;
    });
    count.textContent = `Showing ${visible} of ${cards.length} projects`;
    filters.querySelectorAll("button").forEach((button) => {
      button.setAttribute("aria-pressed", String(button.textContent === status));
    });
  }

  statuses.forEach((status) => {
    const button = el("button", { className: "chip", text: status, attrs: { type: "button", "aria-pressed": "false" } });
    button.addEventListener("click", () => applyFilter(status));
    filters.append(button);
  });

  /* The status label on a card applies the matching filter. */
  grid.addEventListener("click", (event) => {
    const label = event.target.closest(".project-status");
    if (!label) return;
    applyFilter(label.textContent);
    filters.querySelector('[aria-pressed="true"]').focus();
  });

  section.replaceChildren(sectionHeading("projects", config), filters, count, grid);
  applyFilter("All");
}

function renderEducation(config, education) {
  const section = $("#education");
  const list = el("ol", { className: "timeline" });

  education.forEach((record) => {
    list.append(
      el("li", { className: "timeline-item" }, [
        el("p", { className: "timeline-period", text: record.period }),
        el("h3", {}, actionButton("text-button", record.institution, () => openEducation(record))),
        el("p", { className: "timeline-program", text: record.program }),
        el("p", { text: record.description }),
      ])
    );
  });

  section.replaceChildren(sectionHeading("education", config), list);
}

function renderContact(config, info, links) {
  const section = $("#contact");

  const circles = el("ul", { className: "social-row" });
  contactItems(info, links).forEach((item) => circles.append(el("li", {}, socialCircle(item))));

  section.replaceChildren(
    sectionHeading("contact", config),
    el("a", { className: "button button-secondary", text: `${info.emailLabel || "Contact Me"} →`, attrs: { href: `mailto:${info.email}` } }),
    circles,
    el("p", { className: "copy-status", attrs: { id: "copy-status", role: "status" } })
  );
}

function renderFooter(footer) {
  const year = new Date().getFullYear();
  $("#site-footer").replaceChildren(
    el("div", { className: "footer-inner" }, [
      el("p", {}, [
        `© ${year} `,
        el("a", { text: footer.identity, attrs: { href: "#home" } }),
        ". All rights reserved.",
      ]),
      el("p", { className: "footer-note", text: footer.statement }),
    ])
  );
}

/* --------------------------- Interactions ------------------------- */

function setMenu(open) {
  const toggle = $("#menu-toggle");
  $("#site-header").classList.toggle("is-open", open);
  toggle.setAttribute("aria-expanded", String(open));
  toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}

function initMobileMenu() {
  const toggle = $("#menu-toggle");
  const header = $("#site-header");

  /* Keeps the drawer and page offsets right, whatever the header height. */
  new ResizeObserver(() => {
    document.documentElement.style.setProperty("--header-h", `${header.offsetHeight}px`);
  }).observe(header);

  toggle.addEventListener("click", () => setMenu(toggle.getAttribute("aria-expanded") !== "true"));
  document.addEventListener("click", (event) => {
    if (!header.contains(event.target)) setMenu(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && header.classList.contains("is-open")) {
      setMenu(false);
      toggle.focus();
    }
  });
}

function initBackToTop() {
  const button = $("#back-to-top");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  window.addEventListener(
    "scroll",
    () => {
      button.hidden = window.scrollY < 600;
    },
    { passive: true }
  );
  button.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  });
}

/* Navigation: all six sections are on one page. A click scrolls to the
   section; scrolling updates which sidebar item is highlighted. */
const SECTIONS = ["home", "about", "skills", "projects", "education", "contact"];
let locked = false; /* true while a clicked link is still scrolling */
let lockTimer = 0;

function setActive(id) {
  document.querySelectorAll(".nav-list a").forEach((link) => {
    const active = link.dataset.target === id;
    link.classList.toggle("is-active", active);
    if (active) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
}

function unlockSoon() {
  window.clearTimeout(lockTimer);
  lockTimer = window.setTimeout(() => (locked = false), 160);
}

/* The current section is the last one whose top has passed just below the top of the screen. */
function updateActive() {
  const header = window.matchMedia("(max-width: 64rem)").matches ? $("#site-header").offsetHeight : 0;
  const line = header + 160;
  const atBottom = window.scrollY > 0 && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
  const passed = SECTIONS.filter((id) => document.getElementById(id).getBoundingClientRect().top <= line);
  setActive(atBottom ? "contact" : passed[passed.length - 1] || "home");
}

function goTo(id, addToHistory) {
  const name = SECTIONS.includes(id) ? id : "home";
  const section = document.getElementById(name);
  setMenu(false);
  if ($("#detail").open) {
    detailOpener = null;
    $("#detail").close();
  }
  locked = true;
  unlockSoon();
  setActive(name);
  if (addToHistory && window.location.hash !== `#${name}`) window.history.pushState(null, "", `#${name}`);
  section.setAttribute("tabindex", "-1");
  section.focus({ preventScroll: true });
  const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
  if (name === "home") window.scrollTo({ top: 0, behavior });
  else section.scrollIntoView({ behavior, block: "start" });
}

function initNavigation() {
  let waiting = false;
  document.addEventListener("click", (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    const id = link.getAttribute("href").slice(1);
    if (id === "main") $("#main").focus(); /* skip link */
    else goTo(id, true);
  });
  window.addEventListener("popstate", () => goTo(window.location.hash.slice(1), false));
  window.addEventListener(
    "scroll",
    () => {
      if (locked) unlockSoon();
      else if (!waiting) {
        waiting = true;
        window.requestAnimationFrame(() => {
          waiting = false;
          updateActive();
        });
      }
    },
    { passive: true }
  );
  /* The visitor taking over ends the lock at once. */
  ["wheel", "touchstart", "keydown"].forEach((type) => window.addEventListener(type, () => (locked = false), { passive: true }));
  window.addEventListener("resize", updateActive);
  updateActive();
  if (window.location.hash) goTo(window.location.hash.slice(1), false);
}

/* ------------------------------ Loading --------------------------- */

function showError(message) {
  const status = $("#status");
  status.classList.add("is-error");
  status.setAttribute("role", "alert");

  const retry = el("button", { className: "button button-primary", text: "Try again", attrs: { type: "button" } });
  retry.addEventListener("click", () => window.location.reload());

  status.replaceChildren(
    el("div", { className: "error-box" }, [
      el("h2", { text: "The portfolio could not load" }),
      el("p", { text: message }),
      el("p", {
        className: "error-hint",
        text: "If you opened this file by double-clicking it, run it through a local server instead (see README).",
      }),
      retry,
    ])
  );
}

async function loadPortfolio() {
  try {
    const response = await fetch(DATA_URL);
    if (!response.ok) {
      throw new Error(`The data file returned status ${response.status}.`);
    }
    const data = await response.json();
    portfolio = data;

    renderMeta(data);
    renderSidebar(data);
    renderNav(data.navigation);
    renderHero(data.personalInfo);
    renderAbout(data.sections.about, data.personalInfo.about, data.personalInfo);
    renderSkills(data.sections.skills, data.skills);
    renderProjects(data.sections.projects, data.projects);
    renderEducation(data.sections.education, data.education);
    renderContact(data.sections.contact, data.personalInfo, data.socialLinks);
    renderFooter(data.footer);

    $("#status").hidden = true;
    $("#main").hidden = false;
    $("#site-footer").hidden = false;

    initMobileMenu();
    initBackToTop();
    initDetail();
    initGreeting(data.personalInfo);
    initNavigation();
  } catch (error) {
    console.error("Portfolio failed to load:", error);
    showError(error instanceof SyntaxError ? "The data file is not valid JSON. Check for a missing comma or quote." : error.message);
  }
}

initTheme();
loadPortfolio();