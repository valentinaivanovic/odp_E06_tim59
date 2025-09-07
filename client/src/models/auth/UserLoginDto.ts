export interface UserLoginDto {
  id: number;
  korisnickoIme: string;
  email: string;
  uloga: "user" | "admin"; 
}
