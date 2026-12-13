/**
 * Type declaration to extend React Table's ColumnMeta interface
 *
 * This allows us to add custom metadata properties (align, rightPadding) to column definitions
 * without using type assertions (as any). The properties are used for styling table cells.
 */
import "@tanstack/react-table";

declare module "@tanstack/react-table" {
  interface ColumnMeta<TData, TValue> {
    align?: "left" | "center" | "right";
    rightPadding?: boolean;
  }
}
