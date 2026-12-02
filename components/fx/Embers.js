// Glowing grill embers floating up through the hero. Pure CSS animation.
// Positions come from a fixed formula (not Math.random) so server and browser render the same HTML.
export default function Embers({ count = 22 }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {Array.from({ length: count }, (_, i) => {
        const left = (i * 37) % 100;
        const size = 3 + ((i * 7) % 6);
        const duration = 6 + ((i * 13) % 7);
        const delay = -((i * 17) % 12);
        const drift = ((i * 29) % 80) - 40;
        return (
          <span
            key={i}
            className="ember"
            style={{
              left: `${left}%`,
              "--size": `${size}px`,
              "--duration": `${duration}s`,
              "--delay": `${delay}s`,
              "--drift": `${drift}px`,
            }}
          />
        );
      })}
    </div>
  );
}
