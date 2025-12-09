import { skipToken } from "@reduxjs/toolkit/query";
import { useCallback, useMemo } from "react";
import { push } from "react-router-redux";
import { t } from "ttag";

import { useDeleteSegmentMutation, useGetSegmentQuery } from "metabase/api";
import { LoadingAndErrorWrapper } from "metabase/common/components/LoadingAndErrorWrapper";
import { useDispatch } from "metabase/lib/redux";
import * as Urls from "metabase/lib/urls";
import { useMetadataToasts } from "metabase/metadata/hooks";
import { Center, Flex, Stack } from "metabase/ui";
import { useLoadTableWithMetadata } from "metabase-enterprise/data-studio/common/hooks/use-load-table-with-metadata";
import type { TableId } from "metabase-types/api";

import { SegmentBreadcrumbs } from "../../components/SegmentBreadcrumbs";
import { SegmentHeader } from "../../components/SegmentHeader";
import { SegmentRevisionHistory } from "../../components/SegmentRevisionHistory";

type SegmentRevisionHistoryPageParams = {
  segmentId: string;
  tableId?: string;
};

type SegmentRevisionHistoryPageProps = {
  params: SegmentRevisionHistoryPageParams;
};

export function SegmentRevisionHistoryPage({
  params,
}: SegmentRevisionHistoryPageProps) {
  const dispatch = useDispatch();
  const { sendSuccessToast, sendErrorToast } = useMetadataToasts();

  const segmentId = Urls.extractEntityId(params.segmentId);
  const tableIdFromParams: TableId | undefined = params.tableId
    ? Urls.extractEntityId(params.tableId)
    : undefined;

  const {
    data: segment,
    isLoading: isLoadingSegment,
    error: segmentError,
  } = useGetSegmentQuery(segmentId ?? skipToken);

  const tableId = tableIdFromParams ?? segment?.table_id;

  const {
    table,
    isLoading: isLoadingTable,
    error: tableError,
  } = useLoadTableWithMetadata(tableId, {
    includeForeignTables: true,
  });

  const [deleteSegment] = useDeleteSegmentMutation();

  const backUrl = useMemo(() => {
    if (!table) {
      return Urls.dataStudioModeling();
    }
    return Urls.dataStudioData({
      databaseId: table.db_id,
      schemaName: table.schema,
      tableId: table.id,
      tab: "segments",
    });
  }, [table]);

  const handleRemove = useCallback(async () => {
    if (!segment) {
      return;
    }
    const { error } = await deleteSegment({
      id: segment.id,
      revision_message: t`Removed from Data Studio`,
    });

    if (error) {
      sendErrorToast(t`Failed to remove segment`);
    } else {
      sendSuccessToast(t`Segment removed`);
      dispatch(push(backUrl));
    }
  }, [
    segment,
    deleteSegment,
    dispatch,
    backUrl,
    sendSuccessToast,
    sendErrorToast,
  ]);

  const isLoading = isLoadingSegment || isLoadingTable;
  const error = segmentError || tableError;

  if (isLoading || error != null || segment == null) {
    return (
      <Center h="100%">
        <LoadingAndErrorWrapper loading={isLoading} error={error} />
      </Center>
    );
  }

  return (
    <Flex
      direction="column"
      h="100%"
      data-testid="segment-revision-history-page"
    >
      <SegmentHeader
        segment={segment}
        tableId={tableIdFromParams}
        onRemove={handleRemove}
        breadcrumbs={
          table && (
            <SegmentBreadcrumbs
              table={table}
              segment={segment}
              isPublishedTable={tableIdFromParams != null}
            />
          )
        }
      />
      <Stack flex={1} style={{ overflow: "auto" }}>
        <SegmentRevisionHistory segment={segment} />
      </Stack>
    </Flex>
  );
}
