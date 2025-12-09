import { IndexRoute, Route } from "react-router";

import { PLUGIN_DEPENDENCIES } from "metabase/plugins";

import { EditSegmentPage } from "./pages/EditSegmentPage";
import { NewSegmentPage } from "./pages/NewSegmentPage";
import { SegmentDependenciesPage } from "./pages/SegmentDependenciesPage";
import { SegmentRevisionHistoryPage } from "./pages/SegmentRevisionHistoryPage";

export function getDataStudioSegmentRoutes() {
  return (
    <>
      <Route path="segments/new" component={NewSegmentPage} />
      <Route path="segments/:segmentId" component={EditSegmentPage} />
      <Route
        path="segments/:segmentId/revisions"
        component={SegmentRevisionHistoryPage}
      />
      {PLUGIN_DEPENDENCIES.isEnabled && (
        <Route
          path="segments/:segmentId/dependencies"
          component={SegmentDependenciesPage}
        >
          <IndexRoute component={PLUGIN_DEPENDENCIES.DependencyGraphPage} />
        </Route>
      )}
    </>
  );
}
