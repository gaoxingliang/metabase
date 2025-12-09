import type { Location } from "history";
import { useCallback } from "react";
import type { Route } from "react-router";

import * as Urls from "metabase/lib/urls";
import type { Segment, Table } from "metabase-types/api";

import { NewSegmentPageContent } from "../../components/NewSegmentPageContent";

type NewSegmentPageProps = {
  route: Route;
  location: Location;
};

export function NewSegmentPage({ route, location }: NewSegmentPageProps) {
  const tableIdParam = new URLSearchParams(location.search).get("tableId");
  const tableId = tableIdParam ? Number(tableIdParam) : undefined;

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

  const getAfterSaveUrl = useCallback(
    (segment: Segment) => Urls.dataStudioSegment(segment.id),
    [],
  );

  if (tableId === undefined) {
    return null;
  }

  return (
    <NewSegmentPageContent
      tableId={tableId}
      getBackUrl={getBackUrl}
      getAfterSaveUrl={getAfterSaveUrl}
      route={route}
    />
  );
}
