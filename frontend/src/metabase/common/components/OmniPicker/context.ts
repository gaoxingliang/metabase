import {
  type Dispatch,
  type SetStateAction,
  createContext,
  useContext,
} from "react";

import type {
  OmniPickerCollectionItem,
  OmniPickerFolderItem,
  OmniPickerItem,
} from "./types";

export interface OmniPickerContextValue {
  path: OmniPickerFolderItem[];
  setPath: Dispatch<SetStateAction<OmniPickerFolderItem[]>>;
  onChange: (value: OmniPickerItem) => void;
  initialValue?: OmniPickerItem;
  isFolderItem: (item: OmniPickerItem | unknown) => item is OmniPickerFolderItem;
  isHiddenItem: (item: OmniPickerItem | unknown) => item is unknown;
  isDisabledItem: (item: OmniPickerItem | unknown) => item is OmniPickerItem;
  models: OmniPickerItem["model"][];
  folderModels: OmniPickerItem["model"][];
  searchQuery?: string;
  libraryCollection?: OmniPickerCollectionItem;
}

export const defaultOmniPickerContext: Partial<OmniPickerContextValue> = {
  isDisabledItem: (_item: OmniPickerItem | unknown): _item is OmniPickerFolderItem => false,
  isHiddenItem: (_item: OmniPickerItem | unknown): _item is unknown => false,
  folderModels: ["collection", "database", "schema"],
};

export const OmniPickerContext = createContext<
  OmniPickerContextValue | undefined
>(undefined);

export const useOmniPickerContext = () => {
  const context = useContext(OmniPickerContext);

  if (!context) {
    throw new Error(
      "useOmniPickerContext must be used within a OmniPickerProvider",
    );
  }
  return context;
};
