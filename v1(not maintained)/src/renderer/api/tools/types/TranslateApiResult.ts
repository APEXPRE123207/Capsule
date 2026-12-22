



import type { TranslateResponse } from './TranslateResponse';


export interface TranslateApiResult {

  success: boolean;

  data?: TranslateResponse;

  message?: string;
}
