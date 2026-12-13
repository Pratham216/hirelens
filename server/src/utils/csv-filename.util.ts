export const sanitizeHeaderFilename = (name: string): string => {
  const decomposed = name.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const normalized = decomposed
    .replace(/\u2013/g, "-")
    .replace(/\u2014/g, "-")
    .replace(/\u2018|\u2019|\u201a|\u201b/g, "'")
    .replace(/\u201c|\u201d|\u201e|\u201f/g, " ")
    .replace(/\u2026/g, "...")
    .replace(/\u2022|\u2023|\u2043/g, "-")
    .replace(/\u00a0/g, " ");
  const safe = [...normalized]
    .filter((c) => {
      const n = c.charCodeAt(0);
      return n >= 32 && n <= 126 && n !== 34;
    })
    .join("");
  return safe.replace(/\s+/g, " ").trim() || "hirelens_export.csv";
};
