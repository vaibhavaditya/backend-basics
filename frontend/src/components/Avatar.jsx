const Avatar = ({ src, name = '', className = 'h-9 w-9 text-sm' }) =>
  src ? (
    <img src={src} alt="" className={`${className} shrink-0 rounded-full object-cover`} />
  ) : (
    <span className={`${className} flex shrink-0 items-center justify-center rounded-full bg-slate-200 font-semibold uppercase text-slate-600`}>
      {name[0] || '?'}
    </span>
  );

export default Avatar;