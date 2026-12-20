




export interface UserIssueFeedbackItem {

  id: number;

  username: string;

  feedbackType: string;

  title: string;

  content: string;

  contact?: string;

  feedbackLogUrl?: string;

  feedbackScreenshotUrl?: string;

  clientVersion?: string;

  status: string;

  adminReply?: string;

  createdAt?: string;

  updatedAt?: string;

  resolvedAt?: string;
}


export interface UserIssueFeedbackListData {

  items: UserIssueFeedbackItem[];

  total: number;

  page: number;

  pageSize: number;
}


export interface SubmitUserIssueFeedbackPayload {

  feedbackType: string;

  title: string;

  content: string;

  contact?: string;

  feedbackLogUrl?: string;

  feedbackScreenshotUrl?: string;

  clientVersion?: string;

  captchaTicket: string;

  captchaRandstr: string;

  captchaSign: string;
}


export interface UserFeedbackUploadOptions {

  onUploadProgress?: (percent: number) => void;
}


export interface FeedbackQqGroupConfig {

  qqInviteUrl: string;
}
