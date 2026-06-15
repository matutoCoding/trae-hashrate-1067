import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from '@/components/layout/Layout';

import Dashboard from '@/pages/Dashboard';
import CompartmentIndex from '@/pages/compartment/Index';
import SubCompartment from '@/pages/compartment/SubCompartment';
import HarvestQuota from '@/pages/harvest/Quota';
import HarvestCalculate from '@/pages/harvest/Calculate';
import FellingMark from '@/pages/felling/Mark';
import FellingCutting from '@/pages/felling/Cutting';
import SkiddingRoad from '@/pages/skidding/Road';
import SkiddingDispatch from '@/pages/skidding/Dispatch';
import ScalingMeasure from '@/pages/scaling/Measure';
import ScalingYard from '@/pages/scaling/Yard';
import RegenerationClear from '@/pages/regeneration/Clear';
import RegenerationPlanting from '@/pages/regeneration/Planting';
import SalesOrder from '@/pages/sales/Order';
import SalesStatistics from '@/pages/sales/Statistics';

export default function App() {
  return (
    <Router>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/compartment" element={<CompartmentIndex />} />
          <Route path="/compartment/subcompartment" element={<SubCompartment />} />
          <Route path="/harvest/quota" element={<HarvestQuota />} />
          <Route path="/harvest/calculate" element={<HarvestCalculate />} />
          <Route path="/felling/mark" element={<FellingMark />} />
          <Route path="/felling/cutting" element={<FellingCutting />} />
          <Route path="/skidding/road" element={<SkiddingRoad />} />
          <Route path="/skidding/dispatch" element={<SkiddingDispatch />} />
          <Route path="/scaling/measure" element={<ScalingMeasure />} />
          <Route path="/scaling/yard" element={<ScalingYard />} />
          <Route path="/regeneration/clear" element={<RegenerationClear />} />
          <Route path="/regeneration/planting" element={<RegenerationPlanting />} />
          <Route path="/sales/order" element={<SalesOrder />} />
          <Route path="/sales/statistics" element={<SalesStatistics />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </Router>
  );
}
