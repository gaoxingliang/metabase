import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import { t } from "ttag";

import UserAvatar from "metabase/common/components/UserAvatar";
import { useSelector } from "metabase/lib/redux";
import { getUserId } from "metabase/selectors/user";
import { Flex, Stack, Text, Timeline } from "metabase/ui";
import type { Revision, TableId } from "metabase-types/api";

import { SegmentRevisionDiff } from "./SegmentRevisionDiff";

dayjs.extend(relativeTime);

type SegmentRevisionItemProps = {
  revision: Revision;
  tableId: TableId;
};

export function SegmentRevisionItem({
  revision,
  tableId,
}: SegmentRevisionItemProps) {
  const currentUserId = useSelector(getUserId);
  const isCurrentUser = revision.user.id === currentUserId;
  const userName = isCurrentUser ? t`You` : revision.user.common_name;

  const action = getActionDescription(revision);
  const timestamp = dayjs(revision.timestamp);
  const timeAgo = timestamp.fromNow();
  const formattedDate = timestamp.format("MMM D, YYYY [at] h:mm A");

  const diffKeys = getDiffKeys(revision);

  return (
    <Timeline.Item bullet={<UserAvatar user={revision.user} />}>
      <Stack gap="xs" ml="xs">
        <Flex justify="space-between" align="flex-start" wrap="wrap" gap="xs">
          <Text size="sm">
            <Text span fw={600}>
              {userName}
            </Text>{" "}
            <Text span c="text-medium">
              {action}
            </Text>
          </Text>
          <Text size="xs" c="text-light" title={formattedDate}>
            {timeAgo}
          </Text>
        </Flex>

        {revision.message && (
          <Text size="sm" c="text-medium" fs="italic">
            &ldquo;{revision.message}&rdquo;
          </Text>
        )}

        {diffKeys.length > 0 && (
          <Stack gap="xs" mt="xs">
            {diffKeys.map((key) => (
              <SegmentRevisionDiff
                key={key}
                property={key}
                diff={revision.diff?.[key as keyof typeof revision.diff]}
                tableId={tableId}
              />
            ))}
          </Stack>
        )}
      </Stack>
    </Timeline.Item>
  );
}

function getActionDescription(revision: Revision): string {
  if (revision.is_creation) {
    return t`created this segment`;
  }
  if (revision.is_reversion) {
    return t`reverted to a previous version`;
  }

  const changedKeys = Object.keys(revision.diff || {});
  if (changedKeys.length === 1) {
    switch (changedKeys[0]) {
      case "name":
        return t`renamed the segment`;
      case "description":
        return t`updated the description`;
      case "definition":
        return t`changed the filter definition`;
    }
  }

  if (changedKeys.length > 1) {
    return t`made multiple changes`;
  }

  return t`made changes`;
}

function getDiffKeys(revision: Revision): string[] {
  if (!revision.diff) {
    return [];
  }

  let keys = Object.keys(revision.diff);

  if (revision.is_creation) {
    keys = keys.filter((k) => k !== "name" && k !== "description");
  }

  return keys;
}
