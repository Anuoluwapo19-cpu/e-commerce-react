
import { useState, useEffect } from "react";
import style from "./Home.module.css";
import apiClient from "../../axiosClient";

const categories = ["all", "men", "women", "children"];

function readCart() {
  try {
    const savedCart = JSON.parse(localStorage.getItem("cart") || "[]");
    return Array.isArray(savedCart) ? savedCart : [];
  } catch {
    return [];
  }
}

const Home = () => {
  const [category, setCategory] = useState("all");
  const [cart, setCart] = useState(readCart);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const data = await apiClient.getProducts();

        console.log("Products received:", data);

        const productList = Array.isArray(data)
          ? data
          : Array.isArray(data?.products)
            ? data.products
            : [];

        setProducts(productList);
      } catch (error) {
        console.error(
          "Failed to fetch products:",
          error.response?.data || error.message
        );

        setErrorMessage(
          "Unable to load products. Please check your server."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const visibleProducts =
    category === "all"
      ? products
      : products.filter(
          (product) =>
            product.category?.toLowerCase() === category
        );

  function addToCart(product) {
    const productId = product._id || product.id;

    if (!productId) {
      console.error("Product is missing its ID:", product);
      return;
    }

    const existingProduct = cart.find(
      (item) => String(item._id || item.id) === String(productId)
    );

    let updatedCart;

    if (existingProduct) {
      updatedCart = cart.map((item) =>
        String(item._id || item.id) === String(productId)
          ? { ...item, quantity: (item.quantity || 0) + 1 }
          : item
      );
    } else {
      updatedCart = [
        ...cart,
        {
          ...product,
          id: productId,
          quantity: 1,
        },
      ];
    }

    setCart(updatedCart);
    localStorage.setItem("cart", JSON.stringify(updatedCart));

    window.dispatchEvent(new Event("cart-updated"));
  }

  const cartItemCount = cart.reduce(
    (total, item) => total + (Number(item.quantity) || 0),
    0
  );

  return (
    <>
      <section className={style.hero}>
        <div className={style.container}>
          <h1>Welcome to Chic Boutique</h1>
          <p>Stylish wear for men, women, and children</p>
        </div>
      </section>

      <main className={style.container}>
        <p className={style.cartCount}>
          Cart: {cartItemCount} items
        </p>

        <div
          className={style.filterBar}
          aria-label="Filter products by category"
        >
          {categories.map((item) => (
            <button
              key={item}
              type="button"
              className={`${style.filterBtn} ${
                category === item ? style.active : ""
              }`}
              aria-pressed={category === item}
              onClick={() => setCategory(item)}
            >
              {item === "all"
                ? "All"
                : item.charAt(0).toUpperCase() + item.slice(1)}
            </button>
          ))}
        </div>

        <div className={style.productGrid}>
          {loading ? (
            <p>Loading products...</p>
          ) : errorMessage ? (
            <p className={style.emptyMessage}>{errorMessage}</p>
          ) : visibleProducts.length > 0 ? (
            visibleProducts.map((product) => (
              <article
                className={style.productCard}
                key={product._id || product.id}
              >
                <img
                  className={style.productImage}
                  src={product.image}
                  alt={product.name || "Product"}
                />

                <div className={style.productInfo}>
                  <h2>{product.name}</h2>

                  <p className={style.productCategory}>
                    {product.category}
                  </p>

                  <p className={style.productPrice}>
                    ${Number(product.price || 0).toFixed(2)}
                  </p>

                  <button
                    className={style.addToCartBtn}
                    type="button"
                    onClick={() => addToCart(product)}
                  >
                    Add to cart
                  </button>
                </div>
              </article>
            ))
          ) : (
            <p className={style.emptyMessage}>
              No products in this category.
            </p>
          )}
        </div>
      </main>
    </>
  );
};

export default Home;
