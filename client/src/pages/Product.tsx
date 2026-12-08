import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useProduct } from "../hooks/useProducts";
import { useToast } from "../components/toast/ToastContext";
import { useAppDispatch } from "../store/hooks";
import { addToCart } from "../store/cartSlice";
import ProductPageSkeleton from "../components/ProductPageSkeleton";
import { getMinPrice, getProductImage } from "../utils/product";

export default function Product() {
  // ID товару з адреси (/product/123)
  const { id } = useParams();
  // Дані товару завантажує React Query (кеш, loading і error всередині)
  const { data: product, isLoading, isError } = useProduct(id);
  const dispatch = useAppDispatch();
  const { showToast } = useToast();
  // Вибір зберігаємо разом з id товару, тож при переході на інший товар він скидається сам
  const [selection, setSelection] = useState<{
    productId: string | undefined;
    colorId?: string;
    sizeId?: string;
  } | null>(null);
  const current = selection && selection.productId === id ? selection : null;

  // При переході на інший товар прокручуємо сторінку вгору
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  // Картинки, які не завантажились (немає файлу) — для них показуємо кружечок з кольором
  // Короткий підтверджувальний стан кнопки після додавання
  const [added, setAdded] = useState(false);
  const [brokenImages, setBrokenImages] = useState<string[]>([]);

  if (isLoading) return <ProductPageSkeleton />;
  if (isError || !product)
    return (
      <div className="text-center mt-10 text-red-600">
        Не вдалося завантажити товар. Спробуйте пізніше.
      </div>
    );

  const selectedColor = product.colors.find((c) => c.id === current?.colorId) ?? null;
  const selectedSize = product.sizes.find((s) => s.id === current?.sizeId) ?? null;
  // Фото: вибраний колір показуємо як велику картинку, інакше — головне фото товару
  const colorImage =
    selectedColor?.imageUrl && !brokenImages.includes(selectedColor.imageUrl) ? selectedColor.imageUrl : null;
  const mainImage = colorImage ?? getProductImage(product);
  const minPrice = getMinPrice(product);

  // Розмір обов'язковий (від нього залежить ціна). Колір — лише якщо в товару вони є.
  const needsColor = product.colors.length > 0;
  const canAdd = selectedSize !== null && (!needsColor || selectedColor !== null);

  const handleAddToCart = () => {
    if (!selectedSize) return;
    dispatch(
      addToCart({
        productId: product.id,
        name: product.name,
        sizeId: selectedSize.id,
        sizeName: selectedSize.name,
        colorId: selectedColor?.id ?? null,
        colorName: selectedColor?.name ?? null,
        price: selectedSize.price,
        image: mainImage ?? null,
      }),
    );
    showToast(`«${product.name}» додано в кошик`);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1500);
  };

  return (
    <div className="max-w-5xl mx-auto p-6">
      <Link to="/catalog" className="text-peach-500 hover:text-peach-900 font-medium transition-colors">
        ← Назад до каталогу
      </Link>

      <div className="grid md:grid-cols-2 gap-10 mt-6">
        {/* Фото */}
        <div className="rounded-[2rem] overflow-hidden bg-peach-50 border border-peach-100 self-start">
          {mainImage ? (
            <img src={mainImage} alt={product.name} className="w-full aspect-square object-cover" />
          ) : (
            <div className="aspect-square flex items-center justify-center text-peach-900/40">Немає фото</div>
          )}
        </div>

        {/* Інформація */}
        <div>
          <p className="text-sm text-peach-500 font-medium mb-1">{product.category}</p>
          <h1 className="text-3xl font-bold text-peach-900 mb-3">{product.name}</h1>

          <p className="text-2xl font-extrabold text-peach-500 mb-6">
            {selectedSize
              ? `${selectedSize.price} грн`
              : minPrice !== null
                ? `від ${minPrice} грн`
                : "Ціна уточнюється"}
          </p>

          <p className="text-peach-900/70 leading-relaxed whitespace-pre-line mb-8">
            {(product.description ?? "").replaceAll("/n", "\n")}
          </p>

          {product.colors.length > 0 && (
            <div className="mb-8">
              <h2 className="text-lg font-bold text-peach-900 mb-3">
                Колір / матеріал{selectedColor?.name ? `: ${selectedColor.name}` : ""}
              </h2>
              <div className="flex flex-wrap gap-3">
                {product.colors.map((color) => (
                  <button
                    key={color.id}
                    type="button"
                    onClick={() => setSelection({ ...current, productId: id, colorId: color.id })}
                    className={`flex flex-col items-center w-20 transition-all ${
                      selectedColor?.id === color.id ? "scale-110" : "opacity-80 hover:opacity-100"
                    }`}
                  >
                    <span
                      className={`w-16 h-16 rounded-full overflow-hidden border-2 mb-1 ${
                        selectedColor?.id === color.id ? "border-peach-500 shadow-lg" : "border-transparent"
                      }`}
                    >
                      {color.imageUrl && !brokenImages.includes(color.imageUrl) ? (
                        <img
                          src={color.imageUrl}
                          alt={color.name ?? ""}
                          className="w-full h-full object-cover"
                          onError={() => setBrokenImages((prev) => [...prev, color.imageUrl as string])}
                        />
                      ) : (
                        <span className="block w-full h-full" style={{ backgroundColor: color.hex ?? "#d6c3b3" }} />
                      )}
                    </span>
                    <span className="text-[10px] text-center leading-tight font-medium text-peach-900">
                      {color.name}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {product.sizes.length > 0 && (
            <div>
              <h2 className="text-lg font-bold text-peach-900 mb-3">Розміри та ціни</h2>
              <ul className="grid gap-3">
                {product.sizes.map((size) => (
                  <li key={size.id}>
                    <button
                      type="button"
                      onClick={() => setSelection({ ...current, productId: id, sizeId: size.id })}
                      className={`w-full flex justify-between items-center p-4 border-2 rounded-xl text-left transition-colors ${
                        selectedSize?.id === size.id
                          ? "border-peach-500 bg-peach-50"
                          : "border-peach-100 hover:bg-peach-50"
                      }`}
                    >
                      <span>
                        <span className="font-medium text-peach-900">{size.name}</span>
                        {size.comment && (
                          <span className="block text-sm text-peach-900/60 italic font-light">{size.comment}</span>
                        )}
                      </span>
                      <span className="text-lg font-bold text-peach-500 whitespace-nowrap">{size.price} грн</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <button
            type="button"
            disabled={!canAdd}
            onClick={handleAddToCart}
            className="mt-8 w-full bg-peach-500 hover:bg-peach-600 disabled:bg-peach-200 disabled:cursor-not-allowed text-white font-bold py-4 rounded-2xl transition-all active:scale-95"
          >
            {added ? "Додано ✓" : canAdd ? "Додати в кошик" : needsColor ? "Оберіть колір і розмір" : "Оберіть розмір"}
          </button>
        </div>
      </div>
    </div>
  );
}
