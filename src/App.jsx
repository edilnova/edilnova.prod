import Warranty from "./components/Warranty";
import BackToTop from "./components/BackToTop";
import React, { useState } from "react";
import {
  Header,
  Hero,
  Services,
  Contact,
  Footer,
} from "./components/Institutional";
import Portfolio from "./components/Portfolio";
import RepairConsultation from "./components/RepairConsultation";
import Repairs from "./components/Repairs";
export default function App({
  path = typeof window === "undefined" ? "/" : window.location.pathname,
}) {
  const warrantyPage = /^\/garantias(?:\/|\.html)?$/.test(path);
  const [category, setCategory] = useState("Todos");
  const [workType, setWorkType] = useState("all");
  function selectCategory(value) {
    setCategory(value);
    setWorkType("all");
  }
  return (
    <>
      <Header warrantyPage={warrantyPage} />
      <main id="contenido" tabIndex={-1}>
        {warrantyPage ? (
          <Warranty />
        ) : (
          <>
            <Hero />
            <Services onSelect={selectCategory} />
            <Repairs
              onViewRepairs={() => {
                setCategory("Todos");
                setWorkType("repair");
              }}
            />
            <RepairConsultation />
            <Portfolio
              key={category}
              category={category}
              onCategoryChange={selectCategory}
              type={workType}
              onTypeChange={setWorkType}
            />
            <Contact />
          </>
        )}
      </main>
      <Footer />
      <BackToTop />
    </>
  );
}
