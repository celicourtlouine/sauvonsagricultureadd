import { lazy } from "react";
import type { RouteObject } from "react-router-dom";
import { Navigate } from "react-router-dom";
import Home from "../pages/home/page";
import ArticlePage from "../pages/article/page";
import NotFound from "../pages/NotFound";
import { EDITOR_PATH, LEGACY_EDITOR_PATH } from "@/lib/editorRoute";

// Home, articles and 404 ship in the initial bundle; other pages load on demand.
const OpinionsPage = lazy(() => import("../pages/opinions/page"));
const VideosPage = lazy(() => import("../pages/videos/page"));
const ReportagesPage = lazy(() => import("../pages/reportages/page"));
const AboutPage = lazy(() => import("../pages/a-propos/page"));
const EditorialStandardsPage = lazy(() => import("../pages/normes-journalistiques/page"));
const SubmitArticlePage = lazy(() => import("../pages/soumettre-article/page"));
const ShareStoryPage = lazy(() => import("../pages/partager-nouvelle/page"));
const TeamPage = lazy(() => import("../pages/equipe/page"));
const AccountPage = lazy(() => import("../pages/compte/page"));
const ProductsPage = lazy(() => import("../pages/nos-produits/page"));
const PartnersPage = lazy(() => import("../pages/partenaires/page"));
const ContactPage = lazy(() => import("../pages/contact/page"));
const RedactionPage = lazy(() => import("../pages/redaction/page"));
const SearchPage = lazy(() => import("../pages/recherche/page"));
const SectionPage = lazy(() => import("../pages/section/SectionPage"));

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
    path: "/soumettre-article",
    element: <SubmitArticlePage />,
  },
  {
    path: "/partager-nouvelle",
    element: <ShareStoryPage />,
  },
  {
    path: "/normes-journalistiques",
    element: <EditorialStandardsPage />,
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