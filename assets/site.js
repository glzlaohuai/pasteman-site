// What the pages do beyond showing themselves. Everything works without this script: the menu still
// opens and closes from its button, the panel styles still switch, and nothing waits to be faded in.
(function () {
  "use strict";

  // The menu of narrow windows closes on a click outside it and on Escape.
  function openMenu() {
    return document.querySelector("details.menu[open]");
  }
  document.addEventListener("click", function (event) {
    var menu = openMenu();
    if (menu && !menu.contains(event.target)) { menu.open = false; }
  });
  document.addEventListener("keydown", function (event) {
    var menu = openMenu();
    if (menu && event.key === "Escape") {
      menu.open = false;
      menu.querySelector("summary").focus();
    }
  });

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) { return; }

  // The home page shows the panel styles one after another until the visitor picks one, and only
  // while the pictures are on screen and the pointer isn't over them.
  var showcase = document.querySelector(".showcase");
  if (showcase) {
    var styles = [].slice.call(showcase.querySelectorAll("input"));
    var visible = false;
    var hovered = false;
    var timer = setInterval(function () {
      if (!visible || hovered || document.hidden) { return; }
      var current = styles.findIndex(function (style) { return style.checked; });
      styles[(current + 1) % styles.length].checked = true;
    }, 4500);
    new IntersectionObserver(function (entries) {
      visible = entries[entries.length - 1].isIntersecting;
    }, { threshold: 0.5 }).observe(showcase.querySelector(".stage"));
    showcase.addEventListener("pointerenter", function () { hovered = true; });
    showcase.addEventListener("pointerleave", function () { hovered = false; });
    ["pointerdown", "keydown"].forEach(function (name) {
      showcase.addEventListener(name, function () { clearInterval(timer); });
    });
  }

  // Parts below the window fade in when they are scrolled to. What is already on screen stays as it is.
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add("in");
        observer.unobserve(entry.target);
      }
    });
  }, { rootMargin: "0px 0px -8% 0px" });
  [].forEach.call(document.querySelectorAll(".card, .points li, .devices, section > h2"), function (part) {
    if (part.getBoundingClientRect().top > window.innerHeight) {
      part.classList.add("reveal");
      observer.observe(part);
    }
  });
})();
