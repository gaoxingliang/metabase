import { Route } from "react-router";

import { renderWithProviders, screen } from "__support__/ui";
import type { Segment, Table } from "metabase-types/api";
import { createMockSegment, createMockTable } from "metabase-types/api/mocks";

import type { RenderHeaderProps } from "./SegmentEditorPage";
import { SegmentEditorContent } from "./SegmentEditorPage";

const mockRoute = {
  path: "/",
};

type SetupOpts = {
  segment?: Segment;
  table?: Table;
  isSaving?: boolean;
  isRemoving?: boolean;
};

function setup({
  segment,
  table = createMockTable({
    id: 42,
    db_id: 1,
    display_name: "Orders",
    schema: "PUBLIC",
  }),
  isSaving = false,
  isRemoving = false,
}: SetupOpts = {}) {
  const onSave = jest.fn();
  const onCancel = jest.fn();

  const renderHeader = ({ previewUrl }: RenderHeaderProps) => (
    <div data-testid="test-header">
      <span>Test Header</span>
      {previewUrl && <span data-testid="preview-url">{previewUrl}</span>}
    </div>
  );

  renderWithProviders(
    <Route
      path="/"
      component={() => (
        <SegmentEditorContent
          segment={segment}
          table={table}
          route={mockRoute as any}
          isSaving={isSaving}
          isRemoving={isRemoving}
          renderHeader={renderHeader}
          onSave={onSave}
          onCancel={onCancel}
          testId="segment-editor"
        />
      )}
    />,
    { withRouter: true },
  );

  return { onSave, onCancel };
}

describe("SegmentEditorContent", () => {
  it("renders header from renderHeader prop", () => {
    setup({ segment: undefined });

    expect(screen.getByTestId("test-header")).toBeInTheDocument();
    expect(screen.getByText("Test Header")).toBeInTheDocument();
  });

  it("renders description field", () => {
    setup({ segment: undefined });

    expect(
      screen.getByPlaceholderText("Give it a description"),
    ).toBeInTheDocument();
  });

  it("renders existing segment with prefilled description", () => {
    const segment = createMockSegment({
      id: 1,
      name: "High Value",
      description: "Premium customers",
    });
    setup({ segment });

    expect(screen.getByDisplayValue("Premium customers")).toBeInTheDocument();
  });
});
