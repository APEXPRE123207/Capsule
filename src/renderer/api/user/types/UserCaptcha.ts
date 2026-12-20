




export interface UserCaptchaConfig {

  enabled: boolean;

  provider?: string;

  minValue?: number;

  maxValue?: number;

  tolerance?: number;

  challengeTtlSeconds?: number;
}


export interface UserCaptchaChallenge {

  challengeId: string;

  minValue: number;

  maxValue: number;

  targetValue: number;

  tolerance: number;

  captchaSign: string;
}


export interface UserCaptchaPayload {

  ticket: string;

  randstr: string;

  sign: string;
}
