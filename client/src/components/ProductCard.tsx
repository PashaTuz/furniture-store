import { Link } from "react-router-dom";
import type { Product } from "../types/product";
import { getMinPrice, getProductImage } from "../utils/product";

interface ProductCardProps {
  product: Product;
}

/**
 * Картка товару: фото, назва, ціна «від …» і посилання на /product/:id.
 */
export default function ProductCard({ product }: ProductCardProps) {
  const image = getProductImage(product);
  const minPrice = getMinPrice(product);

  return (
    <div className="bg-white p-5 rounded-[2rem] shadow-sm border border-peach-100 flex flex-col justify-between hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
      <div>
        {image && (
          <div className="overflow-hidden rounded-2xl mb-4 bg-peach-50">
            <img
              src={image}
              alt={product.name}
              className="h-56 w-full object-cover hover:scale-110 transition-transform duration-500"
            />
          </div>
        )}
        <h2 className="text-xl font-bold mb-2 text-peach-900">{product.name}</h2>
        {minPrice !== null && (
          <p className="text-peach-500 font-extrabold text-lg mb-6">від {minPrice} грн</p>
        )}
      </div>

      <Link
        to={`/product/${product.id}`}
        className="bg-peach-200 hover:bg-peach-500 text-peach-900 hover:text-white text-center py-3 px-4 rounded-2xl font-bold transition-all duration-300 active:scale-95"
      >
        Переглянути деталі
      </Link>
    </div>
  );
}
