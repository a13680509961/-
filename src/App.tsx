import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Home from '@/pages/Home';
import Consult from '@/pages/Consult';
import Result from '@/pages/Result';
import Knowledge from '@/pages/Knowledge';
import KnowledgeDetail from '@/pages/KnowledgeDetail';
import History from '@/pages/History';
import Scales from '@/pages/Scales';
import ScaleDetail from '@/pages/ScaleDetail';
import Guidelines from '@/pages/Guidelines';
import GuidelineDetail from '@/pages/GuidelineDetail';
import FollowUps from '@/pages/FollowUps';
import FollowUpNew from '@/pages/FollowUpNew';
import FollowUpDetail from '@/pages/FollowUpDetail';
import Triage from '@/pages/Triage';
import Diseases from '@/pages/Diseases';
import DiseaseDetail from '@/pages/DiseaseDetail';
import Drugs from '@/pages/Drugs';
import DrugDetail from '@/pages/DrugDetail';
import DrugInternational from '@/pages/DrugInternational';
import LabReport from '@/pages/LabReport';
import Health from '@/pages/Health';
import ClinicalTools from '@/pages/ClinicalTools';

const basename = import.meta.env.BASE_URL.replace(/\/+$/, '') || '/';

export default function App() {
  return (
    <BrowserRouter basename={basename}>
      <div className="min-h-screen flex flex-col bg-neutral-50">
        <Navbar />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/consult" element={<Consult />} />
            <Route path="/result/:id" element={<Result />} />
            <Route path="/triage/:id" element={<Triage />} />
            <Route path="/diseases" element={<Diseases />} />
            <Route path="/diseases/:code" element={<DiseaseDetail />} />
            <Route path="/drugs" element={<Drugs />} />
            <Route path="/drugs/:id" element={<DrugDetail />} />
            <Route path="/fda-drugs" element={<DrugInternational />} />
            <Route path="/lab-report" element={<LabReport />} />
            <Route path="/health" element={<Health />} />
            <Route path="/clinical-tools" element={<ClinicalTools />} />
            <Route path="/knowledge" element={<Knowledge />} />
            <Route path="/knowledge/:slug" element={<KnowledgeDetail />} />
            <Route path="/history" element={<History />} />
            <Route path="/scales" element={<Scales />} />
            <Route path="/scales/:id" element={<ScaleDetail />} />
            <Route path="/guidelines" element={<Guidelines />} />
            <Route path="/guidelines/:id" element={<GuidelineDetail />} />
            <Route path="/follow-up" element={<FollowUps />} />
            <Route path="/follow-up/new" element={<FollowUpNew />} />
            <Route path="/follow-up/:id" element={<FollowUpDetail />} />
            <Route path="*" element={<Home />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  );
}
