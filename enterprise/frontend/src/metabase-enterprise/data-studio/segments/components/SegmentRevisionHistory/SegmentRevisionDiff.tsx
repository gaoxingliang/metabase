import { diffWords } from "diff";
import { t } from "ttag";

import { QueryDefinition } from "metabase/admin/datamodel/components/QueryDefinition";
import { Box, Flex, Icon, Text } from "metabase/ui";
import type { TableId } from "metabase-types/api";

type DiffValue = {
  before?: string | Record<string, unknown>;
  after?: string | Record<string, unknown>;
};

type SegmentRevisionDiffProps = {
  property: string;
  diff: DiffValue | undefined;
  tableId: TableId;
};

export function SegmentRevisionDiff({
  property,
  diff,
  tableId,
}: SegmentRevisionDiffProps) {
  if (!diff) {
    return null;
  }

  const { before, after } = diff;
  const label = getPropertyLabel(property);

  return (
    <Box p="sm" bg="bg-light" style={{ borderRadius: "var(--mb-radius-sm)" }}>
      <Flex align="center" gap="xs" mb="xs">
        <DiffIcon before={before} after={after} />
        <Text size="xs" fw={600} c="text-medium" tt="uppercase">
          {label}
        </Text>
      </Flex>

      {property === "definition" ? (
        <DefinitionDiff before={before} after={after} tableId={tableId} />
      ) : (
        <TextDiff before={before as string} after={after as string} />
      )}
    </Box>
  );
}

function DiffIcon({
  before,
  after,
}: {
  before: DiffValue["before"];
  after: DiffValue["after"];
}) {
  if (before != null && after != null) {
    return <Icon name="pencil" size={12} c="text-medium" />;
  }
  if (before != null) {
    return <Icon name="dash" size={12} c="error" />;
  }
  return <Icon name="add" size={12} c="success" />;
}

function getPropertyLabel(property: string): string {
  switch (property) {
    case "name":
      return t`Name`;
    case "description":
      return t`Description`;
    case "definition":
      return t`Filter`;
    default:
      return property;
  }
}

type TextDiffProps = {
  before?: string;
  after?: string;
};

function TextDiff({ before, after }: TextDiffProps) {
  if (before != null && after != null) {
    const parts = diffWords(before, after);
    return (
      <Text size="sm">
        {parts.map((part, index) => (
          <Text
            key={index}
            span
            fw={part.added ? 600 : undefined}
            td={part.removed ? "line-through" : undefined}
            c={part.removed ? "text-light" : undefined}
          >
            {part.value}
          </Text>
        ))}
      </Text>
    );
  }

  if (before != null) {
    return (
      <Text size="sm" td="line-through" c="text-light">
        {before}
      </Text>
    );
  }

  return (
    <Text size="sm" fw={600}>
      {after}
    </Text>
  );
}

type DefinitionDiffProps = {
  before?: DiffValue["before"];
  after?: DiffValue["after"];
  tableId: TableId;
};

function DefinitionDiff({ before, after, tableId }: DefinitionDiffProps) {
  const definition = (after || before) as Record<string, unknown>;

  if (!definition) {
    return null;
  }

  return <QueryDefinition definition={definition as any} tableId={tableId} />;
}
