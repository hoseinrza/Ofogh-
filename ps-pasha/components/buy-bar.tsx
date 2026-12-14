import AddToCart from './add-to-cart';
import { toman } from '@/lib/format';

export default function BuyBar({ slug, price, inStock }: { slug: string; price: number; inStock: boolean }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-panel/95 px-4 py-3 backdrop-blur lg:hidden">
      <div className="mx-auto flex max-w-xl items-center gap-3">
        <div className="min-w-0">
          <p className="text-[11px] text-zinc-500">قیمت</p>
          <p className={`truncate text-sm font-extrabold ${inStock ? 'text-ink' : 'text-zinc-500'}`}>
            {inStock ? (price > 0 ? toman(price) : 'استعلام قیمت') : 'ناموجود'}
          </p>
        </div>
        <div className="flex-1">
          <AddToCart slug={slug} full disabled={!inStock || price <= 0} />
        </div>
      </div>
    </div>
  );
}
