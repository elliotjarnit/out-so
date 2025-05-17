export default function(title: string, message?: string, type?: "error" | "success") {
  const popupCont = document.getElementById("popup-container");
  if (!popupCont) {
    return;
  }

  const popup = document.createElement("div");
  popup.classList.add("popup");
  if (type) {
    popup.classList.add(type);
  }
  popup.innerHTML = `<h3>${title}</h3>`;
  if (message) {
    popup.innerHTML += `<p>${message}</p>`;
  }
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