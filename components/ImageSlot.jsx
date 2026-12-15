import fs from 'node:fs';
import path from 'node:path';
import Image from 'next/image';

// Neutral warm blur used while the real photo loads.
const BLUR =
  'data:image/svg+xml;base64,' +
  Buffer.from(
    '<svg xmlns="http://www.w3.org/2000/svg" width="8" height="5"><defs><linearGradient id="g"><stop offset="0" stop-color="#3ec6f2"/><stop offset=".5" stop-color="#ffd800"/><stop offset="1" stop-color="#f59bd0"/></linearGradient></defs><rect width="8" height="5" fill="url(#g)"/></svg>',
  ).toString('base64');

function exists(file) {
  try {
    return fs.existsSync(path.join(process.cwd(), 'public', 'images', file));
  } catch {
    return false;
  }
}

/**
 * Server component. Renders the real photo when /public/images/{file} exists,
 * otherwise a striped, labelled placeholder (e.g. "IMAGE 01 · HERO").
 */
export default function ImageSlot({ slot, className = '', style, priority = false, sizes = '100vw', children }) {
  const cls = `img-slot ${className}`;
  if (slot && exists(slot.file)) {
    return (
      <div className={cls} style={style}>
        <Image
          src={`/images/${slot.file}`}
          alt={slot.alt}
          fill
          priority={priority}
          sizes={sizes}
          placeholder="blur"
          blurDataURL={BLUR}
          style={{ objectFit: 'cover' }}
        />
        {children}
      </div>
    );
  }
  return (
    <div className={`${cls} img-slot--placeholder`} style={style} role="img" aria-label={`${slot?.label} placeholder: ${slot?.alt}`}>
      <span className="img-slot__label">
        <strong>{slot?.label}</strong>
        {slot?.where && <span className="img-slot__where">{slot.where}</span>}
        {slot?.brief && <span className="img-slot__brief">{slot.brief}</span>}
        <small>
          {slot?.size && <>{slot.size}<br /></>}/public/images/{slot?.file}
        </small>
      </span>
      {children}
    </div>
  );
}
