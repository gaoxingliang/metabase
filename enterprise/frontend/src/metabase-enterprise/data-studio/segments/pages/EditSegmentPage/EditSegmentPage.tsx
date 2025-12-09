import { useCallback } from "react";
import type { Route } from "react-router";

import * as Urls from "metabase/lib/urls";
import type { Table } from "metabase-types/api";

import { EditSegmentPageContent } from "../../components/EditSegmentPageContent";

type EditSegmentPageProps = {
  params: { segmentId: string };
  route: Route;
};

export function EditSegmentPage({ params, route }: EditSegmentPageProps) {
  const segmentId = Urls.extractEntityId(params.segmentId);

  const getBackUrl = useCallback(
    (table: Table) =>
      Urls.dataStudioData({
        databaseId: table.db_id,
        schemaName: table.schema,
        tableId: table.id,
        tab: "segments",
      }),
    [],
  );

  if (segmentId === undefined) {
    return null;
  }

  return (
    <EditSegmentPageContent
      segmentId={segmentId}
      getBackUrl={getBackUrl}
      route={route}
    />
  );
}
