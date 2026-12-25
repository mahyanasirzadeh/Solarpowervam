import { Navbar } from "../components/home/Navbar";
import { Footer } from "../components/home/Footer";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

export function Products() {
  const [products, setProducts] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_BASE_URL}/api/solar_systems/`);

        if (!response.ok) {
          throw new Error("خطا در دریافت محصولات");
        }

        const data = await response.json();

        setProducts(data);
      } catch (error) {
        setError("دریافت محصولات با مشکل مواجه شد. لطفاً دوباره تلاش کنید.");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const handleSelect = (product) => {
    setSelected(product);
  };

  const handleNext = () => {
    if (!selected) return;

    navigate("/loan", {
      state: {
        product: selected,
      },
    });
  };

  return (
    <>
      <Navbar />

      <div className="products-box">
        <div className="description">
          <p>سیستم مناسب خود را انتخاب کنید</p>

          <p>
            محصولات و سیستم های خورشیدی متناسب با نیاز خود را بررسی کنید و پس از
            انتخاب برای ثبت درخواست و دریافت مشاوره اقدام کنید
          </p>

          <div className="line"></div>
        </div>

        <div>
          <p>
            تمامی محصولات شامل <span style={{ color: "#a68b1f" }}>گارانتی</span>{" "}
            و خدمات <span style={{ color: "#a68b1f" }}>نصب رایگان</span> هستند!
          </p>
        </div>

        {loading && (
          <div>
            <p>در حال دریافت محصولات...</p>
          </div>
        )}

        {!loading && error && (
          <div className=" error-message">
            <p>{error}</p>
          </div>
        )}

        {!loading &&
          !error &&
          products.map((obj) => (
            <div
              className={`card ${selected?.id === obj.id ? "selected" : ""}`}
              key={obj.id}
            >
              <div className="photo-box">
                {obj.image ? (
                  <img
                    src={obj.image}
                    alt={obj.name}
                    className="product-photo"
                  />
                ) : (
                  <p>تصویر موجود نیست</p>
                )}
              </div>

              <div>
                <p>{obj.name}</p>

                <div className="line-photo"></div>

                <p>{obj.description}</p>

                <p>{obj.use}</p>

                <div className="price-box">
                  <span>{obj.price.toLocaleString("fa-IR")}</span>

                  <span>تومان</span>
                </div>
              </div>

              <div className="btns-product">
                <button
                  className={`product-btn product-btn-next ${
                    selected?.id === obj.id ? "" : "hidden"
                  }`}
                  onClick={handleNext}
                >
                  مرحله بعد
                </button>

                <button
                  className="product-btn"
                  onClick={() => handleSelect(obj)}
                >
                  انتخاب
                </button>
              </div>
            </div>
          ))}
      </div>

      <Footer />
    </>
  );
}
