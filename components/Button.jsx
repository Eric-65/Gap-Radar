import Link from 'next/link';

/** Pill label + joined square arrow box. variant: green | pink | white | yellow */
export default function Button({ href, children, variant = 'green', external, ...rest }) {
  const cls = `btn btn--${variant}`;
  const inner = (
    <>
      <span className="btn__label">{children}</span>
      <span className="btn__arrow" aria-hidden><span>→</span></span>
    </>
  );
  if (external || /^https?:/.test(href)) {
    return <a className={cls} href={href} target="_blank" rel="noopener noreferrer" {...rest}>{inner}</a>;
  }
  return <Link className={cls} href={href} {...rest}>{inner}</Link>;
}
