'use client';

import { pageList } from '@/lib/catalog';
import { IconChevronLeft, IconChevronRight } from '@/components/icons';

// Botones de página debajo de la grilla: anterior, los números (ver pageList) y
// siguiente. Con una sola página no se muestra.
export function Pager({
  page,
  pages,
  onGo,
}: {
  page: number;
  pages: number;
  onGo: (page: number) => void;
}) {
  if (pages < 2) return null;
  return (
    <nav className="pager" aria-label="Páginas de productos">
      <button
        type="button"
        className="pg-step"
        onClick={() => onGo(page - 1)}
        disabled={page <= 1}
        aria-label="Página anterior"
      >
        <IconChevronLeft />
        <span className="pg-lbl">Anterior</span>
      </button>
      <ol>
        {pageList(page, pages).map((n, i) =>
          n === null ? (
            <li key={`salto-${i}`} className="pg-gap" aria-hidden="true">
              …
            </li>
          ) : (
            <li key={n}>
              <button
                type="button"
                className="pg-n"
                onClick={() => onGo(n)}
                aria-label={`Página ${n}`}
                aria-current={n === page ? 'page' : undefined}
              >
                {n}
              </button>
            </li>
          )
        )}
      </ol>
      <button
        type="button"
        className="pg-step"
        onClick={() => onGo(page + 1)}
        disabled={page >= pages}
        aria-label="Página siguiente"
      >
        <span className="pg-lbl">Siguiente</span>
        <IconChevronRight />
      </button>
    </nav>
  );
}
