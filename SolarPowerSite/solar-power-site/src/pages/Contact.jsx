import { Navbar } from "../components/home/Navbar";
import { Footer } from "../components/home/Footer";
export function Contact() {
  return (
    <div className="contact">
      <Navbar />
      <div className="contact-main">
        <Information />
        <Apps />
        <Map />
      </div>

      <Footer />
    </div>
  );
}

function Information() {
  return (
    <div className="information">
      <div>
        <p>راه های ارتباطی</p>
        <div className="line-contact"></div>
      </div>
      <div className="info-item">
        <img src="../src/assets/call.svg" className="contact-icon" />
        <p>شماره تماس : 041 36501111</p>
      </div>
      <div className="info-item">
        <img src="../src/assets/location.svg" className="contact-icon" />
        <p>آدرس شرکت : تبریز ، گلشهر ، کوی بهارستان ، پلاک 29</p>
      </div>
      <div className="info-item">
        <img src="../src/assets/email.svg" className="contact-icon" />
        <p>ایمیل : solarpoweriranian@gmail.com</p>
      </div>
    </div>
  );
}

function Apps() {
  return (
    <div className="apps">
      <p>شبکه های اجتماعی</p>
      <div className="line-apps"></div>
      <div className="apps-links">
        <div>
          <img src="../src/assets/instagram.svg" className="contact-icon" />
        </div>
        <div>
          <img src="../src/assets/telegram.svg" className="contact-icon" />
        </div>
        <div>
          <img src="../src/assets/whatsapp.svg" className="contact-icon" />
        </div>
      </div>
    </div>
  );
}

function Map() {
  return (
    <div className="map-container">
      <span>موقعیت مکانی شرکت</span>
      <div className="line-map"></div>
      <div className="map-box">
        <iframe
          title="map-iframe"
          src="https://neshan.org/maps/iframe/places/7bARSgQCOpjE/38.0320869/46.3652933"
          width="450"
          height="250"
          allowFullScreen
          loading="lazy"
        ></iframe>
      </div>
    </div>
  );
}
