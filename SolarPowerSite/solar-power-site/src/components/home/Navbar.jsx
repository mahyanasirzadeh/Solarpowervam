import { Link } from "react-router-dom";
export function Navbar() {
  return (
    <header>
      <Nav />
    </header>
  );
}

function Button() {
  return (
    <Link to="/products" className="nav-btn">
      درخواست وام
    </Link>
  );
}

function Nav() {
  return (
    <nav className="navbar">
      <Logo />
      <List />
      <Button />
    </nav>
  );
}

function List() {
  return (
    <ul className="nav-list">
      <li>
        <Link to="/" className="link">
          صفحه اصلی
        </Link>
      </li>
      <li>
        <Link to="/#conditions" className="link">
          شرایط تامین مالی
        </Link>
      </li>
      <li>
        <Link to="/contact" className="link">
          تماس با ما
        </Link>
      </li>
    </ul>
  );
}

function Logo() {
  return (
    <Link className="logo-nav" to="/">
      <img src="../src/assets/solar-power-logo.png" />
    </Link>
  );
}
