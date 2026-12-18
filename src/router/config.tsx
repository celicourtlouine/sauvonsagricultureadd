import type { RouteObject } from "react-router-dom";
import { Navigate } from "react-router-dom";
import NotFound from "../pages/NotFound";
import Home from "../pages/home/page";
import ArticlePage from "../pages/article/page";
import OpinionsPage from "../pages/opinions/page";
import ChroniquesPage from "../pages/chroniques/page";
import LettresDeFelixPage from "../pages/chroniques/lettres/page";
import AbcNutritionAnimalePage from "../pages/chroniques/nutrition-animale/page";
import VideosPage from "../pages/videos/page";
import ReportagesPage from "../pages/reportages/page";
import AboutPage from "../pages/a-propos/page";
import TeamPage from "../pages/equipe/page";
import AccountPage from "../pages/compte/page";
import ProductsPage from "../pages/nos-produits/page";
import PartnersPage from "../pages/partenaires/page";
import ContactPage from "../pages/contact/page";
import RedactionPage from "../pages/redaction/page";
import SearchPage from "../pages/recherche/page";
import SectionPage from "../pages/section/SectionPage";
import { EDITOR_PATH, LEGACY_EDITOR_PATH } from "@/lib/editorRoute";

const routes: RouteObject[] = [
  {
    path: "/actualites",
    element: <SectionPage titleKey="nav.news" basePath="/actualites" />,
  },
  {
    path: "/entretiens",
    element: <SectionPage titleKey="nav.interviews" basePath="/entretiens" />,
  },
  {
    path: "/explicatifs",
    element: <SectionPage titleKey="nav.explainers" basePath="/explicatifs" />,
  },
  {
    path: "/portraits",
    element: <SectionPage titleKey="nav.portraits" basePath="/portraits" />,
  },
  {
    path: "/",
    element: <Home />,
  },
  {
    path: "/economie",
    element: <Navigate to="/actualites" replace />,
  },
  {
    path: "/environnement",
    element: <Navigate to="/actualites" replace />,
  },
  {
    path: "/societe",
    element: <Navigate to="/actualites" replace />,
  },
  {
    path: "/productions",
    element: <Navigate to="/actualites" replace />,
  },
  {
    path: "/opinions",
    element: <OpinionsPage />,
  },
  {
    path: "/chroniques",
    element: <ChroniquesPage />,
  },
  {
    path: "/chroniques/lettres-de-felix",
    element: <LettresDeFelixPage />,
  },
  {
    path: "/chroniques/abc-de-la-nutrition-animale",
    element: <AbcNutritionAnimalePage />,
  },
  {
    path: "/videos",
    element: <VideosPage />,
  },
  {
    path: "/reportages",
    element: <ReportagesPage />,
  },
  {
    path: "/recherche",
    element: <SearchPage />,
  },
  {
    path: "/compte",
    element: <AccountPage />,
  },
  {
    path: "/a-propos",
    element: <AboutPage />,
  },
  {
    path: "/equipe",
    element: <TeamPage />,
  },
  {
    path: "/nos-produits",
    element: <ProductsPage />,
  },
  {
    path: "/partenaires",
    element: <PartnersPage />,
  },
  {
    path: "/contact",
    element: <ContactPage />,
  },
  {
    path: EDITOR_PATH,
    element: <RedactionPage />,
  },
  {
    path: LEGACY_EDITOR_PATH,
    element: <Navigate to="/" replace />,
  },
  {
    path: "/:sectionSlug/:slug",
    element: <ArticlePage />,
  },
  {
    path: "*",
    element: <NotFound />,
  },
];

export default routes;