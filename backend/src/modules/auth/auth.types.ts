export interface RegisterInput {
  name: string;
  nickname: string;
  email: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}