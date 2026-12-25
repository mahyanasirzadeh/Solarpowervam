export function Footer() {
  return (
    <footer className="footer-container">
      <BackToTopButton />
      <div className="footer-context">
        <div className="footer-call">
          <span>اطلاعات تماس</span>
          <span>09123456789</span>
        </div>
        <div className="footer-address">
          <span> آدرس</span>
          <span>تبریز گلشهر کوی بهارستان پلاک 29</span>
        </div>
        <div className="footer-app">
          <span>شبکه های اجتماعی</span>
          <span>
            <img src="../src/assets/telegram.svg" className="telegram" />
            <img src="../src/assets/instagram.svg" className="instagram" />
            <img src="../src/assets/whatsApp.svg" className="whatsApp" />
          </span>
        </div>
        <div className="footer-logo">
          <img src="../src/assets/whiteLogo.png" className="footer-img" />
          <span>SOLAR POWER</span>
        </div>
      </div>
      <p className="copyright">
        &copy; همه حقوق برای شرکت سولار قدرت ایرانیان محفوظ است
      </p>
    </footer>
  );
}

function BackToTopButton() {
  return (
    <div
      className="back-btn"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
    >
      بازگشت به بالا
    </div>
  );
}
