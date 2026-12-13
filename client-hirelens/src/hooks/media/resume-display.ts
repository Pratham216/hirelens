import { useCallback, useRef, useState } from "react";
import { fetchPdfViaBackend } from "@/pdf/candidate-profile/lazy-pdf-api";
import {
  getCachedResumePdfBlob,
  setCachedResumePdfBlob,
} from "@/pdf/candidate-profile/resume-pdf-blob-cache.util";
import type { PdfPreviewMode } from "@/utils/parse/resume";
import { clearIframe, isDocResumeUrl } from "@/utils/parse/resume";
import { loadDocResumePreview } from "./resume-display-doc-loader";

export function useResumeDisplay(resumeUrl: string) {
  const [pdfPreviewMode, setPdfPreviewMode] = useState<PdfPreviewMode>("pdfjs");
  const [pdfJsFailed, setPdfJsFailed] = useState(false);
  const [previewBlob, setPreviewBlob] = useState<Blob | null>(null);
  const [convertedPdfUrl, setConvertedPdfUrl] = useState<string | null>(null);
  const [pdfBlobUrl, setPdfBlobUrl] = useState<string | null>(null);
  const [googleViewerUrl, setGoogleViewerUrl] = useState<string | null>(null);
  const [isConverting, setIsConverting] = useState(false);
  const prevResumeUrlRef = useRef<string | null>(null);

  const iframeDirectRef = useRef<HTMLIFrameElement>(null);
  const objectUrlsRef = useRef<string[]>([]);
  const requestIdRef = useRef(0);

  const revokeCreatedUrls = useCallback(() => {
    for (const url of objectUrlsRef.current) {
      URL.revokeObjectURL(url);
    }
    objectUrlsRef.current = [];
  }, []);

  const loadResumeForUrl = useCallback((url: string) => {
    if (!url) {
      return;
    }
    requestIdRef.current += 1;
    const requestId = requestIdRef.current;
    const isStale = () => requestId !== requestIdRef.current;
    const registerObjectUrl = (objectUrl: string) => {
      objectUrlsRef.current.push(objectUrl);
      return objectUrl;
    };

    if (isDocResumeUrl(url)) {
      loadDocResumePreview(url, {
        isStale,
        registerObjectUrl,
        setPreviewBlob,
        setConvertedPdfUrl,
        setGoogleViewerUrl,
        setPdfPreviewMode,
        setIsConverting,
      });
      return;
    }

    setPdfPreviewMode("pdfjs");
    setGoogleViewerUrl(null);

    const cached = getCachedResumePdfBlob(url);
    if (cached) {
      setPreviewBlob(cached);
      setPdfBlobUrl(registerObjectUrl(URL.createObjectURL(cached)));
      return;
    }

    fetchPdfViaBackend(url)
      .then((blob) => {
        if (isStale()) {
          return;
        }
        setCachedResumePdfBlob(url, blob);
        setPreviewBlob(blob);
        setPdfBlobUrl(registerObjectUrl(URL.createObjectURL(blob)));
      })
      .catch(() => {
        if (!isStale()) {
          setPdfJsFailed(true);
        }
      });
  }, []);

  const closeResumePreview = useCallback(() => {
    requestIdRef.current += 1;
    revokeCreatedUrls();
    clearIframe(iframeDirectRef.current);
    setPreviewBlob(null);
    setConvertedPdfUrl(null);
    setPdfBlobUrl(null);
    setGoogleViewerUrl(null);
    setPdfJsFailed(false);
    setIsConverting(false);
  }, [revokeCreatedUrls]);

  const openResumePreview = useCallback(
    (url: string) => {
      closeResumePreview();
      prevResumeUrlRef.current = url;
      setPdfPreviewMode("pdfjs");
      loadResumeForUrl(url);
    },
    [closeResumePreview, loadResumeForUrl]
  );

  if (prevResumeUrlRef.current !== resumeUrl) {
    prevResumeUrlRef.current = resumeUrl;
    for (const objectUrl of objectUrlsRef.current) {
      URL.revokeObjectURL(objectUrl);
    }
    objectUrlsRef.current = [];
    setPreviewBlob(null);
    setConvertedPdfUrl(null);
    setPdfBlobUrl(null);
    setGoogleViewerUrl(null);
    setPdfJsFailed(false);
    setPdfPreviewMode("pdfjs");
    setIsConverting(false);
    if (resumeUrl) {
      loadResumeForUrl(resumeUrl);
    }
  }

  const handleDirectPreviewError = useCallback(() => {
    setPdfJsFailed(true);
  }, []);

  const handlePdfJsLoadError = () => {
    setPdfPreviewMode("iframe-direct");
  };

  return {
    pdfPreviewMode,
    setPdfPreviewMode,
    pdfJsFailed,
    previewBlob,
    convertedPdfUrl,
    pdfBlobUrl,
    googleViewerUrl,
    isConverting,
    iframeDirectRef,
    handleDirectPreviewError,
    handlePdfJsLoadError,
    openResumePreview,
    closeResumePreview,
  };
}
