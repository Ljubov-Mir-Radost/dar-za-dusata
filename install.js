"use strict";

if ("serviceWorker" in navigator && window.isSecureContext && location.protocol !== "file:") {
  const install = document.getElementById("installApp");
  const help = document.getElementById("installHelp");
  const standalone = matchMedia("(display-mode: standalone)");
  let installPrompt = null;

  function updateInstallButton() {
    install.hidden = standalone.matches || navigator.standalone === true;
    if (install.hidden) help.hidden = true;
  }

  window.addEventListener("beforeinstallprompt", event => {
    event.preventDefault();
    installPrompt = event;
    updateInstallButton();
  });

  window.addEventListener("appinstalled", () => {
    installPrompt = null;
    install.hidden = true;
    help.hidden = true;
  });

  standalone.addEventListener("change", updateInstallButton);
  install.addEventListener("click", async () => {
    if (installPrompt) {
      const prompt = installPrompt;
      installPrompt = null;
      try {
        await prompt.prompt();
        return;
      } catch (error) {
        console.warn("Не може да се отвори дијалогот за инсталација.", error);
      }
    }
    help.hidden = !help.hidden;
    install.setAttribute("aria-expanded", String(!help.hidden));
  });

  navigator.serviceWorker.register("./sw.js").then(updateInstallButton).catch(error => {
    console.warn("Офлајн режимот не се вклучи.", error);
  });
}
