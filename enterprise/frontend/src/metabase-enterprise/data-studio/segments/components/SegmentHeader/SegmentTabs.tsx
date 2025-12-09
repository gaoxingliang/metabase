import type { Location } from "history";
import { t } from "ttag";

import { useSelector } from "metabase/lib/redux";
import * as Urls from "metabase/lib/urls";
import { PLUGIN_DEPENDENCIES } from "metabase/plugins";
import { getLocation } from "metabase/selectors/routing";
import {
  type PaneHeaderTab,
  PaneHeaderTabs,
} from "metabase-enterprise/data-studio/common/components/PaneHeader";
import type { Segment, TableId } from "metabase-types/api";

type SegmentTabsProps = {
  segment: Segment;
  tableId?: TableId;
};

export function SegmentTabs({ segment, tableId }: SegmentTabsProps) {
  const location = useSelector(getLocation);
  const tabs = getTabs(segment, tableId, location);
  return <PaneHeaderTabs tabs={tabs} />;
}

function getTabs(
  segment: Segment,
  tableId: TableId | undefined,
  location: Location,
): PaneHeaderTab[] {
  const tabs: PaneHeaderTab[] = [];

  const definitionUrl = tableId
    ? Urls.dataStudioPublishedTableSegment(tableId, segment.id)
    : Urls.dataStudioSegment(segment.id);

  const revisionsUrl = tableId
    ? Urls.dataStudioPublishedTableSegmentRevisions(tableId, segment.id)
    : Urls.dataStudioSegmentRevisions(segment.id);

  tabs.push({
    label: t`Definition`,
    to: definitionUrl,
  });

  tabs.push({
    label: t`Revision history`,
    to: revisionsUrl,
    isSelected: location.pathname.startsWith(revisionsUrl),
  });

  if (PLUGIN_DEPENDENCIES.isEnabled) {
    const dependenciesUrl = tableId
      ? Urls.dataStudioPublishedTableSegmentDependencies(tableId, segment.id)
      : Urls.dataStudioSegmentDependencies(segment.id);

    tabs.push({
      label: t`Dependencies`,
      to: dependenciesUrl,
      isSelected: location.pathname.startsWith(dependenciesUrl),
    });
  }

  return tabs;
}
