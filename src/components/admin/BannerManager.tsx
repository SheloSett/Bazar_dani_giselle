'use client';

import { useRouter } from 'next/navigation';
import { useRef, useState, type DragEvent } from 'react';
import type { Banner } from '@/lib/data';
import { thumbUrl } from '@/lib/catalog';
import {
  IconChevronLeft,
  IconChevronRight,
  IconClose,
  IconUpload,
} from '@/components/icons';

const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];

// Fotos del carrusel de la portada: se suben, ordenan y quitan al momento
export function BannerManager({ initial, max }: { initial: Banner[]; max: number }) {
  const router = useRouter();
  const [banners, setBanners] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const full = banners.length >= max;

  // Todas las rutas devuelven la lista como quedó
  const send = async (url: string, init: RequestInit, failMsg: string) => {
    setBusy(true);
    setError('');
    const res = await fetch(url, init);
    const data = await res.json().catch(() => null);
    if (res.ok && data?.banners) {
      setBanners(data.banners);
      if (data.errors?.length) setError(data.errors.join(' · '));
      router.refresh();
    } else {
      setError(data?.error || failMsg);
    }
    setBusy(false);
  };

  const upload = async (files: FileList | null) => {
    if (!files?.length || busy) return;
    const form = new FormData();
    for (const f of Array.from(files)) form.append('photos', f);
    await send('/api/admin/banners', { method: 'POST', body: form }, 'No se pudieron subir las fotos');
    if (fileRef.current) fileRef.current.value = '';
  };

  const remove = (b: Banner) =>
    send(`/api/admin/banners/${b.id}`, { method: 'DELETE' }, 'No se pudo quitar el banner');

  const move = (from: number, to: number) => {
    if (busy || to < 0 || to >= banners.length) return;
    const next = [...banners];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    return send(
      '/api/admin/banners',
      {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ order: next.map((b) => b.id) }),
      },
      'No se pudo cambiar el orden'
    );
  };

  const onDragOver = (e: DragEvent) => {
    e.preventDefault();
    if (!dragOver) setDragOver(true);
  };
  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (!full) upload(e.dataTransfer.files);
  };

  return (
    <div>
      {error && <div className="msg-err">{error}</div>}

      <div className="banner-guide" id="banner-size-guide">
        <h3>Medidas recomendadas (ancho × alto)</h3>
        <p>
          <strong>Para el banner ancho de la compu: 1920 × 640 px.</strong> Imagen
          horizontal, proporción 3:1. El banner mantiene esa proporción en la compu:
          una foto de estas medidas llena el espacio sin franjas ni recortes.
        </p>
        <p>
          <strong>Si preferís priorizar el celular: 1080 × 1080 px.</strong> Imagen
          cuadrada, proporción 1:1. Llena el espacio del celular, pero en la compu
          deja fondo desenfocado a los costados.
        </p>
        <p>
          Cada foto se usa tanto en la compu como en el celular y se muestra entera,
          sin cortar ni deformar. Las horizontales dejan fondo desenfocado arriba y
          abajo en el celular. Ninguna proporción llena ambos espacios a la vez.
        </p>
      </div>

      {banners.length > 0 && (
        <div className="photos-grid">
          {banners.map((b, i) => (
            <div className="photo-card wide" key={b.id}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={thumbUrl(b.filename)} alt="" />
              <span className="cover-tag">{i + 1}</span>
              <button
                type="button"
                className="del"
                onClick={() => remove(b)}
                disabled={busy}
                aria-label="Quitar banner"
              >
                <IconClose />
              </button>
              {banners.length > 1 && (
                <span className="move">
                  <button
                    type="button"
                    onClick={() => move(i, i - 1)}
                    disabled={i === 0 || busy}
                    aria-label="Mover antes"
                  >
                    <IconChevronLeft />
                  </button>
                  <button
                    type="button"
                    onClick={() => move(i, i + 1)}
                    disabled={i === banners.length - 1 || busy}
                    aria-label="Mover después"
                  >
                    <IconChevronRight />
                  </button>
                </span>
              )}
            </div>
          ))}
        </div>
      )}

      {!full && (
        <label
          className={`dropzone${dragOver ? ' over' : ''}${busy ? ' busy' : ''}`}
          htmlFor="banner-files"
          onDragOver={onDragOver}
          onDragLeave={() => setDragOver(false)}
          onDrop={onDrop}
        >
          <IconUpload />
          <span>
            {busy ? (
              'Guardando…'
            ) : (
              <>
                <strong>Arrastrá las fotos acá</strong> o tocá para elegirlas
              </>
            )}
          </span>
          <input
            ref={fileRef}
            id="banner-files"
            type="file"
            accept={PHOTO_TYPES.join(',')}
            aria-describedby="banner-size-guide banner-upload-limits"
            multiple
            hidden
            disabled={busy}
            onChange={(e) => upload(e.target.files)}
          />
        </label>
      )}
      <p className="section-note" id="banner-upload-limits" style={{ marginTop: 12 }}>
        Hasta {max} fotos. Formatos: JPG, PNG, WebP o AVIF. Máximo 8 MB por foto.
      </p>
      <p className="section-note">
        Sin banners, la portada queda fija. Al cargar fotos, se muestran después de
        la portada del logo en este orden; pasan solas cada 6 segundos y también se
        pueden cambiar con las flechas, los puntos o el dedo.
      </p>
    </div>
  );
}
