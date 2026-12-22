/* Renders videos, characters, and parent links from the content files. */
(function () {
  var videos = Array.isArray(window.LWL_VIDEOS) ? window.LWL_VIDEOS : [];
  var characters = Array.isArray(window.LWL_CHARACTERS) ? window.LWL_CHARACTERS : [];
  var site = window.LWL_SITE || {};

  var grid = document.querySelector("#video-grid");
  var filters = document.querySelector("#video-filters");
  var count = document.querySelector("#video-count");
  var cast = document.querySelector("#character-grid");
  var contact = document.querySelector("#contact-links");

  if (grid) {
    renderFilters(videos);
    renderVideos(videos, "All");
  }
  if (cast) renderCharacters(characters);
  if (contact) renderContact(site);

  function text(value) {
    return typeof value === "string" ? value.trim() : "";
  }

  function topicsOf(list) {
    var seen = [];
    list.forEach(function (video) {
      var topic = text(video && video.topic);
      if (topic && seen.indexOf(topic) === -1) seen.push(topic);
    });
    return seen;
  }

  function renderFilters(list) {
    if (!filters) return;
    filters.replaceChildren();
    ["All"].concat(topicsOf(list)).forEach(function (topic) {
      var button = document.createElement("button");
      button.type = "button";
      button.className = "filter-btn";
      button.textContent = topic;
      button.setAttribute("aria-pressed", topic === "All" ? "true" : "false");
      button.addEventListener("click", function () {
        Array.prototype.forEach.call(filters.querySelectorAll("button"), function (other) {
          other.setAttribute("aria-pressed", other === button ? "true" : "false");
        });
        renderVideos(list, topic);
      });
      filters.appendChild(button);
    });
  }

  function renderVideos(list, topic) {
    var showing = list.filter(function (video) {
      if (!video || !text(video.title)) return false;
      return topic === "All" || text(video.topic) === topic;
    });
    grid.replaceChildren();
    showing.forEach(function (video) {
      grid.appendChild(videoCard(video));
    });
    if (!showing.length) {
      var empty = document.createElement("li");
      empty.className = "empty-note";
      empty.textContent = "No videos for that topic yet.";
      grid.appendChild(empty);
    }
    if (count) {
      var noun = showing.length === 1 ? "video" : "videos";
      count.textContent =
        topic === "All"
          ? "Showing " + showing.length + " " + noun + "."
          : "Showing " + showing.length + " " + noun + " about " + topic + ".";
    }
  }

  function videoCard(video) {
    var title = text(video.title);
    var id = text(video.youtubeId);
    var playable = /^[A-Za-z0-9_-]{11}$/.test(id);

    var item = document.createElement("li");
    item.className = "video-card";

    var stage = document.createElement("div");
    stage.className = "stage";

    if (playable) {
      var play = document.createElement("button");
      play.type = "button";
      play.className = "play";
      play.setAttribute("aria-label", "Play " + title + " on YouTube");
      var icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      icon.setAttribute("viewBox", "0 0 20 20");
      icon.setAttribute("aria-hidden", "true");
      var triangle = document.createElementNS("http://www.w3.org/2000/svg", "path");
      triangle.setAttribute("d", "M7 4.5v11l9-5.5-9-5.5z");
      triangle.setAttribute("fill", "#1B2A4A");
      icon.appendChild(triangle);
      play.appendChild(icon);
      play.addEventListener("click", function () {
        var iframe = document.createElement("iframe");
        iframe.src =
          "https://www.youtube-nocookie.com/embed/" +
          id +
          "?autoplay=1&rel=0&modestbranding=1&playsinline=1";
        iframe.title = "YouTube video: " + title;
        iframe.allow =
          "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
        iframe.allowFullscreen = true;
        iframe.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
        stage.replaceChildren(iframe);
        stage.classList.add("is-playing");
      });
      stage.appendChild(play);
    } else {
      var badge = document.createElement("span");
      badge.className = "badge";
      badge.textContent = "Placeholder";
      var note = document.createElement("p");
      note.className = "stage-note";
      note.textContent = "Sample video";
      stage.appendChild(badge);
      stage.appendChild(note);
    }

    var body = document.createElement("div");
    body.className = "video-body";
    var heading = document.createElement("h3");
    heading.textContent = title;
    body.appendChild(heading);

    var summary = text(video.summary);
    if (summary) {
      var copy = document.createElement("p");
      copy.className = "summary";
      copy.textContent = summary;
      body.appendChild(copy);
    }

    var meta = document.createElement("p");
    meta.className = "meta";
    [text(video.ageRange), text(video.topic), text(video.duration)].forEach(function (label) {
      if (!label) return;
      var chip = document.createElement("span");
      chip.textContent = label;
      meta.appendChild(chip);
    });
    if (meta.childNodes.length) body.appendChild(meta);

    item.appendChild(stage);
    item.appendChild(body);
    return item;
  }

  function renderCharacters(list) {
    cast.replaceChildren();
    list.forEach(function (character) {
      if (!character || !text(character.name)) return;
      var item = document.createElement("li");
      item.className = "character-card";

      var portrait = document.createElement("div");
      portrait.className = "portrait";
      var color = text(character.color);
      if (/^#[0-9A-Fa-f]{6}$/.test(color)) portrait.style.backgroundColor = color;

      var artId = text(character.id);
      if (/^[a-z0-9-]{1,40}$/.test(artId)) {
        var img = document.createElement("img");
        img.src = "/art/" + artId + ".svg";
        img.alt = "";
        img.width = 200;
        img.height = 250;
        img.decoding = "async";
        img.loading = "lazy";
        img.addEventListener("error", function () {
          img.remove();
        });
        portrait.appendChild(img);
      }

      var heading = document.createElement("h3");
      heading.textContent = text(character.name);
      var role = document.createElement("p");
      role.className = "role";
      role.textContent = text(character.role);
      var bio = document.createElement("p");
      bio.textContent = text(character.bio);

      item.appendChild(portrait);
      item.appendChild(heading);
      if (text(character.role)) item.appendChild(role);
      if (text(character.bio)) item.appendChild(bio);
      cast.appendChild(item);
    });
  }

  function renderContact(config) {
    contact.replaceChildren();
    var email = text(config.contactEmail);
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length < 200) {
      var mail = document.createElement("a");
      mail.className = "link-card";
      mail.href = "mailto:" + email;
      var mailLabel = document.createElement("span");
      mailLabel.className = "link-label";
      mailLabel.textContent = "Email a parent";
      var mailValue = document.createElement("span");
      mailValue.className = "link-value";
      mailValue.textContent = email;
      mail.appendChild(mailLabel);
      mail.appendChild(mailValue);
      contact.appendChild(mail);
    }

    var links = Array.isArray(config.links) ? config.links : [];
    links.forEach(function (link) {
      var label = text(link && link.label);
      if (!label) return;
      var href = text(link.href);
      if (!href) {
        contact.appendChild(placeholderCard(label, "Placeholder. Add an https link in content/site.js."));
        return;
      }
      var safe = safeHttps(href);
      if (!safe) {
        contact.appendChild(placeholderCard(label, "This link needs to start with https://"));
        return;
      }
      var anchor = document.createElement("a");
      anchor.className = "link-card";
      anchor.href = safe;
      anchor.target = "_blank";
      anchor.rel = "noopener noreferrer";
      var name = document.createElement("span");
      name.className = "link-label";
      name.textContent = label;
      var host = document.createElement("span");
      host.className = "link-value";
      host.textContent = hostName(safe);
      var sr = document.createElement("span");
      sr.className = "sr-only";
      sr.textContent = "(opens in a new tab)";
      anchor.appendChild(name);
      anchor.appendChild(host);
      anchor.appendChild(sr);
      contact.appendChild(anchor);
    });

    var note = document.createElement("p");
    note.className = "contact-note";
    note.textContent = config.contactIsPlaceholder
      ? "For parents and caregivers only. The email above is a placeholder — replace it in content/site.js. This site does not ask children to write in."
      : "For parents and caregivers only. This site does not ask children to write in.";
    contact.appendChild(note);
  }

  function placeholderCard(label, message) {
    var card = document.createElement("div");
    card.className = "link-card is-placeholder";
    var name = document.createElement("span");
    name.className = "link-label";
    name.textContent = label;
    var hint = document.createElement("span");
    hint.className = "link-value";
    hint.textContent = message;
    card.appendChild(name);
    card.appendChild(hint);
    return card;
  }

  function safeHttps(value) {
    try {
      var url = new URL(value);
      if (url.protocol !== "https:") return "";
      return url.href;
    } catch (error) {
      return "";
    }
  }

  function hostName(value) {
    try {
      return new URL(value).host.replace(/^www\./, "");
    } catch (error) {
      return "Open";
    }
  }
})();
