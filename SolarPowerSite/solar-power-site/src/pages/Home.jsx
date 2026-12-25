import { Navbar } from "../components/home/Navbar";
import { Hero } from "../components/home/Hero";
import { About } from "../components/home/About";
import { Financing } from "../components/home/Financing";
import { LoanSteps } from "../components/home/LoanSteps";
import { Footer } from "../components/home/Footer";

export function Home() {
  return (
    <>
      <Navbar />
      <Hero />
      <About />
      <Financing />
      <LoanSteps />
      <Footer />
    </>
  );
}
