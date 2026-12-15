export const inputClass =
  'block w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 ' +
  'placeholder:text-slate-400 transition focus:border-[#3498db] focus:bg-white focus:outline-none ' +
  'focus:ring-4 focus:ring-[#3498db]/15';

export const buttonClass =
  'flex w-full items-center justify-center rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white ' +
  'shadow-sm transition hover:bg-[#3498db] focus-visible:outline focus-visible:outline-2 ' +
  'focus-visible:outline-offset-2 focus-visible:outline-[#3498db] disabled:cursor-not-allowed disabled:opacity-60';

export const linkClass = 'font-semibold text-[#2272a6] hover:underline';

export const fileClass =
  'block w-full text-sm text-slate-500 file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 ' +
  'file:bg-slate-100 file:px-3.5 file:py-2 file:text-sm file:font-medium file:text-slate-700 hover:file:bg-slate-200';

export const Field = ({ label, id, children }) => (
  <div>
    <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-slate-700">
      {label}
    </label>
    {children}
  </div>
);

export const ErrorMessage = ({ children }) =>
  children ? (
    <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
      {children}
    </p>
  ) : null;

const AuthCard = ({ title, subtitle, children, footer }) => (
  <div className="flex flex-1">
    {/* Brand panel */}
    <aside className="relative hidden w-5/12 max-w-xl flex-col justify-between overflow-hidden bg-slate-900 p-12 text-white lg:flex">
      <svg viewBox="0 0 24 24" className="absolute -bottom-16 -right-16 h-96 w-96 fill-white/5" aria-hidden="true">
        <path d="M8 5v14l11-7z" />
      </svg>
      <p className="text-sm font-medium text-slate-400">Video Hub</p>
      <div className="relative">
        <h2 className="text-4xl font-semibold leading-tight tracking-tight">
          Watch what matters.
          <br />
          Share what you make.
        </h2>
        <p className="mt-4 max-w-sm text-base leading-relaxed text-slate-400">
          One account to browse, upload and follow the creators you like.
        </p>
      </div>
      <span className="h-1 w-12 rounded-full bg-[#3498db]" />
    </aside>

    {/* Form */}
    <section className="flex flex-1 items-center justify-center px-4 py-12 sm:px-8">
      <div className="w-full max-w-md">
        <h1 className="text-3xl font-semibold tracking-tight text-slate-900">{title}</h1>
        {subtitle && <p className="mt-2 text-sm text-slate-500">{subtitle}</p>}
        <div className="mt-8">{children}</div>
        {footer && <p className="mt-8 text-sm text-slate-500">{footer}</p>}
      </div>
    </section>
  </div>
);

export default AuthCard;
