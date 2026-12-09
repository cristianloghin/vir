export interface ListItem<T = unknown> {
  id: string;
  type?: string;
  metadata?: Record<string, unknown>;
  content: T;
}

export interface DataProviderInterface<TData = unknown, TSelected = TData> {
  subscribe: (callback: () => void) => () => void;
  updateRawData: (
    items: ListItem<TData>[],
    isLoading: boolean,
    isRefetching: boolean,
    error: Error | null,
  ) => void;
  updateSelector: (selector: SelectorFunction<TData, TSelected> | null) => void;
  getOrderedIds: () => string[];
  getItemById: (id: string) => ListItem<TSelected> | null;
  getTotalCount: () => number;
  getState: () => {
    isLoading: boolean;
    isRefetching: boolean;
    error: Error | null;
    rawItemCount: number;
    selectedItemCount: number;
    hasSelector: boolean;
    subscriberCount: number;
  };
}

export type NormalizeFunction<TData> = (data: TData[]) => ListItem<TData>[];

export type SelectorFunction<TData, TSelected = TData> = (
  allItems: ListItem<TData>[],
) => ListItem<TSelected>[];

export interface DataProviderOptions<TData, TSelected = TData> {
  // Selector pattern
  selector?: SelectorFunction<TData, TSelected>;
  dependencies?: readonly unknown[];

  // Placeholder behavior
  placeholderCount?: number;
  showPlaceholders?: boolean;
}

// React snapshots copy positions rather than exposing mutable measurements.
export interface ItemPosition {
  height: number;
  top: number;
}

export interface ViewportInfo {
  totalHeight: number;
  totalCount: number;
}

export interface VisibleItem<T = unknown> {
  id: string;
  /** Zero-based index in the provider's current order, including off-screen rows. */
  index: number;
  content: T;
  metadata?: Record<string, unknown>;
  measurement?: ItemPosition;
  /** Whether the item is within the viewport (plus `visibilityMargin`), as
   * opposed to merely rendered inside the larger overscan window. */
  isVisible: boolean;
}

/** Reported to `config.onVisibleChange` whenever the set of visible items
 * changes. Ids are in list order; `enteredIds`/`exitedIds` are the transitions
 * since the previous report. */
export interface VisibilityChange {
  visibleIds: string[];
  enteredIds: string[];
  exitedIds: string[];
}

export interface VirtualizedListConfig {
  gap?: number;
  defaultItemHeight?: number;
  /** Extra margin (px) added around the viewport when deciding visibility, so
   * an item counts as visible shortly before it scrolls on screen. Independent
   * of the larger overscan window used for rendering. Defaults to 200. */
  visibilityMargin?: number;
  /** Called (coalesced to scroll frames) whenever the set of visible items
   * changes. Use it to coordinate work — e.g. data fetching — outside the item
   * components. The library reports visibility only; caching/dedup is the
   * consumer's responsibility (and is what makes re-entry a no-op). */
  onVisibleChange?: (change: VisibilityChange) => void;
  /** How the scroll container shows its scrollbar. `"stable"` (the default)
   * always reserves the scrollbar's space, so items never change width — and
   * with it height — the moment the list outgrows its container. `"auto"`
   * shows a scrollbar only while the content overflows and reserves nothing:
   * for compact lists (menus, pickers) whose rows don't reflow with width and
   * where an empty gutter would read as a layout bug. Read once, when the
   * list is created. */
  scrollbar?: "stable" | "auto";
  /** A class that is applied to the scrolling region.
   * Used to customize the visual style of the scrollbar
   */
  scrollerClass?: string;
}

/** Options for the imperative scroll actions. */
export interface ListScrollOptions {
  /** `"smooth"` (the default) animates to the target. `"instant"` jumps
   * there: for positioning a list as it opens, or following a keyboard
   * cursor, where an animation per step would lag behind the keys. */
  behavior?: "smooth" | "instant";
}

// Special content types for loading and error states
export interface PlaceholderContent {
  __isPlaceholder: true;
}

// Union type for all possible content states
export type ItemContentState<TContent = unknown> =
  | TContent
  | PlaceholderContent;

// Type guards for content state
export const isPlaceholderContent = (
  content: any,
): content is PlaceholderContent => {
  return content && content.__isPlaceholder === true;
};

export const isRealContent = <TContent>(
  content: ItemContentState<TContent>,
): content is TContent => {
  return !isPlaceholderContent(content);
};

// Item component props interface
export interface VirtualizedItemProps<TContent = unknown> {
  /** Unique identifier for the item */
  id: string;
  /** Zero-based index in the provider's current order, including off-screen rows. */
  index: number;
  /** The actual data content, placeholder, or error state */
  content: ItemContentState<TContent>;
  /** Whether the item is within the viewport (plus `visibilityMargin`), not
   * just rendered in the overscan window. Use it for in-item concerns such as
   * pausing a video when the item scrolls off screen. */
  isVisible: boolean;
  /** Optional type/category of the item */
  type?: string;
  /** Optional metadata object of the item */
  metadata?: Record<string, unknown>;
}

// Type for item components that follow the correct interface
export type VirtualizedItemComponent<TContent = unknown> = React.ComponentType<
  VirtualizedItemProps<TContent>
>;

export interface ListState<TSelected> {
  viewportInfo: ViewportInfo;
  visibleItems: VisibleItem<TSelected>[];
  showScrollToTop: boolean;
  isInitialized: boolean;
  error: Error | null;
}
export interface VirtualizedListInterface<TData, TSelected = TData> {
  measureItem(id: string, height: number): void;
  scrollToItem(id: string, options?: ListScrollOptions): void;
  setScrollContainer(element: HTMLElement | null): void;
  handleScroll(scrollTop: number): void;
  scrollToTop(options?: ListScrollOptions): void;
  initialize(signal: AbortSignal): void;
  subscribe(callback: () => void): () => void;
  getSnapshot(): ListState<TSelected>;
}

/** Imperative handle exposed via the `apiRef` prop on `VirtualizedList`, for
 * the list-internal actions a consumer cannot perform on its own. */
export interface VirtualizedListHandle {
  /** Scroll the list so the item with this id is in view. Animated unless
   * `options.behavior` is `"instant"`. */
  scrollToItem: (id: string, options?: ListScrollOptions) => void;
  /** Scroll the list back to the top. Animated unless `options.behavior` is
   * `"instant"`. */
  scrollToTop: (options?: ListScrollOptions) => void;
}
