// "Fly to cart": a small round copy of the dish image arcs from the button
// to the cart icon in the header, then the cart icon gives a little bounce.
// Uses the Web Animations API — no library needed.
export function flyToCart(fromElement, imageUrl) {
  if (typeof window === "undefined" || !fromElement) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  // The visible cart button (desktop and mobile headers each have one; one is display:none).
  const target = [...document.querySelectorAll("[data-cart-target]")].find((element) => element.offsetParent !== null);
  if (!target) return;

  const from = fromElement.getBoundingClientRect();
  const to = target.getBoundingClientRect();
  const startX = from.left + from.width / 2 - 22;
  const startY = from.top + from.height / 2 - 22;
  const dx = to.left + to.width / 2 - (startX + 22);
  const dy = to.top + to.height / 2 - (startY + 22);

  const dot = document.createElement("div");
  dot.className = "fly-dot";
  dot.style.left = `${startX}px`;
  dot.style.top = `${startY}px`;
  if (imageUrl) dot.style.backgroundImage = `url("${imageUrl}")`;
  document.body.appendChild(dot);

  const flight = dot.animate(
    [
      { transform: "translate(0, 0) scale(0.6) rotate(0deg)", opacity: 0.9 },
      { transform: `translate(${dx * 0.45}px, ${dy * 0.45 - 140}px) scale(1.25) rotate(160deg)`, opacity: 1, offset: 0.45 },
      { transform: `translate(${dx}px, ${dy}px) scale(0.25) rotate(360deg)`, opacity: 0.6 },
    ],
    { duration: 850, easing: "cubic-bezier(0.45, 0, 0.25, 1)" }
  );
  flight.onfinish = () => {
    dot.remove();
    target.animate(
      [{ transform: "scale(1)" }, { transform: "scale(1.3) rotate(-8deg)" }, { transform: "scale(1)" }],
      { duration: 450, easing: "cubic-bezier(0.3, 1.6, 0.5, 1)" }
    );
  };
}
