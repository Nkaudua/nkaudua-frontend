'use client';

import { startTransition, useActionState, useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { adminRequest, saveProduct } from './actions';

/* Phone photos are large; shrink them in the browser before uploading. */
async function shrink(file: File) {
  const image = await createImageBitmap(file);
  const scale = Math.min(1, 1200 / Math.max(image.width, image.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#f6f1ea'; // cream behind see-through PNGs
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.82));
  return new File([blob!], 'photo.jpg', { type: 'image/jpeg' });
}

export interface AdminProduct { id: string; name: string; description: string; price: number; image: string; active: boolean; stock: number }

export default function ProductForm({ product, onClose, onSaved }: { product?: AdminProduct; onClose: () => void; onSaved: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [state, action, pending] = useActionState(saveProduct, {});
  const [photoError, setPhotoError] = useState('');

  useEffect(() => dialog.current?.showModal(), []);
  useEffect(() => {
    if (state.ok) {
      onSaved();
      onClose();
    }
  }, [state, onClose, onSaved]);
  const [removing, setRemoving] = useState(false);
  const [removeError, setRemoveError] = useState('');

  const label = 'mb-1 block text-[13px] font-semibold';

  return (
    <dialog ref={dialog} onClose={onClose} aria-label={product ? 'Edit product' : 'Add product'} className="m-auto max-h-[92dvh] w-[min(34rem,calc(100vw-1.5rem))] overflow-y-auto rounded-3xl bg-white p-5 text-ink shadow-lift backdrop:bg-black/50">
      <form
        className="space-y-3"
        onSubmit={async (e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          const photo = data.get('photo') as File;
          setPhotoError('');
          if (photo.size) {
            try {
              data.set('photo', await shrink(photo));
            } catch {
              setPhotoError('That file could not be read as a photo.');
              return;
            }
          }
          startTransition(() => action(data));
        }}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold">{product ? 'Edit product' : 'Add product'}</h2>
          <button type="button" aria-label="Close" onClick={onClose} className="grid size-9 place-items-center rounded-full hover:bg-cream"><X size={18} /></button>
        </div>
        <input type="hidden" name="id" value={product?.id ?? ''} />
        <input type="hidden" name="stockWas" value={product?.stock ?? ''} />
        <div>
          <label htmlFor="p-name" className={label}>Name</label>
          <input id="p-name" name="name" required maxLength={60} defaultValue={product?.name} className="field-input" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="p-price" className={label}>Price (₦)</label>
            <input id="p-price" name="price" type="number" required min={1} defaultValue={product?.price} className="field-input" />
          </div>
          <div>
            <label htmlFor="p-stock" className={label}>Stock</label>
            <input id="p-stock" name="stock" type="number" required min={0} defaultValue={product?.stock} className="field-input" />
          </div>
        </div>
        <div>
          <label htmlFor="p-photo" className={label}>{product ? 'New photo (leave empty to keep the current one)' : 'Photo (optional)'}</label>
          <input id="p-photo" name="photo" type="file" accept="image/*" className="w-full text-sm" />
        </div>
        {product && (
          <label className="flex items-center gap-2.5 text-sm">
            <input type="checkbox" name="active" className="checkbox" defaultChecked={product.active} /> Show in the shop
          </label>
        )}
        <div>
          <label htmlFor="p-description" className={label}>Full description</label>
          <textarea id="p-description" name="description" rows={3} maxLength={1000} defaultValue={product?.description} className="field-input" />
        </div>
        {(photoError || state.error || removeError) && <p role="alert" className="text-sm font-semibold text-danger">{photoError || state.error || removeError}</p>}
        <button className="btn-green w-full" disabled={pending || removing}>{pending ? 'Saving...' : 'Save product'}</button>
        {product && (
          <button
            type="button"
            disabled={pending || removing}
            className="w-full text-sm font-bold text-danger disabled:opacity-50"
            onClick={async () => {
              if (!window.confirm(`Delete ${product.name}? This cannot be undone. To keep it but stop selling it, untick "Show in the shop" instead.`)) return;
              setRemoving(true);
              setRemoveError('');
              const res = await adminRequest('DELETE', `/products/${encodeURIComponent(product.id)}`).catch(() => ({ ok: false as const, error: 'No connection. Try again.' }));
              setRemoving(false);
              if (res.ok) {
                onSaved();
                onClose();
              } else setRemoveError(res.error);
            }}
          >
            {removing ? 'Deleting...' : 'Delete product'}
          </button>
        )}
      </form>
    </dialog>
  );
}
