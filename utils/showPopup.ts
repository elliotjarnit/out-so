export default function(content: string) {
  const popupCont = document.getElementById("popup-container");
  if (!popupCont) {
    return;
  }

  const popup = document.createElement("div");
  popup.classList.add("popup");
  popup.innerHTML = content;
  popup.style.opacity = "0";
  popupCont.appendChild(popup);

  setTimeout(() => {
    popup.style.opacity = "1";
  }, 100);

  setTimeout(() => {
    popup.style.opacity = "0";

    setTimeout(() => {
      popupCont.removeChild(popup);
    }, 500);
  }, 3000);
}