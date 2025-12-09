import { useCallback } from "react";
import type { Route } from "react-router";

import * as Urls from "metabase/lib/urls";
import { NewSegmentPageContent } from "metabase-enterprise/data-studio/segments/components/NewSegmentPageContent";
import type { Segment, Table } from "metabase-types/api";

type NewPublishedTableSegmentPageProps = {
  params: { tableId: string };
  route: Route;
};

export function NewPublishedTableSegmentPage({
  params,
  route,
}: NewPublishedTableSegmentPageProps) {
  const tableId = Urls.extractEntityId(params.tableId);

  const getBackUrl = useCallback(
    (_table: Table) => Urls.dataStudioTableSegments(tableId!),
    [tableId],
  );

  const getAfterSaveUrl = useCallback(
    (segment: Segment) =>
      Urls.dataStudioPublishedTableSegment(tableId!, segment.id),
    [tableId],
  );

  if (tableId === undefined) {
    return null;
  }

  return (
    <NewSegmentPageContent
      tableId={tableId}
      isPublishedTable
      getBackUrl={getBackUrl}
      getAfterSaveUrl={getAfterSaveUrl}
      route={route}
    />
  );
}
