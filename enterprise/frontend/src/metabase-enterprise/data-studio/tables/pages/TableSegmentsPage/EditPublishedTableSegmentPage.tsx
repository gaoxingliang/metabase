import { useCallback } from "react";
import type { Route } from "react-router";

import * as Urls from "metabase/lib/urls";
import { EditSegmentPageContent } from "metabase-enterprise/data-studio/segments/components/EditSegmentPageContent";
import type { Table } from "metabase-types/api";

type EditPublishedTableSegmentPageProps = {
  params: { tableId: string; segmentId: string };
  route: Route;
};

export function EditPublishedTableSegmentPage({
  params,
  route,
}: EditPublishedTableSegmentPageProps) {
  const tableId = Urls.extractEntityId(params.tableId);
  const segmentId = Urls.extractEntityId(params.segmentId);

  const getBackUrl = useCallback(
    (_table: Table) => Urls.dataStudioTableSegments(tableId!),
    [tableId],
  );

  if (tableId === undefined || segmentId === undefined) {
    return null;
  }

  return (
    <EditSegmentPageContent
      segmentId={segmentId}
      tableId={tableId}
      getBackUrl={getBackUrl}
      route={route}
    />
  );
}
