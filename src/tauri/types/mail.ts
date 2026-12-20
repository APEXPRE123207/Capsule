




export interface MailInboxItem {
  uid: string;

  uidValidity?: string;
  subject: string;
  from: string;
  to: string;
  date: string;
  size: number;
  preview: string;
  body: string;
}


export interface MailInboxResult {
  ok: boolean;
  items: MailInboxItem[];
  message: string;
}
