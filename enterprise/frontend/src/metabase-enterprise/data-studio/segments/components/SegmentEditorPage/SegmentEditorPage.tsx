import type { ReactNode } from "react";
import { useEffect, useMemo, useState } from "react";
import type { Route } from "react-router";
import { t } from "ttag";

import { LeaveRouteConfirmModal } from "metabase/common/components/LeaveConfirmModal";
import { useSelector } from "metabase/lib/redux";
import * as Urls from "metabase/lib/urls";
import { SegmentEditorV2 } from "metabase/querying/segments";
import { getMetadata } from "metabase/selectors/metadata";
import { Flex, Stack, Textarea } from "metabase/ui";
import * as Lib from "metabase-lib";
import type { DatasetQuery, Segment, Table } from "metabase-types/api";

export type SegmentFormData = {
  name: string;
  description: string;
  definition: DatasetQuery;
};

export type RenderHeaderProps = {
  previewUrl: string | undefined;
  onNameChange: (name: string) => void;
  isDirty: boolean;
  isValid: boolean;
  isSaving: boolean;
  onSave: () => void;
  onCancel: () => void;
};

type SegmentEditorContentProps = {
  segment?: Segment;
  table: Table;
  route: Route;
  isSaving: boolean;
  isRemoving?: boolean;
  renderHeader: (props: RenderHeaderProps) => ReactNode;
  onSave: (data: SegmentFormData) => void;
  onCancel?: () => void;
  testId?: string;
};

export function SegmentEditorContent({
  segment,
  table,
  route,
  isSaving,
  isRemoving,
  renderHeader,
  onSave,
  onCancel,
  testId,
}: SegmentEditorContentProps) {
  const metadata = useSelector(getMetadata);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [datasetQuery, setDatasetQuery] = useState<DatasetQuery | null>(null);

  const query = useMemo(() => {
    if (!datasetQuery?.database) {
      return undefined;
    }
    const metadataProvider = Lib.metadataProvider(
      datasetQuery.database,
      metadata,
    );
    return Lib.fromJsQuery(metadataProvider, datasetQuery);
  }, [metadata, datasetQuery]);

  const filters = useMemo(() => (query ? Lib.filters(query, -1) : []), [query]);

  useEffect(() => {
    if (segment) {
      setName(segment.name);
      setDescription(segment.description ?? "");
      setDatasetQuery(segment.definition);
    } else {
      const metadataProvider = Lib.metadataProvider(table.db_id, metadata);
      const tableMetadata = Lib.tableOrCardMetadata(metadataProvider, table.id);
      if (tableMetadata) {
        const initialQuery = Lib.queryFromTableOrCardMetadata(
          metadataProvider,
          tableMetadata,
        );
        setDatasetQuery(Lib.toJsQuery(initialQuery));
      }
    }
  }, [segment, table, metadata]);

  const isDirty = useMemo(() => {
    if (segment) {
      if (!datasetQuery) {
        return false;
      }
      const nameChanged = name !== segment.name;
      const descriptionChanged = description !== (segment.description ?? "");
      const queryChanged = !Lib.areLegacyQueriesEqual(
        datasetQuery,
        segment.definition,
      );
      return nameChanged || descriptionChanged || queryChanged;
    }
    return (
      name.trim().length > 0 || description.length > 0 || filters.length > 0
    );
  }, [segment, name, description, datasetQuery, filters]);

  const hasName = name.trim().length > 0;
  const hasFilters = filters.length > 0;
  const isValid = hasName && hasFilters;

  const previewUrl = useMemo(() => {
    if (!datasetQuery || !hasFilters) {
      return undefined;
    }
    return Urls.newQuestion({ dataset_query: datasetQuery });
  }, [datasetQuery, hasFilters]);

  const handleChangeQuery = (newQuery: Lib.Query) => {
    setDatasetQuery(Lib.toJsQuery(newQuery));
  };

  const handleSave = () => {
    if (!datasetQuery || !isValid) {
      return;
    }
    onSave({
      name: name.trim(),
      description: description.trim(),
      definition: datasetQuery,
    });
  };

  const handleCancel = () => {
    if (segment) {
      setName(segment.name);
      setDescription(segment.description ?? "");
      setDatasetQuery(segment.definition);
    }
    onCancel?.();
  };

  return (
    <>
      <Flex
        direction="column"
        pos="relative"
        w="100%"
        h="100%"
        bg="bg-white"
        data-testid={testId}
      >
        {renderHeader({
          previewUrl,
          onNameChange: setName,
          isDirty,
          isValid,
          isSaving,
          onSave: handleSave,
          onCancel: handleCancel,
        })}
        <Stack flex={1} gap="lg" px="xl" py="lg" style={{ overflow: "auto" }}>
          {query && (
            <SegmentEditorV2 query={query} onChange={handleChangeQuery} />
          )}
          <Textarea
            label={t`Description`}
            placeholder={t`Give it a description`}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maw={400}
          />
        </Stack>
      </Flex>
      <LeaveRouteConfirmModal
        key={segment?.id}
        route={route}
        isEnabled={isDirty && !isSaving && !isRemoving}
      />
    </>
  );
}
