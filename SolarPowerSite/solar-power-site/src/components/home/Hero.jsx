import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
export function Hero() {
  const [current, setCurrent] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((current) =>
        current === pictures.length - 1 ? 0 : current + 1,
      );
    }, 4000);
    return () => clearInterval(timer);
  }, [current]);
  const pictures = [
    "../src/assets/hero1.png",
    "../src/assets/hero2.png",
    "../src/assets/hero3.png",
  ];
  function onPrevious() {
    setCurrent((current) =>
      current === 0 ? pictures.length - 1 : current - 1,
    );
  }
  function onNext() {
    setCurrent((current) =>
      current === pictures.length - 1 ? 0 : current + 1,
    );
  }
  return (
    <div className="hero">
      <img src={pictures[current]} className="hero-pic" />

      <div className="left-btn" onClick={onPrevious}>
        &lt;
      </div>
      <div className="right-btn" onClick={onNext}>
        &gt;
      </div>
      <Link to="/products" className="hero-btn">
        ثبت درخواست وام
        <img src="../src/assets/click.svg" width={30} />
      </Link>
    </div>
  );
}
