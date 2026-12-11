import { defineAsyncComponent } from 'vue';
import type { Theme } from 'vitepress';
import EditorialLayout from './layouts/EditorialLayout.vue';
import BrandMonogram from './components/BrandMonogram.vue';
import StatusBadge from './components/StatusBadge.vue';
import AffiliateCta from './components/AffiliateCta.vue';
import FixedPlanCards from './components/FixedPlanCards.vue';

import './styles/tokens.css';
import './styles/editorial.css';
import './styles/observatory.css';

export default {
  Layout: EditorialLayout,
  enhanceApp({ app }) {
    // Core lightweight components kept synchronous for immediate SSR/hydration on home & brand pages
    app.component('BrandMonogram', BrandMonogram);
    app.component('StatusBadge', StatusBadge);
    app.component('AffiliateCta', AffiliateCta);
    app.component('FixedPlanCards', FixedPlanCards);

    // Heavy route-specific workbenches & domain directories code-split into async chunks
    app.component('BrandDirectory', defineAsyncComponent(() => import('./components/BrandDirectory.vue')));
    app.component('EntitlementComparator', defineAsyncComponent(() => import('./components/EntitlementComparator.vue')));
    app.component('ValueCalculator', defineAsyncComponent(() => import('./components/ValueCalculator.vue')));
    app.component('PrePurchaseChecklist', defineAsyncComponent(() => import('./components/PrePurchaseChecklist.vue')));
    app.component('CompatibilityExplorer', defineAsyncComponent(() => import('./components/CompatibilityExplorer.vue')));
    app.component('DiagnosticWizard', defineAsyncComponent(() => import('./components/DiagnosticWizard.vue')));
    app.component('ShortDramaCostCalc', defineAsyncComponent(() => import('./components/ShortDramaCostCalc.vue')));
    app.component('ShortDramaWorkflow', defineAsyncComponent(() => import('./components/ShortDramaWorkflow.vue')));
    app.component('AiToolDirectory', defineAsyncComponent(() => import('./components/AiToolDirectory.vue')));
    app.component('FreeResourceDirectory', defineAsyncComponent(() => import('./components/FreeResourceDirectory.vue')));
    app.component('TradeoffWorkbench', defineAsyncComponent(() => import('./components/TradeoffWorkbench.vue')));
    app.component('PagefindSearch', defineAsyncComponent(() => import('./components/PagefindSearch.vue')));
    app.component('ReportFrame', defineAsyncComponent(() => import('./components/charts/ReportFrame.vue')));
    app.component('EvidenceGallery', defineAsyncComponent(() => import('./components/charts/EvidenceGallery.vue')));
    app.component('PricingComparisonChart', defineAsyncComponent(() => import('./components/charts/PricingComparisonChart.vue')));
    app.component('NetworkPathDiagram', defineAsyncComponent(() => import('./components/charts/NetworkPathDiagram.vue')));
    app.component('EvidenceCoverageChart', defineAsyncComponent(() => import('./components/charts/EvidenceCoverageChart.vue')));
  },
} satisfies Theme;
