export interface User {
  sub: string;
  username: string;
  rol: 'ESTUDIANTE' | 'PROFESOR' | 'ADMIN';
  iat?: number;
  exp?: number;
}

export interface LoginDto {
  username: string;
  password: string;
}

export interface RegisterDto {
  firstName: string;
  lastName: string;
  userName: string;
  email: string;
  password: string;
}

export interface RegisterByAdminDto extends RegisterDto {
  rolId: string;
}

export interface LoginResponse {
  access_token: string;
}

export interface MessageResponse {
  message: string;
}
