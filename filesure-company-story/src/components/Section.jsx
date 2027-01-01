export default function Section({ title, id, action, children }) {
  return (
    <section id={id} className="scroll-mt-6 rounded-xl border border-slate-200 bg-white p-5 sm:p-8">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}
