/** Hint document type shown in the password prompt modal. */
export type PasswordHintType = 'aadhaar' | 'pan' | 'other';

/** State of the currently loaded source PDF or image. */
export interface SourceDocumentState {
  fileName: string | null;
  fileType: 'pdf' | 'image' | null;
  currentPage: number;
  totalPages: number;
  zoom: number;
  isLoading: boolean;
  error: string | null;
}

/** State controlling the encrypted PDF password unlock dialog. */
export interface PasswordPromptState {
  isOpen: boolean;
  hintType: PasswordHintType;
  errorMessage: string | null;
  isIncorrectRetry: boolean;
}
