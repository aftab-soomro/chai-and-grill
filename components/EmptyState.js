// Friendly "nothing here yet" panel with an optional call to action.
export default function EmptyState({ icon: Icon, title, text, children }) {
  return (
    <div className="card flex flex-col items-center px-6 py-14 text-center">
      {Icon && (
        <span className="grid h-16 w-16 place-items-center rounded-full bg-cream-200 text-chai-600">
          <Icon className="h-8 w-8" />
        </span>
      )}
      <h2 className="mt-5 font-display text-2xl font-semibold text-chai-900">{title}</h2>
      {text && <p className="mt-2 max-w-md text-chai-600">{text}</p>}
      {children && <div className="mt-6 flex flex-wrap justify-center gap-3">{children}</div>}
    </div>
  );
}
