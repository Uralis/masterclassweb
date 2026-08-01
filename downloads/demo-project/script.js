const button = document.querySelector("#detailsButton");
const details = document.querySelector("#details");

button?.addEventListener("click", () => {
  const willOpen = details.hidden;
  details.hidden = !willOpen;
  button.setAttribute("aria-expanded", String(willOpen));
  button.textContent = willOpen ? "Скрыть список" : "Показать список";
});
