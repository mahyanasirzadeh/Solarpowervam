import { Link } from "react-router-dom";
export function About() {
  return (
    <div className="main-about">
      <OurCompany />
      {/* <WhyUs /> */}
    </div>
  );
}

function OurCompany() {
  return (
    <div className="main-about">
      <div className="about">
        <img src="../src/assets/AboutPic.png" className="about-pic" />
        <div className="about-context">
          <Link to="/products" className=" mobile-btn">
            ثبت درخواست وام
            <img src="../src/assets/click.svg" width={30} className="click" />
          </Link>
          <h1>شرکت سولار قدرت ایرانیان، توسعه سیستم های خورشیدی</h1>

          <p>
            شرکت سولار قدرت ایرانیان با هدف توسعه پایدار و ترویج استفاده از
            انرژی های تجدیدپذیر فعالیت خود را در زمینه ی تامین ، مشاوره ،فروش و
            اجرای سیستم های خورشیدی آغاز کرده است .
            <br />
            ما با تکیه به دانش فنی ، تجربه عملی و تعهد به کیفیت ،در کنار شما
            هستیم تا آینده ای سبز و روشن بسازیم .
          </p>

          <div className="about-icons">
            <div className="element-container">
              <div className="element">
                <div className="icon-box">
                  <img
                    src="../src/assets/experienceIcon.svg"
                    className="experience-icon"
                  />
                </div>
                <span>+10سال</span>
              </div>
              <span>تجربه فعالیت</span>
            </div>
            <div className="element-container">
              <div className="element">
                <div className="icon-box">
                  <img
                    src="../src/assets/successIcon.svg"
                    className="success-icon"
                  />
                </div>
                <span>+100</span>
              </div>
              <span>پروژه ی موفق</span>
            </div>
          </div>
        </div>
      </div>
      <div className="why-us">
        <div className="q-title q-title2">
          <h3 className="q-title q-title1">چرا سولار قدرت ایرانیان ؟</h3>
        </div>
        <div className="why-us-context">
          <div className="item">
            <div className="icon-box item-icon mobile-icon">
              <img src="../src/assets/users.svg" className="users" />
            </div>
            <p className="title">تیم فنی متخصص و باتجربه</p>
            <p>مهندسی براساس استانداردهای دنیا</p>
          </div>
          <div className="item">
            <div className="icon-box item-icon mobile-icon">
              <img
                src="../src/assets/shieldCheck.svg"
                className="shield-check"
              />
            </div>
            <p className="title">تامین تجهیزات با کیفیت</p>
            <p>ارائه از برند های معتبر جهانی</p>
          </div>
          <div className="item">
            <div className="icon-box item-icon mobile-icon">
              <img src="../src/assets/dollar.svg" className="dollar" />
            </div>
            <p className="title">قیمت های رقابتی و شفاف</p>
            <p>بدون هزینه های پنهان و اضافی</p>
          </div>
          <div className="item item-r">
            <div className="icon-box item-icon mobile-icon">
              <img src="../src/assets/setting.svg" className="setting" />
            </div>
            <p className="title ">راهکار های متناسب با هر نیاز </p>
            <p>مسکونی،تجاری،صنعتی و کشاورزی</p>
          </div>
          <div className="item item-l">
            <div className="icon-box item-icon mobile-icon">
              <img src="../src/assets/headset.svg" className="headset" />
            </div>
            <p className="title ">پشتیبانی سریع و مطمئن</p>
            <p>همیشه در کنار شما</p>
          </div>
        </div>
      </div>
    </div>
  );
}
