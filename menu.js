// Je repère tous les boutons burger présents sur la page.
const menuButtons = document.querySelectorAll("[data-menu-button]");

// Je repère tous les dialogs qui servent de menu mobile.
const menuDialogs = document.querySelectorAll("[data-menu-dialog]");

// Je repère tous les boutons de fermeture associés aux menus.
const menuCloseButtons = document.querySelectorAll("[data-menu-close]");

// J'émets des événements globaux pour les autres animations du site.
function emitMenuEvent(name) {
  window.dispatchEvent(new CustomEvent(name));
}

// Je parcours chaque bouton pour relier les bons éléments entre eux.
menuButtons.forEach(function (button, index) {
  // Je récupère le dialog qui correspond au bouton courant.
  const dialog = menuDialogs[index];

  // Je récupère le bouton de fermeture du même menu.
  const closeButton = menuCloseButtons[index];

  // Je vérifie que tout existe avant d'ajouter des interactions.
  if (!dialog || !closeButton) {
    return;
  }

  // J'ouvre le menu quand on clique sur le bouton burger.
  button.addEventListener("click", function () {
    dialog.showModal();
    button.setAttribute("aria-expanded", "true");
    emitMenuEvent("portfolio:menu-open");
  });

  // Je ferme le menu quand on clique sur le bouton de fermeture.
  closeButton.addEventListener("click", function () {
    dialog.close();
    button.setAttribute("aria-expanded", "false");
  });

  // Je ferme aussi le menu si on clique sur la zone vide du dialog.
  dialog.addEventListener("click", function (event) {
    if (event.target === dialog) {
      dialog.close();
      button.setAttribute("aria-expanded", "false");
    }
  });

  // Je remets l'état du bouton à jour quand le dialog se ferme.
  dialog.addEventListener("close", function () {
    button.setAttribute("aria-expanded", "false");
    emitMenuEvent("portfolio:menu-close");
  });
});
