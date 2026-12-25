import { Link, useLocation } from "react-router-dom";
import { useState } from "react";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

export function Loan() {
  const location = useLocation();

  const selectedProduct = location.state?.product;

  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    national_code: "",
    phone_number: "",
    job: "",
    province: "",
    city: "",
    installation_address: "",
    mehr_iran_account: false,
    solar_system: selectedProduct?.id || "",
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  function handleChange(e) {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  function handleBankChange(e) {
    setFormData((prev) => ({
      ...prev,
      mehr_iran_account: e.target.value === "true",
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();

    try {
      setLoading(true);
      setMessage("");

      const response = await fetch(`${API_BASE_URL}/api/loan_applications/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        console.error("API ERROR:", data);
        throw new Error("ثبت درخواست ناموفق بود");
      }

      console.log("LOAN SUCCESS:", data);

      setMessage("درخواست شما با موفقیت ثبت شد ✓");
    } catch (error) {
      setMessage("ثبت درخواست با مشکل مواجه شد. لطفاً دوباره تلاش کنید.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="loan-form">
      <div className="form-logo-container">
        <img
          src="../src/assets/DarkLogo.png"
          className="form-logo"
          alt="Solar Power"
        />
        SOLAR POWER
      </div>
      {!message && (
        <>
          <p>فرم درخواست وام و مشاوره</p>

          <p>
            اطلاعات خود را ثبت کنید تا کارشناسان شرکت جهت بررسی شرایط و ارائه‌ی
            توضیحات با شما تماس بگیرند.
          </p>

          <form className="form" onSubmit={handleSubmit}>
            <div className="form-first-part">
              <div>
                <label>نام</label>
                <input
                  type="text"
                  name="first_name"
                  placeholder="نام خود را وارد کنید"
                  value={formData.first_name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div>
                <label>نام خانوادگی</label>
                <input
                  type="text"
                  name="last_name"
                  placeholder="نام خانوادگی خود را وارد کنید"
                  value={formData.last_name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div>
                <label>کد ملی</label>
                <input
                  type="text"
                  name="national_code"
                  placeholder="کد ملی خود را وارد کنید"
                  value={formData.national_code}
                  onChange={handleChange}
                  required
                />
              </div>

              <div>
                <label>شماره موبایل</label>
                <input
                  type="text"
                  name="phone_number"
                  placeholder="شماره موبایل خود را وارد کنید"
                  value={formData.phone_number}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="form-second-part">
              <div>
                <label>شغل</label>
                <input
                  type="text"
                  name="job"
                  placeholder="شغل شما چیست؟"
                  value={formData.job}
                  onChange={handleChange}
                  required
                />
              </div>

              <div>
                <label>محصول</label>

                <select
                  name="solar_system"
                  value={formData.solar_system}
                  onChange={handleChange}
                  required
                >
                  <option value="">انتخاب محصول</option>

                  {selectedProduct && (
                    <option value={selectedProduct.id}>
                      {selectedProduct.name}
                    </option>
                  )}
                </select>
              </div>

              <div>
                <label>استان</label>
                <input
                  type="text"
                  name="province"
                  placeholder="استان شما ..."
                  value={formData.province}
                  onChange={handleChange}
                  required
                />
              </div>

              <div>
                <label>شهرستان/شهر</label>
                <input
                  type="text"
                  name="city"
                  placeholder="شهر/ شهرستان شما ..."
                  value={formData.city}
                  onChange={handleChange}
                  required
                />
              </div>

              <div>
                <label>آدرس محل نصب</label>
                <input
                  type="text"
                  name="installation_address"
                  placeholder="کجا براتون نصب کنیم؟"
                  className="address"
                  value={formData.installation_address}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="bank-account">
                <p className="question-form">
                  آیا در بانک قرض الحسنه‌ی مهر ایران حساب دارید؟
                </p>

                <label className="radio-group">
                  <span>بله</span>
                  <input
                    type="radio"
                    name="mehr_iran_account"
                    value="true"
                    className="radio"
                    checked={formData.mehr_iran_account === true}
                    onChange={handleBankChange}
                  />
                </label>

                <label className="radio-group">
                  <span>خیر</span>
                  <input
                    type="radio"
                    name="mehr_iran_account"
                    value="false"
                    className="radio"
                    checked={formData.mehr_iran_account === false}
                    onChange={handleBankChange}
                  />
                </label>
              </div>
            </div>

            <div className="form-btns">
              <Link className="form-btn" to="/products">
                بازگشت
              </Link>

              <button type="submit" className="form-btn" disabled={loading}>
                {loading ? "در حال ثبت..." : "ثبت درخواست"}
              </button>
            </div>
          </form>
        </>
      )}

      {message && <p className="form-message">{message}</p>}
    </div>
  );
}
