



import type { UserAccountGender } from '../../../utils/userAccount';


export interface UpdateUserProfilePayload {

  avatar?: string | null;

  gender?: UserAccountGender;

  genderCustom?: string | null;

  birthday?: string | null;
}


export interface UpdateUserPasswordPayload {

  password: string;

  emailCode: string;
}
