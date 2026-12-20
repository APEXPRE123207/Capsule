




export interface UserAccountResult<T = unknown> {

  ok: boolean;

  code: number;

  message: string;

  data?: T;
}
