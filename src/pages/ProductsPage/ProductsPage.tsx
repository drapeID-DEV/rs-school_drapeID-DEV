import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../../hooks/redux';
import { fetchProducts } from '../../store/products/productsThunks';
import './ProductsPage.css';
import { ProductsList } from '../../components/ProductsList';

export function ProductsPage() {
  const dispatch = useAppDispatch();

  const { items, status, error } = useAppSelector((state) => state.productsReducer);

  useEffect(() => {
    void dispatch(fetchProducts());
  }, [dispatch]);

  return (
    <section className="products-page">
      <div className="products-page-header">
        <h1 className="products-page-title">Products</h1>
        {status === 'succeeded' && (
          <span className="products-page-count">{items.length} products</span>
        )}
      </div>
      {status === 'loading' && <p>Loading products...</p>}
      {status === 'failed' && <p role="alert">{error}</p>}
      {status === 'succeeded' && <ProductsList products={items} />}
    </section>
  );
}
