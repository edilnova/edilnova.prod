import { route } from "./pages";
import { Detail, HomeIntro, Proposal, Questions, FloatingQuote } from "./components/Pages";
import Warranty from "./components/Warranty";
import BackToTop from "./components/BackToTop";
import React, { useState } from "react";
import {
  Header,
  Services,
  Contact,
  Footer,
} from "./components/Institutional";
import Portfolio from "./components/Portfolio";
import RepairConsultation from "./components/RepairConsultation";
import Repairs from "./components/Repairs";
import ProfessionalArea, {ProfessionalInvitation} from "./components/ProfessionalArea";
import {professionalPages} from "./professional";
export default function App({
  path = typeof window === "undefined" ? "/" : window.location.pathname,
}) {
  const {base, page} = route(path);
  const warrantyPage = page?.path === "/garantias";
  const professionalPage = Boolean(professionalPages.some(item=>item.path===page?.path));
  const [category, setCategory] = useState("Todos");
  const [workType, setWorkType] = useState("all");
  function selectCategory(value) {
    setCategory(value);
    setWorkType("all");
  }
  return (
    <>
      <Header base={base} warrantyPage={warrantyPage} professionalPage={professionalPage} />
      <main id="contenido" tabIndex={-1}>
        {!page ? <h1>Página no encontrada</h1> : warrantyPage ? (
          <Warranty base={base} />
        ) : professionalPage ? (
          <ProfessionalArea path={page.path} base={base}/>
        ) : page.path !== "/" ? (
          <Detail base={base} page={page}/>
        ) : (
          <>
            <HomeIntro base={base}/>
            {base ? <Proposal base={base}/> : <>
            <Services onSelect={selectCategory} />
            <Repairs
              onViewRepairs={() => {
                setCategory("Todos");
                setWorkType("repair");
              }}
            />
            <RepairConsultation />
            </>}
            <Portfolio
              base={base}
              key={category}
              category={category}
              onCategoryChange={selectCategory}
              type={workType}
              onTypeChange={setWorkType}
            />
            <ProfessionalInvitation base={base}/>
            <Questions base={base}/>
            <Contact base={base}/>
          </>
        )}
      </main>
      <Footer base={base} />
      {base && !warrantyPage && !professionalPage && <FloatingQuote/>}
      <BackToTop />
    </>
  );
}
