const headingStrongInherit = `
  .ProseMirror h1 strong, .ProseMirror h1 b,
  .ProseMirror h2 strong, .ProseMirror h2 b,
  .ProseMirror h3 strong, .ProseMirror h3 b,
  .ProseMirror h4 strong, .ProseMirror h4 b,
  .ProseMirror h5 strong, .ProseMirror h5 b,
  .ProseMirror h6 strong, .ProseMirror h6 b {
    font-weight: inherit;
  }
`;

const getDefaultHeadingStyles = (): string => `
  .ProseMirror h1, .ProseMirror h2, .ProseMirror h3, .ProseMirror h4, .ProseMirror h5, .ProseMirror h6 {
    font-weight: 500;
    line-height: 1.2;
    margin: 1em 0 0.5em 0;
  }
  .ProseMirror h1 { font-size: 1.8em; }
  .ProseMirror h2 { font-size: 1.5em; }
  .ProseMirror h3 { font-size: 1.3em; }
  ${headingStrongInherit}
`;
const getCompactHeadingStyles = (): string => `
  .ProseMirror h1, .ProseMirror h2, .ProseMirror h3, .ProseMirror h4, .ProseMirror h5, .ProseMirror h6 {
    font-weight: 500;
    line-height: 1;
  }
  .ProseMirror h1 {
    font-size: 1.25em;
    margin: 0.8em 0 0.05em 0;
  }
  .ProseMirror h2 {
    font-size: 1.125em;
    margin: 0.8em 0 0.15em 0;
  }
  .ProseMirror h3 {
    font-size: 1em;
    margin: 0.8em 0 0.2em 0;
  }
  .ProseMirror p + h3, .ProseMirror h3 + h3 {
    margin-top: 0.8em;
  }
  ${headingStrongInherit}
`;
const getCompactJDPreviewStyles = (): string => `
  .ProseMirror h1, .ProseMirror h2, .ProseMirror h3, .ProseMirror h4, .ProseMirror h5, .ProseMirror h6 {
    font-weight: 500;
    line-height: 1.2;
    margin: 0.8em 0 0.15em 0;
  }
  .ProseMirror h1 {
    font-size: 1.5em;
    margin: 1em 0 0.15em 0;
  }
  .ProseMirror h2 {
    font-size: 1.25em;
    margin: 0.9em 0 0.15em 0;
  }
  .ProseMirror h3 {
    font-size: 1.1em;
    margin: 0.8em 0 0.15em 0;
  }
  ${headingStrongInherit}
`;
export const getHeadingStyles = (
  isOldFormat: boolean,
  compactJDPreview: boolean,
  compactSpacing: boolean
): string => {
  if (isOldFormat) {
    return getDefaultHeadingStyles();
  }
  if (compactJDPreview) {
    return getCompactJDPreviewStyles();
  }
  if (compactSpacing) {
    return getCompactHeadingStyles();
  }
  return getDefaultHeadingStyles();
};
export interface TiptapSpacingValues {
  paragraphMargin: string;
  listMargin: string;
  listPaddingLeft: string;
  listItemMargin: string;
}
export const getSpacingValues = (
  isOldFormat: boolean,
  compactJDPreview: boolean,
  compactSpacing: boolean
): TiptapSpacingValues => {
  if (isOldFormat) {
    return {
      paragraphMargin: "0.5em",
      listMargin: "0.5em",
      listPaddingLeft: "1.5em",
      listItemMargin: "0.2em",
    };
  }
  if (compactJDPreview) {
    return {
      paragraphMargin: "0.2em",
      listMargin: "0.2em",
      listPaddingLeft: "1em",
      listItemMargin: "0.1em",
    };
  }
  if (compactSpacing) {
    return {
      paragraphMargin: "0.4em",
      listMargin: "0.5em",
      listPaddingLeft: "1.5em",
      listItemMargin: "0.2em",
    };
  }
  return {
    paragraphMargin: "0.5em",
    listMargin: "0.5em",
    listPaddingLeft: "1.5em",
    listItemMargin: "0.2em",
  };
};
