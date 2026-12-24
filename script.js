// The page works without this file: the menu is then always open and the message writer hidden.
document.documentElement.classList.add("js");

document.addEventListener("DOMContentLoaded", function () {
  // ---- mobile menu ----
  var toggle = document.querySelector(".navtoggle");
  var nav = document.querySelector("nav.mainnav");
  function setMenu(open) {
    nav.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
  }
  if (toggle && nav) {
    toggle.addEventListener("click", function () { setMenu(!nav.classList.contains("open")); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("open")) { setMenu(false); toggle.focus(); }
    });
    document.addEventListener("click", function (e) {
      if (!e.target.closest(".masthead")) setMenu(false);
    });
  }

  // ---- message writer (contact page) ----
  var form = document.querySelector(".composer");
  if (!form) return;
  var field = form.elements;
  var status = form.querySelector(".composer-status");
  var preview = form.querySelector(".composer-text");
  var email = form.querySelector('[data-do="email"]');
  var address = email.getAttribute("href");

  var asked = new URLSearchParams(location.search).get("service");
  if (asked && Array.from(field.service.options).some(function (o) { return o.value === asked; })) field.service.value = asked;

  function message() {
    var lines = ["Hi Isherveer,", ""];
    lines.push(field.service.value
      ? "I'd like a quote for: " + field.service.selectedOptions[0].text
      : "I'd like some help and I'm not sure which service fits.");
    if (field.about.value.trim()) lines.push("", field.about.value.trim());
    if (field.where.value.trim() || field.when.value.trim()) lines.push("");
    if (field.where.value.trim()) lines.push("Where: " + field.where.value.trim());
    if (field.when.value.trim()) lines.push("Needed by: " + field.when.value.trim());
    return lines.join("\n");
  }
  function refresh() {
    preview.textContent = message();
    status.textContent = "";
    var subject = field.service.value ? field.service.selectedOptions[0].text : "Quote request";
    email.href = address + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(message().replace(/\n/g, "\r\n"));
  }
  form.addEventListener("input", refresh);
  form.addEventListener("submit", function (e) { e.preventDefault(); });
  form.querySelector('[data-do="copy"]').addEventListener("click", function () {
    var copied = navigator.clipboard ? navigator.clipboard.writeText(message()) : Promise.reject();
    copied.then(function () {
      status.textContent = "Copied. Paste it into Messenger.";
    }, function () {
      getSelection().selectAllChildren(preview);
      status.textContent = "Your browser didn't allow copying. The message is selected below: copy it yourself.";
    });
  });
  refresh();
});
