import { useCallback, useState } from "react";
import type { Route } from "react-router";
import { push } from "react-router-redux";
import { t } from "ttag";

import { useCreateSegmentMutation } from "metabase/api";
import EditableText from "metabase/common/components/EditableText";
import { LoadingAndErrorWrapper } from "metabase/common/components/LoadingAndErrorWrapper";
import { useDispatch } from "metabase/lib/redux";
import { useMetadataToasts } from "metabase/metadata/hooks";
import { Button, Center, Group, Stack } from "metabase/ui";
import { useLoadTableWithMetadata } from "metabase-enterprise/data-studio/common/hooks/use-load-table-with-metadata";
import type { DatasetQuery, Segment, Table, TableId } from "metabase-types/api";

import { SegmentBreadcrumbs } from "../SegmentBreadcrumbs";
import type { RenderHeaderProps } from "../SegmentEditorPage";
import { SegmentEditorContent } from "../SegmentEditorPage";
import { SegmentMoreMenu } from "../SegmentEditorPage/SegmentMoreMenu";

const SEGMENT_NAME_MAX_LENGTH = 254;

export type NewSegmentPageContentProps = {
  tableId: TableId;
  isPublishedTable?: boolean;
  getBackUrl: (table: Table) => string;
  getAfterSaveUrl: (segment: Segment) => string;
  route: Route;
};

export function NewSegmentPageContent({
  tableId,
  isPublishedTable = false,
  getBackUrl,
  getAfterSaveUrl,
  route,
}: NewSegmentPageContentProps) {
  const dispatch = useDispatch();
  const { sendSuccessToast, sendErrorToast } = useMetadataToasts();
  const [segmentName, setSegmentName] = useState("");

  const { table, isLoading, error } = useLoadTableWithMetadata(tableId, {
    includeForeignTables: true,
  });

  const [createSegment, { isLoading: isSaving }] = useCreateSegmentMutation();

  const handleSave = useCallback(
    async (data: {
      name: string;
      description: string;
      definition: DatasetQuery;
    }) => {
      if (!table) {
        return;
      }
      const { data: segment, error } = await createSegment({
        name: data.name,
        table_id: table.id,
        definition: data.definition,
        description: data.description || undefined,
      });

      if (error) {
        sendErrorToast(t`Failed to create segment`);
      } else if (segment) {
        sendSuccessToast(t`Segment created`);
        dispatch(push(getAfterSaveUrl(segment)));
      }
    },
    [
      table,
      createSegment,
      dispatch,
      getAfterSaveUrl,
      sendSuccessToast,
      sendErrorToast,
    ],
  );

  const handleCancel = useCallback(() => {
    if (table) {
      dispatch(push(getBackUrl(table)));
    }
  }, [table, getBackUrl, dispatch]);

  if (isLoading || error || !table) {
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
  }: RenderHeaderProps) => {
    const handleNameChange = (name: string) => {
      setSegmentName(name);
      onNameChange(name);
    };

    return (
      <Stack gap="sm">
        <SegmentBreadcrumbs
          table={table}
          segment={segmentName ? ({ name: segmentName } as Segment) : undefined}
          isPublishedTable={isPublishedTable}
        />
        <Group gap="xs" align="center" justify="space-between" w="100%" px="lg">
          <Group gap="xs" align="center">
            <EditableText
              initialValue=""
              placeholder={t`New segment`}
              maxLength={SEGMENT_NAME_MAX_LENGTH}
              p={0}
              fw="bold"
              fz="h3"
              lh="h3"
              onContentChange={handleNameChange}
            />
            {previewUrl && <SegmentMoreMenu previewUrl={previewUrl} />}
          </Group>
          {isDirty && (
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
          )}
        </Group>
      </Stack>
    );
  };

  return (
    <SegmentEditorContent
      table={table}
      route={route}
      isSaving={isSaving}
      renderHeader={renderHeader}
      onSave={handleSave}
      onCancel={handleCancel}
      testId="new-segment-page"
    />
  );
}
