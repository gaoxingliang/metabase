import { skipToken } from "@reduxjs/toolkit/query";
import { useCallback, useMemo } from "react";
import type { Route } from "react-router";
import { push } from "react-router-redux";
import { t } from "ttag";

import {
  useDeleteSegmentMutation,
  useGetSegmentQuery,
  useUpdateSegmentMutation,
} from "metabase/api";
import { LoadingAndErrorWrapper } from "metabase/common/components/LoadingAndErrorWrapper";
import { useDispatch } from "metabase/lib/redux";
import { useMetadataToasts } from "metabase/metadata/hooks";
import { Button, Center, Group } from "metabase/ui";
import { useLoadTableWithMetadata } from "metabase-enterprise/data-studio/common/hooks/use-load-table-with-metadata";
import type {
  DatasetQuery,
  SegmentId,
  Table,
  TableId,
} from "metabase-types/api";

import { SegmentBreadcrumbs } from "../SegmentBreadcrumbs";
import type { RenderHeaderProps } from "../SegmentEditorPage";
import { SegmentEditorContent } from "../SegmentEditorPage";
import { SegmentHeader } from "../SegmentHeader";

export type EditSegmentPageContentProps = {
  segmentId: SegmentId;
  tableId?: TableId;
  getBackUrl: (table: Table) => string;
  route: Route;
};

export function EditSegmentPageContent({
  segmentId,
  tableId,
  getBackUrl,
  route,
}: EditSegmentPageContentProps) {
  const dispatch = useDispatch();
  const { sendSuccessToast, sendErrorToast } = useMetadataToasts();

  const {
    data: segment,
    isLoading: isLoadingSegment,
    error: segmentError,
  } = useGetSegmentQuery(segmentId ?? skipToken);

  const {
    table,
    isLoading: isLoadingTable,
    error: tableError,
  } = useLoadTableWithMetadata(segment?.table_id, {
    includeForeignTables: true,
  });

  const [updateSegment, { isLoading: isSaving }] = useUpdateSegmentMutation();
  const [deleteSegment, { isLoading: isRemoving }] = useDeleteSegmentMutation();

  const backUrl = useMemo(
    () => (table ? getBackUrl(table) : ""),
    [table, getBackUrl],
  );

  const handleSave = useCallback(
    async (data: {
      name: string;
      description: string;
      definition: DatasetQuery;
    }) => {
      if (!segment) {
        return;
      }
      const { error } = await updateSegment({
        id: segment.id,
        name: data.name,
        description: data.description || undefined,
        definition: data.definition,
        revision_message: t`Updated from Data Studio`,
      });

      if (error) {
        sendErrorToast(t`Failed to update segment`);
      } else {
        sendSuccessToast(t`Segment updated`);
      }
    },
    [segment, updateSegment, sendSuccessToast, sendErrorToast],
  );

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

  if (isLoading || error || !segment || !table) {
    return (
      <Center h="100%">
        <LoadingAndErrorWrapper loading={isLoading} error={error} />
      </Center>
    );
  }

  const renderHeader = ({
    previewUrl,
    onNameChange,
    isDirty,
    isValid,
    isSaving: isSavingForm,
    onSave,
    onCancel,
  }: RenderHeaderProps) => (
    <SegmentHeader
      segment={segment}
      tableId={tableId}
      previewUrl={previewUrl}
      onRemove={handleRemove}
      onNameChange={onNameChange}
      breadcrumbs={
        <SegmentBreadcrumbs
          table={table}
          segment={segment}
          isPublishedTable={tableId != null}
        />
      }
      actions={
        isDirty && (
          <Group gap="sm">
            <Button onClick={onCancel}>{t`Cancel`}</Button>
            <Button
              variant="filled"
              disabled={!isValid}
              loading={isSavingForm}
              onClick={onSave}
            >
              {t`Save`}
            </Button>
          </Group>
        )
      }
    />
  );

  return (
    <SegmentEditorContent
      segment={segment}
      table={table}
      route={route}
      isSaving={isSaving}
      isRemoving={isRemoving}
      renderHeader={renderHeader}
      onSave={handleSave}
      testId="edit-segment-page"
    />
  );
}
