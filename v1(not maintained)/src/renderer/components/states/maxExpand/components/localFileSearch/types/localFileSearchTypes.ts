




export type MatchMode = 'contains' | 'startsWith' | 'endsWith' | 'exact';


export type MatchScope = 'name' | 'path';


export interface LocalFileSearchItem {
  name: string;
  path: string;
  isDirectory: boolean;
}


export interface UseLocalFileSearchReturn {
  rootDir: string;
  setRootDir: React.Dispatch<React.SetStateAction<string>>;
  keyword: string;
  setKeyword: React.Dispatch<React.SetStateAction<string>>;
  showConfig: boolean;
  setShowConfig: React.Dispatch<React.SetStateAction<boolean>>;
  resultLimit: number;
  setResultLimit: React.Dispatch<React.SetStateAction<number>>;
  maxDepth: number;
  setMaxDepth: React.Dispatch<React.SetStateAction<number>>;
  caseSensitive: boolean;
  setCaseSensitive: React.Dispatch<React.SetStateAction<boolean>>;
  matchMode: MatchMode;
  setMatchMode: React.Dispatch<React.SetStateAction<MatchMode>>;
  matchScope: MatchScope;
  setMatchScope: React.Dispatch<React.SetStateAction<MatchScope>>;
  includeFiles: boolean;
  setIncludeFiles: React.Dispatch<React.SetStateAction<boolean>>;
  includeHidden: boolean;
  setIncludeHidden: React.Dispatch<React.SetStateAction<boolean>>;
  extensionsInput: string;
  setExtensionsInput: React.Dispatch<React.SetStateAction<string>>;
  excludeDirsInput: string;
  setExcludeDirsInput: React.Dispatch<React.SetStateAction<string>>;
  includeDirectories: boolean;
  setIncludeDirectories: React.Dispatch<React.SetStateAction<boolean>>;
  loading: boolean;
  results: LocalFileSearchItem[];
  iconMap: Record<string, string>;
  countText: string;
  handlePickRootDir: () => void;
  handleSearch: () => void;
}


export interface LocalFileSearchHeaderProps {
  countText: string;
}


export interface LocalFileSearchRootRowProps {
  rootDir: string;
  setRootDir: React.Dispatch<React.SetStateAction<string>>;
  onPickRootDir: () => void;
}


export interface LocalFileSearchQueryRowProps {
  keyword: string;
  setKeyword: React.Dispatch<React.SetStateAction<string>>;
  loading: boolean;
  showConfig: boolean;
  setShowConfig: React.Dispatch<React.SetStateAction<boolean>>;
  onSearch: () => void;
}


export interface LocalFileSearchConfigPanelProps {
  resultLimit: number;
  setResultLimit: React.Dispatch<React.SetStateAction<number>>;
  matchScope: MatchScope;
  setMatchScope: React.Dispatch<React.SetStateAction<MatchScope>>;
  matchMode: MatchMode;
  setMatchMode: React.Dispatch<React.SetStateAction<MatchMode>>;
  maxDepth: number;
  setMaxDepth: React.Dispatch<React.SetStateAction<number>>;
  extensionsInput: string;
  setExtensionsInput: React.Dispatch<React.SetStateAction<string>>;
  excludeDirsInput: string;
  setExcludeDirsInput: React.Dispatch<React.SetStateAction<string>>;
  includeDirectories: boolean;
  setIncludeDirectories: React.Dispatch<React.SetStateAction<boolean>>;
  includeFiles: boolean;
  setIncludeFiles: React.Dispatch<React.SetStateAction<boolean>>;
  includeHidden: boolean;
  setIncludeHidden: React.Dispatch<React.SetStateAction<boolean>>;
  caseSensitive: boolean;
  setCaseSensitive: React.Dispatch<React.SetStateAction<boolean>>;
}


export interface LocalFileSearchResultsProps {
  loading: boolean;
  results: LocalFileSearchItem[];
  iconMap: Record<string, string>;
}
