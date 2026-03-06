(function () {
  "use strict";

  var content = window.siteContent || {};
  var site = content.site || {};
  var profile = content.profile || {};
  var sections = content.sections || {};

  applyMetadata(site, profile);
  renderHero(profile, content.socials || []);
  renderProjects(sections.projects || {});
  renderWriting(sections.writing || {});
  renderGallery(sections.gallery || {});
  renderFeatured(sections.featured || {});

  function applyMetadata(siteData, profileData) {
    var pageTitle = siteData.title || profileData.name || "Personal Website";
    var pageDescription =
      siteData.description ||
      profileData.intro ||
      "A personal website with projects, writing, media, and links.";

    document.title = pageTitle;
    setMeta('meta[name="description"]', "content", pageDescription);
    setMeta('meta[property="og:title"]', "content", pageTitle);
    setMeta('meta[property="og:description"]', "content", pageDescription);
    setMeta('meta[property="og:url"]', "content", siteData.url || "");
    setMeta('meta[name="twitter:title"]', "content", pageTitle);
    setMeta('meta[name="twitter:description"]', "content", pageDescription);

    if (siteData.url) {
      setCanonical(siteData.url);
    }
  }

  function setMeta(selector, attribute, value) {
    var node = document.querySelector(selector);
    if (!node) {
      return;
    }
    node.setAttribute(attribute, value);
  }

  function setCanonical(url) {
    var href = normalizeUrl(url);
    if (!href) {
      return;
    }

    var node = document.querySelector('link[rel="canonical"]');
    if (!node) {
      node = document.createElement("link");
      node.setAttribute("rel", "canonical");
      document.head.appendChild(node);
    }
    node.setAttribute("href", href);
  }

  function renderHero(profileData, socials) {
    var mount = document.getElementById("hero");
    if (!mount) {
      return;
    }

    mount.innerHTML =
      '<div class="hero__inner">' +
      renderAvatar(profileData) +
      '<div class="hero__copy">' +
      '<div class="hero__topline">' +
      '<h1 class="hero__name">' +
      escapeHtml(profileData.name || "Your Name") +
      "</h1>" +
      renderSocials(socials) +
      "</div>" +
      '<p class="hero__intro">' +
      escapeHtml(
        profileData.intro ||
          "Add a short introduction in content.js so this area reflects your work."
      ) +
      "</p>" +
      "</div>" +
      "</div>";
  }

  function renderAvatar(profileData) {
    var avatarUrl = normalizeUrl(profileData.avatarUrl || "");
    var avatarAlt = escapeHtml(
      profileData.avatarAlt || "Portrait of " + (profileData.name || "site owner")
    );

    if (avatarUrl) {
      return (
        '<div class="avatar-ring">' +
        '<div class="avatar-ring__inner">' +
        '<img class="avatar-image" src="' +
        avatarUrl +
        '" alt="' +
        avatarAlt +
        '">' +
        "</div>" +
        "</div>"
      );
    }

    return (
      '<div class="avatar-ring">' +
      '<div class="avatar-ring__inner">' +
      '<div class="avatar-fallback">' +
      escapeHtml(getInitials(profileData.name || "Your Name")) +
      "</div>" +
      "</div>" +
      "</div>"
    );
  }

  function renderSocials(items) {
    var validItems = (items || []).filter(function (item) {
      return normalizeUrl(item.url || "");
    });

    if (!validItems.length) {
      return "";
    }

    return (
      '<div class="socials">' +
      validItems
        .map(function (item) {
          var url = normalizeUrl(item.url || "");
          var isExternal = /^https?:\/\//i.test(url);
          return (
            '<a class="social-link" href="' +
            url +
            '" aria-label="' +
            escapeHtml(item.label || item.icon || "Social link") +
            '"' +
            (isExternal ? ' target="_blank" rel="noopener noreferrer"' : "") +
            ">" +
            getIcon(item.icon || "link") +
            "</a>"
          );
        })
        .join("") +
      "</div>"
    );
  }

  function renderProjects(sectionData) {
    var mount = document.getElementById("projects-section");
    renderListSection(mount, sectionData, {
      variant: "chip",
      fallbackTitle: "things i'm working on // things i've built"
    });
  }

  function renderWriting(sectionData) {
    var mount = document.getElementById("writing-section");
    renderListSection(mount, sectionData, {
      variant: "stack",
      fallbackTitle: "things i've written"
    });
  }

  function renderListSection(mount, sectionData, options) {
    if (!mount) {
      return;
    }

    var items = Array.isArray(sectionData.items) ? sectionData.items : [];
    var emptyMessage = sectionData.emptyMessage || "";
    var hasContent = items.length > 0 || emptyMessage;

    if (!hasContent) {
      mount.classList.add("hidden");
      return;
    }

    var className = options.variant === "chip" ? "chip-grid" : "stack";
    var body = items.length
      ? '<div class="' +
        className +
        '">' +
        items.map(function (item) {
          return renderActionCard(item, options.variant);
        }).join("") +
        "</div>"
      : renderEmptyMessage(emptyMessage);

    mount.innerHTML =
      '<h2 class="section-title">' +
      escapeHtml(sectionData.title || options.fallbackTitle) +
      "</h2>" +
      body;
  }

  function renderActionCard(item, variant) {
    var url = normalizeUrl(item.url || "");
    var isLink = Boolean(url);
    var tagName = isLink ? "a" : "div";
    var interactiveClass = isLink
      ? "action-card--interactive"
      : "action-card--static";
    var widthClass = variant === "chip" ? " action-card--chip" : "";
    var emoji = item.emoji
      ? '<span class="action-card__emoji">' + escapeHtml(item.emoji) + "</span>"
      : "";
    var meta = item.blurb
      ? '<span class="action-card__meta">(' + escapeHtml(item.blurb) + ")</span>"
      : "";
    var title = escapeHtml(item.title || "Untitled");
    var attrs =
      (isLink ? ' href="' + url + '"' : "") +
      (/^https?:\/\//i.test(url) ? ' target="_blank" rel="noopener noreferrer"' : "");

    return (
      "<" +
      tagName +
      ' class="action-card ' +
      interactiveClass +
      widthClass +
      '"' +
      attrs +
      ">" +
      '<span class="action-card__start">' +
      emoji +
      '<span class="action-card__text">' +
      '<span class="action-card__title">' +
      title +
      "</span>" +
      (meta ? " " + meta : "") +
      "</span>" +
      "</span>" +
      '<span class="action-card__arrow">' +
      (isLink ? "&rarr;" : "&middot;") +
      "</span>" +
      "</" +
      tagName +
      ">"
    );
  }

  function renderGallery(sectionData) {
    var mount = document.getElementById("gallery-section");
    if (!mount) {
      return;
    }

    var items = Array.isArray(sectionData.items) ? sectionData.items : [];
    var emptyMessage = sectionData.emptyMessage || "";

    if (!items.length && !emptyMessage) {
      mount.classList.add("hidden");
      return;
    }

    var url = normalizeUrl(sectionData.url || "");
    var wrapperTag = url ? "a" : "div";
    var wrapperAttrs =
      (url ? ' href="' + url + '"' : "") +
      (/^https?:\/\//i.test(url) ? ' target="_blank" rel="noopener noreferrer"' : "");
    var wrapperClass = url ? "gallery-wrap gallery-wrap--interactive" : "gallery-wrap";
    var body = items.length
      ? '<div class="gallery-track">' +
        items
          .map(function (item) {
            return (
              '<div class="gallery-tile">' +
              renderGalleryTile(item) +
              "</div>"
            );
          })
          .join("") +
        "</div>"
      : renderEmptyMessage(emptyMessage);
    var footer = url && sectionData.linkLabel
      ? '<div class="gallery-footer">' + escapeHtml(sectionData.linkLabel) + "</div>"
      : "";

    mount.innerHTML =
      '<h2 class="section-title">' +
      escapeHtml(sectionData.title || "images / screenshots / sketches") +
      "</h2>" +
      "<" +
      wrapperTag +
      ' class="' +
      wrapperClass +
      '"' +
      wrapperAttrs +
      ">" +
      body +
      footer +
      "</" +
      wrapperTag +
      ">";
  }

  function renderGalleryTile(item) {
    var src = normalizeUrl(item.src || "");
    if (src) {
      return (
        '<img src="' +
        src +
        '" alt="' +
        escapeHtml(item.alt || item.label || "Gallery image") +
        '" loading="lazy">'
      );
    }

    return (
      '<div class="gallery-tile__placeholder">' +
      escapeHtml(item.label || "Add an image") +
      "</div>"
    );
  }

  function renderFeatured(sectionData) {
    var mount = document.getElementById("featured-section");
    if (!mount) {
      return;
    }

    var item = sectionData.item || {};
    var url = normalizeUrl(item.url || "");
    var emptyMessage = sectionData.emptyMessage || "";

    if (!item.title && !emptyMessage) {
      mount.classList.add("hidden");
      return;
    }

    mount.innerHTML =
      '<h2 class="section-title">' +
      escapeHtml(sectionData.title || "featured media") +
      "</h2>" +
      (item.title
        ? renderFeatureCard(item, url)
        : renderEmptyMessage(emptyMessage));
  }

  function renderFeatureCard(item, url) {
    var isLink = Boolean(url);
    var tagName = isLink ? "a" : "div";
    var attrs =
      (isLink ? ' href="' + url + '"' : "") +
      (/^https?:\/\//i.test(url) ? ' target="_blank" rel="noopener noreferrer"' : "");
    var cardClass = isLink
      ? "feature-card feature-card--interactive"
      : "feature-card";

    return (
      "<" +
      tagName +
      ' class="' +
      cardClass +
      '"' +
      attrs +
      ">" +
      '<div class="feature-card__thumb">' +
      renderFeatureThumb(item) +
      "</div>" +
      '<div class="feature-card__body">' +
      '<h3 class="feature-card__title">' +
      escapeHtml(item.title || "Featured item") +
      "</h3>" +
      '<p class="feature-card__copy">' +
      escapeHtml(item.blurb || "") +
      "</p>" +
      "</div>" +
      '<span class="feature-card__arrow">' +
      (isLink ? "&rarr;" : "&middot;") +
      "</span>" +
      "</" +
      tagName +
      ">"
    );
  }

  function renderFeatureThumb(item) {
    var src = normalizeUrl(item.thumbnail || "");
    if (src) {
      return (
        '<img src="' +
        src +
        '" alt="' +
        escapeHtml(item.thumbnailAlt || item.title || "Featured media thumbnail") +
        '">'
      );
    }

    return '<div class="feature-card__thumb-placeholder">featured</div>';
  }

  function renderEmptyMessage(message) {
    return '<div class="note-card">' + escapeHtml(message) + "</div>";
  }

  function normalizeUrl(url) {
    var value = String(url || "").trim();
    if (!value) {
      return "";
    }

    if (
      /^(https?:\/\/|mailto:|tel:|\/|\.\/|\.\.\/|#)/i.test(value)
    ) {
      return escapeAttribute(value);
    }

    if (value.indexOf(" ") === -1 && value.indexOf(".") !== -1) {
      return escapeAttribute("https://" + value);
    }

    return "";
  }

  function getInitials(name) {
    return String(name || "")
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map(function (part) {
        return part.charAt(0).toUpperCase();
      })
      .join("") || "YN";
  }

  function escapeHtml(value) {
    return String(value || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function escapeAttribute(value) {
    return escapeHtml(value).replace(/`/g, "&#96;");
  }

  function getIcon(name) {
    var icons = {
      x:
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18.9 2H22l-6.77 7.74L23.2 22h-6.24l-4.88-7.42L5.58 22H2.47l7.24-8.28L1.94 2h6.4l4.41 6.81L18.9 2Zm-1.1 18h1.73L7.4 3.9H5.54Z"/></svg>',
      github:
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 .5A12 12 0 0 0 8.2 23.9c.6.1.8-.3.8-.6v-2.2c-3.3.7-4-1.4-4-1.4-.5-1.3-1.3-1.6-1.3-1.6-1.1-.8.1-.8.1-.8 1.2.1 1.9 1.2 1.9 1.2 1.1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.8-1.6-2.7-.3-5.5-1.3-5.5-6 0-1.3.5-2.4 1.2-3.3-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.4 1.2a11.7 11.7 0 0 1 6.2 0c2.4-1.5 3.4-1.2 3.4-1.2.6 1.6.2 2.8.1 3.1.8.9 1.2 2 1.2 3.3 0 4.7-2.8 5.7-5.5 6 .4.3.8 1 .8 2.1v3.1c0 .3.2.7.8.6A12 12 0 0 0 12 .5Z"/></svg>',
      linkedin:
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.98 3.5a2.48 2.48 0 1 0 0 4.96 2.48 2.48 0 0 0 0-4.96ZM3 9h4v12H3Zm7 0h3.8v1.7h.1c.5-1 1.8-2.1 3.8-2.1 4 0 4.7 2.5 4.7 5.8V21h-4v-5.9c0-1.4 0-3.2-2-3.2s-2.3 1.5-2.3 3.1V21h-4Z"/></svg>',
      mail:
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Zm0 2v.2l9 5.6 9-5.6V7l-9 5.6L3 7Z"/></svg>',
      youtube:
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21.8 8.1a2.9 2.9 0 0 0-2-2C18 5.5 12 5.5 12 5.5s-6 0-7.8.6a2.9 2.9 0 0 0-2 2A30 30 0 0 0 1.5 12a30 30 0 0 0 .7 3.9 2.9 2.9 0 0 0 2 2c1.8.6 7.8.6 7.8.6s6 0 7.8-.6a2.9 2.9 0 0 0 2-2 30 30 0 0 0 .7-3.9 30 30 0 0 0-.7-3.9ZM10 15.3V8.7L15.8 12 10 15.3Z"/></svg>',
      instagram:
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5Zm0 2.2A2.8 2.8 0 0 0 4.2 7v10A2.8 2.8 0 0 0 7 19.8h10a2.8 2.8 0 0 0 2.8-2.8V7A2.8 2.8 0 0 0 17 4.2H7Zm10.2 1.3a1.1 1.1 0 1 1 0 2.2 1.1 1.1 0 0 1 0-2.2ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2.2a2.8 2.8 0 1 0 0 5.6 2.8 2.8 0 0 0 0-5.6Z"/></svg>',
      link:
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.6 13.4a1 1 0 0 1 0-1.4l4.2-4.2a3 3 0 1 1 4.2 4.2l-2.4 2.4a1 1 0 1 1-1.4-1.4l2.4-2.4a1 1 0 0 0-1.4-1.4l-4.2 4.2a1 1 0 0 1-1.4 0Zm2.8-2.8a1 1 0 0 1 0 1.4l-4.2 4.2A3 3 0 1 1 5 12l2.4-2.4a1 1 0 1 1 1.4 1.4L6.4 13.4a1 1 0 0 0 1.4 1.4l4.2-4.2a1 1 0 0 1 1.4 0Z"/></svg>'
    };

    return icons[name] || icons.link;
  }
})();
